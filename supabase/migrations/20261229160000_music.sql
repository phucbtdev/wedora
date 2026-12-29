-- Kho nhạc nền do quản trị quản lý, và bản nhạc đi theo từng mẫu.
create table public.music_tracks (
  -- Bản có sẵn trong code dùng mã chữ (file ở public/nhac); bản tải lên dùng mã ngẫu nhiên (file trong kho "music").
  id text primary key check (id ~ '^[a-z0-9-]{1,60}$' and id not in ('auto', 'off')),
  name text not null check (length(name) between 1 and 40),
  note text not null default '' check (length(note) <= 80),
  -- Nguồn và quyền sử dụng, bắt buộc để sau này còn chứng minh được.
  source text not null check (length(source) between 1 and 300),
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.music_tracks (id, name, note, source, created_at) values
  ('tram-nam', 'Trăm năm', 'Đàn gảy và sáo, âm hưởng Á Đông', 'Wedora tự soạn, bộ tiếng Fluid R3 giấy phép MIT', '2026-12-28 00:00:01+00'),
  ('dem-tiec', 'Đêm tiệc', 'Piano chậm, ấm', 'Wedora tự soạn, bộ tiếng Fluid R3 giấy phép MIT', '2026-12-28 00:00:02+00'),
  ('nang-som', 'Nắng sớm', 'Guitar và chuông, tươi sáng', 'Wedora tự soạn, bộ tiếng Fluid R3 giấy phép MIT', '2026-12-28 00:00:03+00');

-- Mẫu chưa có dòng nào thì dùng bản nhạc ghi trong code. Đang gắn với mẫu thì không xoá được bản nhạc.
create table public.template_music (
  template_id text primary key check (template_id ~ '^[a-z0-9-]{1,60}$'),
  track_id text not null references public.music_tracks (id) on delete restrict
);

-- Không có chính sách nào: chỉ máy chủ Wedora đọc và ghi bằng khoá bí mật.
alter table public.music_tracks enable row level security;
alter table public.template_music enable row level security;
revoke all on public.music_tracks, public.template_music from anon, authenticated;
grant select, insert, update, delete on public.music_tracks, public.template_music to service_role;

-- 5 MB: khách nghe bằng 4G. Tải lên chỉ bằng link ký sẵn từ máy chủ.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('music', 'music', true, 5242880, array['audio/mpeg']);
