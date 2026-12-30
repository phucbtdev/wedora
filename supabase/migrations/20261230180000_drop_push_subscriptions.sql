-- Bỏ chức năng thông báo đẩy. Bảng chỉ chứa địa chỉ các máy đã bật thông báo, không phần nào khác dùng tới.
drop table if exists public.push_subscriptions;
