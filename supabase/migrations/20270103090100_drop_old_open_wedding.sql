-- Tách khỏi file trước để chạy sau khi website bản mới đã lên, vì bản cũ còn gọi hàm này.
drop function public.open_wedding(uuid, boolean);
