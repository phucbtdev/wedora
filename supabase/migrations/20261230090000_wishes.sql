-- Lời chúc của khách trên thiệp. Khách không có tài khoản, nên mọi thao tác đi qua máy chủ Wedora.

create table public.wishes (
  -- Máy của khách tạo sẵn mã, nên gửi lại khi mạng chập chờn không thành hai lời chúc.
  id uuid primary key,
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  author text not null check (length(author) between 1 and 80),
  message text not null check (length(message) between 1 and 500),
  created_at timestamptz not null default now(),
  -- Trống là chưa hiện trên thiệp.
  approved_at timestamptz,
  -- Xoá mềm để cặp đôi hoàn tác được.
  deleted_at timestamptz
);
create index wishes_wedding_id_idx on public.wishes (wedding_id, created_at desc);

-- Mặc định cặp đôi duyệt từng lời. Bật lên thì lời chúc mới hiện ngay.
alter table public.weddings add column wishes_auto boolean not null default false;

alter table public.wishes enable row level security;
revoke all on public.wishes from anon, authenticated;
grant select on public.wishes to authenticated;
grant select, insert, update, delete on public.wishes to service_role;
create policy "Chủ đám cưới xem được lời chúc" on public.wishes
  for select to authenticated using (
    wedding_id in (select id from public.weddings where owner_id = (select auth.uid()))
  );

-- Kết quả: 'shown' (hiện ngay), 'waiting' (chờ duyệt), 'rate_limited', 'full', 'not_found'.
create function public.submit_wish(p_wedding_id uuid, p_id uuid, p_client_hash text, p_author text, p_message text) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  auto boolean;
  saved public.wishes;
begin
  -- Khoá đám cưới để hai lần gửi cùng lúc không cùng vượt giới hạn.
  select wishes_auto into auto from public.weddings where id = p_wedding_id for update;
  if not found then return 'not_found'; end if;
  -- Mã băm của lời chúc khác mã băm của câu trả lời, nên hai việc đếm riêng dù chung bảng.
  if not public.count_rsvp_attempt(p_wedding_id, p_client_hash) then return 'rate_limited'; end if;

  select * into saved from public.wishes where id = p_id;
  if not found then
    if (select count(*) from public.wishes where wedding_id = p_wedding_id) >= 2000 then return 'full'; end if;
    insert into public.wishes (id, wedding_id, author, message, approved_at)
      values (p_id, p_wedding_id, p_author, p_message, case when auto then now() end)
      returning * into saved;
  end if;
  if saved.wedding_id <> p_wedding_id then return 'not_found'; end if;
  return case when saved.approved_at is null then 'waiting' else 'shown' end;
end $$;

revoke all on function public.submit_wish from public, anon, authenticated;
grant execute on function public.submit_wish to service_role;
