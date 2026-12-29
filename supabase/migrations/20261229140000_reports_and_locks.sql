-- Khoá thiệp vi phạm và nhận báo cáo của khách.

-- Tách khỏi is_visible: cặp đôi tự ẩn hiện được, còn khoá thì chỉ quản trị mở.
alter table public.weddings
  add column locked_at timestamptz,
  add column locked_reason text check (length(locked_reason) between 1 and 40),
  add constraint lock_has_reason check ((locked_at is null) = (locked_reason is null));

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  reason text not null check (length(reason) between 1 and 40),
  note text not null default '' check (length(note) <= 500),
  -- Chỉ lưu mã băm để chặn gửi hàng loạt, không lưu địa chỉ IP.
  client_hash text not null,
  created_at timestamptz not null default now(),
  -- Có giờ là quản trị đã xem và xử lý.
  resolved_at timestamptz
);
create index reports_wedding_id_idx on public.reports (wedding_id, created_at desc);
create index reports_client_hash_idx on public.reports (client_hash, created_at desc);

-- Cố ý không có chính sách nào: chủ thiệp không được biết ai đã báo cáo mình.
alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;
grant select, insert, update, delete on public.reports to service_role;

-- Kết quả: 'ok', 'rate_limited', 'not_found'.
create function public.submit_report(p_wedding_id uuid, p_client_hash text, p_reason text, p_note text) returns text
language plpgsql security invoker set search_path = '' as $$
begin
  -- Khoá theo nơi gửi, để nhiều lần gửi cùng lúc không cùng vượt giới hạn.
  perform pg_advisory_xact_lock(hashtextextended('report:' || p_client_hash, 0));
  if not exists (select 1 from public.weddings where id = p_wedding_id) then return 'not_found'; end if;
  if (select count(*) from public.reports where client_hash = p_client_hash and created_at > now() - interval '1 day') >= 10 then
    return 'rate_limited';
  end if;
  -- Đã có đủ nhiều báo cáo chờ xem thì không cần ghi thêm.
  if (select count(*) from public.reports where wedding_id = p_wedding_id and resolved_at is null) < 100 then
    insert into public.reports (wedding_id, reason, note, client_hash) values (p_wedding_id, p_reason, p_note, p_client_hash);
  end if;
  return 'ok';
end $$;

revoke all on function public.submit_report from public, anon, authenticated;
grant execute on function public.submit_report to service_role;
