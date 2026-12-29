-- Quản trị đổi được gói, ẩn hiện và thứ tự của mẫu thiệp. Hình ảnh, tên và phông của mẫu nằm trong code.
-- Mẫu chưa có dòng nào ở đây thì dùng giá trị mặc định trong code.
create table public.template_settings (
  template_id text primary key check (template_id ~ '^[a-z0-9-]{1,60}$'),
  is_visible boolean not null,
  is_free boolean not null,
  position integer not null,
  updated_at timestamptz not null default now()
);

-- Không có chính sách nào: chỉ máy chủ Wedora đọc và ghi bằng khoá bí mật.
alter table public.template_settings enable row level security;
revoke all on public.template_settings from anon, authenticated;
grant select, insert, update, delete on public.template_settings to service_role;
