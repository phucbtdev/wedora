-- Xác nhận tham dự. Khách không có tài khoản, nên mọi thao tác đi qua máy chủ Wedora.

create table public.rsvps (
  -- Mã ngẫu nhiên do máy của khách tạo và giữ: ai có mã thì sửa được câu trả lời,
  -- và gửi lại khi mạng chập chờn không tạo thành hai câu trả lời.
  id uuid primary key,
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  guest_name text not null check (length(guest_name) between 1 and 80),
  side text not null check (side in ('groom', 'bride')),
  attending boolean not null,
  event_ids text[] not null default '{}',
  party_size smallint not null check (party_size between 0 and 20),
  note text not null default '' check (length(note) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Xoá mềm để cặp đôi hoàn tác được.
  deleted_at timestamptz,
  constraint attending_has_events check (attending = (cardinality(event_ids) > 0) and attending = (party_size > 0))
);
create index rsvps_wedding_id_idx on public.rsvps (wedding_id, created_at desc);

-- Đếm số lần gửi để chặn gửi hàng loạt. Chỉ lưu mã băm, không lưu địa chỉ IP.
create table public.rsvp_rate_limits (
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  client_hash text not null,
  window_start timestamptz not null,
  attempts integer not null default 1,
  primary key (wedding_id, client_hash, window_start)
);

alter table public.rsvps enable row level security;
alter table public.rsvp_rate_limits enable row level security;
revoke all on public.rsvps, public.rsvp_rate_limits from anon, authenticated;
grant select on public.rsvps to authenticated;
grant select, insert, update, delete on public.rsvps, public.rsvp_rate_limits to service_role;

create policy "Chủ đám cưới xem được câu trả lời của khách" on public.rsvps
  for select to authenticated using (
    wedding_id in (select id from public.weddings where owner_id = (select auth.uid()))
  );
-- rsvp_rate_limits cố ý không có chính sách nào: ngoài máy chủ, không ai được đọc.

-- Kết quả: 'ok', 'rate_limited', 'full', 'not_found'.
create function public.submit_rsvp(
  p_wedding_id uuid, p_id uuid, p_client_hash text, p_guest_name text, p_side text,
  p_attending boolean, p_event_ids text[], p_party_size integer, p_note text
) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  -- Khung 10 phút. Mức 30 vì nhiều khách dùng chung một địa chỉ mạng di động hoặc Wi-Fi.
  w timestamptz := date_bin('10 minutes', now(), 'epoch');
  n integer;
  saved uuid;
begin
  -- Khoá đám cưới để hai lần gửi cùng lúc không cùng vượt giới hạn.
  perform 1 from public.weddings where id = p_wedding_id for update;
  if not found then return 'not_found'; end if;

  delete from public.rsvp_rate_limits where wedding_id = p_wedding_id and window_start < w;
  insert into public.rsvp_rate_limits (wedding_id, client_hash, window_start) values (p_wedding_id, p_client_hash, w)
    on conflict (wedding_id, client_hash, window_start) do update set attempts = public.rsvp_rate_limits.attempts + 1
    returning attempts into n;
  if n > 30 then return 'rate_limited'; end if;

  if not exists (select 1 from public.rsvps where id = p_id)
    and (select count(*) from public.rsvps where wedding_id = p_wedding_id) >= 2000 then return 'full'; end if;

  insert into public.rsvps (id, wedding_id, guest_name, side, attending, event_ids, party_size, note)
    values (p_id, p_wedding_id, p_guest_name, p_side, p_attending, p_event_ids, p_party_size, p_note)
    on conflict (id) do update set
      guest_name = excluded.guest_name, side = excluded.side, attending = excluded.attending, event_ids = excluded.event_ids,
      party_size = excluded.party_size, note = excluded.note, updated_at = now(), deleted_at = null
      where public.rsvps.wedding_id = excluded.wedding_id
    returning id into saved;
  return case when saved is null then 'not_found' else 'ok' end;
end $$;

revoke all on function public.submit_rsvp from public, anon, authenticated;
grant execute on function public.submit_rsvp to service_role;
