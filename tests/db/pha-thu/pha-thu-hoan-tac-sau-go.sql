-- Bản phá của hàng 18c (tests/db/go-thanh-vien-pha.db.test.ts): hoàn tác không hỏi người cũ đã gỡ chưa.
create or replace function app.member_hand_over_undo(p_handover uuid)
  returns table (status text, restored_listings integer, restored_contacts integer, kept integer)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company  uuid := app.current_company_id();
  v_caller   uuid := identity.session_user_id();
  v_h        public.member_handovers;
  v_from     public.company_members;
  v_listings integer;
  v_contacts integer;
  v_total    integer;
begin
  if v_company is null then
    return query select 'forbidden'::text, 0, 0, 0;
    return;
  end if;
  if app.allowed('undoHandover') is distinct from 'company' then
    return query select 'forbidden'::text, 0, 0, 0;
    return;
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('undoHandover') is distinct from 'company' then
    return query select 'forbidden'::text, 0, 0, 0;
    return;
  end if;
  select * into v_h from public.member_handovers h where h.id = p_handover and h.company_id = v_company for update;
  if not found then
    return query select 'not-handed-over'::text, 0, 0, 0;
    return;
  end if;
  if v_h.undone_at is not null then
    return query select 'ok'::text, 0, 0, 0;
    return;
  end if;
  select * into v_from from public.company_members m where m.company_id = v_company and m.user_id = v_h.from_user;

  with back as (
    update public.listings l
       set list_agent_user_id = v_from.user_id, list_agent_full_name = v_from.name, version = l.version + 1,
           updated_at = now()
      from public.member_handover_items i
     where i.handover_id = v_h.id and i.listing_id = l.id and l.company_id = v_company
       and l.list_agent_user_id = v_h.listings_to and l.removed_at is null
    returning i.id)
  update public.member_handover_items i set undo_result = 'restored' from back where back.id = i.id;
  get diagnostics v_listings = row_count;

  with back as (
    update public.contacts c
       set owner_member = v_from.user_id, version = c.version + 1
      from public.member_handover_items i
     where i.handover_id = v_h.id and i.contact_id = c.id and c.company_id = v_company
       and c.owner_member = v_h.contacts_to and c.removed_at is null and c.merged_into is null
    returning i.id)
  update public.member_handover_items i set undo_result = 'restored' from back where back.id = i.id;
  get diagnostics v_contacts = row_count;

  update public.member_handover_items i set undo_result = 'kept'
   where i.handover_id = v_h.id and i.undo_result is null;
  get diagnostics v_total = row_count;

  update public.member_handovers h
     set undone_at = now(), undone_by = v_caller, restored_listings = v_listings, restored_contacts = v_contacts,
         kept = v_total
   where h.id = v_h.id;
  return query select 'ok'::text, v_listings, v_contacts, v_total;
end $$;
