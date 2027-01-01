-- Tự xác nhận tiền qua SePay: SePay báo mỗi lần tiền vào, máy chủ Wedora xác minh chữ ký rồi gọi `receive_transfer`.

create table public.sepay_settings (
  only_row boolean primary key default true check (only_row),
  enabled boolean not null default false,
  -- Khoá để xác minh chữ ký. Nằm ở đây để quản trị tự đổi được; chỉ khoá bí mật của Supabase đọc được bảng này.
  secret text check (length(secret) between 16 and 500),
  last_seen_at timestamptz,
  check (not enabled or secret is not null)
);

create table public.bank_transfers (
  -- Mã giao dịch của SePay. SePay gửi lại cùng mã này khi chưa nhận được trả lời.
  id text primary key check (length(id) between 1 and 64),
  amount integer not null check (amount > 0),
  content text not null check (length(content) <= 500),
  order_id uuid references public.orders (id) on delete set null,
  -- opened: đúng tiền, đã mở gói. over: dư tiền, đã mở gói. short: thiếu tiền. off: lúc đó đang tắt tự mở gói.
  -- closed: đơn đã xử lý xong từ trước. gone: thiệp đã bị xoá. unmatched: không rõ của đơn nào.
  result text not null check (result in ('opened', 'over', 'short', 'off', 'closed', 'gone', 'unmatched')),
  created_at timestamptz not null default now(),
  -- Quản trị đã xem và xử lý những khoản không tự khớp được.
  reviewed_at timestamptz
);
create index bank_transfers_created_idx on public.bank_transfers (created_at desc);
create index bank_transfers_order_idx on public.bank_transfers (order_id);
create index bank_transfers_review_idx on public.bank_transfers (created_at) where result <> 'opened' and reviewed_at is null;

-- Không có chính sách nào: chỉ máy chủ Wedora đọc và ghi bằng khoá bí mật.
alter table public.sepay_settings enable row level security;
alter table public.bank_transfers enable row level security;
revoke all on public.sepay_settings, public.bank_transfers from anon, authenticated;
grant select, insert, update, delete on public.sepay_settings, public.bank_transfers to service_role;

-- Nhận một khoản tiền vào. Gọi lại nhiều lần với cùng mã vẫn ra một kết quả.
-- Trả về `result` ở trên, hoặc 'ignored' khi khoản tiền không liên quan tới Wedora: không lưu lại, vì đó là tiền riêng của chủ tài khoản.
create function public.receive_transfer(p_id text, p_amount integer, p_content text, p_codes text[]) returns text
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
    -- Khoá đám cưới trước rồi mới tới đơn, cùng thứ tự với `settle_order`.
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
revoke all on function public.receive_transfer from public, anon, authenticated;
grant execute on function public.receive_transfer to service_role;
