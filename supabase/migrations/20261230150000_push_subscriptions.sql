-- Máy nào của cặp đôi đang bật thông báo. Mỗi dòng là một trình duyệt trên một máy.
create table public.push_subscriptions (
  -- Địa chỉ do Google, Apple, Mozilla hoặc Microsoft cấp. Ai biết địa chỉ này cũng chưa gửi được, vì phải có chữ ký của Wedora.
  endpoint text primary key check (length(endpoint) <= 1000),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_id_idx on public.push_subscriptions (user_id, created_at desc);

-- Thuộc về tài khoản chứ không thuộc một đám cưới. Cố ý không có chính sách nào: ngoài máy chủ, không ai được đọc.
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
grant select, insert, update, delete on public.push_subscriptions to service_role;
