-- Tài khoản studio, đại lý: đăng ký, quản trị duyệt, rồi mua lượt tạo thiệp cho khách của họ.
-- Mỗi thiệp xuất bản lần đầu trừ một lượt và có đủ quyền như gói Trọn vẹn. Studio giao thiệp cho cặp đôi bằng một link dùng một lần.

create table public.studios (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (length(name) between 2 and 60),
  phone text not null check (phone ~ '^0[0-9]{9}$'),
  area text not null check (length(area) between 2 and 60),
  -- Trang web hoặc fanpage, để quản trị xem trước khi duyệt.
  link text not null default '' check (length(link) <= 200),
  -- pending: chờ duyệt, approved: đang hoạt động, rejected: chưa duyệt, suspended: tạm dừng.
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'suspended')),
  -- Lý do chưa duyệt hoặc tạm dừng, studio đọc được.
  reason text not null default '' check (length(reason) <= 200),
  credits integer not null default 0 check (credits >= 0),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references auth.users (id) on delete set null
);
create index studios_status_idx on public.studios (status, created_at);

-- Ba gói lượt, quản trị đặt số lượt và giá. Chưa bán cho tới khi quản trị xem giá rồi bật.
create table public.studio_packs (
  id smallint primary key check (id between 1 and 3),
  credits integer not null check (credits between 1 and 1000),
  price integer not null check (price between 1000 and 1000000000),
  is_open boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.studio_packs (id, credits, price) values (1, 10, 790000), (2, 30, 1990000), (3, 100, 4990000);

-- Link nhận thiệp: mỗi thiệp tối đa một link đang chờ, dùng xong thì mất.
create table public.wedding_claims (
  wedding_id uuid primary key references public.weddings (id) on delete cascade,
  code text not null unique check (code ~ '^[A-Za-z0-9_-]{24}$'),
  expires_at timestamptz not null
);

-- Không có chính sách nào: chỉ máy chủ Wedora đọc và ghi bằng khoá bí mật.
alter table public.studios enable row level security;
alter table public.studio_packs enable row level security;
alter table public.wedding_claims enable row level security;
revoke all on public.studios, public.studio_packs, public.wedding_claims from anon, authenticated;
grant select, insert, update, delete on public.studios, public.studio_packs, public.wedding_claims to service_role;

-- Studio đã dùng lượt cho thiệp này. Giữ nguyên sau khi giao, để đếm số thiệp đã giao.
alter table public.weddings add column studio_id uuid references auth.users (id) on delete set null;
create index weddings_studio_idx on public.weddings (studio_id) where studio_id is not null;

-- Đơn mua lượt không gắn với đám cưới hay gói nào.
alter table public.orders
  add column credits integer check (credits > 0),
  alter column plan drop not null,
  alter column from_plan drop not null,
  add constraint orders_kind_check check ((credits is null) = (plan is not null) and (credits is null) = (from_plan is not null));

create function public.is_studio(p_owner_id uuid) returns boolean
language sql stable security invoker set search_path = '' as $$ select exists (select 1 from public.studios where owner_id = p_owner_id and status = 'approved') $$;

-- Gửi đăng ký, hoặc gửi lại sau khi chưa được duyệt. Kết quả: 'ok', 'exists'.
create function public.register_studio(p_owner_id uuid, p_name text, p_phone text, p_area text, p_link text) returns text
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.studios (owner_id, name, phone, area, link) values (p_owner_id, p_name, p_phone, p_area, p_link)
    on conflict (owner_id) do update set name = excluded.name, phone = excluded.phone, area = excluded.area, link = excluded.link, status = 'pending', reason = '', created_at = now()
    where public.studios.status = 'rejected';
  return case when found then 'ok' else 'exists' end;
end $$;

-- Quản trị duyệt, từ chối, tạm dừng hay mở lại. Kết quả: 'ok', 'not_found', 'closed' (không còn ở bước đó), 'busy' (đang có đơn mua gói chờ kiểm tra).
create function public.decide_studio(p_owner_id uuid, p_status text, p_reason text, p_admin_id uuid) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  s public.studios;
begin
  perform public.lock_owner(p_owner_id);
  select * into s from public.studios where owner_id = p_owner_id for update;
  if not found then return 'not_found'; end if;
  if s.status = p_status then return 'ok'; end if;
  if not ((p_status = 'approved' and s.status in ('pending', 'rejected', 'suspended')) or (p_status = 'rejected' and s.status = 'pending') or (p_status = 'suspended' and s.status = 'approved')) then return 'closed'; end if;
  if p_status = 'approved' then
    if exists (select 1 from public.orders where owner_id = p_owner_id and status = 'reported' and plan is not null) then return 'busy'; end if;
    update public.orders set status = 'cancelled', closed_at = now() where owner_id = p_owner_id and status = 'pending' and plan is not null;
  end if;
  update public.studios set status = p_status, reason = case when p_status = 'approved' then '' else p_reason end, decided_at = now(), decided_by = p_admin_id where owner_id = p_owner_id;
  return 'ok';
end $$;

-- Kết quả: 'ok', 'not_found' (chưa là studio), 'waiting', 'too_many'.
create function public.create_credit_order(p_owner_id uuid, p_credits integer, p_amount integer, p_code text) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  kept uuid;
begin
  perform public.lock_owner(p_owner_id);
  if not public.is_studio(p_owner_id) then return 'not_found'; end if;
  if exists (select 1 from public.orders where owner_id = p_owner_id and status = 'reported') then return 'waiting'; end if;
  -- Bấm hai lần thì giữ đơn cũ, để mã đã chép ra không bị đổi.
  select id into kept from public.orders where owner_id = p_owner_id and status = 'pending' and credits = p_credits and amount = p_amount order by created_at desc limit 1;
  update public.orders set status = 'cancelled', closed_at = now() where owner_id = p_owner_id and status = 'pending' and id is distinct from kept;
  if kept is not null then return 'ok'; end if;
  if (select count(*) from public.orders where owner_id = p_owner_id and created_at > now() - interval '1 day') >= 20 then return 'too_many'; end if;
  insert into public.orders (code, owner_id, credits, amount) values (p_code, p_owner_id, p_credits, p_amount);
  return 'ok';
end $$;

-- Quản trị tặng lượt, ghi thành đơn 0đ để còn dấu vết và thu hồi được.
create function public.grant_credits(p_owner_id uuid, p_credits integer, p_admin_id uuid, p_code text) returns text
language plpgsql security invoker set search_path = '' as $$
begin
  perform public.lock_owner(p_owner_id);
  update public.studios set credits = credits + p_credits where owner_id = p_owner_id and status = 'approved';
  if not found then return 'not_found'; end if;
  insert into public.orders (code, owner_id, credits, amount, status, closed_at, handled_by) values (p_code, p_owner_id, p_credits, 0, 'paid', now(), p_admin_id);
  return 'ok';
end $$;

-- Xuất bản và trừ lượt cùng lúc: xuất bản không thành thì không mất lượt. Thêm kết quả 'no_credit'.
create function public.publish_with_credit(p_owner_id uuid, p_wedding_id uuid, p_base_revision integer, p_slug text, p_template_id text, p_content jsonb) returns table (status text, revision integer)
language plpgsql security invoker set search_path = '' as $$
declare
  r record;
begin
  perform public.lock_owner(p_owner_id);
  if exists (select 1 from public.weddings w where w.id = p_wedding_id and w.owner_id = p_owner_id and w.studio_id is null)
    and not exists (select 1 from public.studios s where s.owner_id = p_owner_id and s.status = 'approved' and s.credits > 0)
  then return query select 'no_credit', 0; return; end if;
  select * into r from public.publish_invitation(p_owner_id, p_base_revision, p_slug, p_template_id, p_content, p_wedding_id);
  if r.status = 'ok' then
    update public.weddings w set studio_id = p_owner_id, plan = case when public.plan_rank(w.plan) < public.plan_rank('full') then 'full' else w.plan end,
        -- Studio đã ẩn dòng "Tạo bằng Wedora" thì thiệp mới cũng ẩn.
        hide_credit = w.hide_credit or coalesce((select bool_or(x.hide_credit) from public.weddings x where x.owner_id = p_owner_id and x.studio_id = p_owner_id), false)
      where w.id = p_wedding_id and w.studio_id is null;
    if found then update public.studios s set credits = s.credits - 1 where s.owner_id = p_owner_id; end if;
  end if;
  return query select r.status::text, r.revision::integer;
end $$;

-- Cặp đôi nhận thiệp từ studio. Từ đó tài khoản của họ có gói Trọn vẹn như người tự mua.
-- Kết quả: 'ok', 'gone' (link sai, hết hạn hoặc đã dùng), 'own' (studio tự mở link của mình), 'studio' (người nhận cũng là studio).
create function public.claim_wedding(p_owner_id uuid, p_code text) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  giver uuid;
  w public.weddings;
  best text;
begin
  select x.owner_id into giver from public.wedding_claims c join public.weddings x on x.id = c.wedding_id where c.code = p_code and c.expires_at > now();
  if giver is null then return 'gone'; end if;
  if giver = p_owner_id then return 'own'; end if;
  if public.is_studio(p_owner_id) then return 'studio'; end if;
  -- Khoá hai tài khoản theo một thứ tự cố định, để hai lần nhận chéo nhau không chờ nhau mãi.
  perform public.lock_owner(least(giver, p_owner_id));
  perform public.lock_owner(greatest(giver, p_owner_id));
  select x.* into w from public.weddings x join public.wedding_claims c on c.wedding_id = x.id
    where c.code = p_code and c.expires_at > now() and x.owner_id = giver and x.studio_id = giver and x.revision > 0 for update;
  if not found then return 'gone'; end if;
  select plan into best from public.weddings where owner_id = p_owner_id or id = w.id order by public.plan_rank(plan) desc limit 1;
  -- Đơn cũ của studio không đi theo, để thu hồi đơn đó không đụng tới cặp đôi.
  update public.orders set wedding_id = (select id from public.weddings where owner_id = giver and id <> w.id order by updated_at desc nulls last limit 1) where wedding_id = w.id;
  update public.weddings set owner_id = p_owner_id, updated_at = now() where id = w.id;
  update public.weddings set plan = best where owner_id = p_owner_id and public.plan_rank(plan) < public.plan_rank(best);
  update public.orders set status = 'cancelled', closed_at = now() where owner_id = p_owner_id and status = 'pending' and public.plan_rank(plan) <= public.plan_rank(best);
  delete from public.wedding_claims where wedding_id = w.id;
  return 'ok';
end $$;

-- Các hàm đã có, thêm phần đơn mua lượt. Thiệp đã trả bằng lượt không bị hạ gói khi thu hồi một đơn mua gói cũ.
create or replace function public.create_order(p_owner_id uuid, p_wedding_id uuid, p_from_plan text, p_plan text, p_amount integer, p_code text) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
  kept uuid;
begin
  perform public.lock_owner(p_owner_id);
  if public.is_studio(p_owner_id) then return 'studio'; end if;
  select * into w from public.weddings where id = p_wedding_id and owner_id = p_owner_id for update;
  if not found then return 'not_found'; end if;
  if public.plan_rank(w.plan) >= public.plan_rank(p_plan) then return 'owned'; end if;
  if w.plan <> p_from_plan then return 'changed'; end if;
  -- Gói dùng chung nên cả tài khoản chỉ có một đơn mở, nếu không khách có thể trả tiền hai lần cho cùng một gói.
  if exists (select 1 from public.orders where owner_id = p_owner_id and status = 'reported') then return 'waiting'; end if;
  -- Bấm hai lần thì giữ đơn cũ, để mã đã chép ra không bị đổi.
  select id into kept from public.orders
    where owner_id = p_owner_id and status = 'pending' and plan = p_plan and amount = p_amount order by created_at desc limit 1;
  update public.orders set status = 'cancelled', closed_at = now() where owner_id = p_owner_id and status = 'pending' and id is distinct from kept;
  if kept is not null then
    update public.orders set wedding_id = w.id where id = kept and wedding_id is distinct from w.id;
    return 'ok';
  end if;
  if (select count(*) from public.orders where owner_id = p_owner_id and created_at > now() - interval '1 day') >= 20 then return 'too_many'; end if;
  insert into public.orders (code, wedding_id, owner_id, plan, from_plan, amount) values (p_code, w.id, p_owner_id, p_plan, w.plan, p_amount);
  return 'ok';
end $$;

create or replace function public.settle_order(p_order_id uuid, p_admin_id uuid, p_paid boolean) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
  o public.orders;
begin
  perform public.lock_owner((select owner_id from public.orders where id = p_order_id));
  select w2.* into w from public.weddings w2 join public.orders o2 on o2.wedding_id = w2.id where o2.id = p_order_id for update of w2;
  select * into o from public.orders where id = p_order_id for update;
  if not found then return 'not_found'; end if;
  if not p_paid then
    if o.status = 'rejected' then return 'ok'; end if;
    if o.status not in ('pending', 'reported') then return 'closed'; end if;
    update public.orders set status = 'rejected', closed_at = now(), handled_by = p_admin_id where id = o.id;
    return 'ok';
  end if;
  if o.status = 'paid' then return 'ok'; end if;
  if o.status = 'refunded' then return 'closed'; end if;
  if o.credits is not null then
    update public.studios set credits = credits + o.credits where owner_id = o.owner_id;
    if not found then return 'gone'; end if;
    update public.orders set status = 'paid', closed_at = now(), handled_by = p_admin_id where id = o.id;
    return 'ok';
  end if;
  if w.id is null then return 'gone'; end if;
  update public.orders set status = 'paid', closed_at = now(), handled_by = p_admin_id, from_plan = w.plan where id = o.id;
  update public.weddings set plan = o.plan where owner_id = w.owner_id and public.plan_rank(plan) < public.plan_rank(o.plan);
  -- Đơn khác cho gói vừa có, hoặc gói thấp hơn, không còn ý nghĩa.
  update public.orders set status = 'cancelled', closed_at = now()
    where owner_id = w.owner_id and id <> o.id and status = 'pending' and public.plan_rank(plan) <= public.plan_rank(o.plan);
  return 'ok';
end $$;

create or replace function public.refund_order(p_order_id uuid, p_admin_id uuid) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
  o public.orders;
begin
  perform public.lock_owner((select owner_id from public.orders where id = p_order_id));
  select w2.* into w from public.weddings w2 join public.orders o2 on o2.wedding_id = w2.id where o2.id = p_order_id for update of w2;
  select * into o from public.orders where id = p_order_id for update;
  if not found then return 'not_found'; end if;
  if o.status = 'refunded' then return 'ok'; end if;
  if o.status <> 'paid' then return 'closed'; end if;
  if o.credits is not null then
    -- Lượt đã dùng thì thiệp đã lên mạng, không đòi lại được.
    update public.studios set credits = credits - o.credits where owner_id = o.owner_id and credits >= o.credits;
    if not found and exists (select 1 from public.studios where owner_id = o.owner_id) then return 'spent'; end if;
  elsif w.id is not null then
    if public.plan_rank(w.plan) > public.plan_rank(o.plan) and o.from_plan <> w.plan then return 'newer'; end if;
    if w.plan = o.plan then
      update public.weddings set plan = o.from_plan, hide_credit = hide_credit and o.from_plan <> 'free' where owner_id = w.owner_id and plan = o.plan and studio_id is null;
      -- Đơn nâng cấp tính theo gói cũ nên không còn đúng giá.
      update public.orders set status = 'cancelled', closed_at = now() where owner_id = w.owner_id and status = 'pending';
    end if;
  end if;
  update public.orders set status = 'refunded', closed_at = now(), handled_by = p_admin_id where id = o.id;
  return 'ok';
end $$;

create or replace function public.hand_over(p_order_id uuid, p_admin_id uuid, p_wedding_id uuid) returns table (status text, removed uuid)
language plpgsql security invoker set search_path = '' as $$
declare
  o public.orders;
  mine public.weddings;
  theirs public.weddings;
begin
  perform public.lock_owner((select x.owner_id from public.orders x where x.id = p_order_id));
  perform 1 from public.weddings w where w.id = p_wedding_id or w.id = (select x.wedding_id from public.orders x where x.id = p_order_id) order by w.id for update;
  select * into o from public.orders x where x.id = p_order_id for update;
  select * into mine from public.weddings w where w.id = p_wedding_id and w.owner_id = p_admin_id and w.revision > 0;
  if o.id is null or mine.id is null or o.owner_id is null then return query select 'not_found', null::uuid; return; end if;
  if o.status <> 'paid' or o.plan is distinct from 'assisted' or o.handed_over_at is not null then return query select 'closed', null::uuid; return; end if;
  select * into theirs from public.weddings w where w.id = o.wedding_id;

  update public.weddings w set owner_id = o.owner_id, plan = 'assisted', hide_credit = coalesce(theirs.hide_credit, w.hide_credit), updated_at = now() where w.id = mine.id;
  if theirs.id is not null and theirs.id <> mine.id then
    -- Đơn cũ của khách đi theo thiệp mới, để thu hồi hay đối chiếu vẫn đúng.
    update public.orders x set wedding_id = mine.id where x.wedding_id = theirs.id;
    if theirs.revision = 0 then
      delete from public.weddings w where w.id = theirs.id;
    else
      theirs.id := null;
    end if;
  else
    theirs.id := null;
    update public.orders x set wedding_id = mine.id where x.id = o.id;
  end if;
  update public.orders x set handed_over_at = now() where x.id = o.id;
  return query select 'ok', theirs.id;
end $$;

create or replace function public.receive_transfer(p_id text, p_amount integer, p_content text, p_codes text[]) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  found_ids uuid[];
  target uuid;
  w public.weddings;
  o public.orders;
  outcome text;
begin
  -- Hai tin trùng mã tới cùng lúc thì tin sau đợi tin trước xong rồi mới đọc kết quả.
  perform pg_advisory_xact_lock(hashtextextended('sepay:' || p_id, 0));
  select result into outcome from public.bank_transfers where id = p_id;
  if found then return outcome; end if;

  select array_agg(id) into found_ids from public.orders where code = any (p_codes);
  if cardinality(found_ids) = 1 then
    target := found_ids[1];
    -- Khoá tài khoản, rồi đám cưới, rồi mới tới đơn, cùng thứ tự với `settle_order`.
    perform public.lock_owner((select owner_id from public.orders where id = target));
    select w2.* into w from public.weddings w2 join public.orders o2 on o2.wedding_id = w2.id where o2.id = target for update of w2;
    select * into o from public.orders where id = target for update;
    if o.status not in ('pending', 'reported', 'cancelled') then outcome := 'closed';
    elsif (o.credits is null and w.id is null) or (o.credits is not null and not exists (select 1 from public.studios where owner_id = o.owner_id)) then outcome := 'gone';
    -- Giá của đơn tính theo gói lúc đăng ký. Gói đã đổi thì giá không còn đúng, để quản trị quyết định.
    elsif o.from_plan <> w.plan then outcome := 'closed';
    elsif p_amount < o.amount then outcome := 'short';
    elsif not coalesce((select enabled from public.sepay_settings), false) then outcome := 'off';
    elsif public.settle_order(target, null, true) <> 'ok' then outcome := 'closed';
    elsif p_amount > o.amount then outcome := 'over';
    else outcome := 'opened';
    end if;
    -- Tiền đã vào mà gói chưa mở: đưa đơn lên mục Chờ kiểm tra của quản trị.
    if outcome in ('short', 'off') and o.status = 'pending' then
      update public.orders set status = 'reported', reported_at = now() where id = target;
    end if;
  elsif p_codes <> '{}' or exists (select 1 from public.orders where status in ('pending', 'reported') and amount = p_amount) then
    outcome := 'unmatched';
  else
    return 'ignored';
  end if;
  insert into public.bank_transfers (id, amount, content, order_id, result) values (p_id, p_amount, left(p_content, 500), target, outcome);
  return outcome;
end $$;

revoke all on function public.is_studio, public.register_studio, public.decide_studio, public.create_credit_order, public.grant_credits, public.publish_with_credit, public.claim_wedding from public, anon, authenticated;
grant execute on function public.is_studio, public.register_studio, public.decide_studio, public.create_credit_order, public.grant_credits, public.publish_with_credit, public.claim_wedding to service_role;
