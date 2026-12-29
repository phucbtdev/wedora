-- Trang Các cặp đôi. Để trống là không hiện; chỉ có giờ khi chính cặp đôi bật.
-- Lưu giờ thay cho đúng/sai để xếp cặp mới bật lên đầu.
alter table public.weddings add column listed_at timestamptz;

create index weddings_listed_at_idx on public.weddings (listed_at desc) where listed_at is not null;
