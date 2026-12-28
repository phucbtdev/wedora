-- Xuất bản thiệp. Mọi thao tác ghi đi qua máy chủ Wedora bằng khoá bí mật (service_role),
-- để không ai gọi thẳng cơ sở dữ liệu mà bỏ qua bước kiểm tra nội dung và gói sử dụng.

create table public.weddings (
  id uuid primary key default gen_random_uuid(),
  -- Bản đầu: mỗi tài khoản một đám cưới.
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  -- Tăng mỗi lần xuất bản; 0 là chưa xuất bản. Dùng để phát hiện sửa từ hai máy.
  revision integer not null default 0,
  slug text,
  template_id text,
  content jsonb,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  updated_at timestamptz,
  constraint published_is_complete check (
    revision = 0 or (slug is not null and template_id is not null and content is not null)
  )
);

-- Giữ mọi đường link từng dùng, để link đã gửi cho khách vẫn mở được sau khi đổi.
create table public.wedding_slugs (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 3 and 60),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index wedding_slugs_wedding_id_idx on public.wedding_slugs (wedding_id);

alter table public.weddings enable row level security;
alter table public.wedding_slugs enable row level security;

revoke all on public.weddings, public.wedding_slugs from anon, authenticated;
grant select on public.weddings, public.wedding_slugs to authenticated;
grant select, insert, update, delete on public.weddings, public.wedding_slugs to service_role;

create policy "Chủ đám cưới xem được đám cưới của mình" on public.weddings
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Chủ đám cưới xem được link của mình" on public.wedding_slugs
  for select to authenticated using (
    wedding_id in (select id from public.weddings where owner_id = (select auth.uid()))
  );

-- Kết quả: 'ok', 'conflict' (đã có bản mới hơn), 'slug_taken', 'too_many_slugs', 'not_found'.
create function public.publish_invitation(
  p_owner_id uuid, p_base_revision integer, p_slug text, p_template_id text, p_content jsonb
) returns table (status text, revision integer)
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
  slug_owner uuid;
begin
  select * into w from public.weddings where owner_id = p_owner_id for update;
  if not found then return query select 'not_found', 0; return; end if;
  if w.revision <> p_base_revision then return query select 'conflict', w.revision; return; end if;

  insert into public.wedding_slugs (slug, wedding_id) values (p_slug, w.id) on conflict (slug) do nothing;
  select s.wedding_id into slug_owner from public.wedding_slugs s where s.slug = p_slug;
  if slug_owner is distinct from w.id then return query select 'slug_taken', w.revision; return; end if;
  if (select count(*) from public.wedding_slugs s where s.wedding_id = w.id) > 10 then
    delete from public.wedding_slugs s where s.slug = p_slug;
    return query select 'too_many_slugs', w.revision; return;
  end if;

  update public.weddings t
    set revision = w.revision + 1, slug = p_slug, template_id = p_template_id, content = p_content,
        is_visible = true, published_at = coalesce(t.published_at, now()), updated_at = now()
    where t.id = w.id;
  return query select 'ok', w.revision + 1;
end $$;

revoke all on function public.publish_invitation from public, anon, authenticated;
grant execute on function public.publish_invitation to service_role;

-- Ảnh trên thiệp ai có link cũng xem được; đường dẫn ngẫu nhiên. Tải lên chỉ bằng link ký sẵn từ máy chủ.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 2097152, array['image/jpeg']);
