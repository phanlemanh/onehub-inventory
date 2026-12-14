-- Bản phá của hàng 18a (tests/db/khoa-ban-giao.db.test.ts): app.session_read bỏ điều kiện locked_at.
create or replace function app.session_read(p_token_hash text, p_ttl_sec integer, p_refresh_after_sec integer)
  returns table (user_id uuid, email text, name text, company_id uuid, company_name text, company_count integer,
                 expires_at timestamptz)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_s identity.sessions;
begin
  select * into v_s from identity.sessions s where s.token_hash = p_token_hash for update;
  if not found then
    return;
  end if;
  if v_s.expires_at <= now() then
    delete from identity.sessions s where s.token_hash = p_token_hash;
    return;
  end if;
  if v_s.company_id is not null and not exists (
       select 1 from public.company_members m
        where m.company_id = v_s.company_id and m.user_id = v_s.user_id) then
    update identity.sessions s set company_id = null where s.token_hash = p_token_hash;
    v_s.company_id := null;
  end if;
  if v_s.refreshed_at < now() - make_interval(secs => p_refresh_after_sec) then
    update identity.sessions s set expires_at = now() + make_interval(secs => p_ttl_sec), refreshed_at = now()
     where s.token_hash = p_token_hash
    returning s.expires_at into v_s.expires_at;
  end if;
  return query
    select u.id, u.email, u.name, v_s.company_id, c.name,
           (select count(*)::integer from public.company_members m where m.user_id = u.id),
           v_s.expires_at
      from identity.users u
      left join public.companies c on c.id = v_s.company_id
     where u.id = v_s.user_id;
end $$;
