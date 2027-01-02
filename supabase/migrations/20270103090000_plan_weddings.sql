-- Mỗi gói cho tạo một số thiệp, do quản trị đặt. Từ đây gói dùng chung cho mọi thiệp của tài khoản:
-- mua một lần thì mọi thiệp trong mức của gói đều được hưởng. Gói vẫn lưu ở từng đám cưới, và các hàm dưới đây giữ cho chúng bằng nhau.
alter table public.plan_settings add column weddings integer check (weddings between 1 and 20);

-- Mọi hàm đổi gói hay tạo đám cưới khoá theo tài khoản trước, để không đám cưới nào lỡ mất gói vừa mở. Cùng khoá với `open_wedding`.
create function public.lock_owner(p_owner_id uuid) returns void
language sql volatile security invoker set search_path = '' as $$ select pg_advisory_xact_lock(hashtextextended(coalesce(p_owner_id::text, ''), 0)) $$;

-- Trả về đám cưới để ghi tiếp: đám cưới chưa xuất bản đang dở nếu có; chưa đủ số thiệp thì tạo mới, hưởng gói của tài khoản;
-- đã đủ thì trả lại thiệp mới nhất, và nơi gọi phải hỏi trước khi ghi đè. p_limit trống là không giới hạn (quản trị).
create function public.open_wedding(p_owner_id uuid, p_limit integer) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  found_id uuid;
  best public.weddings;
begin
  perform public.lock_owner(p_owner_id);
  select id into found_id from public.weddings where owner_id = p_owner_id and revision = 0 order by updated_at desc nulls last limit 1;
  if found_id is not null then return found_id; end if;
  if p_limit is null then
    insert into public.weddings (owner_id) values (p_owner_id) returning id into found_id;
  elsif (select count(*) from public.weddings where owner_id = p_owner_id) < p_limit then
    select * into best from public.weddings where owner_id = p_owner_id order by public.plan_rank(plan) desc, updated_at desc nulls last limit 1;
    insert into public.weddings (owner_id, plan, hide_credit) values (p_owner_id, coalesce(best.plan, 'free'), coalesce(best.hide_credit, false)) returning id into found_id;
  else
    select id into found_id from public.weddings where owner_id = p_owner_id order by updated_at desc nulls last limit 1;
  end if;
  return found_id;
end $$;

create or replace function public.create_order(p_owner_id uuid, p_wedding_id uuid, p_from_plan text, p_plan text, p_amount integer, p_code text) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
  kept uuid;
begin
  perform public.lock_owner(p_owner_id);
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
  if w.id is not null then
    if public.plan_rank(w.plan) > public.plan_rank(o.plan) and o.from_plan <> w.plan then return 'newer'; end if;
    if w.plan = o.plan then
      update public.weddings set plan = o.from_plan, hide_credit = hide_credit and o.from_plan <> 'free' where owner_id = w.owner_id and plan = o.plan;
      -- Đơn nâng cấp tính theo gói cũ nên không còn đúng giá.
      update public.orders set status = 'cancelled', closed_at = now() where owner_id = w.owner_id and status = 'pending';
    end if;
  end if;
  update public.orders set status = 'refunded', closed_at = now(), handled_by = p_admin_id where id = o.id;
  return 'ok';
end $$;

create or replace function public.grant_plan(p_wedding_id uuid, p_plan text, p_admin_id uuid, p_code text) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
begin
  perform public.lock_owner((select owner_id from public.weddings where id = p_wedding_id));
  select * into w from public.weddings where id = p_wedding_id for update;
  if not found then return 'not_found'; end if;
  if public.plan_rank(w.plan) >= public.plan_rank(p_plan) then return 'owned'; end if;
  insert into public.orders (code, wedding_id, owner_id, plan, from_plan, amount, status, closed_at, handled_by)
    values (p_code, w.id, w.owner_id, p_plan, w.plan, 0, 'paid', now(), p_admin_id);
  update public.weddings set plan = p_plan where owner_id = w.owner_id and public.plan_rank(plan) < public.plan_rank(p_plan);
  update public.orders set status = 'cancelled', closed_at = now()
    where owner_id = w.owner_id and status = 'pending' and public.plan_rank(plan) <= public.plan_rank(p_plan);
  return 'ok';
end $$;

-- Gói Làm hộ: chuyển thiệp quản trị đã dựng sang tài khoản của khách. Đám cưới trống của khách được bỏ đi;
-- thiệp khách đã tự xuất bản vẫn còn và vẫn ở gói Làm hộ.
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
  if o.status <> 'paid' or o.plan <> 'assisted' or o.handed_over_at is not null then return query select 'closed', null::uuid; return; end if;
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
    elsif w.id is null then outcome := 'gone';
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

-- Xoá một thiệp mà tài khoản còn thiệp khác thì gói vẫn còn, nên đơn chuyển sang thiệp còn lại để sau này vẫn thu hồi hay mở được.
create function public.keep_orders() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  update public.orders set wedding_id = (select id from public.weddings where owner_id = old.owner_id and id <> old.id order by updated_at desc nulls last limit 1)
    where wedding_id = old.id;
  return old;
end $$;
-- Chỉ khi xoá lẻ một thiệp. Xoá cả tài khoản thì mọi thiệp mất theo, không còn thiệp nào để chuyển sang.
create trigger weddings_keep_orders before delete on public.weddings for each row when (pg_trigger_depth() = 0) execute function public.keep_orders();

-- Khách đang có nhiều thiệp khác gói thì mọi thiệp lên gói cao nhất của họ. Thiệp của quản trị không tính.
update public.weddings w set plan = m.plan
  from (select distinct on (owner_id) owner_id, plan from public.weddings order by owner_id, public.plan_rank(plan) desc) m
  where m.owner_id = w.owner_id and public.plan_rank(w.plan) < public.plan_rank(m.plan)
    and not exists (select 1 from auth.users u where u.id = w.owner_id and u.raw_app_meta_data ->> 'role' = 'admin');

revoke all on function public.lock_owner, public.open_wedding(uuid, integer), public.keep_orders from public, anon, authenticated;
grant execute on function public.lock_owner, public.open_wedding(uuid, integer), public.keep_orders to service_role;
