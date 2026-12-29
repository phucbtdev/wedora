-- Tài khoản quản trị tạo được nhiều đám cưới; tài khoản thường vẫn một.
-- Máy chủ Wedora quyết định ai không giới hạn (p_unlimited) sau khi đọc app_metadata.

-- Trả về đám cưới để ghi tiếp: đám cưới chưa xuất bản đang dở nếu có, không thì tạo mới.
-- Tài khoản thường đã có đám cưới thì luôn nhận lại đúng đám cưới đó.
create function public.open_wedding(p_owner_id uuid, p_unlimited boolean) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  found_id uuid;
begin
  -- Khoá theo tài khoản, để hai lần bấm cùng lúc không tạo thành hai đám cưới.
  perform pg_advisory_xact_lock(hashtextextended(p_owner_id::text, 0));
  select id into found_id from public.weddings
    where owner_id = p_owner_id and (revision = 0 or not p_unlimited)
    order by revision = 0, updated_at desc nulls last limit 1;
  if found_id is null then
    insert into public.weddings (owner_id) values (p_owner_id) returning id into found_id;
  end if;
  return found_id;
end $$;

revoke all on function public.open_wedding from public, anon, authenticated;
grant execute on function public.open_wedding to service_role;

-- Thêm p_wedding_id. Để trống thì lấy đám cưới mới nhất của tài khoản, để bản website cũ vẫn chạy trong lúc triển khai.
drop function public.publish_invitation(uuid, integer, text, text, jsonb);
create function public.publish_invitation(
  p_owner_id uuid, p_base_revision integer, p_slug text, p_template_id text, p_content jsonb, p_wedding_id uuid default null
) returns table (status text, revision integer)
language plpgsql security invoker set search_path = '' as $$
declare
  w public.weddings;
  slug_owner uuid;
begin
  select * into w from public.weddings t
    where t.owner_id = p_owner_id and (p_wedding_id is null or t.id = p_wedding_id)
    order by t.updated_at desc nulls last limit 1 for update;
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
