-- Quản trị sửa được cả tên, câu giới thiệu, giới hạn và quyền lợi của từng gói, kể cả gói miễn phí.
-- Cột trống nghĩa là dùng giá trị mặc định trong code (`lib/plans.ts`).
alter table public.plan_settings
  drop constraint plan_settings_plan_id_check,
  drop constraint plan_settings_price_check,
  add constraint plan_settings_plan_id_check check (plan_id in ('free', 'full', 'assisted')),
  add constraint plan_settings_price_check check (case when plan_id = 'free' then price = 0 and is_open else price between 1000 and 100000000 end),
  add column name text check (length(name) between 1 and 20),
  add column note text check (length(note) <= 100),
  add column photos integer check (photos between 1 and 50),
  add column guests integer check (guests between 1 and 1000),
  add column months integer check (months between 1 and 120),
  add column perks text[] check (cardinality(perks) <= 8);
