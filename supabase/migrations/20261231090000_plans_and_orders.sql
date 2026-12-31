-- Gói sử dụng và đơn đăng ký. Mỗi đám cưới có một gói, trả một lần. Tiền chuyển thẳng vào tài khoản của Wedora;
-- quản trị đối chiếu sao kê rồi mở gói. Mọi thao tác đi qua máy chủ Wedora.

alter table public.weddings
  add column plan text not null default 'free' check (plan in ('free', 'full', 'assisted')),
  -- Ẩn dòng "Tạo bằng Wedora" ở cuối thiệp. Hoàn tiền về gói miễn phí thì tự hiện lại.
  add column hide_credit boolean not null default false;

-- Giá và trạng thái bán của từng gói. Gói chưa có dòng nào ở đây thì dùng giá trị mặc định trong code.
create table public.plan_settings (
  plan_id text primary key check (plan_id in ('full', 'assisted')),
  price integer not null check (price between 1000 and 100000000),
  is_open boolean not null,
  updated_at timestamptz not null default now()
);

-- Tài khoản nhận tiền của Wedora: tối đa một dòng.
create table public.payment_account (
  only_row boolean primary key default true check (only_row),
  bank_bin text not null check (bank_bin ~ '^[0-9]{6}$'),
  account text not null check (account ~ '^[A-Z0-9]{4,19}$'),
  holder text not null check (length(holder) between 2 and 60),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  -- Nội dung chuyển khoản, để tìm đúng đơn trong sao kê.
  code text not null unique check (code ~ '^WEDORA[A-Z0-9]{6}$'),
  -- Xoá đám cưới hay tài khoản thì đơn vẫn còn để đối chiếu tiền, nhưng không còn dẫn về ai.
  wedding_id uuid references public.weddings (id) on delete set null,
  owner_id uuid references auth.users (id) on delete set null,
  plan text not null check (plan in ('full', 'assisted')),
  -- Gói trước khi mở đơn này, để hoàn tiền thì trả về đúng gói cũ.
  from_plan text not null check (from_plan in ('free', 'full', 'assisted')),
  amount integer not null check (amount >= 0),
  -- pending: chờ chuyển tiền, reported: khách báo đã chuyển, paid: đã mở gói,
  -- cancelled: khách tự huỷ, rejected: quản trị huỷ, refunded: đã thu hồi gói.
  status text not null default 'pending' check (status in ('pending', 'reported', 'paid', 'cancelled', 'rejected', 'refunded')),
  created_at timestamptz not null default now(),
  reported_at timestamptz,
  closed_at timestamptz,
  handled_by uuid references auth.users (id) on delete set null,
  -- Gói Làm hộ: lúc thiệp Wedora dựng được chuyển sang tài khoản của khách.
  handed_over_at timestamptz
);
create unique index orders_one_open_idx on public.orders (wedding_id) where status in ('pending', 'reported');
create index orders_wedding_idx on public.orders (wedding_id, created_at desc);
create index orders_owner_idx on public.orders (owner_id);
create index orders_status_idx on public.orders (status, created_at desc);

-- Không có chính sách nào: chỉ máy chủ Wedora đọc và ghi bằng khoá bí mật.
alter table public.plan_settings enable row level security;
alter table public.payment_account enable row level security;
alter table public.orders enable row level security;
revoke all on public.plan_settings, public.payment_account, public.orders from anon, authenticated;
grant select, insert, update, delete on public.plan_settings, public.payment_account, public.orders to service_role;

create function public.plan_rank(p_plan text) returns integer
language sql immutable set search_path = '' as $$ select array_position(array['free', 'full', 'assisted'], p_plan) $$;

-- Mọi hàm dưới đây khoá đám cưới trước rồi mới đụng tới đơn, để hai lần bấm cùng lúc không ra hai kết quả.

-- Kết quả: 'ok', 'not_found', 'owned' (đã có gói này), 'waiting' (đơn trước đang chờ kiểm tra), 'changed' (gói vừa đổi), 'too_many'.
create function public.create_order(p_owner_id uuid, p_wedding_id uuid, p_from_plan text, p_plan text, p_amount integer, p_code text) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
  o public.orders;
begin
  select * into w from public.weddings where id = p_wedding_id and owner_id = p_owner_id for update;
  if not found then return 'not_found'; end if;
  if public.plan_rank(w.plan) >= public.plan_rank(p_plan) then return 'owned'; end if;
  if w.plan <> p_from_plan then return 'changed'; end if;
  select * into o from public.orders where wedding_id = w.id and status in ('pending', 'reported') for update;
  if found then
    if o.status = 'reported' then return 'waiting'; end if;
    -- Bấm hai lần thì giữ đơn cũ, để mã đã chép ra không bị đổi.
    if o.plan = p_plan and o.amount = p_amount then return 'ok'; end if;
    update public.orders set status = 'cancelled', closed_at = now() where id = o.id;
  end if;
  if (select count(*) from public.orders where wedding_id = w.id and created_at > now() - interval '1 day') >= 20 then return 'too_many'; end if;
  insert into public.orders (code, wedding_id, owner_id, plan, from_plan, amount) values (p_code, w.id, p_owner_id, p_plan, w.plan, p_amount);
  return 'ok';
end $$;

-- Quản trị đã thấy tiền thì mở gói; không thấy thì huỷ. Đơn khách lỡ huỷ sau khi chuyển tiền vẫn mở được.
-- Kết quả: 'ok', 'not_found', 'gone' (đám cưới đã bị xoá), 'closed' (đơn đã xử lý theo cách khác).
create function public.settle_order(p_order_id uuid, p_admin_id uuid, p_paid boolean) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
  o public.orders;
begin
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
  if public.plan_rank(o.plan) > public.plan_rank(w.plan) then
    update public.weddings set plan = o.plan where id = w.id;
  end if;
  -- Đơn khác cho gói vừa có, hoặc gói thấp hơn, không còn ý nghĩa.
  update public.orders set status = 'cancelled', closed_at = now()
    where wedding_id = w.id and id <> o.id and status = 'pending' and public.plan_rank(plan) <= public.plan_rank(o.plan);
  return 'ok';
end $$;

-- Thu hồi gói sau khi đã trả lại tiền. Kết quả: 'ok', 'not_found', 'closed', 'newer' (thiệp đang ở gói cao hơn, phải thu hồi đơn đó trước).
create function public.refund_order(p_order_id uuid, p_admin_id uuid) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
  o public.orders;
begin
  select w2.* into w from public.weddings w2 join public.orders o2 on o2.wedding_id = w2.id where o2.id = p_order_id for update of w2;
  select * into o from public.orders where id = p_order_id for update;
  if not found then return 'not_found'; end if;
  if o.status = 'refunded' then return 'ok'; end if;
  if o.status <> 'paid' then return 'closed'; end if;
  if w.id is not null then
    if public.plan_rank(w.plan) > public.plan_rank(o.plan) and o.from_plan <> w.plan then return 'newer'; end if;
    if w.plan = o.plan then
      update public.weddings set plan = o.from_plan, hide_credit = hide_credit and o.from_plan <> 'free' where id = w.id;
      -- Đơn nâng cấp tính theo gói cũ nên không còn đúng giá.
      update public.orders set status = 'cancelled', closed_at = now() where wedding_id = w.id and status = 'pending';
    end if;
  end if;
  update public.orders set status = 'refunded', closed_at = now(), handled_by = p_admin_id where id = o.id;
  return 'ok';
end $$;

-- Quản trị tặng gói. Ghi thành đơn 0đ để có trong lịch sử và thu hồi được như mọi đơn. Kết quả: 'ok', 'not_found', 'owned'.
create function public.grant_plan(p_wedding_id uuid, p_plan text, p_admin_id uuid, p_code text) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
begin
  select * into w from public.weddings where id = p_wedding_id for update;
  if not found then return 'not_found'; end if;
  if public.plan_rank(w.plan) >= public.plan_rank(p_plan) then return 'owned'; end if;
  insert into public.orders (code, wedding_id, owner_id, plan, from_plan, amount, status, closed_at, handled_by)
    values (p_code, w.id, w.owner_id, p_plan, w.plan, 0, 'paid', now(), p_admin_id);
  update public.weddings set plan = p_plan where id = w.id;
  update public.orders set status = 'cancelled', closed_at = now()
    where wedding_id = w.id and status = 'pending' and public.plan_rank(plan) <= public.plan_rank(p_plan);
  return 'ok';
end $$;

-- Gói Làm hộ: chuyển thiệp quản trị đã dựng sang tài khoản của khách, kèm gói. Đám cưới trống của khách được bỏ đi;
-- khách đã tự xuất bản thiệp thì thiệp đó vẫn còn, ở gói miễn phí.
-- Kết quả: 'ok', 'not_found', 'closed'. `removed` là đám cưới trống vừa bỏ, để máy chủ dọn ảnh.
create function public.hand_over(p_order_id uuid, p_admin_id uuid, p_wedding_id uuid) returns table (status text, removed uuid)
language plpgsql security invoker set search_path = '' as $$
declare
  o public.orders;
  mine public.weddings;
  theirs public.weddings;
begin
  perform 1 from public.weddings w where w.id = p_wedding_id or w.id = (select x.wedding_id from public.orders x where x.id = p_order_id) order by w.id for update;
  select * into o from public.orders x where x.id = p_order_id for update;
  select * into mine from public.weddings w where w.id = p_wedding_id and w.owner_id = p_admin_id and w.revision > 0;
  if o.id is null or mine.id is null or o.owner_id is null then return query select 'not_found', null::uuid; return; end if;
  if o.status <> 'paid' or o.plan <> 'assisted' or o.handed_over_at is not null then return query select 'closed', null::uuid; return; end if;
  select * into theirs from public.weddings w where w.id = o.wedding_id;

  update public.weddings w set owner_id = o.owner_id, plan = 'assisted', updated_at = now() where w.id = mine.id;
  if theirs.id is not null and theirs.id <> mine.id then
    -- Đơn cũ của khách đi theo thiệp mới, để thu hồi hay đối chiếu vẫn đúng.
    update public.orders x set wedding_id = mine.id where x.wedding_id = theirs.id;
    if theirs.revision = 0 then
      delete from public.weddings w where w.id = theirs.id;
    else
      update public.weddings w set plan = 'free', hide_credit = false where w.id = theirs.id;
      theirs.id := null;
    end if;
  else
    theirs.id := null;
    update public.orders x set wedding_id = mine.id where x.id = o.id;
  end if;
  update public.orders x set handed_over_at = now() where x.id = o.id;
  return query select 'ok', theirs.id;
end $$;

-- Số liệu cho trang quản trị. Tháng tính theo giờ Việt Nam.
create function public.billing_totals() returns table (waiting bigint, month_amount bigint, month_orders bigint, total_amount bigint)
language sql stable security invoker set search_path = '' as $$
  select
    count(*) filter (where status = 'reported'),
    coalesce(sum(amount) filter (where status = 'paid' and closed_at >= date_trunc('month', now(), 'Asia/Ho_Chi_Minh')), 0),
    count(*) filter (where status = 'paid' and amount > 0 and closed_at >= date_trunc('month', now(), 'Asia/Ho_Chi_Minh')),
    coalesce(sum(amount) filter (where status = 'paid'), 0)
  from public.orders
$$;

revoke all on function public.plan_rank, public.create_order, public.settle_order, public.refund_order, public.grant_plan, public.hand_over, public.billing_totals from public, anon, authenticated;
grant execute on function public.plan_rank, public.create_order, public.settle_order, public.refund_order, public.grant_plan, public.hand_over, public.billing_totals to service_role;
