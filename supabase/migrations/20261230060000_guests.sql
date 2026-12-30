-- Danh sách khách và link riêng từng khách. Mọi thao tác đi qua máy chủ Wedora.

create table public.guests (
  -- Trình duyệt của cặp đôi tạo sẵn mã, nên gửi lại khi mạng chập chờn không thêm khách hai lần.
  id uuid primary key,
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  -- Mã trong link, máy chủ tạo ngẫu nhiên. Đổi mã là link cũ thành link chung.
  code text not null unique check (code ~ '^[a-z2-9]{12}$'),
  name text not null check (length(name) between 1 and 80),
  -- Cách gọi trên thiệp, trống thì dùng tên.
  salutation text not null default '' check (length(salutation) <= 80),
  side text not null check (side in ('groom', 'bride')),
  max_party smallint not null check (max_party between 1 and 20),
  -- Chỉ cặp đôi thấy, không bao giờ lên thiệp.
  note text not null default '' check (length(note) <= 300),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  -- Xoá mềm để cặp đôi hoàn tác được.
  deleted_at timestamptz,
  unique (id, wedding_id)
);
create index guests_wedding_id_idx on public.guests (wedding_id, created_at desc);

alter table public.guests enable row level security;
revoke all on public.guests from anon, authenticated;
grant select on public.guests to authenticated;
grant select, insert, update, delete on public.guests to service_role;
create policy "Chủ đám cưới xem được danh sách khách" on public.guests
  for select to authenticated using (
    wedding_id in (select id from public.weddings where owner_id = (select auth.uid()))
  );

-- Trống là câu trả lời từ link chung, chưa đối chiếu với danh sách. Khoá ngoại gồm cả wedding_id để không ghép nhầm sang đám cưới khác.
alter table public.rsvps
  add column guest_id uuid,
  add constraint rsvps_guest_fkey foreign key (guest_id, wedding_id) references public.guests (id, wedding_id) on delete set null (guest_id),
  -- Mỗi khách trong danh sách có một câu trả lời.
  add constraint rsvps_guest_id_key unique (guest_id);

-- Tách khỏi submit_rsvp để hai cách trả lời dùng chung một mức giới hạn. Nơi gọi phải khoá đám cưới trước.
create function public.count_rsvp_attempt(p_wedding_id uuid, p_client_hash text) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare
  -- Khung 10 phút. Mức 30 vì nhiều khách dùng chung một địa chỉ mạng di động hoặc Wi-Fi.
  w timestamptz := date_bin('10 minutes', now(), 'epoch');
  n integer;
begin
  delete from public.rsvp_rate_limits where wedding_id = p_wedding_id and window_start < w;
  insert into public.rsvp_rate_limits (wedding_id, client_hash, window_start) values (p_wedding_id, p_client_hash, w)
    on conflict (wedding_id, client_hash, window_start) do update set attempts = public.rsvp_rate_limits.attempts + 1
    returning attempts into n;
  return n <= 30;
end $$;

create or replace function public.submit_rsvp(
  p_wedding_id uuid, p_id uuid, p_client_hash text, p_guest_name text, p_side text,
  p_attending boolean, p_event_ids text[], p_party_size integer, p_note text
) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  saved uuid;
begin
  -- Khoá đám cưới để hai lần gửi cùng lúc không cùng vượt giới hạn.
  perform 1 from public.weddings where id = p_wedding_id for update;
  if not found then return 'not_found'; end if;
  if not public.count_rsvp_attempt(p_wedding_id, p_client_hash) then return 'rate_limited'; end if;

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

-- Câu trả lời của một khách trong danh sách. p_client_hash trống là cặp đôi ghi giúp khách, không tính giới hạn.
-- Kết quả: 'ok', 'rate_limited', 'not_found'.
create function public.submit_guest_rsvp(
  p_wedding_id uuid, p_guest_id uuid, p_client_hash text, p_attending boolean, p_event_ids text[], p_party_size integer, p_note text
) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  g public.guests;
begin
  perform 1 from public.weddings where id = p_wedding_id for update;
  select * into g from public.guests where id = p_guest_id and wedding_id = p_wedding_id and deleted_at is null;
  if not found then return 'not_found'; end if;
  if p_client_hash is not null and not public.count_rsvp_attempt(p_wedding_id, p_client_hash) then return 'rate_limited'; end if;

  insert into public.rsvps (id, wedding_id, guest_id, guest_name, side, attending, event_ids, party_size, note)
    values (gen_random_uuid(), p_wedding_id, g.id, g.name, g.side, p_attending, p_event_ids, p_party_size, p_note)
    on conflict (guest_id) do update set
      attending = excluded.attending, event_ids = excluded.event_ids, party_size = excluded.party_size,
      note = excluded.note, updated_at = now(), deleted_at = null;
  return 'ok';
end $$;

-- Ghép câu trả lời từ link chung với một khách. Kết quả: 'ok', 'answered', 'not_found'.
create function public.match_rsvp(p_wedding_id uuid, p_rsvp_id uuid, p_guest_id uuid) returns text
language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.weddings where id = p_wedding_id for update;
  if not exists (select 1 from public.guests where id = p_guest_id and wedding_id = p_wedding_id and deleted_at is null) then return 'not_found'; end if;
  if exists (select 1 from public.rsvps where guest_id = p_guest_id and id <> p_rsvp_id and deleted_at is null) then return 'answered'; end if;
  -- Câu trả lời cũ đã bị xoá thì nhường chỗ.
  update public.rsvps set guest_id = null where guest_id = p_guest_id and id <> p_rsvp_id;
  update public.rsvps set guest_id = p_guest_id where id = p_rsvp_id and wedding_id = p_wedding_id and deleted_at is null;
  return case when found then 'ok' else 'not_found' end;
end $$;

-- Thêm nhiều khách một lần: đủ chỗ thì thêm hết, không thì không thêm ai. Kết quả: 'ok', 'full', 'not_found'.
create function public.add_guests(p_wedding_id uuid, p_limit integer, p_guests jsonb) returns text
language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.weddings where id = p_wedding_id for update;
  if not found then return 'not_found'; end if;
  -- Khách đã có sẵn là do gửi lại, không tính thêm lần nữa.
  if (select count(*) from public.guests where wedding_id = p_wedding_id and deleted_at is null)
    + (select count(*) from jsonb_to_recordset(p_guests) as g(id uuid) where not exists (select 1 from public.guests x where x.id = g.id)) > p_limit
  then return 'full'; end if;
  insert into public.guests (id, wedding_id, code, name, salutation, side, max_party, note, created_at)
    -- Cách nhau một phần nghìn giây để danh sách giữ đúng thứ tự lúc dán.
    select g.id, p_wedding_id, g.code, g.name, g.salutation, g.side, g.max_party, g.note, now() + g.position * interval '1 millisecond'
    from jsonb_to_recordset(p_guests) as g(id uuid, code text, name text, salutation text, side text, max_party smallint, note text, position integer)
    on conflict (id) do nothing;
  return 'ok';
end $$;

revoke all on function public.count_rsvp_attempt, public.submit_guest_rsvp, public.match_rsvp, public.add_guests from public, anon, authenticated;
grant execute on function public.count_rsvp_attempt, public.submit_guest_rsvp, public.match_rsvp, public.add_guests to service_role;
