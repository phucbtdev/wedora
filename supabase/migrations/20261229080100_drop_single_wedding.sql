-- Bỏ giới hạn cứng một đám cưới mỗi tài khoản; từ đây giới hạn nằm trong open_wedding.
-- Tách khỏi file trước để chạy sau khi website bản mới đã lên, vì bản cũ còn dựa vào ràng buộc này.
alter table public.weddings drop constraint weddings_owner_id_key;
create index weddings_owner_id_idx on public.weddings (owner_id, updated_at desc);
