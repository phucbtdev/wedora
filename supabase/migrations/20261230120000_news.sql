-- Báo cho cặp đôi biết có bao nhiêu câu trả lời và lời chúc họ chưa xem.

-- Lúc khách gửi hoặc sửa. Trống khi cặp đôi ghi giúp khách: việc họ tự làm thì không báo lại.
alter table public.rsvps add column sent_at timestamptz default now();
update public.rsvps set sent_at = updated_at;

-- Đã xem đến đâu. Mọi thứ có trước thay đổi này coi như đã xem.
alter table public.weddings
  add column answers_seen_at timestamptz not null default now(),
  add column wishes_seen_at timestamptz not null default now();

-- Hai hàm dưới giữ nguyên như trước, chỉ ghi thêm sent_at.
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
      party_size = excluded.party_size, note = excluded.note, updated_at = now(), sent_at = now(), deleted_at = null
      where public.rsvps.wedding_id = excluded.wedding_id
    returning id into saved;
  return case when saved is null then 'not_found' else 'ok' end;
end $$;

create or replace function public.submit_guest_rsvp(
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

  insert into public.rsvps (id, wedding_id, guest_id, guest_name, side, attending, event_ids, party_size, note, sent_at)
    values (gen_random_uuid(), p_wedding_id, g.id, g.name, g.side, p_attending, p_event_ids, p_party_size, p_note, case when p_client_hash is not null then now() end)
    on conflict (guest_id) do update set
      attending = excluded.attending, event_ids = excluded.event_ids, party_size = excluded.party_size,
      note = excluded.note, updated_at = now(), sent_at = excluded.sent_at, deleted_at = null;
  return 'ok';
end $$;

-- Chỉ trả về đám cưới có thứ chưa xem, và chỉ trả về số lượng.
create function public.wedding_news(p_owner_id uuid) returns table (wedding_id uuid, answers integer, wishes integer)
language sql stable security invoker set search_path = '' as $$
  select * from (
    select w.id,
      (select count(*)::integer from public.rsvps r where r.wedding_id = w.id and r.deleted_at is null and r.sent_at > w.answers_seen_at) as answers,
      (select count(*)::integer from public.wishes x where x.wedding_id = w.id and x.deleted_at is null and x.created_at > w.wishes_seen_at) as wishes
    from public.weddings w where w.owner_id = p_owner_id and w.revision > 0
  ) n where n.answers + n.wishes > 0;
$$;

revoke all on function public.wedding_news from public, anon, authenticated;
grant execute on function public.wedding_news to service_role;
