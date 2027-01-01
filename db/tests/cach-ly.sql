-- Company isolation suite (SP-1): 34 SQL cases (14 of row 7, 5 of row 7a, 1 of row 7b, 1 of row 7e, 1 of row 19, 1 of row 10, 3 of row 11, 2 of row 3h, 1 of row 12, 3 of row 13, 2 of row 13a) and the later ones each name their row, run by db/scripts/cach-ly.sh on a scratch database that has the
-- migrations applied. Each case builds companies A and B as the table owner inside one transaction, switches to the
-- API role with the door's own statements (src/modules/identity/with-company.ts), checks reads and writes, and
-- rolls back. A passing case prints `ok <case>`; a failing one raises `HỎNG <case>: <table or reason>`.
-- Runs without ON_ERROR_STOP so every case runs even when one fails. Sample data only: [Sàn A], [Sàn B], [Tên].
-- Company A = 00000000-0000-4000-8000-00000000000a, company B = 00000000-0000-4000-8000-00000000000b.

set client_min_messages = notice;

-- The door's statement that sets user and company, verbatim (a unit test checks this line against the door).
prepare dat_san(text, text) as select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true);

-- Two companies; A has its own agreement, B has a private one and a partnership opened with A.
create function pg_temp.dung_hai_san() returns void language sql as $f$
  insert into companies (id, name) values
    ('00000000-0000-4000-8000-00000000000a', '[Sàn A]'),
    ('00000000-0000-4000-8000-00000000000b', '[Sàn B]');
  insert into agreements (company_id, kind, direction, counterparty, counterparty_company_id, data_classes,
                          valid_from, approved_by) values
    ('00000000-0000-4000-8000-00000000000a', 'catalog_source', 'inbound', 'nguồn mẫu', null,
     '{catalog}', now(), '[Tên]'),
    ('00000000-0000-4000-8000-00000000000b', 'listing_channel', 'outbound', 'kênh mẫu', null,
     '{shareable_listing}', now(), '[Tên]'),
    ('00000000-0000-4000-8000-00000000000b', 'company_partnership', 'outbound', '[Sàn A]',
     '00000000-0000-4000-8000-00000000000a', '{shareable_listing}', now(), '[Tên]');
$f$;

-- A's company admin (row 9a): since the permission table, only a person whose roles allow manageAgreements writes
-- agreements. Write cases run as this person, so what refuses a write to B is the company rule, not the role rule.
create function pg_temp.them_quan_tri_a() returns void language sql as $f$
  insert into identity.users (id, email, name)
    values ('00000000-0000-4000-8000-0000000000a1', 'quan-tri-a@example.test', '[Tên]');
  insert into company_members (company_id, user_id, name, roles)
    values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a1', '[Tên]', '{CompanyAdmin}');
$f$;

-- Under the API role, neither table shows any row.
create function pg_temp.khong_thay_gi(ca text) returns void language plpgsql as $f$
declare n bigint;
begin
  if current_user <> 'quy_hang_app' then
    raise exception 'HỎNG %: đang chạy bằng vai %', ca, current_user;
  end if;
  select count(*) into n from companies;
  if n <> 0 then raise exception 'HỎNG %: companies (% dòng)', ca, n; end if;
  select count(*) into n from agreements;
  if n <> 0 then raise exception 'HỎNG %: agreements (% dòng)', ca, n; end if;
end $f$;

-- The statement must fail with an error whose message contains `mau`; any other outcome fails the case.
create function pg_temp.phai_loi(ca text, cau text, mau text) returns void language plpgsql as $f$
begin
  begin
    execute cau;
  exception when others then
    if position(mau in sqlerrm) > 0 then return; end if;
    raise exception 'HỎNG %: lỗi khác — %', ca, sqlerrm;
  end;
  raise exception 'HỎNG %: câu chạy được — %', ca, cau;
end $f$;

-- Allowed policy shapes (allow-list, not a search for bad shapes). A policy expression of a company table must be
-- exactly the standard form `(<company column> = app.current_company_id())` as Postgres prints it, or a named read
-- exception listed here. Write policies (INSERT, UPDATE, DELETE, ALL) have no exception. Anything else fails, so a new
-- shape needs a deliberate line in this list.
create temp table luat_cho_phep (bang name not null, luat name not null, bieu_thuc text not null);
insert into luat_cho_phep values
  -- 001_nen_cong_ty.sql: the company on the other side of a partnership may read the agreement.
  ('agreements', 'agreements_read',
   '((company_id = app.current_company_id()) OR (counterparty_company_id = app.current_company_id()))');

-- Restrictive policies (row 9a, permission table): Postgres ANDs them with the company policies above, so they can only
-- take rows away, never add any. Still a written list: each one asks the permission table (app.allowed) and nothing
-- else, and the company policy of the same command must still be there (case 13 checks that).
create temp table luat_thu_hep (bang name not null, luat name not null, bieu_thuc text not null);
insert into luat_thu_hep values
  -- 006_bang_quyen_theo_vai.sql: one's own row, or every row of the company when listMembers allows it.
  ('company_members', 'company_members_by_permission',
   '(((user_id)::text = current_setting(''app.user_id''::text, true)) OR (( SELECT app.allowed(''listMembers''::text) AS allowed) = ''company''::text))'),
  -- 006_bang_quyen_theo_vai.sql: only manageAgreements adds or changes an agreement.
  ('agreements', 'agreements_insert_by_permission', '(( SELECT app.allowed(''manageAgreements''::text) AS allowed) = ''company''::text)'),
  ('agreements', 'agreements_update_by_permission', '(( SELECT app.allowed(''manageAgreements''::text) AS allowed) = ''company''::text)'),
  -- 007_danh_muc_nhu_invest.sql (hàng 7d): only manageCompanyCodes adds or changes a company's own codes.
  ('company_catalog_aliases', 'company_catalog_aliases_insert_by_permission',
   '(( SELECT app.allowed(''manageCompanyCodes''::text) AS allowed) = ''company''::text)'),
  ('company_catalog_aliases', 'company_catalog_aliases_update_by_permission',
   '(( SELECT app.allowed(''manageCompanyCodes''::text) AS allowed) = ''company''::text)'),
  -- 009_goc_nhin.sql (hàng 2c): a saved view is touched only by the person who saved it, and only when the permission
  -- table allows the action of that command.
  ('saved_view', 'saved_view_own_read',
   '(((user_id)::text = current_setting(''app.user_id''::text, true)) AND (( SELECT app.allowed(''listSavedViews''::text) AS allowed) IS NOT NULL))'),
  ('saved_view', 'saved_view_own_insert',
   '(((user_id)::text = current_setting(''app.user_id''::text, true)) AND (( SELECT app.allowed(''saveView''::text) AS allowed) IS NOT NULL))'),
  ('saved_view', 'saved_view_own_update',
   '(((user_id)::text = current_setting(''app.user_id''::text, true)) AND (( SELECT app.allowed(''editView''::text) AS allowed) IS NOT NULL))'),
  ('saved_view', 'saved_view_own_delete',
   '(((user_id)::text = current_setting(''app.user_id''::text, true)) AND (( SELECT app.allowed(''removeView''::text) AS allowed) IS NOT NULL))'),
  -- 010_lop_rieng_cua_san.sql (hàng 7e): the company layer is read with readCompanyLayer, added with addCompanyLayer and
  -- changed with the write actions that table uses.
  ('company_labels', 'company_labels_read_by_permission', '(( SELECT app.allowed(''readCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_labels', 'company_labels_insert_by_permission', '(( SELECT app.allowed(''addCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_labels', 'company_labels_update_by_permission',
   '((( SELECT app.allowed(''editCompanyLayer''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''retireCompanyLayer''::text) AS allowed) = ''company''::text))'),
  ('company_fields', 'company_fields_read_by_permission', '(( SELECT app.allowed(''readCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_fields', 'company_fields_insert_by_permission', '(( SELECT app.allowed(''addCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_fields', 'company_fields_update_by_permission',
   '((( SELECT app.allowed(''editCompanyLayer''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''retireCompanyLayer''::text) AS allowed) = ''company''::text))'),
  ('company_value_aliases', 'company_value_aliases_read_by_permission', '(( SELECT app.allowed(''readCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_value_aliases', 'company_value_aliases_insert_by_permission', '(( SELECT app.allowed(''addCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_value_aliases', 'company_value_aliases_update_by_permission',
   '((( SELECT app.allowed(''editCompanyLayer''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''retireCompanyLayer''::text) AS allowed) = ''company''::text))'),
  -- 062_can_cho_hoi_quyen_mot_lan.sql (hàng DT-5a): the same question, asked once for each statement, not for each row.
  ('company_pending_units', 'company_pending_units_read_by_permission',
   '(( SELECT app.allowed(''readCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_pending_units', 'company_pending_units_insert_by_permission', '(( SELECT app.allowed(''addCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_pending_units', 'company_pending_units_update_by_permission',
   '((( SELECT app.allowed(''retireCompanyLayer''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''matchPendingUnits''::text) AS allowed) = ''company''::text))'),
  -- 061_du_an_cho_khop.sql (hàng DT-5): the projects a company made are read with readCompanyLayer and added with
  -- assignPendingUnitProject. 063_du_an_cho_hoi_quyen_mot_lan.sql asks each permission once for each statement.
  -- 070_noi_du_an.sql (hàng DT-11): one is joined to the catalog and taken back with the two link permissions.
  ('company_pending_subdivisions', 'company_pending_subdivisions_read_by_permission',
   '(( SELECT app.allowed(''readCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_pending_subdivisions', 'company_pending_subdivisions_insert_by_permission',
   '(( SELECT app.allowed(''assignPendingUnitProject''::text) AS allowed) = ''company''::text)'),
  ('company_pending_subdivisions', 'company_pending_subdivisions_update_by_permission',
   '((( SELECT app.allowed(''linkPendingSubdivision''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''unlinkPendingSubdivision''::text) AS allowed) = ''company''::text))'),
  ('company_import_templates', 'company_import_templates_read_by_permission', '(( SELECT app.allowed(''readCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_import_templates', 'company_import_templates_insert_by_permission', '(( SELECT app.allowed(''addCompanyLayer''::text) AS allowed) = ''company''::text)'),
  ('company_import_templates', 'company_import_templates_update_by_permission',
   '((( SELECT app.allowed(''editCompanyLayer''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''retireCompanyLayer''::text) AS allowed) = ''company''::text))'),
  -- 012_thue_phi.sql (hàng 19): the fee items are read with readFeeSchedule and written with setFeeSchedule.
  ('company_fee_items', 'company_fee_items_read_by_permission', '(( SELECT app.allowed(''readFeeSchedule''::text) AS allowed) = ''company''::text)'),
  ('company_fee_items', 'company_fee_items_insert_by_permission', '(( SELECT app.allowed(''setFeeSchedule''::text) AS allowed) = ''company''::text)'),
  ('company_fee_items', 'company_fee_items_update_by_permission', '(( SELECT app.allowed(''setFeeSchedule''::text) AS allowed) = ''company''::text)'),
  -- 024_lich_su_muc_thue_phi.sql (hàng 19b): the applied versions are read with readFeeSchedule, added with setFeeSchedule.
  ('company_fee_schedule_versions', 'company_fee_schedule_versions_read_by_permission', '(( SELECT app.allowed(''readFeeSchedule''::text) AS allowed) = ''company''::text)'),
  ('company_fee_schedule_versions', 'company_fee_schedule_versions_insert_by_permission', '(( SELECT app.allowed(''setFeeSchedule''::text) AS allowed) = ''company''::text)'),
  -- 013_bang_can_chao.sql (hàng 10): listings and their unit links are read with viewListings, changed with
  -- updateListing; 015 (hàng 11) replaces the two insert rules below: createListing went live.
  ('listings', 'listings_read_by_permission', '(( SELECT app.allowed(''viewListings''::text) AS allowed) = ''company''::text)'),
  ('listings', 'listings_insert_by_permission',
   '((( SELECT app.allowed(''createListing''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''createListing''::text) AS allowed) = ''own''::text) AND ((list_agent_user_id)::text = current_setting(''app.user_id''::text, true))))'),
  ('listings', 'listings_update_by_permission', '(( SELECT app.allowed(''updateListing''::text) AS allowed) = ''company''::text)'),
  ('listing_units', 'listing_units_read_by_permission', '(( SELECT app.allowed(''viewListings''::text) AS allowed) = ''company''::text)'),
  -- 044_sua_go_xoa_du_lieu.sql (hàng 18b, Hỏi-9): a removed listing leaves every read of the API role.
  ('listings', 'listings_read_not_removed', '(removed_at IS NULL)'),
  -- 019 (hàng 11): own scope links a unit only to a listing the person keeps.
  -- 025_gan_tin_can_cho_sang_can.sql (hàng 12) replaces 019's rule: as before, or updateListing company-wide on a
  -- listing whose pending link was just moved.
  -- 053_gan_can_tra_mot_tin.sql: both link rules ask app.listing_kept_by_me instead of their own EXISTS over listings.
  ('listing_units', 'listing_units_insert_by_permission',
   '((( SELECT app.allowed(''createListing''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''createListing''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id)) OR ((( SELECT app.allowed(''updateListing''::text) AS allowed) = ''company''::text) AND (EXISTS ( SELECT
   FROM listing_pending_units p
  WHERE ((p.listing_id = listing_units.listing_id) AND (p.moved_at IS NOT NULL))))))'),
  ('listing_units', 'listing_units_update_by_permission', '(( SELECT app.allowed(''updateListing''::text) AS allowed) = ''company''::text)'),
  -- 015_nhap_excel.sql (hàng 11): createListing adds a listing (own scope: one the person keeps); a listing is deleted only
  -- when undoImport allows it, it belongs to an import not undone and nobody changed it since (version 1); imports are
  -- read with viewImports, opened with importListings, written further or undone with continueImport or undoImport.
  ('listings', 'listings_delete_by_permission',
   '((import_run_id IS NOT NULL) AND (version = 1) AND (EXISTS ( SELECT
   FROM import_runs r
  WHERE ((r.id = listings.import_run_id) AND (r.status <> ''undone''::text) AND ((( SELECT app.allowed(''undoImport''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''undoImport''::text) AS allowed) = ''own''::text) AND ((r.imported_by)::text = current_setting(''app.user_id''::text, true))))))))'),
  ('listing_pending_units', 'listing_pending_units_read_by_permission',
   '(( SELECT app.allowed(''viewListings''::text) AS allowed) = ''company''::text)'),
  ('listing_pending_units', 'listing_pending_units_insert_by_permission',
   '((( SELECT app.allowed(''createListing''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''createListing''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id)))'),
  ('listing_pending_units', 'listing_pending_units_update_by_permission',
   '(( SELECT app.allowed(''updateListing''::text) AS allowed) = ''company''::text)'),
  ('import_runs', 'import_runs_read_by_permission',
   '(( SELECT app.allowed(''viewImports''::text) AS allowed) = ''company''::text)'),
  ('import_runs', 'import_runs_insert_by_permission',
   '(((imported_by)::text = current_setting(''app.user_id''::text, true)) AND ((( SELECT app.allowed(''importListings''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''importListings''::text) AS allowed) = ''own''::text) AND ((list_agent_user_id)::text = current_setting(''app.user_id''::text, true)))))'),
  ('import_runs', 'import_runs_update_by_permission',
   '((( SELECT app.allowed(''continueImport''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''undoImport''::text) AS allowed) = ''company''::text) OR (((imported_by)::text = current_setting(''app.user_id''::text, true)) AND ((( SELECT app.allowed(''continueImport''::text) AS allowed) = ''own''::text) OR (( SELECT app.allowed(''undoImport''::text) AS allowed) = ''own''::text))))'),
  -- 022_chu_nha_cua_can.sql (hàng 13, so-chu-nha): owners of a listing are read with viewOwnerPhone, added with
  -- addListingOwner (by the person of the session, not removed) and removed with removeListingOwner (a row not yet
  -- removed, and the change is a removal by the person of the session) — company-wide, or own: the listing the person
  -- keeps (app.listing_kept_by_me). A contact is read while it is linked to a listing whose owners the reader may read,
  -- and added by a person allowed to record an owner. A reveal mark is added by the person who reveals, for an owner
  -- not removed that this person may read; nobody reads the marks (no SELECT grant).
  ('listing_owners', 'listing_owners_read_by_permission',
   '((( SELECT app.allowed(''viewOwnerPhone''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''viewOwnerPhone''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id)))'),
  ('listing_owners', 'listing_owners_insert_by_permission',
   '(((created_by)::text = current_setting(''app.user_id''::text, true)) AND (removed_at IS NULL) AND ((( SELECT app.allowed(''addListingOwner''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''addListingOwner''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id))))'),
  ('listing_owners', 'listing_owners_update_by_permission',
   '((removed_at IS NULL) AND ((( SELECT app.allowed(''removeListingOwner''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''removeListingOwner''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id))))'),
  ('listing_owners', 'listing_owners_update_by_permission',
   '((removed_at IS NOT NULL) AND ((removed_by)::text = current_setting(''app.user_id''::text, true)) AND ((( SELECT app.allowed(''removeListingOwner''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''removeListingOwner''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id))))'),
  -- 028_lien_he_tren_luoi.sql (hàng 13a, lien-he-tren-luoi) replaces the two contact rules of 022: a contact is read
  -- with viewContacts, or under row 13's rule; it is added by a person allowed to add a contact or record an owner, who
  -- is its creator and its member in charge; a contact not removed is changed by a person allowed to edit, remove or
  -- merge contacts, and the change names the person of the session (the trigger app.contact_change_guard decides which
  -- action and «own»). A reveal mark of the contacts screen names the person who reveals and a contact whose numbers
  -- app.contact_phones gives that person.
  ('contacts', 'contacts_read_by_permission',
   '((( SELECT app.allowed(''viewContacts''::text) AS allowed) IS NOT NULL) OR ((( SELECT app.allowed(''viewOwnerPhone''::text) AS allowed) IS NOT NULL) AND (EXISTS ( SELECT
   FROM listing_owners o
  WHERE ((o.contact_id = contacts.id) AND (o.removed_at IS NULL))))))'),
  ('contacts', 'contacts_insert_by_permission',
   '(((created_by)::text = current_setting(''app.user_id''::text, true)) AND ((owner_member)::text = current_setting(''app.user_id''::text, true)) AND ((( SELECT app.allowed(''createContact''::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed(''addListingOwner''::text) AS allowed) IS NOT NULL)))'),
  ('contacts', 'contacts_update_by_permission',
   '((removed_at IS NULL) AND ((( SELECT app.allowed(''updateContact''::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed(''removeContact''::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed(''mergeContacts''::text) AS allowed) IS NOT NULL)))'),
  ('contacts', 'contacts_update_by_permission',
   '(((updated_by)::text = current_setting(''app.user_id''::text, true)) AND ((removed_at IS NULL) OR ((removed_by)::text = current_setting(''app.user_id''::text, true))))'),
  ('contact_phone_reveals', 'contact_phone_reveals_insert_by_permission',
   '(((user_id)::text = current_setting(''app.user_id''::text, true)) AND (cardinality(app.contact_phones(contact_id)) > 0))'),
  ('owner_phone_reveals', 'owner_phone_reveals_insert_by_permission',
   '(((user_id)::text = current_setting(''app.user_id''::text, true)) AND (( SELECT app.allowed(''viewOwnerPhone''::text) AS allowed) IS NOT NULL) AND (EXISTS ( SELECT
   FROM listing_owners o
  WHERE ((o.listing_id = owner_phone_reveals.listing_id) AND (o.contact_id = owner_phone_reveals.contact_id) AND (o.removed_at IS NULL)))))'),
  -- 026_anh_can.sql (hàng 15): Public photos are read with viewListings, Private ones with viewInternalPhotos (own
  -- scope: the unit one keeps, app.listing_kept_by_me); photos are added with addListingPhoto and changed with
  -- updateListingPhoto or removeListingPhoto (the same own scope); bytes follow their photo row: read when the row is,
  -- added with addListingPhoto, removed with removeListingPhoto or addListingPhoto.
  ('listing_photos', 'listing_photos_read_by_permission',
   '(((permission = ''Public''::text) AND (( SELECT app.allowed(''viewListings''::text) AS allowed) = ''company''::text)) OR (( SELECT app.allowed(''viewInternalPhotos''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''viewInternalPhotos''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id)))'),
  ('listing_photos', 'listing_photos_insert_by_permission',
   '((( SELECT app.allowed(''addListingPhoto''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''addListingPhoto''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id)))'),
  ('listing_photos', 'listing_photos_update_by_permission',
   '((( SELECT app.allowed(''updateListingPhoto''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''removeListingPhoto''::text) AS allowed) = ''company''::text) OR (((( SELECT app.allowed(''updateListingPhoto''::text) AS allowed) = ''own''::text) OR (( SELECT app.allowed(''removeListingPhoto''::text) AS allowed) = ''own''::text)) AND app.listing_kept_by_me(listing_id)))'),
  ('photo_bytes', 'photo_bytes_read_by_permission',
   '(EXISTS ( SELECT
   FROM listing_photos p
  WHERE (p.id = photo_bytes.photo_id)))'),
  ('photo_bytes', 'photo_bytes_insert_by_permission',
   '(( SELECT app.allowed(''addListingPhoto''::text) AS allowed) IS NOT NULL)'),
  ('photo_bytes', 'photo_bytes_delete_by_permission',
   '(EXISTS ( SELECT
   FROM listing_photos p
  WHERE ((p.id = photo_bytes.photo_id) AND ((( SELECT app.allowed(''removeListingPhoto''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''addListingPhoto''::text) AS allowed) = ''company''::text) OR (((( SELECT app.allowed(''removeListingPhoto''::text) AS allowed) = ''own''::text) OR (( SELECT app.allowed(''addListingPhoto''::text) AS allowed) = ''own''::text)) AND app.listing_kept_by_me(p.listing_id))))))'),
  -- 029_lan_gui.sql (hàng 16): share links are read with listShareLinks (own scope: the links one sent) and added with
  -- createShareLink in one's own name only; the units of a link follow their link: read when the link is, added to a
  -- link one sent.
  ('share_link', 'share_link_read_by_permission',
   '((( SELECT app.allowed(''listShareLinks''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''listShareLinks''::text) AS allowed) = ''own''::text) AND ((sender_id)::text = current_setting(''app.user_id''::text, true))))'),
  ('share_link', 'share_link_insert_by_permission',
   '((( SELECT app.allowed(''createShareLink''::text) AS allowed) IS NOT NULL) AND ((sender_id)::text = current_setting(''app.user_id''::text, true)))'),
  ('share_link_listing', 'share_link_listing_read_by_permission',
   '(EXISTS ( SELECT
   FROM share_link l
  WHERE (l.id = share_link_listing.share_link_id)))'),
  ('share_link_listing', 'share_link_listing_insert_by_permission',
   '((( SELECT app.allowed(''createShareLink''::text) AS allowed) IS NOT NULL) AND (EXISTS ( SELECT
   FROM share_link l
  WHERE ((l.id = share_link_listing.share_link_id) AND ((l.sender_id)::text = current_setting(''app.user_id''::text, true))))))'),
  -- 030_lich_su_tin_rao.sql (hàng 3c): the history is read with viewListings; an event is added only under the person's
  -- own id, by a role that may change or create listings.
  ('listing_events', 'listing_events_read_by_permission', '(( SELECT app.allowed(''viewListings''::text) AS allowed) = ''company''::text)'),
  ('listing_events', 'listing_events_insert_by_permission',
   '(((actor_user_id)::text = current_setting(''app.user_id''::text, true)) AND ((( SELECT app.allowed(''updateListing''::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed(''createListing''::text) AS allowed) IS NOT NULL)))'),
  -- 032_nhat_ky_quan_tri.sql (hàng 19a): the admin log is read with viewAdminLog (Hỏi-2); no role adds, changes or
  -- removes a line, only the triggers' writer function (Hỏi-5).
  ('admin_events', 'admin_events_read_by_permission', '(( SELECT app.allowed(''viewAdminLog''::text) AS allowed) IS NOT NULL)'),
  -- 034_cuoc_goi_chu_nha.sql (hàng 14a): calls are read with viewListings; a call is added only under the person's own
  -- id, by a list agent who keeps the listing.
  ('owner_calls', 'owner_calls_read_by_permission', '(( SELECT app.allowed(''viewListings''::text) AS allowed) = ''company''::text)'),
  ('owner_calls', 'owner_calls_insert_by_permission',
   '(((caller_user_id)::text = current_setting(''app.user_id''::text, true)) AND (''ListAgent''::text = ANY (app.member_roles())) AND app.listing_kept_by_me(listing_id))'),
  -- 037_gia_day_chu_noi.sql (hàng 14b): floors are read with viewOwnerPhone as the owners of the listing are; a floor is
  -- added only under the person's own id, by a list agent who keeps the listing, as a call is.
  ('owner_floor_prices', 'owner_floor_prices_read_by_permission',
   '((( SELECT app.allowed(''viewOwnerPhone''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''viewOwnerPhone''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id)))'),
  ('owner_floor_prices', 'owner_floor_prices_insert_by_permission',
   '(((recorded_by)::text = current_setting(''app.user_id''::text, true)) AND (''ListAgent''::text = ANY (app.member_roles())) AND app.listing_kept_by_me(listing_id))'),
  -- 052_dem_luot_goi_ai.sql (hàng NT-K): the company's count of AI calls is read, opened and raised only by a person who
  -- may import files in the company.
  ('import_ai_call_days', 'import_ai_call_days_read_by_permission', '(( SELECT app.allowed(''importListings''::text) AS allowed) IS NOT NULL)'),
  ('import_ai_call_days', 'import_ai_call_days_insert_by_permission', '(( SELECT app.allowed(''importListings''::text) AS allowed) IS NOT NULL)'),
  ('import_ai_call_days', 'import_ai_call_days_update_by_permission', '(( SELECT app.allowed(''importListings''::text) AS allowed) IS NOT NULL)'),
  -- 066_boi_canh_va_vung_lam_viec.sql (hàng NT-D): the places a company works in. All four are safe for one reason: each
  -- only narrows the company policy of its own command, and asks a permission once for each statement. A work area belongs
  -- to the company, not to a person, so any scope of the permission is enough. Case 21c measures it.
  -- Read: only a person who may import files, whose next file is guessed from it; the admin and the buyer agent read none.
  ('company_work_areas', 'company_work_areas_read_by_permission',
   '(( SELECT app.allowed(''importListings''::text) AS allowed) IS NOT NULL)'),
  -- Add: only the last batch of an import writes one, so the permission is the one of that batch.
  ('company_work_areas', 'company_work_areas_insert_by_permission',
   '(( SELECT app.allowed(''continueImport''::text) AS allowed) IS NOT NULL)'),
  -- Change: a later import says its kind and price unit again, and an undo takes them back; no third action does.
  ('company_work_areas', 'company_work_areas_update_by_permission',
   '((( SELECT app.allowed(''continueImport''::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed(''undoImport''::text) AS allowed) IS NOT NULL))'),
  -- Remove: only an undo, when no import left standing used the place.
  ('company_work_areas', 'company_work_areas_delete_by_permission',
   '(( SELECT app.allowed(''undoImport''::text) AS allowed) IS NOT NULL)'),
  -- 051_so_do_toc_do.sql (hàng 20a): a speed sample is added only when the permission table allows recordWebVitals.
  ('web_vital_samples', 'web_vital_samples_insert_by_permission', '(( SELECT app.allowed(''recordWebVitals''::text) AS allowed) IS NOT NULL)'),
  -- 064_zalo_cua_san.sql (hàng ZL-1): the messaging channel and its scan are read with viewMessagingChannel; a channel and a
  -- scan are added with connectMessagingChannel, a scan by the person of the session; a person changes a channel to
  -- disconnected only, in the own name. A changed row is also a locked row, so both write rules let either right in.
  ('messaging_channels', 'messaging_channels_read_by_permission',
   '(( SELECT app.allowed(''viewMessagingChannel''::text) AS allowed) = ''company''::text)'),
  ('messaging_channels', 'messaging_channels_insert_by_permission',
   '(( SELECT app.allowed(''connectMessagingChannel''::text) AS allowed) = ''company''::text)'),
  ('messaging_channels', 'messaging_channels_update_by_permission',
   '((( SELECT app.allowed(''connectMessagingChannel''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''disconnectMessagingChannel''::text) AS allowed) = ''company''::text))'),
  ('messaging_channels', 'messaging_channels_update_by_permission',
   '((( SELECT app.allowed(''disconnectMessagingChannel''::text) AS allowed) = ''company''::text) AND (state = ''disconnected''::text) AND ((disconnected_by)::text = current_setting(''app.user_id''::text, true)))'),
  ('messaging_channel_codes', 'messaging_channel_codes_read_by_permission',
   '(( SELECT app.allowed(''viewMessagingChannel''::text) AS allowed) = ''company''::text)'),
  ('messaging_channel_codes', 'messaging_channel_codes_insert_by_permission',
   '((( SELECT app.allowed(''connectMessagingChannel''::text) AS allowed) = ''company''::text) AND ((requested_by)::text = current_setting(''app.user_id''::text, true)))'),
  ('messaging_channel_codes', 'messaging_channel_codes_update_by_permission',
   '((( SELECT app.allowed(''connectMessagingChannel''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''disconnectMessagingChannel''::text) AS allowed) = ''company''::text))'),
  -- 074_giao_va_quyen_hop_thu.sql (hàng ZL-3, over 072 of ZL-2): a conversation is read, and marked done, by a role that has the
  -- whole company, or by who is in charge of it; its entries are read with it, a stranger's nobody saved for 30 days only; the
  -- API role adds a note only, in the own name. A task is read by who placed it (072). 077_tinh_mot_lan_luat_doc.sql says the same
  -- of these, and of messaging_relations below, with each list asked for once.
  ('conversations', 'conversations_read_by_permission',
   '(((( SELECT app.allowed(''viewConversations''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''viewConversations''::text) AS allowed) = ''own''::text) AND (id = ANY (ARRAY( SELECT app.my_conversations() AS my_conversations))))) AND (id <> ALL (ARRAY( SELECT app.conversations_of_removed_contacts() AS conversations_of_removed_contacts))))'),
  ('conversations', 'conversations_update_by_permission',
   '(((( SELECT app.allowed(''changeConversationStatus''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''changeConversationStatus''::text) AS allowed) = ''own''::text) AND (id = ANY (ARRAY( SELECT app.my_conversations() AS my_conversations))))) AND (id <> ALL (ARRAY( SELECT app.conversations_of_removed_contacts() AS conversations_of_removed_contacts))))'),
  -- 083_dau_khach_trong_hop_thu.sql (row ZL-8a, over 074): of a conversation, only the lines of a side the person reads; a line
  -- whose side is unclear by who reads the whole company and by its writer. The state of a side is read and changed with it.
  ('conversation_entries', 'conversation_entries_read_by_permission',
   '((conversation_id IN ( SELECT c.id
   FROM conversations c)) AND ((arrived_at > (now() - ''30 days''::interval)) OR (conversation_id IN ( SELECT c.id
   FROM conversations c
  WHERE ((c.contact_id IS NOT NULL) OR (c.saved_contact IS NOT NULL))))) AND ((( SELECT app.allowed(''viewConversations''::text) AS allowed) = ''company''::text) OR ((conversation_id, transaction_side) IN ( SELECT s.conversation_id,
    s.transaction_side
   FROM app.my_conversation_sides() s(conversation_id, transaction_side))) OR ((transaction_side = ''unclear''::text) AND ((author_user_id)::text = current_setting(''app.user_id''::text, true)))))'),
  ('conversation_sides', 'conversation_sides_read_by_permission',
   '((conversation_id IN ( SELECT c.id
   FROM conversations c)) AND ((( SELECT app.allowed(''viewConversations''::text) AS allowed) = ''company''::text) OR ((conversation_id, transaction_side) IN ( SELECT s.conversation_id,
    s.transaction_side
   FROM app.my_conversation_sides() s(conversation_id, transaction_side)))))'),
  ('conversation_sides', 'conversation_sides_update_by_permission',
   '((conversation_id IN ( SELECT c.id
   FROM conversations c)) AND ((( SELECT app.allowed(''changeConversationStatus''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''changeConversationStatus''::text) AS allowed) = ''own''::text) AND ((conversation_id, transaction_side) IN ( SELECT s.conversation_id,
    s.transaction_side
   FROM app.my_conversation_sides() s(conversation_id, transaction_side))))))'),
  ('conversation_entries', 'conversation_entries_insert_by_permission',
   '(((( SELECT app.allowed(''addInternalNote''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''addInternalNote''::text) AS allowed) = ''own''::text) AND (conversation_id = ANY (ARRAY( SELECT app.my_conversations() AS my_conversations))))) AND (kind = ''note''::text) AND ((author_user_id)::text = current_setting(''app.user_id''::text, true)) AND (conversation_id IN ( SELECT c.id
   FROM conversations c)))'),
  ('messaging_tasks', 'messaging_tasks_read_own',
   '((requested_by)::text = current_setting(''app.user_id''::text, true))'),
  -- 084_tinh_mot_lan_khi_co_khach.sql (row ZL-8a, over 083 and 077 of ZL-3): what is known of a person on Zalo is read by who looks
  -- people up for the whole company, or by
  -- who keeps a unit of that owner or looks after that buyer. It asks the contacts itself, never «may read the conversation».
  ('messaging_relations', 'messaging_relations_read_by_permission',
   '((( SELECT app.allowed(''findOwnerOnZalo''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''findOwnerOnZalo''::text) AS allowed) = ''own''::text) AND ((contact_id = ANY (ARRAY( SELECT app.my_owner_contacts() AS my_owner_contacts
UNION
 SELECT app.my_buyer_contacts() AS my_buyer_contacts))) OR (conversation_id = ANY (ARRAY( SELECT c.id
   FROM conversations c
  WHERE (c.contact_id = ANY (ARRAY( SELECT app.my_owner_contacts() AS my_owner_contacts
        UNION
         SELECT app.my_buyer_contacts() AS my_buyer_contacts)))))))))'),
  -- 081_hop_thu_the_can_va_anh_chu_gui.sql (hàng ZL-7): the card of a unit and where a photo came from are read by who reads the
  -- line; each is written by a list agent for a unit in their own name, the card only on the message of this very press.
  ('conversation_cards', 'conversation_cards_read_by_permission',
   '(EXISTS ( SELECT
   FROM conversation_entries e
  WHERE (e.id = conversation_cards.entry_id)))'),
  -- 086_gui_can_qua_zalo.sql, 086_hoi_khach_mot_lan.sql (hàng ZL-8): or a unit a buyer is sent, by who looks after that buyer or
  -- sends for the whole brokerage.
  ('conversation_cards', 'conversation_cards_insert_by_permission',
   '((EXISTS ( SELECT
   FROM conversation_entries e
  WHERE ((e.id = conversation_cards.entry_id) AND (e.kind = ''out''::text) AND (e.wrote_at = now()) AND ((e.author_user_id)::text = current_setting(''app.user_id''::text, true))))) AND
CASE
    WHEN for_buyer THEN ((EXISTS ( SELECT
       FROM ((conversation_entries e
         JOIN conversations v ON ((v.id = e.conversation_id)))
         JOIN contacts c ON ((c.id = v.contact_id)))
      WHERE ((e.id = conversation_cards.entry_id) AND (c.contact_types && ''{Buyer,Tenant}''::text[]) AND ((( SELECT app.allowed(''sendListings''::text) AS allowed) = ''company''::text) OR ((( SELECT app.allowed(''sendListings''::text) AS allowed) = ''own''::text) AND (c.id = ANY (ARRAY( SELECT app.my_buyer_contacts() AS my_buyer_contacts)))))))) AND app.listing_read_by_me(listing_id))
    ELSE ((( SELECT app.allowed(''attachUnitCard''::text) AS allowed) = ''own''::text) AND app.listing_kept_by_me(listing_id))
END)'),
  ('conversation_entries', 'conversation_entries_update_by_permission',
   '((photo_key IS NOT NULL) AND (picture_gone_at IS NULL) AND (conversation_id IN ( SELECT c.id
   FROM conversations c)))'),
  ('conversation_entries', 'conversation_entries_update_by_permission',
   '((picture_gone_at IS NOT NULL) AND (conversation_id IN ( SELECT c.id
   FROM conversations c)))'),
  ('conversation_photos', 'conversation_photos_read_by_permission',
   '(EXISTS ( SELECT
   FROM conversation_entries e
  WHERE (e.id = conversation_photos.entry_id)))'),
  ('conversation_photos', 'conversation_photos_insert_by_permission',
   '((( SELECT app.allowed(''addPhotoFromConversation''::text) AS allowed) = ''own''::text) AND ((added_by)::text = current_setting(''app.user_id''::text, true)) AND (EXISTS ( SELECT
   FROM (conversation_entries e
     JOIN listing_photos p ON ((p.source_key = e.photo_key)))
  WHERE ((e.id = conversation_photos.entry_id) AND (p.id = conversation_photos.photo_id) AND (p.removed_at IS NULL) AND app.listing_kept_by_me(p.listing_id)))))'),
  -- 085_tra_loi_thanh_ket_qua_goi.sql (hàng ZL-6): what was understood of a reply is read, claimed and set aside by who keeps a
  -- unit of that owner; what was recorded by the list agent who keeps that very unit or recorded it, or who reads every conversation; the
  -- count of a day by who has a reply read; the switch is the company admin's, in the own name.
  ('owner_reply_suggestions', 'owner_reply_suggestions_read_by_permission',
   '((( SELECT app.allowed(''readOwnerReply''::text) AS allowed) = ''own''::text) AND (conversation_id = ANY (ARRAY( SELECT c.id
   FROM conversations c
  WHERE (c.contact_id = ANY (ARRAY( SELECT app.my_owner_contacts() AS my_owner_contacts)))))))'),
  ('owner_reply_suggestions', 'owner_reply_suggestions_insert_by_permission',
   '((( SELECT app.allowed(''readOwnerReply''::text) AS allowed) = ''own''::text) AND (conversation_id = ANY (ARRAY( SELECT c.id
   FROM conversations c
  WHERE (c.contact_id = ANY (ARRAY( SELECT app.my_owner_contacts() AS my_owner_contacts)))))))'),
  ('owner_reply_suggestions', 'owner_reply_suggestions_update_by_permission',
   '((( SELECT app.allowed(''readOwnerReply''::text) AS allowed) = ''own''::text) AND (conversation_id = ANY (ARRAY( SELECT c.id
   FROM conversations c
  WHERE (c.contact_id = ANY (ARRAY( SELECT app.my_owner_contacts() AS my_owner_contacts)))))))'),
  ('owner_reply_dismissals', 'owner_reply_dismissals_read_by_permission',
   '((user_id)::text = current_setting(''app.user_id''::text, true))'),
  ('owner_reply_dismissals', 'owner_reply_dismissals_insert_by_permission',
   '((( SELECT app.allowed(''readOwnerReply''::text) AS allowed) = ''own''::text) AND ((user_id)::text = current_setting(''app.user_id''::text, true)) AND (conversation_id = ANY (ARRAY( SELECT c.id
   FROM conversations c
  WHERE (c.contact_id = ANY (ARRAY( SELECT app.my_owner_contacts() AS my_owner_contacts)))))))'),
  ('owner_reply_records', 'owner_reply_records_read_by_permission',
   '(((( SELECT app.allowed(''recordOwnerReply''::text) AS allowed) = ''own''::text) AND (app.listing_kept_by_me(listing_id) OR ((recorded_by)::text = current_setting(''app.user_id''::text, true)) OR ((conversation_id, listing_id) IN ( SELECT u.conversation_id,
    u.listing_id
   FROM app.conversation_units() u(conversation_id, listing_id))))) OR (( SELECT app.allowed(''viewConversations''::text) AS allowed) = ''company''::text))'),
  ('owner_reply_records', 'owner_reply_records_insert_by_permission',
   '((( SELECT app.allowed(''recordOwnerReply''::text) AS allowed) = ''own''::text) AND ((recorded_by)::text = current_setting(''app.user_id''::text, true)) AND app.listing_kept_by_me(listing_id) AND (EXISTS ( SELECT
   FROM (conversations c
     JOIN listing_owners o ON (((o.contact_id = c.contact_id) AND (o.removed_at IS NULL))))
  WHERE ((c.id = owner_reply_records.conversation_id) AND (o.listing_id = owner_reply_records.listing_id)))))'),
  ('owner_reply_records', 'owner_reply_records_update_by_permission',
   '((( SELECT app.allowed(''recordOwnerReply''::text) AS allowed) = ''own''::text) AND ((recorded_by)::text = current_setting(''app.user_id''::text, true)) AND (call_id IS NULL))'),
  ('owner_reply_records', 'owner_reply_records_update_by_permission',
   '((( SELECT app.allowed(''recordOwnerReply''::text) AS allowed) = ''own''::text) AND ((recorded_by)::text = current_setting(''app.user_id''::text, true)) AND (call_id IS NOT NULL))'),
  ('owner_reply_call_days', 'owner_reply_call_days_read_by_permission',
   '((( SELECT app.allowed(''readOwnerReply''::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed(''setReplyReading''::text) AS allowed) IS NOT NULL))'),
  ('owner_reply_call_days', 'owner_reply_call_days_insert_by_permission',
   '(( SELECT app.allowed(''readOwnerReply''::text) AS allowed) IS NOT NULL)'),
  ('owner_reply_call_days', 'owner_reply_call_days_update_by_permission',
   '(( SELECT app.allowed(''readOwnerReply''::text) AS allowed) IS NOT NULL)'),
  ('owner_reply_switches', 'owner_reply_switches_read_by_permission',
   '((( SELECT app.allowed(''readOwnerReply''::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed(''viewConversations''::text) AS allowed) = ''company''::text) OR (( SELECT app.allowed(''viewMessagingChannel''::text) AS allowed) IS NOT NULL))'),
  ('owner_reply_switches', 'owner_reply_switches_insert_by_permission',
   '((( SELECT app.allowed(''setReplyReading''::text) AS allowed) = ''company''::text) AND ((changed_by)::text = current_setting(''app.user_id''::text, true)))'),
  ('owner_reply_switches', 'owner_reply_switches_update_by_permission',
   '(( SELECT app.allowed(''setReplyReading''::text) AS allowed) = ''company''::text)'),
  ('owner_reply_switches', 'owner_reply_switches_update_by_permission',
   '((( SELECT app.allowed(''setReplyReading''::text) AS allowed) = ''company''::text) AND ((changed_by)::text = current_setting(''app.user_id''::text, true)))');

create function pg_temp.dung_dang(bang name, luat name, lenh text, bieu_thuc text, cot text,
                                  kieu text default 'PERMISSIVE') returns boolean
language sql stable as $f$
  select (kieu = 'PERMISSIVE'
          and (bieu_thuc = format('(%s = app.current_company_id())', cot)
               or (lenh = 'SELECT' and exists (select from pg_temp.luat_cho_phep l
                                               where l.bang = $1 and l.luat = $2 and l.bieu_thuc = $4))))
      or (kieu = 'RESTRICTIVE' and exists (select from pg_temp.luat_thu_hep l
                                           where l.bang = $1 and l.luat = $2 and l.bieu_thuc = $4));
$f$;

-- Tables in scope: every ordinary or partitioned table in schema public with a company_id column, plus companies.
create function pg_temp.bang_cong_ty() returns table (oid oid, ten name, cot text) language sql as $f$
  select c.oid, c.relname, case when c.relname = 'companies' then 'id' else 'company_id' end
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p')
    and (c.relname = 'companies'
         or exists (select from pg_attribute a
                    where a.attrelid = c.oid and a.attname = 'company_id' and not a.attisdropped))
  order by c.relname;
$f$;

-- 1. Positive control: the owner sees everything in the same transaction, then the switch to the API role works.
begin;
select pg_temp.dung_hai_san();
do $$
declare s bigint; t bigint;
begin
  select count(*) into s from companies;
  select count(*) into t from agreements;
  if s <> 2 or t <> 3 then
    raise exception 'HỎNG doi-chung-vai-chu-thay-du: vai chủ thấy % sàn, % thoả thuận', s, t;
  end if;
end $$;
set local role quy_hang_app;
do $$
begin
  if current_user <> 'quy_hang_app' then
    raise exception 'HỎNG doi-chung-vai-chu-thay-du: không đổi được sang vai quy_hang_app';
  end if;
  raise notice 'ok doi-chung-vai-chu-thay-du';
end $$;
rollback;

-- 2. Company never set in this session: nothing visible, no error.
begin;
select pg_temp.dung_hai_san();
set local role quy_hang_app;
do $$
begin
  if current_setting('app.company_id', true) is not null then
    raise exception 'HỎNG chua-dat-san-khong-thay-gi: phiên đã có sàn trước ca';
  end if;
  perform pg_temp.khong_thay_gi('chua-dat-san-khong-thay-gi');
  raise notice 'ok chua-dat-san-khong-thay-gi';
end $$;
rollback;

-- 3. Company set to an empty string, as the door does when no company is chosen.
begin;
select pg_temp.dung_hai_san();
set local role quy_hang_app;
execute dat_san('[Tên]', '');
do $$
begin
  perform pg_temp.khong_thay_gi('san-rong-khong-thay-gi');
  raise notice 'ok san-rong-khong-thay-gi';
end $$;
rollback;

-- 4. Reused connection: the previous transaction set company A and committed; the next one sets nothing.
begin;
set local role quy_hang_app;
execute dat_san('[Tên]', '00000000-0000-4000-8000-00000000000a');
commit;
begin;
select pg_temp.dung_hai_san();
set local role quy_hang_app;
do $$
begin
  perform pg_temp.khong_thay_gi('ket-noi-da-dung-khong-thay-gi');
  raise notice 'ok ket-noi-da-dung-khong-thay-gi';
end $$;
rollback;

-- 5. Company A sees only itself.
begin;
select pg_temp.dung_hai_san();
set local role quy_hang_app;
execute dat_san('[Tên]', '00000000-0000-4000-8000-00000000000a');
do $$
declare ids text[];
begin
  select coalesce(array_agg(id::text order by id), '{}') into ids from companies;
  if ids <> array['00000000-0000-4000-8000-00000000000a'] then
    raise exception 'HỎNG a-chi-thay-chinh-minh: companies trả %', ids;
  end if;
  raise notice 'ok a-chi-thay-chinh-minh';
end $$;
rollback;

-- 6. Company A sees its own agreement and the partnership B opened with A, not B's private agreement.
begin;
select pg_temp.dung_hai_san();
set local role quy_hang_app;
execute dat_san('[Tên]', '00000000-0000-4000-8000-00000000000a');
do $$
declare rows_seen text[];
begin
  select coalesce(array_agg(company_id::text || '/' || kind order by company_id, kind), '{}') into rows_seen
  from agreements;
  if rows_seen <> array['00000000-0000-4000-8000-00000000000a/catalog_source',
                        '00000000-0000-4000-8000-00000000000b/company_partnership'] then
    raise exception 'HỎNG a-thay-thoa-thuan-cua-minh-va-hop-tac: agreements trả %', rows_seen;
  end if;
  raise notice 'ok a-thay-thoa-thuan-cua-minh-va-hop-tac';
end $$;
rollback;

-- 7. Company A cannot add an agreement in B's name.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
set local role quy_hang_app;
execute dat_san('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-00000000000a');
do $$
begin
  perform pg_temp.phai_loi('a-khong-them-dong-ten-b',
    $q$insert into agreements (company_id, kind, direction, counterparty, data_classes, valid_from, approved_by)
       values ('00000000-0000-4000-8000-00000000000b', 'spreadsheet', 'outbound', 'x', '{catalog}', now(), '[Tên]')$q$,
    'violates row-level security policy');
  raise notice 'ok a-khong-them-dong-ten-b';
end $$;
rollback;

-- 8. Company A's update of B's agreement touches no row, and B's row keeps its value.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
set local role quy_hang_app;
execute dat_san('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-00000000000a');
do $$
declare n bigint;
begin
  update agreements set counterparty = 'đã đổi' where company_id = '00000000-0000-4000-8000-00000000000b';
  get diagnostics n = row_count;
  if n <> 0 then
    raise exception 'HỎNG a-khong-sua-dong-cua-b: sửa được % dòng của B', n;
  end if;
end $$;
reset role;
do $$
begin
  if exists (select from agreements where company_id = '00000000-0000-4000-8000-00000000000b'
                                     and counterparty = 'đã đổi') then
    raise exception 'HỎNG a-khong-sua-dong-cua-b: dòng của B đã bị đổi';
  end if;
  raise notice 'ok a-khong-sua-dong-cua-b';
end $$;
rollback;

-- 9. Company A cannot move its agreement to B.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
set local role quy_hang_app;
execute dat_san('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-00000000000a');
do $$
begin
  perform pg_temp.phai_loi('a-khong-chuyen-dong-sang-b',
    $q$update agreements set company_id = '00000000-0000-4000-8000-00000000000b'
       where company_id = '00000000-0000-4000-8000-00000000000a'$q$,
    'violates row-level security policy');
  raise notice 'ok a-khong-chuyen-dong-sang-b';
end $$;
rollback;

-- 10. The API role cannot create a company or rename one.
begin;
select pg_temp.dung_hai_san();
set local role quy_hang_app;
execute dat_san('[Tên]', '00000000-0000-4000-8000-00000000000a');
do $$
begin
  perform pg_temp.phai_loi('vai-api-khong-tao-sua-san',
    $q$insert into companies (name) values ('[Sàn mới]')$q$,
    'permission denied for table companies');
  perform pg_temp.phai_loi('vai-api-khong-tao-sua-san',
    $q$update companies set name = '[Tên mới]' where id = '00000000-0000-4000-8000-00000000000a'$q$,
    'permission denied for table companies');
  raise notice 'ok vai-api-khong-tao-sua-san';
end $$;
rollback;

-- 11. The API role cannot delete an agreement, not even its own.
begin;
select pg_temp.dung_hai_san();
set local role quy_hang_app;
execute dat_san('[Tên]', '00000000-0000-4000-8000-00000000000a');
do $$
begin
  perform pg_temp.phai_loi('vai-api-khong-xoa-thoa-thuan',
    $q$delete from agreements where company_id = '00000000-0000-4000-8000-00000000000a'$q$,
    'permission denied for table agreements');
  raise notice 'ok vai-api-khong-xoa-thoa-thuan';
end $$;
rollback;

-- 12. Every company table enables and forces row level security.
do $$
declare b record; n int := 0;
begin
  for b in select * from pg_temp.bang_cong_ty() loop
    n := n + 1;
    if not exists (select from pg_class c where c.oid = b.oid and c.relrowsecurity and c.relforcerowsecurity) then
      raise exception 'HỎNG moi-bang-cong-ty-ep-luat-theo-dong: % chưa bật và ép luật theo dòng', b.ten;
    end if;
  end loop;
  if n = 0 then
    raise exception 'HỎNG moi-bang-cong-ty-ep-luat-theo-dong: không thấy bảng công ty nào';
  end if;
  raise notice 'ok moi-bang-cong-ty-ep-luat-theo-dong — % bảng', n;
end $$;

-- 13. Every policy of every company table has an allowed shape (pg_temp.dung_dang); reads exist; inserts and updates
--     have a check.
do $$
declare b record; p record; n int := 0;
begin
  for b in select * from pg_temp.bang_cong_ty() loop
    n := n + 1;
    if not exists (select from pg_policies
                   where schemaname = 'public' and tablename = b.ten and cmd in ('SELECT', 'ALL')
                     and permissive = 'PERMISSIVE') then
      raise exception 'HỎNG luat-doc-ghi-theo-san: % không có luật đọc', b.ten;
    end if;
    for p in select * from pg_policies where schemaname = 'public' and tablename = b.ten loop
      -- A restrictive policy alone grants nothing: its command needs a company policy of its own.
      if p.permissive = 'RESTRICTIVE'
         and not exists (select from pg_policies q
                         where q.schemaname = 'public' and q.tablename = b.ten and q.permissive = 'PERMISSIVE'
                           and (q.cmd = p.cmd or q.cmd = 'ALL')) then
        raise exception 'HỎNG luat-doc-ghi-theo-san: % — luật thu hẹp % không có luật theo sàn cùng lệnh', b.ten, p.policyname;
      end if;
      if p.qual is not null and not pg_temp.dung_dang(b.ten, p.policyname, p.cmd, p.qual, b.cot, p.permissive) then
        raise exception 'HỎNG luat-doc-ghi-theo-san: % — luật % không đúng dạng cho phép: %', b.ten, p.policyname, p.qual;
      end if;
      if p.with_check is not null
         and not pg_temp.dung_dang(b.ten, p.policyname, p.cmd, p.with_check, b.cot, p.permissive) then
        raise exception 'HỎNG luat-doc-ghi-theo-san: % — luật % kiểm không đúng dạng cho phép: %',
          b.ten, p.policyname, p.with_check;
      end if;
      if p.cmd in ('INSERT', 'UPDATE') and p.with_check is null then
        raise exception 'HỎNG luat-doc-ghi-theo-san: % — luật % không có điều kiện kiểm', b.ten, p.policyname;
      end if;
    end loop;
  end loop;
  raise notice 'ok luat-doc-ghi-theo-san — % bảng', n;
end $$;

-- 14. The API role owns no company table, is not a superuser and cannot bypass row level security.
do $$
declare b record; r record;
begin
  select rolsuper, rolbypassrls into r from pg_roles where rolname = 'quy_hang_app';
  if not found then
    raise exception 'HỎNG vai-api-khong-so-huu-khong-vuot: không có vai quy_hang_app';
  end if;
  if r.rolsuper or r.rolbypassrls then
    raise exception 'HỎNG vai-api-khong-so-huu-khong-vuot: vai là siêu người dùng hoặc vượt được luật theo dòng';
  end if;
  for b in select * from pg_temp.bang_cong_ty() loop
    if exists (select from pg_class c where c.oid = b.oid
                                        and pg_has_role('quy_hang_app', c.relowner, 'MEMBER')) then
      raise exception 'HỎNG vai-api-khong-so-huu-khong-vuot: vai sở hữu bảng %', b.ten;
    end if;
  end loop;
  raise notice 'ok vai-api-khong-so-huu-khong-vuot';
end $$;

-- Row 7a (hồ sơ cach-ly-truoc-du-lieu-that). Each scan below is an allow-list over everything the API role can reach,
-- in every schema that is not a system schema, so a new kind of detour fails until a line here says it is allowed.

-- Relations of every non-system schema (this session's own temporary objects are not counted).
create function pg_temp.quan_he_ngoai_he_thong() returns table (oid oid, ten text, loai "char") language sql as $f$
  select c.oid, format('%s.%s', n.nspname, c.relname), c.relkind
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname not in ('pg_catalog', 'information_schema')
    and n.nspname not like 'pg\_toast%' and n.nspname not like 'pg\_temp%'
    and c.relkind in ('r', 'p', 'v', 'm', 'f')
  order by 2;
$f$;

-- 15. Positive control for writes (Ngoài-30): company A adds and changes its own agreement, and reads both back. Since
--     row 9a only a person whose roles allow manageAgreements writes agreements, so the session is A's company admin.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
set local role quy_hang_app;
execute dat_san('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-00000000000a');
do $$
declare n bigint; v text;
begin
  begin
    insert into agreements (company_id, kind, direction, counterparty, data_classes, valid_from, approved_by)
    values ('00000000-0000-4000-8000-00000000000a', 'spreadsheet', 'inbound', 'bảng mẫu', '{catalog}', now(), '[Tên]');
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'thêm được % dòng, cần 1', n; end if;
    update agreements set counterparty = 'nguồn đã sửa'
    where company_id = '00000000-0000-4000-8000-00000000000a' and kind = 'catalog_source';
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'sửa được % dòng, cần 1', n; end if;
    select count(*) into n from agreements
    where company_id = '00000000-0000-4000-8000-00000000000a' and kind = 'spreadsheet' and counterparty = 'bảng mẫu';
    if n <> 1 then raise exception 'đọc lại thấy % dòng vừa thêm, cần 1', n; end if;
    select counterparty into v from agreements
    where company_id = '00000000-0000-4000-8000-00000000000a' and kind = 'catalog_source';
    if v is distinct from 'nguồn đã sửa' then raise exception 'đọc lại giá trị %, cần «nguồn đã sửa»', v; end if;
  exception when others then
    raise exception 'HỎNG a-ghi-duoc-dong-cua-minh: %', sqlerrm;
  end;
  raise notice 'ok a-ghi-duoc-dong-cua-minh';
end $$;
rollback;

-- 16. No dangerous privilege (Ngoài-4, 6, 20): row security does not apply to TRUNCATE, and TRIGGER or REFERENCES
--     let a role act on rows it cannot see. has_table_privilege counts grants to PUBLIC and to parent roles too.
begin;
select pg_temp.dung_hai_san();
set local role quy_hang_app;
execute dat_san('[Tên]', '00000000-0000-4000-8000-00000000000a');
do $$
begin
  perform pg_temp.phai_loi('vai-api-khong-quyen-nguy-hiem', 'truncate agreements',
    'permission denied for table agreements');
end $$;
rollback;
do $$
declare r record; q text; k int := 0;
begin
  for r in select * from pg_temp.quan_he_ngoai_he_thong() loop
    k := k + 1;
    foreach q in array array['TRUNCATE', 'TRIGGER', 'REFERENCES'] loop
      if has_table_privilege('quy_hang_app', r.oid, q) then
        raise exception 'HỎNG vai-api-khong-quyen-nguy-hiem: % %', r.ten, q;
      end if;
    end loop;
  end loop;
  if k = 0 then raise exception 'HỎNG vai-api-khong-quyen-nguy-hiem: không thấy quan hệ nào'; end if;
  raise notice 'ok vai-api-khong-quyen-nguy-hiem — % quan hệ', k;
end $$;

-- 17. The API role touches only tables with row security (Ngoài-19, a new table without rules): every table it holds
--     any privilege on, in any schema, enables and forces row level security; it creates nothing and cannot enter
--     the identity schema. Cases 12 and 13 look at schema public only; this case closes that from the role's side.
do $$
declare r record; k int := 0; thay text[] := '{}';
begin
  for r in select q.oid, q.ten from pg_temp.quan_he_ngoai_he_thong() q where q.loai in ('r', 'p', 'f') loop
    if has_any_column_privilege('quy_hang_app', r.oid, 'SELECT')
       or has_any_column_privilege('quy_hang_app', r.oid, 'INSERT')
       or has_any_column_privilege('quy_hang_app', r.oid, 'UPDATE')
       or has_table_privilege('quy_hang_app', r.oid, 'DELETE') then
      k := k + 1;
      thay := thay || r.ten;
      if not exists (select from pg_class c where c.oid = r.oid and c.relrowsecurity and c.relforcerowsecurity) then
        raise exception 'HỎNG vai-api-chi-cham-bang-co-luat: % — vai chạm được mà không bật và ép luật theo dòng', r.ten;
      end if;
    end if;
  end loop;
  -- Positive control: the scan sees the three company tables the API role is known to read.
  if not thay @> array['public.agreements', 'public.companies', 'public.company_members'] then
    raise exception 'HỎNG vai-api-chi-cham-bang-co-luat: bản quét không thấy đủ ba bảng công ty, chỉ thấy %', thay;
  end if;
  -- Shared catalogs (row 9a): a table without company_id that the role reaches must be on this written list, and the
  -- role only reads it: the permission table, app.permissions (006_bang_quyen_theo_vai.sql), and the five tables of the
  -- shared unit catalog (007_danh_muc_nhu_invest.sql).
  for r in select q.oid, q.ten from pg_temp.quan_he_ngoai_he_thong() q
           where q.loai in ('r', 'p', 'f') and q.ten = any (thay)
             and q.ten <> 'public.companies'
             and not exists (select from pg_attribute a
                             where a.attrelid = q.oid and a.attname = 'company_id' and not a.attisdropped) loop
    if r.ten <> all (array['app.permissions',
                           -- 007_danh_muc_nhu_invest.sql (hàng 7d): danh mục căn dùng chung.
                           'public.catalog_nodes', 'public.catalog_buildings', 'public.catalog_stacks',
                           'public.catalog_units', 'public.catalog_aliases',
                           -- 069_nguon_du_an.sql (hàng DT-11): dự án của danh mục đến từ nguồn nào.
                           'public.catalog_project_sources']) then
      raise exception 'HỎNG vai-api-chi-cham-bang-co-luat: % — bảng không có company_id mà vai chạm được, không phải danh mục chung đã khai', r.ten;
    end if;
    if has_any_column_privilege('quy_hang_app', r.oid, 'INSERT')
       or has_any_column_privilege('quy_hang_app', r.oid, 'UPDATE')
       or has_table_privilege('quy_hang_app', r.oid, 'DELETE') then
      raise exception 'HỎNG vai-api-chi-cham-bang-co-luat: % — vai ghi được danh mục chung', r.ten;
    end if;
  end loop;
  for r in select n.nspname from pg_namespace n
           where n.nspname not like 'pg\_%' and has_schema_privilege('quy_hang_app', n.oid, 'CREATE') loop
    raise exception 'HỎNG vai-api-chi-cham-bang-co-luat: vai có quyền tạo trong schema %', r.nspname;
  end loop;
  if exists (select from pg_namespace where nspname = 'identity')
     and has_schema_privilege('quy_hang_app', 'identity', 'USAGE') then
    raise exception 'HỎNG vai-api-chi-cham-bang-co-luat: vai vào được schema identity';
  end if;
  raise notice 'ok vai-api-chi-cham-bang-co-luat — % bảng', k;
end $$;

-- 18. Views do not bypass row security (Ngoài-4, 14, 19): a view runs as its owner unless it is security_invoker, and
--     a materialized view has no row security at all. Every view the API role can read must be security_invoker; no
--     materialized view may be readable by it.
create function pg_temp.dang_xem_vuot() returns table (ten text, doc_duoc int) language sql as $f$
  with doc as (
    select q.oid, q.ten, q.loai from pg_temp.quan_he_ngoai_he_thong() q
    where q.loai in ('v', 'm') and has_any_column_privilege('quy_hang_app', q.oid, 'SELECT')
  )
  select d.ten, (select count(*)::int from doc) from doc d
  where d.loai = 'm'
     or not exists (select from pg_class c, unnest(coalesce(c.reloptions, '{}')) o
                    where c.oid = d.oid
                      and lower(o) in ('security_invoker=true', 'security_invoker=on', 'security_invoker=1',
                                       'security_invoker=yes'))
  union all
  select null, (select count(*)::int from doc);
$f$;
-- Positive control in its own transaction: a security_invoker view granted to the API role is counted, not named.
begin;
create view public.agreements_doi_chung with (security_invoker = true) as select id, company_id from agreements;
grant select on public.agreements_doi_chung to quy_hang_app;
do $$
declare ten_vuot text[]; dem int;
begin
  select array_agg(ten) filter (where ten is not null), max(doc_duoc) into ten_vuot, dem from pg_temp.dang_xem_vuot();
  if ten_vuot is not null or dem <> 1 then
    raise exception 'HỎNG dang-xem-khong-vuot-luat: đối chứng — dạng xem chạy theo người đọc bị nêu (%) hoặc không được đếm (%)',
      ten_vuot, dem;
  end if;
end $$;
rollback;
do $$
declare ten_vuot text[]; dem int;
begin
  select array_agg(ten order by ten) filter (where ten is not null), max(doc_duoc) into ten_vuot, dem
  from pg_temp.dang_xem_vuot();
  if ten_vuot is not null then
    raise exception 'HỎNG dang-xem-khong-vuot-luat: % — dạng xem vai đọc được mà không chạy theo quyền người đọc, hoặc là dạng xem vật chất hoá',
      array_to_string(ten_vuot, ', ');
  end if;
  raise notice 'ok dang-xem-khong-vuot-luat — % dạng xem', dem;
end $$;

-- 19. Privileged functions are a written list (Ngoài-4, 14, 19): a SECURITY DEFINER function runs as its owner, so one
--     the API role can call — directly or through PUBLIC, which every new function gets by default — or that a trigger
--     on a table the role can write calls, must be listed here with its owner and a pinned search_path. The list is the
--     identity exception the owner approved: row 8 (dang-nhap-ma-email#d-20261111T052230Z-14), row 9
--     (moi-nguoi-gan-vai#d-20261111T084753Z-14), row 11 (nhap-excel#d-20261117T064233Z-63), row 13
--     (so-chu-nha#d-20261204T233728Z-10, Hỏi-3, approved at the scope gate seal d-20261205T005932Z-20) and row 13a
--     (lien-he-tren-luoi#d-20261207T063929Z-32, Hỏi-1; d-20261207T072248Z-38, member names) and row 14
--     (hom-nay#d-20261209T014624Z-45, Gate 1.5, the reveal marks of today), row 18a (khoa-nguoi-ban-giao#d-20261213T220250Z-25,
--     Gate 1.5, lock and handover) and row 18b (sua-go-xoa-du-lieu#d-20261213T205504Z-37 scope gate,
--     #d-20261213T220258Z-42 Gate 1.5: erasing a contact's name and number, removing a listing) and row 18c
--     (go-thanh-vien#d-20261217T115247Z-24, Gate 1.5: removing a member). Row ZL-1 is the second exception, for the messaging
--     service (noi-zalo-cua-san#d-20261222T034708Z-34, Gate 1.5; decision 0093), row ZL-2 widens it to the inbox
--     (hop-thu-doc-va-tra-loi#d-20261224T044759Z-29, Gate 1.5; decision 0101), and row ZL-7 to where the photos of a source
--     are (the-can-va-anh-chu-gui#d-20261225T001345Z-54, Gate 1.5). A further function needs the owner's word first.
create temp table ham_cho_phep (lich text not null, chu name not null, duyet text not null);
insert into ham_cho_phep values
  ('app.login_request_code', 'quy_hang_identity', 'dang-nhap-ma-email#d-20261111T052230Z-14'),
  ('app.login_verify_code', 'quy_hang_identity', 'dang-nhap-ma-email#d-20261111T052230Z-14'),
  ('app.session_read', 'quy_hang_identity', 'dang-nhap-ma-email#d-20261111T052230Z-14'),
  ('app.session_companies', 'quy_hang_identity', 'dang-nhap-ma-email#d-20261111T052230Z-14'),
  ('app.session_set_company', 'quy_hang_identity', 'dang-nhap-ma-email#d-20261111T052230Z-14'),
  ('app.session_end', 'quy_hang_identity', 'dang-nhap-ma-email#d-20261111T052230Z-14'),
  ('app.member_roles', 'quy_hang_identity', 'moi-nguoi-gan-vai#d-20261111T084753Z-14'),
  ('app.member_list', 'quy_hang_identity', 'moi-nguoi-gan-vai#d-20261111T084753Z-14'),
  ('app.member_invite', 'quy_hang_identity', 'moi-nguoi-gan-vai#d-20261111T084753Z-14'),
  ('app.member_set_roles', 'quy_hang_identity', 'moi-nguoi-gan-vai#d-20261111T084753Z-14'),
  -- 016_nhap_excel_dau_chu.sql (hàng 11): the owner's word «Cho thấy (lối A)», 2026-11-17.
  ('app.import_list_agents', 'quy_hang_identity', 'nhap-excel#d-20261117T064233Z-63'),
  -- 022_chu_nha_cua_can.sql (hàng 13): the id of the company's contact for one number, nothing else; refused unless the
  -- caller may record an owner (Hỏi-3, the owner's word at the scope gate, 2026-12-05).
  ('app.contact_for_phone', 'quy_hang_identity', 'so-chu-nha#d-20261204T233728Z-10'),
  -- 028_lien_he_tren_luoi.sql (hàng 13a): the numbers of one contact, for a person who may see them (Hỏi-1 lối D and
  -- Hỏi-2 lối R1 with its guard, the owner's word at the scope gate, 2026-12-07).
  ('app.contact_phones', 'quy_hang_identity', 'lien-he-tren-luoi#d-20261207T063929Z-32'),
  -- 028_lien_he_tren_luoi.sql (hàng 13a): ids and names of the caller's own company members, for a person who may view
  -- contacts. Allowed for now by the supervisor (G-0712-17); the owner's word is asked at the evidence gate. Without it
  -- a new migration drops the function and this line goes.
  ('app.contact_members', 'quy_hang_identity', 'lien-he-tren-luoi#d-20261207T072248Z-38'),
  -- 031_dau_mo_so_hom_nay.sql (hàng 14): the caller's own reveal marks of today, as listing and time, for the listings
  -- asked; the owner approved the plan that names it at Gate 1.5 (2026-12-09). Case 38 holds it.
  ('app.my_reveals_today', 'quy_hang_identity', 'hom-nay#d-20261209T014624Z-45'),
  -- 032_nhat_ky_quan_tri.sql (hàng 19a): the triggers' one writer of the admin log, and the names of the people in the
  -- company's admin log for a person who may read it (Hỏi-8, the owner's word at Gate 1.5, 2026-12-09).
  ('app.admin_event_record', 'quy_hang_identity', 'bang-quyen-va-nhat-ky#d-20261209T081725Z-38'),
  ('app.admin_log_people', 'quy_hang_identity', 'bang-quyen-va-nhat-ky#d-20261209T081725Z-38'),
  -- 038_khoa_nguoi_ban_giao.sql (hàng 18a): the company of the session, empty when its person is locked there (read
  -- as the identity role, since the read rule of company_members calls it); lock and unlock; the handover list, its
  -- recipients, the handover and its undo. The owner approved the plan that names them at Gate 1.5 (2026-12-14).
  ('app.current_company_id', 'quy_hang_identity', 'khoa-nguoi-ban-giao#d-20261213T220250Z-25'),
  ('app.member_lock', 'quy_hang_identity', 'khoa-nguoi-ban-giao#d-20261213T220250Z-25'),
  ('app.member_unlock', 'quy_hang_identity', 'khoa-nguoi-ban-giao#d-20261213T220250Z-25'),
  ('app.handover_list', 'quy_hang_identity', 'khoa-nguoi-ban-giao#d-20261213T220250Z-25'),
  ('app.handover_recipients', 'quy_hang_identity', 'khoa-nguoi-ban-giao#d-20261213T220250Z-25'),
  ('app.member_hand_over', 'quy_hang_identity', 'khoa-nguoi-ban-giao#d-20261213T220250Z-25'),
  ('app.member_hand_over_undo', 'quy_hang_identity', 'khoa-nguoi-ban-giao#d-20261213T220250Z-25'),
  -- 044_sua_go_xoa_du_lieu.sql (hàng 18b): empties one contact's name, numbers, email and notes with its merge chain, for
  -- a team lead; removes one listing not sold, not leased and not sent, for its keeper or a team lead. Company from the
  -- session, nothing returned but a code (Hỏi-1, Hỏi-5, Hỏi-8; the owner approved the plan at Gate 1.5, 2026-12-14; the
  -- supervisor's five rules, G 14/12). Cases 43 and 44 hold them.
  ('app.erase_contact', 'quy_hang_identity', 'sua-go-xoa-du-lieu#d-20261213T220258Z-42'),
  ('app.remove_listing', 'quy_hang_identity', 'sua-go-xoa-du-lieu#d-20261213T220258Z-42'),
  -- 049_xoa_du_lieu_khong_sot.sql (hàng 18e; replaces 045's app.removed_contact_for_phone, which 049 drops): the ids of
  -- every removed, not erased contact of the session's company that keeps a whole number, and the mark of every such
  -- contact that keeps a whole number of a contact about to be erased, for a team lead only; ids only, no name or number
  -- (the owner approved it at Gate 1, 2026-12-17). Cases 45 and 47 hold them.
  ('app.removed_contacts_for_phone', 'quy_hang_identity', 'xoa-du-lieu-khong-sot#d-20261217T020756Z-18'),
  ('app.mark_same_number_for_erase', 'quy_hang_identity', 'xoa-du-lieu-khong-sot#d-20261217T020756Z-18'),
  -- 050_go_thanh_vien.sql (hàng 18c): removes one locked member of the session's company who holds no open listing and
  -- no open contact; and the trigger guard that refuses a removed member as a listing's keeper or a contact's owner
  -- (the owner approved the plan that names them at Gate 1.5, 2026-12-17). Case 48 holds them.
  ('app.member_remove', 'quy_hang_identity', 'go-thanh-vien#d-20261217T115247Z-24'),
  ('app.member_not_removed_guard', 'quy_hang_identity', 'go-thanh-vien#d-20261217T115247Z-24'),
  -- 054_nhan_can_doi_nguoi_giu.sql (hàng 18d): app.claim_listing(uuid), a list agent takes one unkept listing of the
  -- session's company for himself; app.change_list_agent(uuid, uuid, uuid), a team lead moves one listing from the keeper
  -- read to another working list agent or to nobody. Company from the session, a code and the keeper's name returned
  -- (the owner approved the plan that names them at Gate 1.5, 2026-12-18).
  ('app.claim_listing', 'quy_hang_identity', 'nhan-can-va-doi-nguoi-giu#d-20261218T133740Z-22'),
  ('app.change_list_agent', 'quy_hang_identity', 'nhan-can-va-doi-nguoi-giu#d-20261218T133740Z-22'),
  -- 080_nguon_anh_the_can_va_anh_chu_gui.sql (hàng ZL-7): for keys of a source, one row per photo in use in the session's
  -- company, with the listing only when the caller keeps it (the owner's word at Gate 1.5, 2026-12-25). Case 33 holds it.
  -- app.erase_photos_by_source of the same migration is not here: no role may call it. The trigger below calls it (081): the
  -- photos of an erased person go as their conversation is deleted, which the API role cannot do. The third function of 081,
  -- app.unit_card_refusal_at_grant, is not here either: only the messaging service may ask it.
  ('app.photos_by_source', 'quy_hang_identity', 'the-can-va-anh-chu-gui#d-20261225T001345Z-54'),
  ('app.contact_photos_erased', 'quy_hang_identity', 'the-can-va-anh-chu-gui#d-20261225T001345Z-54'),
  -- 081 again: the keys of the photos a removed contact sent, to whoever may erase them, in the session's company only (the
  -- owner's word of 2026-12-26).
  ('app.photo_keys_of_removed_contact', 'quy_hang_identity', 'the-can-va-anh-chu-gui#d-20261226T005548Z-77'),
  -- 064_zalo_cua_san.sql (hàng ZL-1): the messaging service, no person and no company, says how its connections are and asks
  -- what to do. They run as quy_hang_messaging, which reads and changes the messaging tables and nothing else; the
  -- company comes from the row; a signed-in session is refused (the owner approved the plan that names them at Gate 1.5,
  -- 2026-12-22). Case 52 holds them.
  ('app.messaging_service_report', 'quy_hang_messaging', 'noi-zalo-cua-san#d-20261222T034708Z-34'),
  ('app.messaging_service_work', 'quy_hang_messaging', 'noi-zalo-cua-san#d-20261222T034708Z-34'),
  -- 072_hop_thu_zalo.sql (hàng ZL-2): a person of the session places one task for one person, reads how it ended, links what
  -- was found to a contact, and reads how the connection is; the conversations follow a contact that is merged or erased.
  -- Company and person from the session (the owner approved the plan that names them at Gate 1.5, 2026-12-24). The case
  -- hop-thu-theo-san holds them. The last one runs by trigger only: a message or a note carries the name of its writer.
  ('app.messaging_place_task', 'quy_hang_messaging', 'hop-thu-doc-va-tra-loi#d-20261224T044759Z-29'),
  ('app.messaging_read_task', 'quy_hang_messaging', 'hop-thu-doc-va-tra-loi#d-20261224T044759Z-29'),
  ('app.messaging_state', 'quy_hang_messaging', 'hop-thu-doc-va-tra-loi#d-20261224T044759Z-29'),
  ('app.messaging_link_found', 'quy_hang_messaging', 'hop-thu-doc-va-tra-loi#d-20261224T044759Z-29'),
  ('app.messaging_follow_contact', 'quy_hang_messaging', 'hop-thu-doc-va-tra-loi#d-20261224T044759Z-29'),
  ('app.messaging_author_name', 'quy_hang_identity', 'hop-thu-doc-va-tra-loi#d-20261225T084053Z-72'),
  -- 073_quan_he_zalo.sql (hàng ZL-4): the names of who looked an owner up or invited them, of the session's company, for a
  -- person who may look one up; the owner approved the plan that names it at Gate 1.5 (2026-12-24). The case
  -- quan-he-zalo-theo-san holds it.
  ('app.messaging_member_names', 'quy_hang_identity', 'so-co-zalo-va-ket-ban#d-20261224T074845Z-78'),
  -- An erasure looks a last time whether a conversation moved to a contact nobody was told of, and goes back whole if so. It
  -- reads ids and the erase mark, which its role could read already, and changes nothing. The case is in
  -- tests/db/ket-ban-nhac-xoa.db.test.ts.
  ('app.messaging_nobody_left_behind', 'quy_hang_identity', 'so-co-zalo-va-ket-ban#d-20261225T134603Z-180'),
  -- 074_giao_va_quyen_hop_thu.sql (hàng ZL-3): the conversations the person of the session is in charge of, ids only; the side a
  -- unit takes from the number its owner is recorded by; and the two trigger functions that keep where a number and a unit
  -- come from. Company from the session or from the row (the owner approved the plan that names them at Gate 1.5,
  -- 2026-12-24). The case giao-cuoc-theo-san holds them.
  ('app.my_conversations', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  -- Ids only, of the company of the session: the conversations the row rules close to every role because the contact was removed.
  -- The owner's word of 2026-12-25, 15:38: one of the eleven rights to read.
  ('app.conversations_of_removed_contacts', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261225T090354Z-208'),
  ('app.contact_number_side', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  ('app.keep_contact_numbers', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  -- By name since the owner's word of 2026-12-25, 20:47: the plan only described what it does.
  ('app.keep_owner_side', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261225T155646Z-213'),
  -- 075_giao_cuoc.sql (hàng ZL-3): give a conversation to somebody of the same company, whom it can be given to, who else has it
  -- open; and of the conversations the person of the session reads, the name, who is in charge and which units stand beside.
  -- Company and person from the session. The same plan and the same case.
  ('app.messaging_assign', 'quy_hang_messaging', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  ('app.messaging_here', 'quy_hang_messaging', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  ('app.conversation_assignees', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  ('app.conversation_people', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  ('app.conversation_units', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  -- The two triggers that end an assignment when a conversation goes to another contact, and write the line that says so. Nobody
  -- calls them; the API role may write some columns of the table they watch. The owner's word of 2026-12-25, 20:47.
  ('app.end_assignment_on_move', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261225T155646Z-214'),
  ('app.write_assignment_ended', 'quy_hang_messaging', 'hop-thu-giao-va-quyen#d-20261225T155646Z-215'),
  -- 076_khoa_va_xac_nhan.sql (hàng ZL-3): what a stranger says of themselves, the card for a call, the press after it, and why a
  -- conversation is locked. Company and person from the session; an id of another company is answered as one that is not there.
  -- The same plan and the same case for the first three.
  ('app.messaging_claim', 'quy_hang_messaging', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  ('app.messaging_call_card', 'quy_hang_messaging', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  ('app.messaging_confirm', 'quy_hang_messaging', 'hop-thu-giao-va-quyen#d-20261224T142617Z-108'),
  -- The door to app.messaging_lock, which no person calls: another of the eleven.
  ('app.conversation_lock', 'quy_hang_messaging', 'hop-thu-giao-va-quyen#d-20261225T090354Z-208'),
  -- 077_so_tu_khai_la_cua_ai.sql (hàng ZL-3): whether the number a stranger typed is an owner's, a buyer's or stands at two
  -- contacts. One word back, no name and no id, and only to somebody who may save that stranger.
  ('app.messaging_claimed_is', 'quy_hang_identity', 'hop-thu-giao-va-quyen#d-20261226T230257Z-235'),
  -- 078_tin_hoi_ve_can.sql (hàng ZL-5): what a press of send would be refused for right now. Company and person from the session.
  -- By name in the plan the owner approved at Gate 1.5; case 52e.
  ('app.messaging_may_send', 'quy_hang_messaging', 'nhan-chu-nha-tu-hom-nay#d-20261224T142617Z-49'),
  -- 079_lan_bam_mat_cau_tra_loi.sql (hàng ZL-5): whether a press of send whose answer was lost was stored. Only a press of the person of
  -- the session, in the company of the session; ids only, no word of a message, and it changes nothing. The owner's word of 2026-12-26,
  -- 18:22. tests/db/nhan-chu-nha-doc-lai.db.test.ts and nhan-chu-nha-cua.db.test.ts hold it.
  ('app.messaging_stored', 'quy_hang_messaging', 'nhan-chu-nha-tu-hom-nay#d-20261226T112257Z-150'),
  -- 082_phia_cua_dong.sql (hàng ZL-8a): the buyers the session's person looks after; and two trigger functions, on
  -- contacts, listing_owners and company_members, which give a conversation's lines their side and stop what waits for a buyer who
  -- changed hands. The owner
  -- approved the plan that names them at Gate 1.5 (2026-12-25). The case phia-dong-theo-san holds them.
  ('app.my_buyer_contacts', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  -- Two triggers on the lines themselves, which the API role adds to (a note): a new line takes its side, and the count of a side follows.
  ('app.messaging_stamp_side', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  ('app.messaging_keep_sides', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  ('app.messaging_become_a_side', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  ('app.messaging_hand_over', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  -- 083_dau_khach_trong_hop_thu.sql (hàng ZL-8a): of the conversations the session's person reads, which sides they read, whether
  -- the person ever wrote, and which wait for a side; the side a team lead gives one line; and whether a conversation given to the
  -- session's person stands still. Company and person from the session. The same plan names them.
  ('app.my_conversation_sides', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  ('app.messaging_wrote', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  ('app.messaging_unclear', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  ('app.messaging_set_entry_side', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  ('app.conversation_set_aside', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  -- Not named in the plan, and each comes with a right taken away: the API role no longer reads whom a conversation was given to, nor
  -- who invited or looked somebody up. The owner's words of 2026-12-25 (15:38 and 20:47).
  -- The first also says whether the conversation left a merge, from the one column its role may read for that (085). The owner's word of
  -- 2026-12-26, 20:55 (d-20261226T135627Z-105).
  ('app.conversation_given', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261225T084954Z-53'),
  ('app.messaging_inviters', 'quy_hang_messaging', 'ket-ban-va-nhan-tin-khach#d-20261225T135315Z-71'),
  -- 084_tim_moi_nhan_khach.sql (hàng ZL-8a): the day of the last merge into a buyer, who merged, and three digits for whoever opens
  -- the numbers of that contact anyway. The same plan names it.
  ('app.messaging_merge_notice', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38'),
  -- 085_tra_loi_thanh_ket_qua_goi.sql (hàng ZL-6): has an owner of a unit the caller keeps another unit the caller does not
  -- keep, yes or no; the owner said yes to it at Gate 1.5 (2026-12-25). The case goi-y-tra-loi-theo-san holds it.
  ('app.owner_has_unit_elsewhere', 'quy_hang_identity', 'tra-loi-thanh-ket-qua-goi#d-20261224T230822Z-42'),
  -- 085_xin_ten_theo_cuoc.sql: the names of everybody who ever was of the brokerage, for hiding them before an owner's
  -- reply is sent; only for who keeps a unit of that owner. The owner said yes on 2026-12-26. The same case holds it.
  ('app.reply_names_to_hide', 'quy_hang_identity', 'tra-loi-thanh-ket-qua-goi#d-20261226T041414Z-110'),
  -- 086_moi_dong_deu_cua_chu_nha.sql (hàng ZL-8a over ZL-6): is all that was said between two lines the owner's, yes or no; only to who
  -- keeps a unit of that owner. WAITS FOR THE OWNER'S WORD. The case goi-y-tra-loi-theo-san holds it.
  ('app.reply_all_owners', 'quy_hang_identity', 'ket-ban-va-nhan-tin-khach#___'),
  -- 086_gui_can_qua_zalo.sql (hàng ZL-8, câu 1b): which unit kept a message from going, by trigger.
  ('app.note_moved_units', 'quy_hang_identity', 'gui-can-qua-zalo-cua-san#d-20261225T143204Z-30'),
  -- 093_bo_chu_goc_cua_lan_nap.sql: the original text of imported files, past its 30 days. A trigger function nobody calls; the company
  -- comes from the row that fired it. The owner said yes to it by name on 2027-01-01. The case nhap-excel-theo-san holds it.
  ('app.import_text_expires', 'quy_hang_identity', 'nap-tep-xoa-chu-goc#d-20270101T100741Z-16');
do $$
declare r record; k int := 0;
begin
  for r in
    select distinct format('%s.%s', n.nspname, p.proname) as lich, pg_get_userbyid(p.proowner) as chu, p.proconfig
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where p.prosecdef
      and n.nspname not in ('pg_catalog', 'information_schema') and n.nspname not like 'pg\_temp%'
      and (has_function_privilege('quy_hang_app', p.oid, 'EXECUTE')
           or exists (select from pg_trigger t
                      where t.tgfoid = p.oid and not t.tgisinternal
                        -- A right on one column is enough to run the trigger.
                        and (has_any_column_privilege('quy_hang_app', t.tgrelid, 'INSERT')
                             or has_any_column_privilege('quy_hang_app', t.tgrelid, 'UPDATE')
                             or has_table_privilege('quy_hang_app', t.tgrelid, 'DELETE'))))
    order by 1
  loop
    k := k + 1;
    if not exists (select from ham_cho_phep h where h.lich = r.lich) then
      raise exception 'HỎNG ham-dac-quyen-trong-danh-sach: % (chủ %) — hàm đặc quyền vai gọi được hay trigger gọi tới, không có trong danh sách',
        r.lich, r.chu;
    end if;
    if not exists (select from ham_cho_phep h where h.lich = r.lich and h.chu = r.chu) then
      raise exception 'HỎNG ham-dac-quyen-trong-danh-sach: % — chủ là %, danh sách ghi khác', r.lich, r.chu;
    end if;
    if not exists (select from unnest(coalesce(r.proconfig, '{}')) c where c like 'search\_path=%') then
      raise exception 'HỎNG ham-dac-quyen-trong-danh-sach: % — không ghim đường tìm', r.lich;
    end if;
  end loop;
  if k <> (select count(*) from ham_cho_phep) then
    raise exception 'HỎNG ham-dac-quyen-trong-danh-sach: tìm thấy % hàm, danh sách có % — hàm trong danh sách đã mất hay đổi',
      k, (select count(*) from ham_cho_phep);
  end if;
  raise notice 'ok ham-dac-quyen-trong-danh-sach — % hàm', k;
end $$;

-- 20. Views do not write past row security (row 7b, hồ sơ cach-ly-dang-xem-chi-ghi): case 18 looks only at views the
--     API role can read, but a plain view runs as its owner for INSERT, UPDATE and DELETE too, and those need no
--     SELECT. Every view the role can insert into, update (any column) or delete from — granted directly, through
--     PUBLIC or through a parent role — must be security_invoker. Materialized views cannot be written.
create function pg_temp.dang_xem_ghi() returns table (ten text, quyen text, theo_nguoi_doc boolean) language sql as $f$
  select q.ten, p.quyen,
         exists (select from pg_class c, unnest(coalesce(c.reloptions, '{}')) o
                 where c.oid = q.oid
                   and lower(o) in ('security_invoker=true', 'security_invoker=on', 'security_invoker=1',
                                    'security_invoker=yes'))
  from pg_temp.quan_he_ngoai_he_thong() q
  cross join unnest(array['INSERT', 'UPDATE', 'DELETE']) as p(quyen)
  where q.loai = 'v'
    and case p.quyen when 'DELETE' then has_table_privilege('quy_hang_app', q.oid, 'DELETE')
                     else has_any_column_privilege('quy_hang_app', q.oid, p.quyen) end
  order by 1, 2;
$f$;
do $$
declare doi_chung int; doi_chung_bi_neu boolean; dem int; vuot text[];
begin
  -- Positive control in a subtransaction that is always undone: a security_invoker view with insert, update on one
  -- column and delete granted to the API role is counted once and not named.
  begin
    create view public.agreements_doi_chung_ghi with (security_invoker = true) as select * from agreements;
    grant insert, delete on public.agreements_doi_chung_ghi to quy_hang_app;
    grant update (counterparty) on public.agreements_doi_chung_ghi to quy_hang_app;
    select count(distinct ten), bool_or(not theo_nguoi_doc) into doi_chung, doi_chung_bi_neu
    from pg_temp.dang_xem_ghi() where ten = 'public.agreements_doi_chung_ghi';
    raise sqlstate 'U7B00';
  exception when sqlstate 'U7B00' then null;
  end;
  if doi_chung <> 1 or doi_chung_bi_neu then
    raise exception 'HỎNG dang-xem-ghi-khong-vuot-luat: đối chứng — dạng xem chạy theo người đọc được đếm % lần, bị nêu: %',
      doi_chung, doi_chung_bi_neu;
  end if;
  select count(distinct ten), array_agg(ten || ' ' || quyen order by ten, quyen) filter (where not theo_nguoi_doc)
    into dem, vuot
  from pg_temp.dang_xem_ghi();
  if vuot is not null then
    raise exception 'HỎNG dang-xem-ghi-khong-vuot-luat: % — dạng xem vai ghi được mà không chạy theo quyền người đọc',
      array_to_string(vuot, ', ');
  end if;
  raise notice 'ok dang-xem-ghi-khong-vuot-luat — % dạng xem, đối chứng %', dem, doi_chung;
end $$;

-- 21. The company layer (row 7e, hồ sơ lop-rieng-cua-san): each of the five tables, with one row of A as the owner,
--     shows that row to A's admin and nothing to B's admin or to a session without a company; A cannot write a row in
--     B's name; the API role cannot delete from any of them. Positive control: A's admin reads its five rows back.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name)
  values ('00000000-0000-4000-8000-0000000000b1', 'quan-tri-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles)
  values ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', '[Tên]', '{CompanyAdmin}');
insert into company_labels (company_id, concept, label)
  values ('00000000-0000-4000-8000-00000000000a', 'Building', 'Block');
insert into company_fields (company_id, code, name, kind, options, position)
  values ('00000000-0000-4000-8000-00000000000a', 'huong_view', 'Hướng view', 'single_select', '["Biển"]', 1);
insert into company_value_aliases (company_id, field, raw, raw_fold, value)
  values ('00000000-0000-4000-8000-00000000000a', 'directionFaces', 'ĐN', 'dn', 'Southeast');
insert into company_pending_units (company_id, raw_code)
  values ('00000000-0000-4000-8000-00000000000a', 'SA5-12.08');
insert into company_import_templates (company_id, name, signature, columns)
  values ('00000000-0000-4000-8000-00000000000a', 'Mẫu A', '{ma can}', '[{"target":"Listing.unitNumber"}]');
-- Row NT-G (migrations 046, 047): the pending unit of A carries a project of the shared catalog.
insert into catalog_nodes (slug, node_type, name) values ('khu-cach-ly', 'project', '[Khu cách ly]');
update company_pending_units set subdivision_key = 'khu-cach-ly';
set local role quy_hang_app;
create function pg_temp.dem_lop_rieng() returns int[] language sql as $f$
  select array[(select count(*) from company_labels)::int, (select count(*) from company_fields)::int,
               (select count(*) from company_value_aliases)::int, (select count(*) from company_pending_units)::int,
               (select count(*) from company_import_templates)::int];
$f$;
do $$
declare n int[]; cau text; bang text;
        khoa text; dong int;
begin
  -- Row NT-G: the project of a pending unit is its company's own. First, so a table left without its row rule is named
  -- by the column: B's admin, who may assign projects in B, neither reads A's project nor changes it.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  if exists (select 1 from company_pending_units where subdivision_key is not null) then
    raise exception 'HỎNG lop-rieng-theo-san: column readable across companies — company_pending_units.subdivision_key';
  end if;
  update company_pending_units set subdivision_key = null;
  get diagnostics dong = row_count;
  if dong <> 0 then
    raise exception 'HỎNG lop-rieng-theo-san: column writable across companies — company_pending_units.subdivision_key (% dòng)', dong;
  end if;
  -- Positive control: A's admin reads the project, untouched, and may write it.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select subdivision_key into khoa from company_pending_units;
  if khoa is distinct from 'khu-cach-ly' then
    raise exception 'HỎNG lop-rieng-theo-san: đối chứng — quản trị sàn A đọc dự án của căn chờ ra %', khoa;
  end if;
  update company_pending_units set subdivision_key = 'khu-cach-ly';
  get diagnostics dong = row_count;
  if dong <> 1 then
    raise exception 'HỎNG lop-rieng-theo-san: đối chứng — quản trị sàn A ghi dự án cho % căn chờ', dong;
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  n := pg_temp.dem_lop_rieng();
  if n <> array[1, 1, 1, 1, 1] then
    raise exception 'HỎNG lop-rieng-theo-san: đối chứng — quản trị sàn A thấy % dòng', n;
  end if;
  -- Each of the five tables: no row in B's name, and no delete at all (retiring is the only way out).
  foreach cau in array array[
    'insert into company_labels (company_id, concept, label) values (''00000000-0000-4000-8000-00000000000b'', ''Unit'', ''X'')',
    'insert into company_fields (company_id, code, name, kind, position) values (''00000000-0000-4000-8000-00000000000b'', ''x'', ''X'', ''text'', 1)',
    'insert into company_value_aliases (company_id, field, raw, raw_fold, value) values (''00000000-0000-4000-8000-00000000000b'', ''directionFaces'', ''X'', ''x'', ''North'')',
    'insert into company_pending_units (company_id, raw_code) values (''00000000-0000-4000-8000-00000000000b'', ''X-1'')',
    'insert into company_import_templates (company_id, name, signature, columns) values (''00000000-0000-4000-8000-00000000000b'', ''X'', ''{x}'', ''[]'')'
  ] loop
    perform pg_temp.phai_loi('lop-rieng-theo-san', cau, 'row-level security');
  end loop;
  foreach bang in array array['company_labels', 'company_fields', 'company_value_aliases', 'company_pending_units',
                              'company_import_templates'] loop
    perform pg_temp.phai_loi('lop-rieng-theo-san', 'delete from ' || bang, 'permission denied');
  end loop;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  n := pg_temp.dem_lop_rieng();
  if n <> array[0, 0, 0, 0, 0] then
    raise exception 'HỎNG lop-rieng-theo-san: sàn B thấy % dòng của A', n;
  end if;
  perform set_config('app.company_id', '', true);
  n := pg_temp.dem_lop_rieng();
  if n <> array[0, 0, 0, 0, 0] then
    raise exception 'HỎNG lop-rieng-theo-san: phiên chưa chọn sàn thấy % dòng', n;
  end if;
  raise notice 'ok lop-rieng-theo-san — 5 bảng';
end $$;
rollback;

-- 21b. The projects a company made (row DT-5, hồ sơ du-an-cho-khop, migration 061): a project of A shows to A's admin and to
--     nobody else; B's admin neither writes a row in A's name nor links a pending unit to A's project; the API role neither
--     renames nor deletes one. Positive control: A's admin reads it, adds one and links its own pending unit to it. Row DT-11: the
--     same for its link to the catalog, and for the unit that remembers it came through that link.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name)
  values ('00000000-0000-4000-8000-0000000000b1', 'quan-tri-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles)
  values ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', '[Tên]', '{CompanyAdmin}');
insert into company_pending_subdivisions (id, company_id, name, name_key)
  values ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Dự án A]', '[du an a]');
-- Row DT-11 (migration 070): A linked its project to the shared catalog.
insert into catalog_nodes (slug, node_type, name) values ('khu-cach-ly', 'project', '[Khu cách ly]');
update company_pending_subdivisions set subdivision_key = 'khu-cach-ly', matched_at = now();
insert into company_pending_units (id, company_id, raw_code) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', 'A-01'),
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-00000000000b', 'B-01');
set local role quy_hang_app;
do $$
declare dong int;
begin
  -- B first, so a table left without its row rule is named here.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into dong from company_pending_subdivisions;
  if dong <> 0 then
    raise exception 'HỎNG du-an-cho-theo-san: sàn B thấy % dự án của A', dong;
  end if;
  perform pg_temp.phai_loi('du-an-cho-theo-san',
    'insert into company_pending_subdivisions (company_id, name, name_key) values (''00000000-0000-4000-8000-00000000000a'', ''X'', ''x'')',
    'row-level security');
  perform pg_temp.phai_loi('du-an-cho-theo-san',
    'update company_pending_units set pending_subdivision_id = ''00000000-0000-4000-8000-0000000000d1''',
    'foreign key');
  perform pg_temp.phai_loi('du-an-cho-theo-san', 'update company_pending_subdivisions set name = ''X''', 'permission denied');
  -- Row DT-11: B's admin may link and take back in B, and reaches neither A's link nor A's project from a unit of B.
  update company_pending_subdivisions set subdivision_key = null, matched_at = null, unlinked_at = now();
  get diagnostics dong = row_count;
  if dong <> 0 then
    raise exception 'HỎNG du-an-cho-theo-san: sàn B gỡ % chỗ nối của A', dong;
  end if;
  perform pg_temp.phai_loi('du-an-cho-theo-san',
    'update company_pending_units set subdivision_key = ''khu-cach-ly'', via_pending_subdivision_id = ''00000000-0000-4000-8000-0000000000d1''',
    'foreign key');
  perform pg_temp.phai_loi('du-an-cho-theo-san', 'delete from company_pending_subdivisions', 'permission denied');
  perform set_config('app.company_id', '', true);
  select count(*) into dong from company_pending_subdivisions;
  if dong <> 0 then
    raise exception 'HỎNG du-an-cho-theo-san: phiên chưa chọn sàn thấy % dự án', dong;
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  insert into company_pending_subdivisions (company_id, name, name_key)
    values ('00000000-0000-4000-8000-00000000000a', '[Dự án A hai]', '[du an a hai]');
  select count(*) into dong from company_pending_subdivisions;
  if dong <> 2 then
    raise exception 'HỎNG du-an-cho-theo-san: đối chứng — quản trị sàn A thấy % dự án', dong;
  end if;
  update company_pending_units set pending_subdivision_id = '00000000-0000-4000-8000-0000000000d1';
  get diagnostics dong = row_count;
  if dong <> 1 then
    raise exception 'HỎNG du-an-cho-theo-san: đối chứng — quản trị sàn A nối % căn', dong;
  end if;
  select count(*) into dong from company_pending_subdivisions where subdivision_key = 'khu-cach-ly' and unlinked_at is null;
  if dong <> 1 then
    raise exception 'HỎNG du-an-cho-theo-san: đối chứng — sàn A còn % chỗ nối nguyên', dong;
  end if;
  update company_pending_units set pending_subdivision_id = null, subdivision_key = 'khu-cach-ly',
         via_pending_subdivision_id = '00000000-0000-4000-8000-0000000000d1';
  get diagnostics dong = row_count;
  if dong <> 1 then
    raise exception 'HỎNG du-an-cho-theo-san: đối chứng — quản trị sàn A cho % căn đến qua chỗ nối', dong;
  end if;
  update company_pending_subdivisions set subdivision_key = null, matched_at = null, unlinked_at = now()
   where id = '00000000-0000-4000-8000-0000000000d1';
  get diagnostics dong = row_count;
  if dong <> 1 then
    raise exception 'HỎNG du-an-cho-theo-san: đối chứng — quản trị sàn A gỡ % chỗ nối', dong;
  end if;
  raise notice 'ok du-an-cho-theo-san';
end $$;
rollback;

-- 21c. The places a company works in (row NT-D, hồ sơ nap-tep-boi-canh-va-bo-sung, migration 066): a work area of A shows to
--     A's list agent and to nobody else; B's list agent, who may import in B, neither writes one in A's name nor points one
--     at A's project, and B's change and removal touch no row of A; A's admin, who may not import, sees none. Positive
--     control: A's list agent reads it, adds one, changes and removes it.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into company_pending_subdivisions (id, company_id, name, name_key)
  values ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Dự án A]', '[du an a]');
insert into company_work_areas (company_id, pending_subdivision_id, subdivision_name)
  values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d1', '[Dự án A]');
set local role quy_hang_app;
do $$
declare dong int;
begin
  -- B first, so a table left without its row rule is named here.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into dong from company_work_areas;
  if dong <> 0 then
    raise exception 'HỎNG vung-lam-viec-theo-san: sàn B thấy % vùng làm việc của A', dong;
  end if;
  update company_work_areas set price_unit = 'Dong';
  get diagnostics dong = row_count;
  if dong <> 0 then
    raise exception 'HỎNG vung-lam-viec-theo-san: sàn B sửa % vùng làm việc của A', dong;
  end if;
  delete from company_work_areas;
  get diagnostics dong = row_count;
  if dong <> 0 then
    raise exception 'HỎNG vung-lam-viec-theo-san: sàn B gỡ % vùng làm việc của A', dong;
  end if;
  perform pg_temp.phai_loi('vung-lam-viec-theo-san',
    'insert into company_work_areas (company_id, pending_subdivision_id, subdivision_name) values (''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000000d1'', ''X'')',
    'row-level security');
  perform pg_temp.phai_loi('vung-lam-viec-theo-san',
    'insert into company_work_areas (company_id, pending_subdivision_id, subdivision_name) values (''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000d1'', ''X'')',
    'foreign key');
  perform set_config('app.company_id', '', true);
  select count(*) into dong from company_work_areas;
  if dong <> 0 then
    raise exception 'HỎNG vung-lam-viec-theo-san: phiên chưa chọn sàn thấy % vùng làm việc', dong;
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into dong from company_work_areas;
  if dong <> 0 then
    raise exception 'HỎNG vung-lam-viec-theo-san: quản trị sàn A không nạp tệp mà thấy % vùng làm việc', dong;
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  insert into company_work_areas (company_id, pending_subdivision_id, subdivision_name, complex_name, complex_key)
    values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d1', '[Dự án A]', '[Khu]', '[khu]');
  select count(*) into dong from company_work_areas;
  if dong <> 2 then
    raise exception 'HỎNG vung-lam-viec-theo-san: đối chứng — Đầu chủ sàn A thấy % vùng làm việc', dong;
  end if;
  update company_work_areas set price_unit = 'Billion';
  get diagnostics dong = row_count;
  if dong <> 2 then
    raise exception 'HỎNG vung-lam-viec-theo-san: đối chứng — Đầu chủ sàn A sửa % vùng làm việc', dong;
  end if;
  delete from company_work_areas where complex_key <> '';
  get diagnostics dong = row_count;
  if dong <> 1 then
    raise exception 'HỎNG vung-lam-viec-theo-san: đối chứng — Đầu chủ sàn A gỡ % vùng làm việc', dong;
  end if;
  raise notice 'ok vung-lam-viec-theo-san';
end $$;
rollback;

-- 22. Fees and taxes (row 19, hồ sơ thue-phi): A's changed brokerage shows to A's admin and to nobody else; B's admin
--     cannot write a row in A's name nor change A's row; a person of A without setFeeSchedule cannot write at all; the
--     API role cannot delete. Positive control: A's admin reads its row back and writes one of its own.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000b1', 'quan-tri-b@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', '[Tên]', '{CompanyAdmin}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent,TeamLead}');
insert into company_fee_items (company_id, code, kind, rate_bp, included, position, changed_by, changed_by_name)
  values ('00000000-0000-4000-8000-00000000000a', 'brokerage', 'Own', 200, true, 0,
          '00000000-0000-4000-8000-0000000000a1', '[Tên]');
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into n from company_fee_items;
  if n <> 1 then raise exception 'HỎNG thue-phi-theo-san: đối chứng — quản trị sàn A thấy % dòng', n; end if;
  insert into company_fee_items (company_id, code, kind, rate_bp, included, position, changed_by, changed_by_name)
    values ('00000000-0000-4000-8000-00000000000a', 'k1', 'Own', 30, true, 1,
            '00000000-0000-4000-8000-0000000000a1', '[Tên]');
  perform pg_temp.phai_loi('thue-phi-theo-san',
    'insert into company_fee_items (company_id, code, kind, rate_bp, included, position, changed_by, changed_by_name) '
    'values (''00000000-0000-4000-8000-00000000000b'', ''brokerage'', ''Own'', 500, true, 0, '
    '''00000000-0000-4000-8000-0000000000a1'', ''X'')', 'row-level security');
  perform pg_temp.phai_loi('thue-phi-theo-san', 'delete from company_fee_items', 'permission denied');
  -- A person of A whose roles only read the schedule: reads, never writes.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  select count(*) into n from company_fee_items;
  if n <> 2 then raise exception 'HỎNG thue-phi-theo-san: đầu chủ sàn A thấy % dòng', n; end if;
  perform pg_temp.phai_loi('thue-phi-theo-san',
    'insert into company_fee_items (company_id, code, kind, rate_bp, included, position, changed_by, changed_by_name) '
    'values (''00000000-0000-4000-8000-00000000000a'', ''k2'', ''Own'', 10, true, 2, '
    '''00000000-0000-4000-8000-0000000000a2'', ''X'')', 'row-level security');
  update company_fee_items set rate_bp = 0;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG thue-phi-theo-san: đầu chủ sàn A sửa được % dòng', n; end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from company_fee_items;
  if n <> 0 then raise exception 'HỎNG thue-phi-theo-san: sàn B thấy % dòng của A', n; end if;
  update company_fee_items set rate_bp = 0;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG thue-phi-theo-san: sàn B sửa được % dòng của A', n; end if;
  perform set_config('app.company_id', '', true);
  select count(*) into n from company_fee_items;
  if n <> 0 then raise exception 'HỎNG thue-phi-theo-san: phiên chưa chọn sàn thấy % dòng', n; end if;
  raise notice 'ok thue-phi-theo-san — đọc, ghi, vai chỉ đọc, sàn khác';
end $$;
rollback;

-- 23. Listings (row 10, hồ sơ bang-hang-du-lieu-that): A's listing shows to A's people and to nobody else; B cannot read
--     or change it by id; the API role cannot add or delete one; the rules of the data hold in the table (Closed needs a
--     close price and date, Withdrawn needs a reason, one open listing per unit per company); moving to Active keeps to
--     the keeper rule of activateListing. Positive control: A's listing agent changes the price of its own listing.
begin;
select pg_temp.dung_hai_san();
insert into catalog_nodes (slug, node_type, name) values ('mau-du-an', 'project', '[MAU] Dự án');
insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
  values ('bld_00000000000000000000000001', 'mau-du-an', '[MAU] Toà', 'upi-mau-toa');
insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, property_type,
                           property_sub_type) values
  ('unt_00000000000000000000000001', 'upi-mau-1', 'mau-du-an', 'bld_00000000000000000000000001', '[MAU] Toà', 'A-01',
   'Residential', 'Condominium'),
  ('unt_00000000000000000000000002', 'upi-mau-2', 'mau-du-an', 'bld_00000000000000000000000001', '[MAU] Toà', 'A-02',
   'Residential', 'Condominium');
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a3', 'dau-chu-a2@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', '[Tên] 02', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent,TeamLead}');
insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000a0001', '00000000-0000-4000-8000-00000000000a', 'Incomplete', 3000000000,
   '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000a0002', '00000000-0000-4000-8000-00000000000a', 'Hold', 3100000000,
   '00000000-0000-4000-8000-0000000000a3', '[Tên] 02');
insert into listing_units (listing_id, company_id, upi, open) values
  ('00000000-0000-4000-8000-0000000a0001', '00000000-0000-4000-8000-00000000000a', 'upi-mau-1', true),
  ('00000000-0000-4000-8000-0000000a0002', '00000000-0000-4000-8000-00000000000a', 'upi-mau-2', true);
-- Rules of the data, written as the owner: each one refused in the table itself.
do $$
begin
  perform pg_temp.phai_loi('can-chao-theo-san',
    'update listings set standard_status = ''Closed'' where id = ''00000000-0000-4000-8000-0000000a0002''',
    'listings_closed_needs_price_and_date');
  perform pg_temp.phai_loi('can-chao-theo-san',
    'update listings set standard_status = ''Withdrawn'' where id = ''00000000-0000-4000-8000-0000000a0002''',
    'listings_withdrawn_needs_reason');
  perform pg_temp.phai_loi('can-chao-theo-san',
    'insert into listings (id, company_id, standard_status) values (''00000000-0000-4000-8000-0000000a0003'', '
    '''00000000-0000-4000-8000-00000000000a'', ''Incomplete''); '
    'insert into listing_units (listing_id, company_id, upi, open) values (''00000000-0000-4000-8000-0000000a0003'', '
    '''00000000-0000-4000-8000-00000000000a'', ''upi-mau-1'', true)',
    'listing_units_one_open');
end $$;
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into n from listings;
  if n <> 2 then raise exception 'HỎNG can-chao-theo-san: đối chứng — đầu chủ sàn A thấy % lần chào', n; end if;
  select count(*) into n from listing_units;
  if n <> 2 then raise exception 'HỎNG can-chao-theo-san: đối chứng — đầu chủ sàn A thấy % liên kết căn', n; end if;
  update listings set list_price = 2800000000, version = version + 1
   where id = '00000000-0000-4000-8000-0000000a0001';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG can-chao-theo-san: đối chứng — đầu chủ sàn A sửa được % dòng của mình', n; end if;
  -- Active: one's own listing goes; the listing someone else keeps is refused.
  update listings set standard_status = 'Active' where id = '00000000-0000-4000-8000-0000000a0001';
  perform pg_temp.phai_loi('can-chao-theo-san',
    'update listings set standard_status = ''Active'' where id = ''00000000-0000-4000-8000-0000000a0002''',
    'listings_activate');
  -- Row 11 (015): a listing agent adds only a listing it keeps itself; a listing that came from no import is never
  -- deleted (the delete rule lets through only listings of an import not undone, version 1).
  perform pg_temp.phai_loi('can-chao-theo-san',
    'insert into listings (id, company_id, standard_status) values (''00000000-0000-4000-8000-0000000a0004'', '
    '''00000000-0000-4000-8000-00000000000a'', ''Incomplete'')', 'listings_insert_by_permission');
  delete from listings;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG can-chao-theo-san: vai API xoá được % lần chào không đến từ lần nhập', n; end if;
  -- Row 3h («Gắn sang căn khác», AC-10): the unit of a listing may change, never onto a unit that already has an open
  -- listing of the company.
  perform pg_temp.phai_loi('can-chao-theo-san',
    'update listing_units set upi = ''upi-mau-2'' where listing_id = ''00000000-0000-4000-8000-0000000a0001''',
    'listing_units_one_open');
  -- Company B, by id: nothing seen, nothing changed.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from listings where id = '00000000-0000-4000-8000-0000000a0001';
  if n <> 0 then raise exception 'HỎNG can-chao-theo-san: sàn B thấy % lần chào của A', n; end if;
  select count(*) into n from listing_units;
  if n <> 0 then raise exception 'HỎNG can-chao-theo-san: sàn B thấy % liên kết căn của A', n; end if;
  update listings set list_price = 1 where id = '00000000-0000-4000-8000-0000000a0001';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG can-chao-theo-san: sàn B sửa được % lần chào của A', n; end if;
  perform set_config('app.company_id', '', true);
  select count(*) into n from listings;
  if n <> 0 then raise exception 'HỎNG can-chao-theo-san: phiên chưa chọn sàn thấy % lần chào', n; end if;
  raise notice 'ok can-chao-theo-san — đọc, sửa, luật dữ liệu, người giữ căn, sàn khác';
end $$;
rollback;

-- 24. Imports (row 11, hồ sơ nhap-excel; G-1711-40): company A's listing agent cannot add a listing, an import or a
--     listing on a pending unit in B's name; cannot delete a listing that came from no import, one of another person's
--     import, or one of B; positive controls: it adds its own listing and import in A, and deletes a listing of its own
--     import nobody changed. Break file: db/tests/pha-thu/nhap-excel-xoa-mo.sql (delete rule widened to the company).
begin;
select pg_temp.dung_hai_san();
insert into catalog_nodes (slug, node_type, name) values ('mau-du-an', 'project', '[MAU] Dự án');
insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
  values ('bld_00000000000000000000000001', 'mau-du-an', '[MAU] Toà', 'upi-mau-toa');
insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, property_type,
                           property_sub_type) values
  ('unt_00000000000000000000000001', 'upi-mau-1', 'mau-du-an', 'bld_00000000000000000000000001', '[MAU] Toà', 'A-01',
   'Residential', 'Condominium');
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'nhap-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a3', 'nhap-a2@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'nhap-b@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a4', 'nhap-tl-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b4', 'nhap-tl-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', '[Tên] 02', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a4', '[Tên] TL', '{TeamLead}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b4', '[Tên] TL B', '{TeamLead}');
insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count) values
  ('00000000-0000-4000-8000-0000000c0001', '00000000-0000-4000-8000-00000000000a',
   '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000a2', 'a.xlsx', '{ma can}', 2),
  ('00000000-0000-4000-8000-0000000c0002', '00000000-0000-4000-8000-00000000000b',
   '00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000b2', 'b.xlsx', '{ma can}', 1);
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name, import_run_id) values
  ('00000000-0000-4000-8000-0000000c0011', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]', '00000000-0000-4000-8000-0000000c0001'),
  ('00000000-0000-4000-8000-0000000c0012', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]', null),
  ('00000000-0000-4000-8000-0000000c0013', '00000000-0000-4000-8000-00000000000b', 'Incomplete',
   '00000000-0000-4000-8000-0000000000b2', '[Tên]', '00000000-0000-4000-8000-0000000c0002');
insert into company_pending_units (id, company_id, raw_code) values
  ('00000000-0000-4000-8000-0000000c0021', '00000000-0000-4000-8000-00000000000b', 'SA5-12.08');
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  -- In B's name: refused by the company rules.
  perform pg_temp.phai_loi('nhap-excel-theo-san',
    'insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values '
    '(''00000000-0000-4000-8000-0000000c0031'', ''00000000-0000-4000-8000-00000000000b'', ''Incomplete'', '
    '''00000000-0000-4000-8000-0000000000a2'', ''[Tên]'')', 'row-level security');
  perform pg_temp.phai_loi('nhap-excel-theo-san',
    'insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count) values '
    '(''00000000-0000-4000-8000-0000000c0032'', ''00000000-0000-4000-8000-00000000000b'', '
    '''00000000-0000-4000-8000-0000000000a2'', ''00000000-0000-4000-8000-0000000000a2'', ''x.xlsx'', ''{a}'', 1)',
    'row-level security');
  perform pg_temp.phai_loi('nhap-excel-theo-san',
    'insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values '
    '(''00000000-0000-4000-8000-0000000c0011'', ''00000000-0000-4000-8000-00000000000b'', '
    '''00000000-0000-4000-8000-0000000c0021'', true)', 'row-level security');
  -- Positive control: its own listing and its own import in A.
  insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
    ('00000000-0000-4000-8000-0000000c0033', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
     '00000000-0000-4000-8000-0000000000a2', '[Tên]');
  insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count) values
    ('00000000-0000-4000-8000-0000000c0034', '00000000-0000-4000-8000-00000000000a',
     '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000a2', 'y.xlsx', '{a}', 1);
  -- Deletes that must touch nothing: a listing from no import, B's listing (by id).
  delete from listings where id in ('00000000-0000-4000-8000-0000000c0012', '00000000-0000-4000-8000-0000000c0013');
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG nhap-excel-theo-san: xoá được % lần chào không thuộc lần nhập của mình', n; end if;
  -- Another listing agent of A: own scope, not the one who imported — nothing.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  delete from listings where id = '00000000-0000-4000-8000-0000000c0011';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG nhap-excel-theo-san: người khác xoá được % lần chào của lần nhập', n; end if;
  -- Positive control: the importer deletes a listing of its own import nobody changed.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  delete from listings where id = '00000000-0000-4000-8000-0000000c0011';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG nhap-excel-theo-san: đối chứng — người nhập xoá được % lần chào của lần nhập', n; end if;
  -- The list agents a team lead may pick (016, 019): A's team lead sees A's two list agents, names only; a list agent
  -- (own scope) sees itself alone; B's team lead sees only B's.
  select count(*) into n from app.import_list_agents()
   where user_id <> '00000000-0000-4000-8000-0000000000a2';
  if n <> 0 then raise exception 'HỎNG nhap-excel-theo-san: đầu chủ (của tôi) thấy % đầu chủ khác qua hàm', n; end if;
  select count(*) into n from app.import_list_agents();
  if n <> 1 then raise exception 'HỎNG nhap-excel-theo-san: đối chứng — đầu chủ (của tôi) thấy % dòng, cần chính mình', n; end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a4', true);
  select count(*) into n from app.import_list_agents()
   where user_id in ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000a3');
  if n <> 2 then raise exception 'HỎNG nhap-excel-theo-san: đối chứng — trưởng nhóm sàn A thấy % đầu chủ của A', n; end if;
  select count(*) into n from app.import_list_agents();
  if n <> 2 then raise exception 'HỎNG nhap-excel-theo-san: trưởng nhóm sàn A thấy % người qua hàm, phải đúng 2', n; end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b4', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from app.import_list_agents() where user_id = '00000000-0000-4000-8000-0000000000a2';
  if n <> 0 then raise exception 'HỎNG nhap-excel-theo-san: trưởng nhóm sàn B thấy % đầu chủ của A', n; end if;
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  -- B sees none of A's imports.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from import_runs where company_id = '00000000-0000-4000-8000-00000000000a';
  if n <> 0 then raise exception 'HỎNG nhap-excel-theo-san: sàn B thấy % lần nhập của A', n; end if;
end $$;
-- The original text of a file (093): B's team lead names an import of each company and drops B's alone; an erasure in B drops B's alone.
reset role;
update import_runs set created_at = now() - interval '40 days', file_values_read_at = now(),
       kept = '[{"row": 0, "header": "Giá chốt", "raw": "[Tên]", "why": "close-field"}]'
 where id in ('00000000-0000-4000-8000-0000000c0001', '00000000-0000-4000-8000-0000000c0002');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, lead_source) values
  ('00000000-0000-4000-8000-0000000c0041', '00000000-0000-4000-8000-00000000000b', '[Tên]', '{Seller}', '0900000041', '0900000041',
   '00000000-0000-4000-8000-0000000000b4', 'Referral');
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b4', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform pg_temp.phai_loi('nhap-excel-theo-san',
    'select app.forget_import_text(''00000000-0000-4000-8000-00000000000a'', null)', 'permission denied');
  with d as (update import_runs set text_dropped_at = now()
              where id in ('00000000-0000-4000-8000-0000000c0001', '00000000-0000-4000-8000-0000000c0002') returning id)
  select count(*) into n from d;
  if n <> 1 then raise exception 'HỎNG nhap-excel-theo-san: trưởng nhóm sàn B bỏ chữ gốc của % lần nhập, phải đúng 1', n; end if;
  perform pg_temp.phai_loi('nhap-excel-theo-san', 'select app.import_text_follows_erase()', 'permission denied');
  perform pg_temp.phai_loi('nhap-excel-theo-san', 'select app.import_text_expires()', 'permission denied');
end $$;
reset role;
do $$
declare a text; b text;
begin
  select kept::text into a from import_runs where id = '00000000-0000-4000-8000-0000000c0001';
  select kept::text into b from import_runs where id = '00000000-0000-4000-8000-0000000c0002';
  if a not like '%raw%' then raise exception 'HỎNG nhap-excel-theo-san: lệnh dọn của sàn B làm mất chữ gốc của sàn A'; end if;
  if b like '%raw%' then raise exception 'HỎNG nhap-excel-theo-san: đối chứng — lệnh dọn của sàn B mà chữ gốc của B còn'; end if;
end $$;
-- An import of B that still holds its text: the mark on the one above never comes off.
insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count, status, kept) values
  ('00000000-0000-4000-8000-0000000c0042', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b4',
   '00000000-0000-4000-8000-0000000000b4', 'b.xlsx', '{ma can}', 1, 'done',
   '[{"row": 0, "header": "Giá chốt", "raw": "[Tên]", "why": "close-field"}]');
set local role quy_hang_app;
do $$
declare ma text;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b4', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  if not exists (select from import_runs where id = '00000000-0000-4000-8000-0000000c0042' and kept::text like '%raw%') then
    raise exception 'HỎNG nhap-excel-theo-san: đối chứng — lần nạp của B phải còn chữ gốc trước khi xoá người';
  end if;
  select x.code into ma from app.erase_contact('00000000-0000-4000-8000-0000000c0041',
    (select c.version from contacts c where c.id = '00000000-0000-4000-8000-0000000c0041'), current_date - 1) x;
  if ma is distinct from 'ok' then raise exception 'HỎNG nhap-excel-theo-san: đối chứng — xoá liên hệ trả %', ma; end if;
end $$;
reset role;
do $$
declare a text; b text;
begin
  select kept::text into a from import_runs where id = '00000000-0000-4000-8000-0000000c0001';
  select kept::text into b from import_runs where id = '00000000-0000-4000-8000-0000000c0042';
  if a not like '%raw%' then raise exception 'HỎNG nhap-excel-theo-san: xoá người ở sàn B làm mất chữ gốc của sàn A'; end if;
  if b like '%raw%' then raise exception 'HỎNG nhap-excel-theo-san: đối chứng — xoá người ở sàn B mà chữ gốc của B còn'; end if;
  raise notice 'ok nhap-excel-theo-san — chèn và xoá chéo sàn, xoá ngoài lần nhập, chữ gốc của lần nạp, đối chứng dương';
end $$;
rollback;

-- 25. A listing reaches a pending unit of its own company only (row 11, migration 018; S4-r2 t2, G-2711-32; SP-1). The
--     link is written as the table owner, past the application and past the row rules: the foreign key pairs the
--     company, so a listing of A pointing at a pending unit of B is refused by the database itself; positive control:
--     the same listing points at A's own pending unit. Break file: db/tests/pha-thu/nhap-excel-can-cho-cheo-san.sql
--     (the key back on the pending unit's id alone, as migration 015 had it).
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a5', 'cho-a@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a5', '[Tên]', '{ListAgent}');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000c0101', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a5', '[Tên]');
insert into company_pending_units (id, company_id, raw_code) values
  ('00000000-0000-4000-8000-0000000c0111', '00000000-0000-4000-8000-00000000000b', 'SB-01.01'),
  ('00000000-0000-4000-8000-0000000c0112', '00000000-0000-4000-8000-00000000000a', 'SA-01.01');
do $$
begin
  perform pg_temp.phai_loi('nhap-excel-can-cho-theo-san',
    'insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values '
    '(''00000000-0000-4000-8000-0000000c0101'', ''00000000-0000-4000-8000-00000000000a'', '
    '''00000000-0000-4000-8000-0000000c0111'', true)', 'listing_pending_units_pending_company');
  -- Positive control: A's listing on A's own pending unit.
  insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values
    ('00000000-0000-4000-8000-0000000c0101', '00000000-0000-4000-8000-00000000000a',
     '00000000-0000-4000-8000-0000000c0112', true);
  raise notice 'ok nhap-excel-can-cho-theo-san — lần chào của A không trỏ được căn chờ của B, kể cả ghi thẳng';
end $$;
rollback;

-- 26. A unit is linked to a listing by the person who keeps it, or company-wide, and never across companies (row 11,
--     migration 019; G-2811-19; SP-1). A's listing agent (own scope) cannot link a catalog unit or a pending unit to the
--     listing another agent of A keeps; positive control: it links one to its own listing. A's team lead (company scope)
--     links one to that other agent's listing (positive control) but reaches nothing of B: no link in B's name, no write
--     on B's import, B's imports unseen, B's listing not deleted. Break file:
--     db/tests/pha-thu/nhap-excel-moi-noi-mo.sql (the two link rules back to «may create listings at all», as 015 had).
begin;
select pg_temp.dung_hai_san();
insert into catalog_nodes (slug, node_type, name) values ('mau-du-an', 'project', '[MAU] Dự án');
insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
  values ('bld_00000000000000000000000001', 'mau-du-an', '[MAU] Toà', 'upi-mau-toa');
insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, property_type,
                           property_sub_type) values
  ('unt_00000000000000000000000001', 'upi-mau-1', 'mau-du-an', 'bld_00000000000000000000000001', '[MAU] Toà', 'A-01',
   'Residential', 'Condominium');
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'moi-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a3', 'moi-a2@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a4', 'moi-tl-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'moi-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', '[Tên] 02', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a4', '[Tên] TL', '{TeamLead}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count) values
  ('00000000-0000-4000-8000-0000000c0202', '00000000-0000-4000-8000-00000000000b',
   '00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000b2', 'b.xlsx', '{ma can}', 1);
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name, import_run_id) values
  ('00000000-0000-4000-8000-0000000c0211', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]', null),
  ('00000000-0000-4000-8000-0000000c0212', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a3', '[Tên] 02', null),
  ('00000000-0000-4000-8000-0000000c0213', '00000000-0000-4000-8000-00000000000b', 'Incomplete',
   '00000000-0000-4000-8000-0000000000b2', '[Tên]', '00000000-0000-4000-8000-0000000c0202');
insert into company_pending_units (id, company_id, raw_code) values
  ('00000000-0000-4000-8000-0000000c0221', '00000000-0000-4000-8000-00000000000a', 'SA-02.01'),
  ('00000000-0000-4000-8000-0000000c0222', '00000000-0000-4000-8000-00000000000b', 'SB-02.01');
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  -- A's listing agent, own scope: not on the listing another agent of A keeps.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform pg_temp.phai_loi('nhap-excel-moi-noi-cua-minh',
    'insert into listing_units (listing_id, company_id, upi, open) values '
    '(''00000000-0000-4000-8000-0000000c0212'', ''00000000-0000-4000-8000-00000000000a'', ''upi-mau-1'', false)',
    'row-level security');
  perform pg_temp.phai_loi('nhap-excel-moi-noi-cua-minh',
    'insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values '
    '(''00000000-0000-4000-8000-0000000c0212'', ''00000000-0000-4000-8000-00000000000a'', '
    '''00000000-0000-4000-8000-0000000c0221'', false)', 'row-level security');
  -- Positive control: on its own listing.
  insert into listing_units (listing_id, company_id, upi, open) values
    ('00000000-0000-4000-8000-0000000c0211', '00000000-0000-4000-8000-00000000000a', 'upi-mau-1', false);
  -- A's team lead, company scope: on the other agent's listing (positive control), never on B.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a4', true);
  insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values
    ('00000000-0000-4000-8000-0000000c0212', '00000000-0000-4000-8000-00000000000a',
     '00000000-0000-4000-8000-0000000c0221', false);
  perform pg_temp.phai_loi('nhap-excel-moi-noi-cua-minh',
    'insert into listing_units (listing_id, company_id, upi, open) values '
    '(''00000000-0000-4000-8000-0000000c0213'', ''00000000-0000-4000-8000-00000000000b'', ''upi-mau-1'', false)',
    'row-level security');
  perform pg_temp.phai_loi('nhap-excel-moi-noi-cua-minh',
    'insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values '
    '(''00000000-0000-4000-8000-0000000c0213'', ''00000000-0000-4000-8000-00000000000b'', '
    '''00000000-0000-4000-8000-0000000c0222'', false)', 'row-level security');
  update import_runs set batches_done = batches_done where id = '00000000-0000-4000-8000-0000000c0202';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG nhap-excel-moi-noi-cua-minh: trưởng nhóm A ghi được % lần nhập của B', n; end if;
  select count(*) into n from import_runs where company_id = '00000000-0000-4000-8000-00000000000b';
  if n <> 0 then raise exception 'HỎNG nhap-excel-moi-noi-cua-minh: trưởng nhóm A thấy % lần nhập của B', n; end if;
  delete from listings where id = '00000000-0000-4000-8000-0000000c0213';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG nhap-excel-moi-noi-cua-minh: trưởng nhóm A xoá được % lần chào của B', n; end if;
  select count(*) into n from app.import_list_agents() where user_id = '00000000-0000-4000-8000-0000000000b2';
  if n <> 0 then raise exception 'HỎNG nhap-excel-moi-noi-cua-minh: trưởng nhóm A thấy đầu chủ của B'; end if;
  raise notice 'ok nhap-excel-moi-noi-cua-minh — của mình chỉ gắn căn vào lần chào mình giữ, không ai chạm sàn khác';
end $$;
rollback;

-- 27. A listing's own unit values (row 3h, hồ sơ tin-rao-giu-gia-tri-rieng): the five values and their sources live on
--     the company's listing; B cannot read or change them by id; a value never stands without its source; the values
--     keep the catalog's rules (eight directions, floor without a leading zero); the shared catalog stays read-only for
--     the API role. Positive control: A's listing agent writes a typed area and takes it back.
begin;
select pg_temp.dung_hai_san();
insert into catalog_nodes (slug, node_type, name) values ('mau-du-an', 'project', '[MAU] Dự án');
insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
  values ('bld_00000000000000000000000001', 'mau-du-an', '[MAU] Toà', 'upi-mau-toa');
insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, property_type,
                           property_sub_type, living_area) values
  ('unt_00000000000000000000000001', 'upi-mau-1', 'mau-du-an', 'bld_00000000000000000000000001', '[MAU] Toà', 'A-01',
   'Residential', 'Condominium', 70);
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent,TeamLead}');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name, bedrooms_total,
                      bedrooms_total_source) values
  ('00000000-0000-4000-8000-0000000a0001', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]', 2, 'File');
insert into listing_units (listing_id, company_id, upi, open) values
  ('00000000-0000-4000-8000-0000000a0001', '00000000-0000-4000-8000-00000000000a', 'upi-mau-1', true);
do $$
begin
  perform pg_temp.phai_loi('gia-tri-rieng-theo-san',
    'update listings set living_area = 72 where id = ''00000000-0000-4000-8000-0000000a0001''',
    'listings_living_area_sourced');
  perform pg_temp.phai_loi('gia-tri-rieng-theo-san',
    'update listings set floor_source = ''Typed'' where id = ''00000000-0000-4000-8000-0000000a0001''',
    'listings_floor_sourced');
  perform pg_temp.phai_loi('gia-tri-rieng-theo-san',
    'update listings set direction_faces = ''Đông-Nam'', direction_faces_source = ''Typed'' '
    'where id = ''00000000-0000-4000-8000-0000000a0001''', 'listings_direction_faces_check');
  perform pg_temp.phai_loi('gia-tri-rieng-theo-san',
    'update listings set floor = ''07'', floor_source = ''Typed'' where id = ''00000000-0000-4000-8000-0000000a0001''',
    'listings_floor_check');
  perform pg_temp.phai_loi('gia-tri-rieng-theo-san',
    'update listings set living_area = 72, living_area_source = ''Catalog'' '
    'where id = ''00000000-0000-4000-8000-0000000a0001''', 'listings_living_area_source_check');
end $$;
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  update listings set living_area = 72.5, living_area_source = 'Typed', version = version + 1
   where id = '00000000-0000-4000-8000-0000000a0001';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG gia-tri-rieng-theo-san: đối chứng — đầu chủ sàn A ghi được % giá trị riêng', n; end if;
  select count(*) into n from listings where living_area = 72.5 and bedrooms_total = 2;
  if n <> 1 then raise exception 'HỎNG gia-tri-rieng-theo-san: đối chứng — đầu chủ sàn A đọc lại % dòng', n; end if;
  update listings set living_area = null, living_area_source = null where id = '00000000-0000-4000-8000-0000000a0001';
  perform pg_temp.phai_loi('gia-tri-rieng-theo-san',
    'update catalog_units set living_area = 72 where upi = ''upi-mau-1''', 'permission denied');
  -- Company B, by id: the own values are neither seen nor changed.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from listings where bedrooms_total is not null;
  if n <> 0 then raise exception 'HỎNG gia-tri-rieng-theo-san: sàn B thấy % giá trị riêng của A', n; end if;
  update listings set bedrooms_total = 9, bedrooms_total_source = 'Typed'
   where id = '00000000-0000-4000-8000-0000000a0001';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG gia-tri-rieng-theo-san: sàn B sửa được % giá trị riêng của A', n; end if;
  -- «Gắn sang căn khác» (row 3h): B cannot move the unit link of A's listing either.
  update listing_units set upi = 'upi-mau-1' where listing_id = '00000000-0000-4000-8000-0000000a0001';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG gia-tri-rieng-theo-san: sàn B gắn được % lần chào của A sang căn khác', n; end if;
  raise notice 'ok gia-tri-rieng-theo-san — ghi, đọc, nguồn đi cùng giá trị, luật của danh mục, sàn khác, gắn căn';
end $$;
rollback;

-- 28. One company, another keeper (row 3h, G-2811-24): the two writing doors of 3h — the listing's own unit values
--     (PATCH unitAttributes) and «Gắn sang căn khác» (the upi of listing_units) — follow the signed permission table:
--     updateListing is company-wide for the listing agent (owner 2026-11-15, 013), so A's listing agent changes a listing
--     another agent of A keeps (positive control), while A's company admin, who has no updateListing, changes neither
--     the values nor the link and the data stays. Break file: db/tests/pha-thu/gia-tri-rieng-sua-mo.sql.
begin;
select pg_temp.dung_hai_san();
insert into catalog_nodes (slug, node_type, name) values ('mau-du-an', 'project', '[MAU] Dự án');
insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
  values ('bld_00000000000000000000000001', 'mau-du-an', '[MAU] Toà', 'upi-mau-toa');
insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, property_type,
                           property_sub_type, living_area) values
  ('unt_00000000000000000000000001', 'upi-mau-1', 'mau-du-an', 'bld_00000000000000000000000001', '[MAU] Toà', 'A-01',
   'Residential', 'Condominium', 70),
  ('unt_00000000000000000000000002', 'upi-mau-2', 'mau-du-an', 'bld_00000000000000000000000001', '[MAU] Toà', 'A-02',
   'Residential', 'Condominium', 80);
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'cung-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a3', 'cung-a2@example.test', '[Tên] 02'),
  ('00000000-0000-4000-8000-0000000000a5', 'cung-qt@example.test', '[Tên] QT');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', '[Tên] 02', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a5', '[Tên] QT', '{CompanyAdmin}');
-- The listing is kept by the second agent of A.
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000a0101', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a3', '[Tên] 02');
insert into listing_units (listing_id, company_id, upi, open) values
  ('00000000-0000-4000-8000-0000000a0101', '00000000-0000-4000-8000-00000000000a', 'upi-mau-1', true);
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  -- A's company admin: no updateListing in the table — neither door writes, by id.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a5', true);
  update listings set living_area = 99, living_area_source = 'Typed', version = version + 1
   where id = '00000000-0000-4000-8000-0000000a0101';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG gia-tri-rieng-cung-san: quản trị sàn sửa được % giá trị riêng', n; end if;
  update listing_units set upi = 'upi-mau-2' where listing_id = '00000000-0000-4000-8000-0000000a0101';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG gia-tri-rieng-cung-san: quản trị sàn sửa được % liên kết căn', n; end if;
  select count(*) into n from listings l join listing_units u on u.listing_id = l.id
   where l.id = '00000000-0000-4000-8000-0000000a0101' and l.living_area is null and u.upi = 'upi-mau-1';
  if n <> 1 then raise exception 'HỎNG gia-tri-rieng-cung-san: dữ liệu đổi sau lần sửa bị chặn'; end if;
  -- Positive control: A's first listing agent, on the listing the other agent keeps (updateListing company-wide).
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  update listings set living_area = 72.5, living_area_source = 'Typed', version = version + 1
   where id = '00000000-0000-4000-8000-0000000a0101';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG gia-tri-rieng-cung-san: đối chứng — đầu chủ cùng sàn sửa được % giá trị riêng', n; end if;
  update listing_units set upi = 'upi-mau-2' where listing_id = '00000000-0000-4000-8000-0000000a0101';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG gia-tri-rieng-cung-san: đối chứng — đầu chủ cùng sàn gắn được % lần chào', n; end if;
  raise notice 'ok gia-tri-rieng-cung-san — cùng sàn khác người giữ theo bảng quyền đã ký, quản trị sàn không sửa';
end $$;
rollback;

-- Row 13 (hồ sơ so-chu-nha, migration 022): the owner of a unit lives on a company contact, linked to a listing; a reveal
-- of the number leaves a mark. Cases 29–31 share one setup: in A, listing agent P keeps listing X (its owner: contact
-- [Tên] Chủ 01, 0900 000 012), listing agent Q keeps listing Y, a buyer agent; in B, a team lead (company scope there)
-- keeps listing Z whose owner is B's own contact with the same number. Written as the table owner, then each case runs
-- under the API role with the door's statements.
create function pg_temp.dung_chu_nha() returns void language sql as $f$
  insert into identity.users (id, email, name) values
    ('00000000-0000-4000-8000-0000000000a2', 'chu-nha-p@example.test', '[Tên] P'),
    ('00000000-0000-4000-8000-0000000000a3', 'chu-nha-q@example.test', '[Tên] Q'),
    ('00000000-0000-4000-8000-0000000000a6', 'chu-nha-dk@example.test', '[Tên] ĐK'),
    ('00000000-0000-4000-8000-0000000000b2', 'chu-nha-b@example.test', '[Tên] B');
  insert into company_members (company_id, user_id, name, roles) values
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên] P', '{ListAgent}'),
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', '[Tên] Q', '{ListAgent}'),
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a6', '[Tên] ĐK', '{BuyerAgent}'),
    ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên] B', '{TeamLead}');
  insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
    ('00000000-0000-4000-8000-0000000d0101', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
     '00000000-0000-4000-8000-0000000000a2', '[Tên] P'),
    ('00000000-0000-4000-8000-0000000d0102', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
     '00000000-0000-4000-8000-0000000000a3', '[Tên] Q'),
    ('00000000-0000-4000-8000-0000000d0201', '00000000-0000-4000-8000-00000000000b', 'Incomplete',
     '00000000-0000-4000-8000-0000000000b2', '[Tên] B');
  insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by) values
    ('00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-00000000000a', '[Tên] Chủ 01', '{Seller}',
     '0900000012', '0900000012', '00000000-0000-4000-8000-0000000000a2'),
    ('00000000-0000-4000-8000-0000000d0303', '00000000-0000-4000-8000-00000000000a', '[Tên] Chủ 03', '{Seller}',
     '0900000013', '0900000013', '00000000-0000-4000-8000-0000000000a2'),
    ('00000000-0000-4000-8000-0000000d0302', '00000000-0000-4000-8000-00000000000b', '[Tên] Chủ 02', '{Seller}',
     '0900000012', '0900000012', '00000000-0000-4000-8000-0000000000b2');
  insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by) values
    ('00000000-0000-4000-8000-0000000d0401', '00000000-0000-4000-8000-00000000000a',
     '00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-0000000d0101', 'Seller',
     '00000000-0000-4000-8000-0000000000a2'),
    ('00000000-0000-4000-8000-0000000d0402', '00000000-0000-4000-8000-00000000000b',
     '00000000-0000-4000-8000-0000000d0302', '00000000-0000-4000-8000-0000000d0201', 'Seller',
     '00000000-0000-4000-8000-0000000000b2');
$f$;

-- 29. Owners of a listing (listing_owners): P reads and removes the owner of X (positive control); Q, in the same
--     company, neither reads it nor adds to X nor removes it; B's team lead reads none of A's owners, changes none, adds
--     none in A's name, and cannot point a B owner at A's listing. Break file:
--     db/tests/pha-thu/chu-nha-khong-cua-minh.sql (the read rule without «own»).
begin;
select pg_temp.dung_hai_san();
select pg_temp.dung_chu_nha();
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  select count(*) into n from listing_owners where listing_id = '00000000-0000-4000-8000-0000000d0101';
  if n <> 1 then raise exception 'HỎNG chu-nha-theo-san: đối chứng — P đọc % chủ nhà căn mình giữ, cần 1', n; end if;
  -- Q, same company, does not keep X.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  select count(*) into n from listing_owners where listing_id = '00000000-0000-4000-8000-0000000d0101';
  if n <> 0 then raise exception 'HỎNG chu-nha-theo-san: Q đọc được chủ nhà căn P giữ (% dòng)', n; end if;
  perform pg_temp.phai_loi('chu-nha-theo-san',
    'insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000d0303'', '
    '''00000000-0000-4000-8000-0000000d0101'', ''Seller'', ''00000000-0000-4000-8000-0000000000a3'')',
    'row-level security');
  update listing_owners set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000a3'
   where id = '00000000-0000-4000-8000-0000000d0401';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG chu-nha-theo-san: Q gỡ được % chủ nhà căn P giữ', n; end if;
  -- B's team lead (company scope in B), by id.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  select count(*) into n from listing_owners where company_id = '00000000-0000-4000-8000-00000000000a';
  if n <> 0 then raise exception 'HỎNG chu-nha-theo-san: sàn B thấy % chủ nhà của A', n; end if;
  select count(*) into n from listing_owners;
  if n <> 1 then raise exception 'HỎNG chu-nha-theo-san: đối chứng — trưởng nhóm B đọc % chủ nhà của B, cần 1', n; end if;
  update listing_owners set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000b2'
   where id = '00000000-0000-4000-8000-0000000d0401';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG chu-nha-theo-san: sàn B gỡ được % chủ nhà của A', n; end if;
  perform pg_temp.phai_loi('chu-nha-theo-san',
    'insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000d0303'', '
    '''00000000-0000-4000-8000-0000000d0101'', ''Seller'', ''00000000-0000-4000-8000-0000000000b2'')',
    'row-level security');
  perform pg_temp.phai_loi('chu-nha-theo-san',
    'insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000d0302'', '
    '''00000000-0000-4000-8000-0000000d0101'', ''Seller'', ''00000000-0000-4000-8000-0000000000b2'')',
    'listing_owners_listing');
  -- Positive control: P removes the owner of X; the removal is final (a second one touches nothing).
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  update listing_owners set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000a2'
   where id = '00000000-0000-4000-8000-0000000d0401';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG chu-nha-theo-san: đối chứng — P gỡ được % chủ nhà căn mình giữ, cần 1', n; end if;
  update listing_owners set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000a2'
   where id = '00000000-0000-4000-8000-0000000d0401';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG chu-nha-theo-san: gỡ lại dòng đã gỡ được % dòng', n; end if;
  raise notice 'ok chu-nha-theo-san — của mình, cùng sàn khác người giữ, sàn khác, gỡ một lần';
end $$;
rollback;

-- 30. Contacts of the company (contacts; row 13, widened by row 13a, migration 028): P and Q read the company's
--     contacts but never their numbers (no SELECT on phones, phone_key); the narrow privileged function names a contact's
--     id for one of its numbers, for a buyer agent too since viewContacts, and refuses the company admin; B's team lead
--     reads none of A's contacts, gets B's own contact for the same number, adds none in A's name and changes none of
--     A's; Q cannot change P's contact; nobody deletes. Break file: db/tests/pha-thu/lien-he-khong-dieu-kien-san.sql (the
--     read rule without the company).
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
select pg_temp.dung_chu_nha();
set local role quy_hang_app;
do $$
declare n int; v uuid;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  select count(*) into n from contacts;
  if n <> 2 then raise exception 'HỎNG lien-he-theo-san: đối chứng — P đọc % liên hệ của sàn, cần 2', n; end if;
  perform pg_temp.phai_loi('lien-he-theo-san', 'select phones from contacts', 'permission denied for table contacts');
  perform pg_temp.phai_loi('lien-he-theo-san', 'select phone_key from contacts', 'permission denied for table contacts');
  -- Member names (14th function, app.contact_members): P gets A's members, none of B's.
  select count(*) into n from app.contact_members();
  if n < 2 then raise exception 'HỎNG lien-he-theo-san: đối chứng — P thấy % tên thành viên của sàn', n; end if;
  select count(*) into n from app.contact_members() where user_id::text like '00000000-0000-4000-8000-0000000000b%';
  if n <> 0 then raise exception 'HỎNG lien-he-theo-san: P thấy % tên thành viên của sàn B', n; end if;
  -- Positive control: P adds a contact of A.
  insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by) values
    ('00000000-0000-4000-8000-00000000000a', '[Tên] Chủ 04', '{Seller}', '0900000014', '0900000014',
     '00000000-0000-4000-8000-0000000000a2');
  perform pg_temp.phai_loi('lien-he-theo-san',
    'insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''[Tên] Chủ 05'', ''{Seller}'', ''0900000012'', ''0900000012'', '
    '''00000000-0000-4000-8000-0000000000a2'')', 'contacts_one_number_one_contact');
  perform pg_temp.phai_loi('lien-he-theo-san',
    'delete from contacts where id = ''00000000-0000-4000-8000-0000000d0301''', 'permission denied for table contacts');
  -- Q, same company: reads the contacts, the number names the same contact, but Q cannot change P's contact.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  select count(*) into n from contacts;
  if n <> 3 then raise exception 'HỎNG lien-he-theo-san: đối chứng — Q đọc % liên hệ của sàn, cần 3', n; end if;
  v := app.contact_for_phone('0900000012');
  if v is distinct from '00000000-0000-4000-8000-0000000d0301' then
    raise exception 'HỎNG lien-he-theo-san: đối chứng — số đã có trả %, cần liên hệ của A', v;
  end if;
  perform pg_temp.phai_loi('lien-he-theo-san',
    'update contacts set full_name = ''[Tên] Đổi'', version = version + 1 where id = ''00000000-0000-4000-8000-0000000d0301''',
    'updateContact does not allow');
  -- A buyer agent looks a number up (viewContacts); the company admin may not, and reads no contact.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a6', true);
  if app.contact_for_phone('0900000012') is distinct from '00000000-0000-4000-8000-0000000d0301' then
    raise exception 'HỎNG lien-he-theo-san: đầu khách không tra được số của liên hệ đang dùng';
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  perform pg_temp.phai_loi('lien-he-theo-san', 'select app.contact_for_phone(''0900000012'')',
    'addListingOwner does not allow');
  select count(*) into n from contacts;
  if n <> 0 then raise exception 'HỎNG lien-he-theo-san: quản trị sàn đọc được % liên hệ', n; end if;
  select count(*) into n from app.contact_members();
  if n <> 0 then raise exception 'HỎNG lien-he-theo-san: quản trị sàn (không xem liên hệ) thấy % tên thành viên', n; end if;
  -- B's team lead.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  select count(*) into n from contacts where company_id = '00000000-0000-4000-8000-00000000000a';
  if n <> 0 then raise exception 'HỎNG lien-he-theo-san: sàn B thấy % liên hệ của A', n; end if;
  select count(*) into n from app.contact_members() where user_id::text like '00000000-0000-4000-8000-0000000000a%';
  if n <> 0 then raise exception 'HỎNG lien-he-theo-san: sàn B thấy % tên thành viên của A', n; end if;
  v := app.contact_for_phone('0900000012');
  if v is distinct from '00000000-0000-4000-8000-0000000d0302' then
    raise exception 'HỎNG lien-he-theo-san: sàn B tra số ra %, cần liên hệ của chính B', v;
  end if;
  if app.contact_for_phone('0900000013') is not null then
    raise exception 'HỎNG lien-he-theo-san: sàn B tra được mã liên hệ của A';
  end if;
  update contacts set full_name = '[Tên] Đổi', version = version + 1
   where id = '00000000-0000-4000-8000-0000000d0301';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG lien-he-theo-san: sàn B sửa được % liên hệ của A', n; end if;
  perform pg_temp.phai_loi('lien-he-theo-san',
    'insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''[Tên] Chủ 06'', ''{Seller}'', ''0900000016'', ''0900000016'', '
    '''00000000-0000-4000-8000-0000000000b2'')', 'row-level security');
  raise notice 'ok lien-he-theo-san — đọc theo sàn không có số, tên thành viên theo sàn, một số một liên hệ, hàm hẹp, sàn khác, không xoá';
end $$;
rollback;

-- 31. Reveal marks (owner_phone_reveals): P adds a mark for the owner of X (positive control); nobody reads the marks;
--     a mark names the person of the session, an owner that person may read, and an owner not removed; B adds none for
--     A's owner.
begin;
select pg_temp.dung_hai_san();
select pg_temp.dung_chu_nha();
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000d0101',
     '00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-0000000000a2');
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG dau-mo-so-theo-san: đối chứng — P thêm được % dấu mở số', n; end if;
  perform pg_temp.phai_loi('dau-mo-so-theo-san', 'select count(*) from owner_phone_reveals',
    'permission denied for table owner_phone_reveals');
  perform pg_temp.phai_loi('dau-mo-so-theo-san',
    'insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000d0101'', '
    '''00000000-0000-4000-8000-0000000d0301'', ''00000000-0000-4000-8000-0000000000a3'')', 'row-level security');
  -- Q may not read the owner of X, so Q leaves no mark for it.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  perform pg_temp.phai_loi('dau-mo-so-theo-san',
    'insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000d0101'', '
    '''00000000-0000-4000-8000-0000000d0301'', ''00000000-0000-4000-8000-0000000000a3'')', 'row-level security');
  -- B's team lead, in A's name and in B's own name, for A's owner.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform pg_temp.phai_loi('dau-mo-so-theo-san',
    'insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000d0101'', '
    '''00000000-0000-4000-8000-0000000d0301'', ''00000000-0000-4000-8000-0000000000b2'')', 'row-level security');
  perform pg_temp.phai_loi('dau-mo-so-theo-san',
    'insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000d0101'', '
    '''00000000-0000-4000-8000-0000000d0301'', ''00000000-0000-4000-8000-0000000000b2'')', 'row-level security');
  -- An owner removed: no mark.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  update listing_owners set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000a2'
   where id = '00000000-0000-4000-8000-0000000d0401';
  perform pg_temp.phai_loi('dau-mo-so-theo-san',
    'insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000d0101'', '
    '''00000000-0000-4000-8000-0000000d0301'', ''00000000-0000-4000-8000-0000000000a2'')', 'row-level security');
  raise notice 'ok dau-mo-so-theo-san — chỉ thêm, chính người mở, chủ nhà đọc được và chưa gỡ, sàn khác';
end $$;
rollback;

-- 32. A listing moves off a pending unit of its own company only (row 12, AC-8, migration 025; G-2911-134): B's listing
--     agent neither marks A's pending link moved nor gives A's listing a catalog link; A's company admin, who has no
--     updateListing, does neither; a unit that already has an open listing of A refuses the new link (one open listing
--     per unit); positive control: A's listing agent moves the listing — pending link closed and marked, pending unit
--     kept, one catalog link open.
begin;
select pg_temp.dung_hai_san();
insert into catalog_nodes (slug, node_type, name) values ('mau-du-an', 'project', '[MAU] Dự án');
insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
  values ('bld_00000000000000000000000001', 'mau-du-an', '[MAU] Toà', 'upi-mau-toa');
insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, property_type,
                           property_sub_type, living_area) values
  ('unt_00000000000000000000000001', 'upi-mau-1', 'mau-du-an', 'bld_00000000000000000000000001', '[MAU] Toà', 'A-01',
   'Residential', 'Condominium', 70),
  ('unt_00000000000000000000000002', 'upi-mau-2', 'mau-du-an', 'bld_00000000000000000000000001', '[MAU] Toà', 'A-02',
   'Residential', 'Condominium', 80);
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'chuyen-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a5', 'chuyen-qt@example.test', '[Tên] QT'),
  ('00000000-0000-4000-8000-0000000000b2', 'chuyen-b@example.test', '[Tên] B');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a5', '[Tên] QT', '{CompanyAdmin}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên] B', '{ListAgent}');
insert into company_pending_units (id, company_id, raw_code) values
  ('00000000-0000-4000-8000-0000000d0111', '00000000-0000-4000-8000-00000000000a', 'SA-29.01');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000d0101', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000d0102', '00000000-0000-4000-8000-00000000000a', 'Active',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]');
insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values
  ('00000000-0000-4000-8000-0000000d0101', '00000000-0000-4000-8000-00000000000a',
   '00000000-0000-4000-8000-0000000d0111', true);
insert into listing_units (listing_id, company_id, upi, open) values
  ('00000000-0000-4000-8000-0000000d0102', '00000000-0000-4000-8000-00000000000a', 'upi-mau-2', true);
set local role quy_hang_app;
do $$
declare n int;
begin
  -- B's listing agent, in B: A's pending link is not there to mark, A's listing takes no link from B.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  update listing_pending_units set moved_at = now(), open = false
   where listing_id = '00000000-0000-4000-8000-0000000d0101';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG gan-tu-can-cho-theo-san: sàn B đánh dấu được % liên kết căn chờ của A', n; end if;
  perform pg_temp.phai_loi('gan-tu-can-cho-theo-san',
    'insert into listing_units (listing_id, company_id, upi, open) values '
    '(''00000000-0000-4000-8000-0000000d0101'', ''00000000-0000-4000-8000-00000000000a'', ''upi-mau-1'', true)',
    'row-level security');
  -- A's company admin: no updateListing — neither statement writes.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a5', true);
  update listing_pending_units set moved_at = now(), open = false
   where listing_id = '00000000-0000-4000-8000-0000000d0101';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG gan-tu-can-cho-theo-san: quản trị sàn đánh dấu được % liên kết căn chờ', n; end if;
  -- A's listing agent moves it. Onto a unit with an open listing of A: refused, nothing kept.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  begin
    update listing_pending_units set moved_at = now(), open = false
     where listing_id = '00000000-0000-4000-8000-0000000d0101';
    insert into listing_units (listing_id, company_id, upi, open) values
      ('00000000-0000-4000-8000-0000000d0101', '00000000-0000-4000-8000-00000000000a', 'upi-mau-2', true);
    raise exception 'HỎNG gan-tu-can-cho-theo-san: gắn được sang căn đã có lần chào mở';
  exception when unique_violation then
    null;
  end;
  select count(*) into n from listing_pending_units
   where listing_id = '00000000-0000-4000-8000-0000000d0101' and open and moved_at is null;
  if n <> 1 then raise exception 'HỎNG gan-tu-can-cho-theo-san: liên kết căn chờ đổi sau lần gắn bị chặn'; end if;
  -- Positive control: onto a free unit.
  update listing_pending_units set moved_at = now(), open = false
   where listing_id = '00000000-0000-4000-8000-0000000d0101';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG gan-tu-can-cho-theo-san: đối chứng — đầu chủ đánh dấu được % dòng', n; end if;
  insert into listing_units (listing_id, company_id, upi, open) values
    ('00000000-0000-4000-8000-0000000d0101', '00000000-0000-4000-8000-00000000000a', 'upi-mau-1', true);
  select count(*) into n from company_pending_units
   where id = '00000000-0000-4000-8000-0000000d0111' and retired_at is null;
  if n <> 1 then raise exception 'HỎNG gan-tu-can-cho-theo-san: căn chờ không còn nguyên'; end if;
  raise notice 'ok gan-tu-can-cho-theo-san — chỉ người có updateListing của chính sàn gắn được tin căn chờ sang căn';
end $$;
rollback;

-- 33. Photos of a listing (row 15, hồ sơ anh-va-san-sang-ban, AC-8): company B — even a team lead with every photo
--     action — neither reads, changes nor removes A's photo rows or photo bytes, by photo id or by listing id; it cannot
--     write a photo row or bytes in A's name, nor hang its own photo or bytes on A's listing or A's photo. Positive
--     control: A's keeper reads both rows and both bytes. Break file: db/tests/pha-thu/anh-can-khong-ep.sql.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'anh-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'anh-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent,TeamLead}');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000f0001', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000f0002', '00000000-0000-4000-8000-00000000000b', 'Incomplete',
   '00000000-0000-4000-8000-0000000000b2', '[Tên]');
insert into listing_photos (id, company_id, listing_id, permission, is_cover, mime_type, width, height, thumb_width,
                            thumb_height, full_bytes, thumb_bytes, added_by) values
  ('00000000-0000-4000-8000-0000000f0011', '00000000-0000-4000-8000-00000000000a',
   '00000000-0000-4000-8000-0000000f0001', 'Public', true, 'image/webp', 2560, 1920, 480, 360, 3, 3,
   '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000f0012', '00000000-0000-4000-8000-00000000000a',
   '00000000-0000-4000-8000-0000000f0001', 'Private', false, 'image/webp', 2560, 1920, 480, 360, 3, 3,
   '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000f0021', '00000000-0000-4000-8000-00000000000b',
   '00000000-0000-4000-8000-0000000f0002', 'Public', true, 'image/webp', 2560, 1920, 480, 360, 3, 3,
   '00000000-0000-4000-8000-0000000000b2');
insert into photo_bytes (company_id, photo_id, variant, bytes) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000f0011', 'full', '\x010203'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000f0012', 'full', '\x010203'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000f0021', 'full', '\x010203');
update listing_photos set source_key = '00000000-0000-4000-8000-0000000f00a1'
 where id = '00000000-0000-4000-8000-0000000f0012';
set local role quy_hang_app;
do $$
declare n int;
begin
  -- Positive control: A's keeper sees both photos of its listing and both bytes.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into n from listing_photos;
  if n <> 2 then raise exception 'HỎNG anh-can-theo-san: đối chứng — người giữ căn sàn A thấy % ảnh', n; end if;
  select count(*) into n from photo_bytes;
  if n <> 2 then raise exception 'HỎNG anh-can-theo-san: đối chứng — người giữ căn sàn A thấy % bản byte', n; end if;
  -- Company B's team lead, by photo id and by listing id: nothing seen.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from listing_photos
   where id in ('00000000-0000-4000-8000-0000000f0011', '00000000-0000-4000-8000-0000000f0012');
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: sàn B thấy % ảnh của A theo mã ảnh', n; end if;
  select count(*) into n from listing_photos where listing_id = '00000000-0000-4000-8000-0000000f0001';
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: sàn B thấy % ảnh của A theo mã lần chào', n; end if;
  select count(*) into n from photo_bytes
   where photo_id in ('00000000-0000-4000-8000-0000000f0011', '00000000-0000-4000-8000-0000000f0012');
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: sàn B thấy % bản byte của A theo mã ảnh', n; end if;
  select count(*) into n from photo_bytes where company_id = '00000000-0000-4000-8000-00000000000a';
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: sàn B thấy % bản byte của A theo mã sàn', n; end if;
  -- Changes and removals: by photo id, by listing id.
  update listing_photos set is_cover = false where id = '00000000-0000-4000-8000-0000000f0011';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: sàn B đổi bìa % ảnh của A theo mã ảnh', n; end if;
  update listing_photos set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000b2'
   where listing_id = '00000000-0000-4000-8000-0000000f0001';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: sàn B gỡ % ảnh của A theo mã lần chào', n; end if;
  delete from photo_bytes where photo_id = '00000000-0000-4000-8000-0000000f0011';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: sàn B xoá % bản byte của A theo mã ảnh', n; end if;
  delete from photo_bytes where photo_id in (select id from listing_photos
                                              where listing_id = '00000000-0000-4000-8000-0000000f0001');
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: sàn B xoá % bản byte của A theo mã lần chào', n; end if;
  -- Writes in A's name, and B's own rows hung on A's listing or A's photo: refused.
  perform pg_temp.phai_loi('anh-can-theo-san',
    'insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, '
    'thumb_height, full_bytes, thumb_bytes, added_by) values (''00000000-0000-4000-8000-00000000000a'', '
    '''00000000-0000-4000-8000-0000000f0001'', ''Public'', ''image/webp'', 1, 1, 1, 1, 1, 1, '
    '''00000000-0000-4000-8000-0000000000b2'')', 'row-level security');
  perform pg_temp.phai_loi('anh-can-theo-san',
    'insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, '
    'thumb_height, full_bytes, thumb_bytes, added_by) values (''00000000-0000-4000-8000-00000000000b'', '
    '''00000000-0000-4000-8000-0000000f0001'', ''Public'', ''image/webp'', 1, 1, 1, 1, 1, 1, '
    '''00000000-0000-4000-8000-0000000000b2'')', 'listing_photos_listing');
  perform pg_temp.phai_loi('anh-can-theo-san',
    'insert into photo_bytes (company_id, photo_id, variant, bytes) values (''00000000-0000-4000-8000-00000000000a'', '
    '''00000000-0000-4000-8000-0000000f0011'', ''thumb'', ''\x01'')', 'row-level security');
  perform pg_temp.phai_loi('anh-can-theo-san',
    'set constraints all immediate; insert into photo_bytes (company_id, photo_id, variant, bytes) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000f0011'', ''thumb'', ''\x01'')',
    'photo_bytes_photo');
  -- Row ZL-7 (migration 080): where the photos of a source are, asked from the other company with A's key; and the erase,
  -- which no session may call.
  select count(*) into n from app.photos_by_source('{00000000-0000-4000-8000-0000000f00a1}');
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: sàn B biết % ảnh của A theo nguồn', n; end if;
  perform pg_temp.phai_loi('anh-can-theo-san',
    'select app.erase_photos_by_source(''00000000-0000-4000-8000-00000000000a'', '
    '''{00000000-0000-4000-8000-0000000f00a1}'', null)', 'permission denied');
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into n from app.photos_by_source('{00000000-0000-4000-8000-0000000f00a1}') s
   where s.listing_id = '00000000-0000-4000-8000-0000000f0001';
  if n <> 1 then raise exception 'HỎNG anh-can-theo-san: đối chứng — người giữ căn sàn A thấy % ảnh theo nguồn', n; end if;
  -- No company chosen: nothing.
  perform set_config('app.company_id', '', true);
  select count(*) into n from app.photos_by_source('{00000000-0000-4000-8000-0000000f00a1}');
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: phiên chưa chọn sàn biết % ảnh theo nguồn', n; end if;
  select count(*) into n from listing_photos;
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: phiên chưa chọn sàn thấy % ảnh', n; end if;
  select count(*) into n from photo_bytes;
  if n <> 0 then raise exception 'HỎNG anh-can-theo-san: phiên chưa chọn sàn thấy % bản byte', n; end if;
  raise notice 'ok anh-can-theo-san — đọc, đổi, gỡ, xoá byte theo mã ảnh và mã lần chào, ghi tên sàn khác';
end $$;
rollback;

-- 34. Private photos by role (row 15, AC-7): in company A a buyer agent and a list agent who does not keep the unit see
--     the Public photo and its bytes but neither the Private photo nor its bytes, and change no photo of that listing;
--     the keeper and a team lead see the Private photo (positive controls), and the keeper changes its photos.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'giu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a3', 'khong-giu-a@example.test', '[Tên] 02'),
  ('00000000-0000-4000-8000-0000000000a4', 'truong-nhom-a@example.test', '[Tên] TL'),
  ('00000000-0000-4000-8000-0000000000a6', 'dau-khach-a@example.test', '[Tên] ĐK');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', '[Tên] 02', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a4', '[Tên] TL', '{TeamLead}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a6', '[Tên] ĐK', '{BuyerAgent}');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000f0001', '00000000-0000-4000-8000-00000000000a', 'Incomplete',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]');
insert into listing_photos (id, company_id, listing_id, permission, is_cover, mime_type, width, height, thumb_width,
                            thumb_height, full_bytes, thumb_bytes, added_by) values
  ('00000000-0000-4000-8000-0000000f0011', '00000000-0000-4000-8000-00000000000a',
   '00000000-0000-4000-8000-0000000f0001', 'Public', true, 'image/webp', 2560, 1920, 480, 360, 3, 3,
   '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000f0012', '00000000-0000-4000-8000-00000000000a',
   '00000000-0000-4000-8000-0000000f0001', 'Private', false, 'image/webp', 2560, 1920, 480, 360, 3, 3,
   '00000000-0000-4000-8000-0000000000a2');
insert into photo_bytes (company_id, photo_id, variant, bytes) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000f0011', 'full', '\x010203'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000f0012', 'full', '\x010203');
set local role quy_hang_app;
do $$
declare n int; nguoi text; ten text;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  -- The buyer agent and the list agent who does not keep the unit.
  foreach nguoi in array array['00000000-0000-4000-8000-0000000000a6', '00000000-0000-4000-8000-0000000000a3'] loop
    ten := case nguoi when '00000000-0000-4000-8000-0000000000a6' then 'đầu khách' else 'đầu chủ không giữ căn' end;
    perform set_config('app.user_id', nguoi, true);
    select count(*) into n from listing_photos where permission = 'Public';
    if n <> 1 then raise exception 'HỎNG anh-noi-bo-theo-vai: đối chứng — % thấy % ảnh Gửi được', ten, n; end if;
    select count(*) into n from photo_bytes where photo_id = '00000000-0000-4000-8000-0000000f0011';
    if n <> 1 then raise exception 'HỎNG anh-noi-bo-theo-vai: đối chứng — % thấy % bản byte ảnh Gửi được', ten, n; end if;
    select count(*) into n from listing_photos where permission = 'Private';
    if n <> 0 then raise exception 'HỎNG anh-noi-bo-theo-vai: % thấy % ảnh Nội bộ', ten, n; end if;
    select count(*) into n from listing_photos where id = '00000000-0000-4000-8000-0000000f0012';
    if n <> 0 then raise exception 'HỎNG anh-noi-bo-theo-vai: % thấy ảnh Nội bộ theo mã ảnh', ten; end if;
    select count(*) into n from photo_bytes where photo_id = '00000000-0000-4000-8000-0000000f0012';
    if n <> 0 then raise exception 'HỎNG anh-noi-bo-theo-vai: % thấy % bản byte ảnh Nội bộ', ten, n; end if;
    update listing_photos set permission = 'Private', is_cover = false
     where listing_id = '00000000-0000-4000-8000-0000000f0001';
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'HỎNG anh-noi-bo-theo-vai: % đổi được % ảnh của căn người khác giữ', ten, n; end if;
    delete from photo_bytes where photo_id = '00000000-0000-4000-8000-0000000f0011';
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'HỎNG anh-noi-bo-theo-vai: % xoá được % bản byte của căn người khác giữ', ten, n; end if;
    perform pg_temp.phai_loi('anh-noi-bo-theo-vai',
      'insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, '
      'thumb_height, full_bytes, thumb_bytes, added_by) values (''00000000-0000-4000-8000-00000000000a'', '
      '''00000000-0000-4000-8000-0000000f0001'', ''Public'', ''image/webp'', 1, 1, 1, 1, 1, 1, '
      || quote_literal(nguoi) || ')', 'listing_photos_insert_by_permission');
  end loop;
  -- Positive controls: the keeper and the team lead see the Private photo and its bytes.
  foreach nguoi in array array['00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000a4'] loop
    perform set_config('app.user_id', nguoi, true);
    select count(*) into n from listing_photos where permission = 'Private';
    if n <> 1 then raise exception 'HỎNG anh-noi-bo-theo-vai: đối chứng — % thấy % ảnh Nội bộ', nguoi, n; end if;
    select count(*) into n from photo_bytes where photo_id = '00000000-0000-4000-8000-0000000f0012';
    if n <> 1 then raise exception 'HỎNG anh-noi-bo-theo-vai: đối chứng — % thấy % bản byte Nội bộ', nguoi, n; end if;
  end loop;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  update listing_photos set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000a2'
   where id = '00000000-0000-4000-8000-0000000f0012';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG anh-noi-bo-theo-vai: đối chứng — người giữ căn gỡ được % ảnh của mình', n; end if;
  raise notice 'ok anh-noi-bo-theo-vai — đầu khách và đầu chủ không giữ căn không thấy ảnh Nội bộ, người giữ căn và trưởng nhóm thấy';
end $$;
rollback;

-- Row 13a (hồ sơ lien-he-tren-luoi, migration 028). Cases 34–35 reuse the setup of row 13.
-- 34. Reveal marks of the contacts screen (contact_phone_reveals): P adds a mark for its own contact (positive control);
--     nobody reads the marks; a mark names the person of the session and a contact whose numbers that person may see;
--     the numbers of a contact never cross companies (app.contact_phones gives B nothing of A); B adds none for A's
--     contact. Break file: db/tests/pha-thu/lien-he-dau-mo-so-khong-dieu-kien-san.sql (the read rule without the company).
begin;
select pg_temp.dung_hai_san();
select pg_temp.dung_chu_nha();
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  if app.contact_phones('00000000-0000-4000-8000-0000000d0301') is distinct from '{0900000012}'::text[] then
    raise exception 'HỎNG lien-he-dau-mo-so-theo-san: đối chứng — P không thấy số liên hệ gắn căn mình giữ';
  end if;
  insert into contact_phone_reveals (company_id, contact_id, user_id) values
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-0000000000a2');
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG lien-he-dau-mo-so-theo-san: đối chứng — P thêm được % dấu mở số', n; end if;
  perform pg_temp.phai_loi('lien-he-dau-mo-so-theo-san', 'select count(*) from contact_phone_reveals',
    'permission denied for table contact_phone_reveals');
  perform pg_temp.phai_loi('lien-he-dau-mo-so-theo-san',
    'insert into contact_phone_reveals (company_id, contact_id, user_id) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000d0301'', '
    '''00000000-0000-4000-8000-0000000000a3'')', 'row-level security');
  -- Q may not see the numbers of P's contacts, so Q leaves no mark.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  if cardinality(app.contact_phones('00000000-0000-4000-8000-0000000d0301')) <> 0 then
    raise exception 'HỎNG lien-he-dau-mo-so-theo-san: Q thấy số liên hệ P phụ trách';
  end if;
  perform pg_temp.phai_loi('lien-he-dau-mo-so-theo-san',
    'insert into contact_phone_reveals (company_id, contact_id, user_id) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000d0301'', '
    '''00000000-0000-4000-8000-0000000000a3'')', 'row-level security');
  -- B's team lead: company scope in B, nothing of A.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  if cardinality(app.contact_phones('00000000-0000-4000-8000-0000000d0301')) <> 0 then
    raise exception 'HỎNG lien-he-dau-mo-so-theo-san: sàn B đọc được số liên hệ của A';
  end if;
  if app.contact_phones('00000000-0000-4000-8000-0000000d0302') is distinct from '{0900000012}'::text[] then
    raise exception 'HỎNG lien-he-dau-mo-so-theo-san: đối chứng — trưởng nhóm B không thấy số liên hệ của B';
  end if;
  perform pg_temp.phai_loi('lien-he-dau-mo-so-theo-san',
    'insert into contact_phone_reveals (company_id, contact_id, user_id) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000d0301'', '
    '''00000000-0000-4000-8000-0000000000b2'')', 'row-level security');
  perform pg_temp.phai_loi('lien-he-dau-mo-so-theo-san',
    'insert into contact_phone_reveals (company_id, contact_id, user_id) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000d0301'', '
    '''00000000-0000-4000-8000-0000000000b2'')', 'row-level security');
  raise notice 'ok lien-he-dau-mo-so-theo-san — chỉ thêm, chính người mở, số người ấy được thấy, sàn khác';
end $$;
rollback;

-- 35. Lifecycle of a contact in one company: the buyer agent edits its own contact (positive control, version grows
--     by one, editor recorded); a stale version is refused; the creator never changes; a contact is handed over only
--     with company-wide updateContact and merged only with mergeContacts; once P records the buyer agent's contact as
--     the owner of X, the buyer agent loses its numbers and its name and number edits (Hỏi-2 guard); P removes its own
--     contact once, a removed contact never changes, and its number is recorded again as a new contact.
begin;
select pg_temp.dung_hai_san();
select pg_temp.dung_chu_nha();
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by) values
  ('00000000-0000-4000-8000-0000000d0304', '00000000-0000-4000-8000-00000000000a', '[Tên] Khách 01', '{Buyer}',
   '0900000031', '0900000031', '00000000-0000-4000-8000-0000000000a6');
set local role quy_hang_app;
do $$
declare n int; v int;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a6', true);
  if app.contact_phones('00000000-0000-4000-8000-0000000d0304') is distinct from '{0900000031}'::text[] then
    raise exception 'HỎNG lien-he-vong-doi: đối chứng — đầu khách không thấy số liên hệ mình phụ trách';
  end if;
  update contacts set full_name = '[Tên] Khách 01 Sửa', version = version + 1
   where id = '00000000-0000-4000-8000-0000000d0304';
  select version into v from contacts where id = '00000000-0000-4000-8000-0000000d0304';
  if v <> 2 then raise exception 'HỎNG lien-he-vong-doi: đối chứng — sửa xong version %, cần 2', v; end if;
  select count(*) into n from contacts
   where id = '00000000-0000-4000-8000-0000000d0304' and updated_by = '00000000-0000-4000-8000-0000000000a6'
     and updated_at is not null;
  if n <> 1 then raise exception 'HỎNG lien-he-vong-doi: lần sửa không ghi người sửa và lúc sửa'; end if;
  perform pg_temp.phai_loi('lien-he-vong-doi',
    'update contacts set notes = ''cũ'', version = version where id = ''00000000-0000-4000-8000-0000000d0304''',
    'version must grow by one');
  perform pg_temp.phai_loi('lien-he-vong-doi',
    'update contacts set created_by = ''00000000-0000-4000-8000-0000000000a2'', version = version + 1 '
    'where id = ''00000000-0000-4000-8000-0000000d0304''', 'never change');
  perform pg_temp.phai_loi('lien-he-vong-doi',
    'update contacts set owner_member = ''00000000-0000-4000-8000-0000000000a2'', version = version + 1 '
    'where id = ''00000000-0000-4000-8000-0000000d0304''', 'hands a contact over');
  perform pg_temp.phai_loi('lien-he-vong-doi',
    'update contacts set merged_into = ''00000000-0000-4000-8000-0000000d0301'', removed_at = now(), '
    'removed_by = ''00000000-0000-4000-8000-0000000000a6'', version = version + 1 '
    'where id = ''00000000-0000-4000-8000-0000000d0304''', 'mergeContacts does not allow');
  -- P records the buyer agent's contact as the owner of X: the guard holds.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000d0304',
     '00000000-0000-4000-8000-0000000d0101', 'Seller', '00000000-0000-4000-8000-0000000000a2');
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a6', true);
  if cardinality(app.contact_phones('00000000-0000-4000-8000-0000000d0304')) <> 0 then
    raise exception 'HỎNG lien-he-vong-doi: đầu khách vẫn thấy số của liên hệ nay là chủ nhà căn người khác giữ';
  end if;
  perform pg_temp.phai_loi('lien-he-vong-doi',
    'update contacts set full_name = ''[Tên] Khách 01 Lại'', version = version + 1 '
    'where id = ''00000000-0000-4000-8000-0000000d0304''', 'may not change the name or numbers');
  -- P removes its own contact d0303 once; the removed contact never changes; its number is free again.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  update contacts set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000a2', version = version + 1
   where id = '00000000-0000-4000-8000-0000000d0303';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG lien-he-vong-doi: đối chứng — P gỡ được % liên hệ của mình', n; end if;
  update contacts set notes = 'sau khi gỡ', version = version + 1 where id = '00000000-0000-4000-8000-0000000d0303';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG lien-he-vong-doi: sửa được % liên hệ đã gỡ', n; end if;
  insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by) values
    ('00000000-0000-4000-8000-00000000000a', '[Tên] Chủ 03 Mới', '{Seller}', '0900000013', '0900000013',
     '00000000-0000-4000-8000-0000000000a2');
  raise notice 'ok lien-he-vong-doi — sửa đánh số, gỡ một lần, không trao, không gộp, chốt Hỏi-2, số gỡ ghi lại được';
end $$;
rollback;

-- 36. Applied fee schedules and price-set time (row 19b, hồ sơ lich-su-muc-thue-phi): A's versions show to A's people and
--     to nobody else; B's admin cannot add a version in A's name; the API role cannot change or delete a version; B
--     cannot read the price-set time of A's listing. Positive control: A's admin reads A's versions and adds one.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000b1', 'quan-tri-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', '[Tên]', '{CompanyAdmin}');
-- Companies made after migration 024 have no «from before» version; the trigger stamps every new one. A gets three, B one.
insert into company_fee_schedule_versions (company_id, items, changed_by, changed_by_name) values
  ('00000000-0000-4000-8000-00000000000a', app.fee_schedule_default(), '00000000-0000-4000-8000-0000000000a1', '[Tên]'),
  ('00000000-0000-4000-8000-00000000000a', app.fee_schedule_default(), '00000000-0000-4000-8000-0000000000a1', '[Tên]'),
  ('00000000-0000-4000-8000-00000000000a', app.fee_schedule_default(), '00000000-0000-4000-8000-0000000000a1', '[Tên]'),
  ('00000000-0000-4000-8000-00000000000b', app.fee_schedule_default(), '00000000-0000-4000-8000-0000000000b1', '[Tên]');
insert into listings (id, company_id, standard_status, list_price, fee_inclusion)
  values ('00000000-0000-4000-8000-00000000a0a1', '00000000-0000-4000-8000-00000000000a', 'Active', 3000000000, 'Included');
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into n from company_fee_schedule_versions;
  if n <> 3 then raise exception 'HỎNG muc-thue-phi: đối chứng — quản trị sàn A thấy % mức', n; end if;
  insert into company_fee_schedule_versions (company_id, items, changed_by, changed_by_name)
    values ('00000000-0000-4000-8000-00000000000a', '[{"code":"pit","kind":"Law","rateBasisPoints":200,"included":true}]'::jsonb, '00000000-0000-4000-8000-0000000000a1', '[Tên]');
  select count(*) into n from listings where price_set_at is not null;
  if n <> 1 then raise exception 'HỎNG muc-thue-phi: đối chứng — sàn A thấy % lúc đặt giá', n; end if;
  perform pg_temp.phai_loi('muc-thue-phi',
    'update company_fee_schedule_versions set items = ''[]''::jsonb', 'permission denied');
  perform pg_temp.phai_loi('muc-thue-phi', 'delete from company_fee_schedule_versions', 'permission denied');
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from company_fee_schedule_versions;
  if n <> 1 then raise exception 'HỎNG muc-thue-phi: sàn B thấy % mức (chỉ được thấy mức của B)', n; end if;
  select count(*) into n from company_fee_schedule_versions
    where company_id = '00000000-0000-4000-8000-00000000000a';
  if n <> 0 then raise exception 'HỎNG muc-thue-phi: sàn B thấy % mức của A', n; end if;
  perform pg_temp.phai_loi('muc-thue-phi',
    'insert into company_fee_schedule_versions (company_id, items, changed_by, changed_by_name) '
    'values (''00000000-0000-4000-8000-00000000000a'', ''[{"code":"pit"}]'', '
    '''00000000-0000-4000-8000-0000000000b1'', ''X'')', 'row-level security');
  select count(*) into n from listings where id = '00000000-0000-4000-8000-00000000a0a1';
  if n <> 0 then raise exception 'HỎNG muc-thue-phi: sàn B đọc được lúc đặt giá của tin A'; end if;
  perform set_config('app.company_id', '', true);
  select count(*) into n from company_fee_schedule_versions;
  if n <> 0 then raise exception 'HỎNG muc-thue-phi: phiên chưa chọn sàn thấy % mức', n; end if;
  raise notice 'ok muc-thue-phi — đọc, thêm, không sửa, không xoá, sàn khác, lúc đặt giá';
end $$;
rollback;

-- 36. A listing's history (row 3c, hồ sơ lich-su-cua-can; migration 030): A's events show to A's people and to nobody
--     else; an event is added only on a listing of the same company and only under the person's own id, by a role
--     that may change or create listings; the API role cannot change or delete one, and the owner of the table cannot
--     either (append-only); an event leaves only with its listing (undoing an import). Positive control: A's listing
--     agent adds one event and reads it back.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a4', 'quan-tri-a@example.test', '[Tên] 04'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a4', '[Tên] 04', '{CompanyAdmin}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into listings (id, company_id, standard_status) values
  ('00000000-0000-4000-8000-0000000a0001', '00000000-0000-4000-8000-00000000000a', 'Incomplete'),
  ('00000000-0000-4000-8000-0000000b0001', '00000000-0000-4000-8000-00000000000b', 'Incomplete');
insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles) values
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000b0001', 'Created',
   '00000000-0000-4000-8000-0000000000b2', '{ListAgent}');
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  insert into listing_events (company_id, listing_id, kind, change, actor_user_id, actor_roles) values
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000a0001', 'PriceChanged',
     '{"listPrice": {"from": 3000000000, "to": 2800000000}}', '00000000-0000-4000-8000-0000000000a2', '{ListAgent}');
  select count(*) into n from listing_events;
  if n <> 1 then raise exception 'HỎNG lich-su-theo-san: đối chứng — đầu chủ sàn A thấy % việc', n; end if;
  -- Under another person's id, on B's company, on B's listing: refused.
  perform pg_temp.phai_loi('lich-su-theo-san',
    'insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', ''Created'', '
    '''00000000-0000-4000-8000-0000000000a4'', ''{ListAgent}'')', 'listing_events_insert_by_permission');
  perform pg_temp.phai_loi('lich-su-theo-san',
    'insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000b0001'', ''Created'', '
    '''00000000-0000-4000-8000-0000000000a2'', ''{ListAgent}'')', 'for table "listing_events"');
  perform pg_temp.phai_loi('lich-su-theo-san',
    'insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000b0001'', ''Created'', '
    '''00000000-0000-4000-8000-0000000000a2'', ''{ListAgent}'')', 'listing_events_listing');
  -- Never changed, never deleted under the API role.
  perform pg_temp.phai_loi('lich-su-theo-san', 'update listing_events set kind = ''Created''',
    'permission denied for table listing_events');
  perform pg_temp.phai_loi('lich-su-theo-san', 'delete from listing_events',
    'permission denied for table listing_events');
  -- A company admin reads the history but writes none (no updateListing, no createListing).
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a4', true);
  select count(*) into n from listing_events;
  if n <> 1 then raise exception 'HỎNG lich-su-theo-san: quản trị sàn A thấy % việc', n; end if;
  perform pg_temp.phai_loi('lich-su-theo-san',
    'insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', ''OwnerConfirmed'', '
    '''00000000-0000-4000-8000-0000000000a4'', ''{CompanyAdmin}'')', 'listing_events_insert_by_permission');
  -- Company B: sees its own event only.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from listing_events where listing_id = '00000000-0000-4000-8000-0000000a0001';
  if n <> 0 then raise exception 'HỎNG lich-su-theo-san: sàn B thấy % việc của A', n; end if;
  perform set_config('app.company_id', '', true);
  select count(*) into n from listing_events;
  if n <> 0 then raise exception 'HỎNG lich-su-theo-san: phiên chưa chọn sàn thấy % việc', n; end if;
end $$;
reset role;
-- The owner of the table: refused too; the cascade of the listing is the only way out.
do $$
declare n int;
begin
  perform pg_temp.phai_loi('lich-su-theo-san', 'update listing_events set kind = ''Created''',
    'listing_events_append_only');
  perform pg_temp.phai_loi('lich-su-theo-san', 'delete from listing_events', 'listing_events_append_only');
  perform pg_temp.phai_loi('lich-su-theo-san', 'truncate listing_events', 'listing_events_append_only');
  delete from listings where id = '00000000-0000-4000-8000-0000000a0001';
  select count(*) into n from listing_events where listing_id = '00000000-0000-4000-8000-0000000a0001';
  if n <> 0 then raise exception 'HỎNG lich-su-theo-san: còn % việc sau khi lần chào bị gỡ', n; end if;
  select count(*) into n from listing_events;
  if n <> 1 then raise exception 'HỎNG lich-su-theo-san: xoá dây chuyền kéo theo % việc của sàn B', 1 - n; end if;
  raise notice 'ok lich-su-theo-san — đọc, thêm dưới mã mình, không sửa không xoá, chỉ thêm cả với chủ bảng, dây chuyền';
end $$;
rollback;

-- 37. Share links (row 16, hồ sơ gui-link, AC-4, AC-5): company B — even a team lead who reads every link of B — neither
--     reads A's links nor the units in them, by link id, by code or by listing id; it cannot write a link in A's name, nor
--     put B's listing in A's link or A's listing in B's link. Inside A, a buyer agent sees only the link it sent and the
--     units of that link, cannot send in another person's name nor add units to another person's link; the company admin
--     neither sends nor reads. Positive controls: A's team lead reads both links of A; the buyer agent sends a link with
--     one unit and reads it back. Break file: db/tests/pha-thu/gui-link-khong-ep.sql.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'gui-dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a4', 'gui-truong-nhom-a@example.test', '[Tên] TL'),
  ('00000000-0000-4000-8000-0000000000a6', 'gui-dau-khach-a@example.test', '[Tên] ĐK'),
  ('00000000-0000-4000-8000-0000000000b2', 'gui-truong-nhom-b@example.test', '[Tên] B');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a4', '[Tên] TL', '{TeamLead}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a6', '[Tên] ĐK', '{BuyerAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên] B', '{BuyerAgent,TeamLead}');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000f0001', '00000000-0000-4000-8000-00000000000a', 'Active',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000f0002', '00000000-0000-4000-8000-00000000000b', 'Active',
   '00000000-0000-4000-8000-0000000000b2', '[Tên] B');
insert into share_link (id, company_id, sender_id, recipient_name, code) values
  ('00000000-0000-4000-8000-00000000ff01', '00000000-0000-4000-8000-00000000000a',
   '00000000-0000-4000-8000-0000000000a6', '[Tên]', 'AAAAAAAAAAAAAAAAAAAAAA'),
  ('00000000-0000-4000-8000-00000000ff02', '00000000-0000-4000-8000-00000000000a',
   '00000000-0000-4000-8000-0000000000a2', null, 'BBBBBBBBBBBBBBBBBBBBBB'),
  ('00000000-0000-4000-8000-00000000ff03', '00000000-0000-4000-8000-00000000000b',
   '00000000-0000-4000-8000-0000000000b2', null, 'CCCCCCCCCCCCCCCCCCCCCC');
insert into share_link_listing (share_link_id, listing_id, company_id, position) values
  ('00000000-0000-4000-8000-00000000ff01', '00000000-0000-4000-8000-0000000f0001',
   '00000000-0000-4000-8000-00000000000a', 0),
  ('00000000-0000-4000-8000-00000000ff02', '00000000-0000-4000-8000-0000000f0001',
   '00000000-0000-4000-8000-00000000000a', 0),
  ('00000000-0000-4000-8000-00000000ff03', '00000000-0000-4000-8000-0000000f0002',
   '00000000-0000-4000-8000-00000000000b', 0);
set local role quy_hang_app;
do $$
declare n int;
begin
  -- Positive control: A's team lead reads both links of A and both rows of units.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a4', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into n from share_link;
  if n <> 2 then raise exception 'HỎNG gui-link-cach-ly: đối chứng — trưởng nhóm sàn A thấy % link', n; end if;
  select count(*) into n from share_link_listing;
  if n <> 2 then raise exception 'HỎNG gui-link-cach-ly: đối chứng — trưởng nhóm sàn A thấy % dòng căn trong link', n; end if;
  -- Company B's team lead: by link id, by code, by listing id — nothing.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from share_link
   where id in ('00000000-0000-4000-8000-00000000ff01', '00000000-0000-4000-8000-00000000ff02');
  if n <> 0 then raise exception 'HỎNG gui-link-cach-ly: sàn B thấy % link của A theo mã link', n; end if;
  select count(*) into n from share_link where code = 'AAAAAAAAAAAAAAAAAAAAAA';
  if n <> 0 then raise exception 'HỎNG gui-link-cach-ly: sàn B thấy link của A theo mã trong link'; end if;
  select count(*) into n from share_link_listing where listing_id = '00000000-0000-4000-8000-0000000f0001';
  if n <> 0 then raise exception 'HỎNG gui-link-cach-ly: sàn B thấy % dòng căn của A theo mã lần chào', n; end if;
  -- Writes in A's name, and units across companies: refused.
  perform pg_temp.phai_loi('gui-link-cach-ly',
    'insert into share_link (company_id, sender_id, code) values (''00000000-0000-4000-8000-00000000000a'', '
    '''00000000-0000-4000-8000-0000000000b2'', ''DDDDDDDDDDDDDDDDDDDDDD'')', 'row-level security');
  perform pg_temp.phai_loi('gui-link-cach-ly',
    'insert into share_link_listing (share_link_id, listing_id, company_id, position) values '
    '(''00000000-0000-4000-8000-00000000ff01'', ''00000000-0000-4000-8000-0000000f0002'', '
    '''00000000-0000-4000-8000-00000000000b'', 1)', 'row-level security');
  perform pg_temp.phai_loi('gui-link-cach-ly',
    'insert into share_link_listing (share_link_id, listing_id, company_id, position) values '
    '(''00000000-0000-4000-8000-00000000ff03'', ''00000000-0000-4000-8000-0000000f0001'', '
    '''00000000-0000-4000-8000-00000000000b'', 1)', 'share_link_listing_listing');
  -- Inside A, the buyer agent: only its own link and its units.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a6', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into n from share_link;
  if n <> 1 then raise exception 'HỎNG gui-link-cach-ly: đầu khách thấy % link (phải 1, của mình)', n; end if;
  select count(*) into n from share_link where id = '00000000-0000-4000-8000-00000000ff02';
  if n <> 0 then raise exception 'HỎNG gui-link-cach-ly: đầu khách thấy link người khác gửi'; end if;
  select count(*) into n from share_link_listing;
  if n <> 1 then raise exception 'HỎNG gui-link-cach-ly: đầu khách thấy % dòng căn (phải 1)', n; end if;
  -- Another sender's name, and units added to another person's link: refused.
  perform pg_temp.phai_loi('gui-link-cach-ly',
    'insert into share_link (company_id, sender_id, code) values (''00000000-0000-4000-8000-00000000000a'', '
    '''00000000-0000-4000-8000-0000000000a2'', ''EEEEEEEEEEEEEEEEEEEEEE'')', 'share_link_insert_by_permission');
  perform pg_temp.phai_loi('gui-link-cach-ly',
    'insert into share_link_listing (share_link_id, listing_id, company_id, position) values '
    '(''00000000-0000-4000-8000-00000000ff02'', ''00000000-0000-4000-8000-0000000f0001'', '
    '''00000000-0000-4000-8000-00000000000a'', 1)', 'share_link_listing_insert_by_permission');
  -- Positive control: the buyer agent sends one link with one unit and reads it back.
  insert into share_link (id, company_id, sender_id, code) values ('00000000-0000-4000-8000-00000000ff04',
    '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a6', 'FFFFFFFFFFFFFFFFFFFFFF');
  insert into share_link_listing (share_link_id, listing_id, company_id, position) values
    ('00000000-0000-4000-8000-00000000ff04', '00000000-0000-4000-8000-0000000f0001',
     '00000000-0000-4000-8000-00000000000a', 0);
  select count(*) into n from share_link;
  if n <> 2 then raise exception 'HỎNG gui-link-cach-ly: đối chứng — đầu khách gửi rồi thấy % link', n; end if;
  -- The company admin neither sends nor reads.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  select count(*) into n from share_link;
  if n <> 0 then raise exception 'HỎNG gui-link-cach-ly: quản trị sàn thấy % link', n; end if;
  perform pg_temp.phai_loi('gui-link-cach-ly',
    'insert into share_link (company_id, sender_id, code) values (''00000000-0000-4000-8000-00000000000a'', '
    '''00000000-0000-4000-8000-0000000000a1'', ''GGGGGGGGGGGGGGGGGGGGGG'')', 'share_link_insert_by_permission');
  -- No company chosen: nothing.
  perform set_config('app.company_id', '', true);
  select count(*) into n from share_link;
  if n <> 0 then raise exception 'HỎNG gui-link-cach-ly: phiên chưa chọn sàn thấy % link', n; end if;
  raise notice 'ok gui-link-cach-ly — sàn B không đọc ghi link của A, đầu khách chỉ thấy link mình, quản trị sàn không gửi không xem';
end $$;
rollback;

-- 38. Reveal marks of today (row 14, hồ sơ hom-nay, AC-11; migration 031): app.my_reveals_today gives P its own marks
--     of today in A (positive control: the later of two marks of today), never P's mark of yesterday, never another
--     person's mark in the same company (Q), and nothing of A to B's team lead, whether it asks in B's name or in A's —
--     not even a mark of its own in A, since it has no viewListings there. The
--     API role still reads no mark (case 31). P's marks sit 30 minutes either side of midnight on the Vietnam calendar,
--     so a day counted in UTC is caught at any hour: before 07:00 in Vietnam it counts the mark of yesterday, after it
--     loses the marks of today.
begin;
select pg_temp.dung_hai_san();
select pg_temp.dung_chu_nha();
insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id, revealed_at) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000d0101',
   '00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-0000000000a2',
   (date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh') + interval '20 minutes'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000d0101',
   '00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-0000000000a2',
   (date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh') + interval '30 minutes'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000d0102',
   '00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-0000000000a2',
   (date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh') - interval '30 minutes'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000d0102',
   '00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-0000000000a3', now()),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000d0201',
   '00000000-0000-4000-8000-0000000d0302', '00000000-0000-4000-8000-0000000000b2', now()),
  -- A mark in A under B's team lead, who is no member of A (one who left A): the table of permissions keeps it out.
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000d0101',
   '00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-0000000000b2', now());
set local role quy_hang_app;
do $$
declare n int; t timestamptz;
  hoi constant uuid[] := array['00000000-0000-4000-8000-0000000d0101', '00000000-0000-4000-8000-0000000d0102',
                                '00000000-0000-4000-8000-0000000d0201']::uuid[];
begin
  -- Positive control: P in A, its own mark of today on X, the later one; its mark of yesterday on Y does not count.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  select count(*), max(revealed_at) into n, t from app.my_reveals_today(hoi);
  if n <> 1 then raise exception 'HỎNG dau-mo-so-hom-nay: đối chứng — P thấy % lần chào có dấu (phải 1, căn X)', n; end if;
  if t <> (date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh') + interval '30 minutes' then
    raise exception 'HỎNG dau-mo-so-hom-nay: P nhận dấu khác dấu muộn nhất (%)', t;
  end if;
  select count(*) into n from app.my_reveals_today(hoi) where listing_id = '00000000-0000-4000-8000-0000000d0102';
  if n <> 0 then raise exception 'HỎNG dau-mo-so-hom-nay: dấu hôm qua của P vẫn tính'; end if;
  -- Another person of the same company: Q sees its own mark on Y and not P's mark on X.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  select count(*) into n from app.my_reveals_today(hoi) where listing_id = '00000000-0000-4000-8000-0000000d0101';
  if n <> 0 then raise exception 'HỎNG dau-mo-so-hom-nay: Q thấy dấu mở số của P cùng sàn'; end if;
  select count(*) into n from app.my_reveals_today(hoi) where listing_id = '00000000-0000-4000-8000-0000000d0102';
  if n <> 1 then raise exception 'HỎNG dau-mo-so-hom-nay: đối chứng — Q không thấy dấu của chính mình'; end if;
  -- Company B: its team lead, in B's name, gets only its own mark of B; in A's name, nothing.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  select count(*) into n from app.my_reveals_today(hoi) where listing_id <> '00000000-0000-4000-8000-0000000d0201';
  if n <> 0 then raise exception 'HỎNG dau-mo-so-hom-nay: sàn B thấy % dấu của sàn A', n; end if;
  select count(*) into n from app.my_reveals_today(hoi) where listing_id = '00000000-0000-4000-8000-0000000d0201';
  if n <> 1 then raise exception 'HỎNG dau-mo-so-hom-nay: đối chứng — sàn B không thấy dấu của chính mình'; end if;
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into n from app.my_reveals_today(hoi);
  if n <> 0 then raise exception 'HỎNG dau-mo-so-hom-nay: người ngoài sàn A thấy % dấu của mình ở A', n; end if;
  -- No person or no company in the session: nothing.
  perform set_config('app.user_id', '', true);
  select count(*) into n from app.my_reveals_today(hoi);
  if n <> 0 then raise exception 'HỎNG dau-mo-so-hom-nay: phiên không người thấy % dấu', n; end if;
  -- The table itself stays closed to the API role.
  perform pg_temp.phai_loi('dau-mo-so-hom-nay', 'select count(*) from owner_phone_reveals',
    'permission denied for table owner_phone_reveals');
  raise notice 'ok dau-mo-so-hom-nay — chỉ dấu hôm nay của chính người của phiên, ở sàn của phiên';
end $$;
rollback;

-- 39. Calls to the owner (row 14a, hồ sơ ghi-cuoc-goi, AC-8; migration 034): A's calls show to A's people and to nobody
--     else; a call is added only on a listing of the same company, under the person's own id, by a list agent who keeps
--     that listing — not another list agent of A, not A's company admin; the note holds at most 500 characters; the
--     API role cannot change or delete a call; a call leaves with its listing. Positive control: A's keeper adds one
--     call with a 500-character Vietnamese note and reads it back.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a3', 'dau-chu-a2@example.test', '[Tên] 03'),
  ('00000000-0000-4000-8000-0000000000a4', 'quan-tri-a@example.test', '[Tên] 04'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', '[Tên] 03', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a4', '[Tên] 04', '{CompanyAdmin}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000a0001', '00000000-0000-4000-8000-00000000000a', 'Active',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000b0001', '00000000-0000-4000-8000-00000000000b', 'Active',
   '00000000-0000-4000-8000-0000000000b2', '[Tên]');
insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles) values
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000b0001', 'PriceKept',
   '00000000-0000-4000-8000-0000000000b2', '{ListAgent}');
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles) values
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000a0001', 'PriceLowered',
     repeat('ạ', 500), '00000000-0000-4000-8000-0000000000a2', '{ListAgent}');
  select count(*) into n from owner_calls;
  if n <> 1 then raise exception 'HỎNG cuoc-goi-theo-san: đối chứng — đầu chủ sàn A thấy % cuộc gọi', n; end if;
  -- A note past 500 characters, another person's id, B's company, B's listing: refused.
  perform pg_temp.phai_loi('cuoc-goi-theo-san',
    'insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', ''PriceKept'', '
    'repeat(''ạ'', 501), ''00000000-0000-4000-8000-0000000000a2'', ''{ListAgent}'')', 'owner_calls_note_check');
  perform pg_temp.phai_loi('cuoc-goi-theo-san',
    'insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', ''PriceKept'', '
    '''00000000-0000-4000-8000-0000000000a3'', ''{ListAgent}'')', 'owner_calls_insert_by_permission');
  perform pg_temp.phai_loi('cuoc-goi-theo-san',
    'insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000b0001'', ''PriceKept'', '
    '''00000000-0000-4000-8000-0000000000a2'', ''{ListAgent}'')', 'for table "owner_calls"');
  perform pg_temp.phai_loi('cuoc-goi-theo-san',
    'insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000b0001'', ''PriceKept'', '
    '''00000000-0000-4000-8000-0000000000a2'', ''{ListAgent}'')', 'owner_calls_insert_by_permission');
  -- Never changed, never deleted under the API role.
  perform pg_temp.phai_loi('cuoc-goi-theo-san', 'update owner_calls set note = null',
    'permission denied for table owner_calls');
  perform pg_temp.phai_loi('cuoc-goi-theo-san', 'delete from owner_calls',
    'permission denied for table owner_calls');
  -- The key of a press (migration 089) is one inside the company: a second call under it is refused, and no key is changed.
  insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles, request_key) values
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000a0001', 'NoAnswer',
     '00000000-0000-4000-8000-0000000000a2', '{ListAgent}', repeat('a', 64));
  perform pg_temp.phai_loi('cuoc-goi-theo-san',
    'insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles, request_key) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', ''NoAnswer'', '
    '''00000000-0000-4000-8000-0000000000a2'', ''{ListAgent}'', repeat(''a'', 64))', 'owner_calls_one_press');
  perform pg_temp.phai_loi('cuoc-goi-theo-san', 'update owner_calls set request_key = repeat(''b'', 64)',
    'permission denied for table owner_calls');
  -- Another list agent of A who does not keep the listing: reads the call, adds none.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  select count(*) into n from owner_calls;
  if n <> 2 then raise exception 'HỎNG cuoc-goi-theo-san: đầu chủ khác của sàn A thấy % cuộc gọi', n; end if;
  perform pg_temp.phai_loi('cuoc-goi-theo-san',
    'insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', ''NoAnswer'', '
    '''00000000-0000-4000-8000-0000000000a3'', ''{ListAgent}'')', 'owner_calls_insert_by_permission');
  -- A company admin: no call either.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a4', true);
  perform pg_temp.phai_loi('cuoc-goi-theo-san',
    'insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', ''NoAnswer'', '
    '''00000000-0000-4000-8000-0000000000a4'', ''{CompanyAdmin}'')', 'owner_calls_insert_by_permission');
  -- Company B: sees its own call only; no company in the session: nothing.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from owner_calls where listing_id = '00000000-0000-4000-8000-0000000a0001';
  if n <> 0 then raise exception 'HỎNG cuoc-goi-theo-san: sàn B thấy % cuộc gọi của A', n; end if;
  select count(*) into n from owner_calls;
  if n <> 1 then raise exception 'HỎNG cuoc-goi-theo-san: đối chứng — sàn B không thấy cuộc gọi của chính mình'; end if;
  -- B under the very key A used: B's own call goes in, and A's is not seen through it.
  begin
    insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles, request_key) values
      ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000b0001', 'NoAnswer',
       '00000000-0000-4000-8000-0000000000b2', '{ListAgent}', repeat('a', 64));
  exception when unique_violation then
    raise exception 'HỎNG cuoc-goi-theo-san: khoá lần bấm của sàn A chặn sàn B ghi vào owner_calls';
  end;
  select count(*) into n from owner_calls where request_key = repeat('a', 64);
  if n <> 1 then raise exception 'HỎNG cuoc-goi-theo-san: sàn B thấy % dòng owner_calls dưới khoá của sàn A', n; end if;
  perform set_config('app.company_id', '', true);
  select count(*) into n from owner_calls;
  if n <> 0 then raise exception 'HỎNG cuoc-goi-theo-san: phiên chưa chọn sàn thấy % cuộc gọi', n; end if;
end $$;
reset role;
-- A call leaves with its listing, and only that listing's calls.
do $$
declare n int;
begin
  delete from listings where id = '00000000-0000-4000-8000-0000000a0001';
  select count(*) into n from owner_calls where listing_id = '00000000-0000-4000-8000-0000000a0001';
  if n <> 0 then raise exception 'HỎNG cuoc-goi-theo-san: còn % cuộc gọi sau khi lần chào bị gỡ', n; end if;
  select count(*) into n from owner_calls;
  if n <> 2 then raise exception 'HỎNG cuoc-goi-theo-san: xoá dây chuyền kéo theo % cuộc gọi của sàn B', 2 - n; end if;
  raise notice 'ok cuoc-goi-theo-san — đọc theo sàn, chỉ người giữ căn thêm, ghi chú 500, không sửa không xoá, dây chuyền';
end $$;
rollback;

-- 40. The owner's floor prices (row 14b, hồ sơ can-cu-tra-gia, AC-5 and AC-8; migration 037): A's floors show only to
--     those of A who may see the owner's phone of the listing — its keeper and a team lead — and to nobody of B; another
--     list agent of A, a buyer agent and the company admin read none; a floor is added only on a listing of the same
--     company, under the person's own id, by the list agent who keeps it, from 1 million to 1,000 billion đồng; the API
--     role cannot change or delete a floor; a floor leaves with its listing and with its call. Positive control: A's
--     keeper adds one floor and reads it back.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a3', 'dau-chu-a2@example.test', '[Tên] 03'),
  ('00000000-0000-4000-8000-0000000000a4', 'quan-tri-a@example.test', '[Tên] 04'),
  ('00000000-0000-4000-8000-0000000000a5', 'truong-nhom-a@example.test', '[Tên] 05'),
  ('00000000-0000-4000-8000-0000000000a6', 'dau-khach-a@example.test', '[Tên] 06'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', '[Tên] 03', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a4', '[Tên] 04', '{CompanyAdmin}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a5', '[Tên] 05', '{TeamLead}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a6', '[Tên] 06', '{BuyerAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000a0001', '00000000-0000-4000-8000-00000000000a', 'Active',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000b0001', '00000000-0000-4000-8000-00000000000b', 'Active',
   '00000000-0000-4000-8000-0000000000b2', '[Tên]');
insert into owner_calls (id, company_id, listing_id, outcome, caller_user_id, caller_roles) values
  ('00000000-0000-4000-8000-0000000ac001', '00000000-0000-4000-8000-00000000000a',
   '00000000-0000-4000-8000-0000000a0001', 'PriceKept', '00000000-0000-4000-8000-0000000000a2', '{ListAgent}'),
  ('00000000-0000-4000-8000-0000000bc001', '00000000-0000-4000-8000-00000000000b',
   '00000000-0000-4000-8000-0000000b0001', 'PriceKept', '00000000-0000-4000-8000-0000000000b2', '{ListAgent}');
insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by) values
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000b0001',
   '00000000-0000-4000-8000-0000000bc001', 3900000000, '2026-12-01', '00000000-0000-4000-8000-0000000000b2');
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by) values
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000a0001',
     '00000000-0000-4000-8000-0000000ac001', 4250000000, '2026-12-12', '00000000-0000-4000-8000-0000000000a2');
  select count(*) into n from owner_floor_prices;
  if n <> 1 then raise exception 'HỎNG gia-day-theo-san: đối chứng — người giữ căn sàn A thấy % giá đáy', n; end if;
  -- Under 1 million, another person's id, B's company, B's listing: refused.
  perform pg_temp.phai_loi('gia-day-theo-san',
    'insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', '
    '''00000000-0000-4000-8000-0000000ac001'', 999999, ''2026-12-12'', ''00000000-0000-4000-8000-0000000000a2'')',
    'owner_floor_prices_net_amount_check');
  perform pg_temp.phai_loi('gia-day-theo-san',
    'insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', '
    '''00000000-0000-4000-8000-0000000ac001'', 4000000000, ''2026-12-12'', ''00000000-0000-4000-8000-0000000000a3'')',
    'owner_floor_prices_insert_by_permission');
  perform pg_temp.phai_loi('gia-day-theo-san',
    'insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000b0001'', '
    '''00000000-0000-4000-8000-0000000bc001'', 4000000000, ''2026-12-12'', ''00000000-0000-4000-8000-0000000000a2'')',
    'for table "owner_floor_prices"');
  perform pg_temp.phai_loi('gia-day-theo-san',
    'insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000b0001'', '
    '''00000000-0000-4000-8000-0000000ac001'', 4000000000, ''2026-12-12'', ''00000000-0000-4000-8000-0000000000a2'')',
    'owner_floor_prices_insert_by_permission');
  -- Never changed, never deleted under the API role.
  perform pg_temp.phai_loi('gia-day-theo-san', 'update owner_floor_prices set net_amount = 1000000',
    'permission denied for table owner_floor_prices');
  perform pg_temp.phai_loi('gia-day-theo-san', 'delete from owner_floor_prices',
    'permission denied for table owner_floor_prices');
  -- A team lead of A reads it (company scope of viewOwnerPhone).
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a5', true);
  select count(*) into n from owner_floor_prices;
  if n <> 1 then raise exception 'HỎNG gia-day-theo-san: trưởng nhóm sàn A thấy % giá đáy', n; end if;
  -- Another list agent of A, a buyer agent of A, A's company admin: no row, and no floor added.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  select count(*) into n from owner_floor_prices;
  if n <> 0 then raise exception 'HỎNG gia-day-theo-san: đầu chủ không giữ căn thấy % giá đáy', n; end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a6', true);
  select count(*) into n from owner_floor_prices;
  if n <> 0 then raise exception 'HỎNG gia-day-theo-san: đầu khách thấy % giá đáy', n; end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a4', true);
  select count(*) into n from owner_floor_prices;
  if n <> 0 then raise exception 'HỎNG gia-day-theo-san: quản trị sàn thấy % giá đáy', n; end if;
  perform pg_temp.phai_loi('gia-day-theo-san',
    'insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', '
    '''00000000-0000-4000-8000-0000000ac001'', 4000000000, ''2026-12-12'', ''00000000-0000-4000-8000-0000000000a4'')',
    'owner_floor_prices_insert_by_permission');
  -- Company B: its own floor only; no company in the session: nothing.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into n from owner_floor_prices where listing_id = '00000000-0000-4000-8000-0000000a0001';
  if n <> 0 then raise exception 'HỎNG gia-day-theo-san: sàn B thấy % giá đáy của A', n; end if;
  select count(*) into n from owner_floor_prices;
  if n <> 1 then raise exception 'HỎNG gia-day-theo-san: đối chứng — sàn B không thấy giá đáy của chính mình'; end if;
  perform set_config('app.company_id', '', true);
  select count(*) into n from owner_floor_prices;
  if n <> 0 then raise exception 'HỎNG gia-day-theo-san: phiên chưa chọn sàn thấy % giá đáy', n; end if;
end $$;
reset role;
-- A floor leaves with its listing and with its call, and only those.
do $$
declare n int;
begin
  delete from owner_calls where id = '00000000-0000-4000-8000-0000000bc001';
  select count(*) into n from owner_floor_prices where listing_id = '00000000-0000-4000-8000-0000000b0001';
  if n <> 0 then raise exception 'HỎNG gia-day-theo-san: còn % giá đáy sau khi cuộc gọi bị gỡ', n; end if;
  delete from listings where id = '00000000-0000-4000-8000-0000000a0001';
  select count(*) into n from owner_floor_prices;
  if n <> 0 then raise exception 'HỎNG gia-day-theo-san: còn % giá đáy sau khi lần chào bị gỡ', n; end if;
  raise notice 'ok gia-day-theo-san — đọc theo ô xem số chủ nhà, chỉ người giữ căn thêm, biên 1 triệu, không sửa không xoá, dây chuyền';
end $$;
rollback;

-- 41. Handovers (row 18a, hồ sơ khoa-nguoi-ban-giao, AC-9; migration 038): nobody reads or writes member_handovers or
--     member_handover_items under the API role; only the narrow functions do, and only in the company of the session.
--     A's company admin locks a list agent of A, A's team lead sees and hands over their unit and contact (positive
--     control); B's team lead neither sees A's locked person, nor hands them over, nor undoes A's handover.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a6', 'truong-nhom-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a7', 'da-nghi-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a8', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b6', 'truong-nhom-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a6', '[Tên]', '{TeamLead}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a7', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a8', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b6', '[Tên]', '{TeamLead}');
insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000a1801', '00000000-0000-4000-8000-00000000000a', 'Incomplete', 3000000000,
   '00000000-0000-4000-8000-0000000000a7', '[Tên]');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member) values
  ('00000000-0000-4000-8000-0000000d1801', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Buyer}', '0900000018',
   '0900000018', '00000000-0000-4000-8000-0000000000a7', '00000000-0000-4000-8000-0000000000a7');
set local role quy_hang_app;
do $$
declare
  n int;
  v_status text;
  v_handover uuid;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  if app.member_lock('00000000-0000-4000-8000-0000000000a7') <> 'ok' then
    raise exception 'HỎNG ban-giao-theo-san: đối chứng — quản trị A không khoá được người của A';
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a6', true);
  select count(*) into n from app.handover_list();
  if n <> 1 then raise exception 'HỎNG ban-giao-theo-san: đối chứng — trưởng nhóm A thấy % người đã khoá', n; end if;
  perform pg_temp.phai_loi('ban-giao-theo-san', 'select count(*) from member_handovers',
    'permission denied for table member_handovers');
  perform pg_temp.phai_loi('ban-giao-theo-san', 'select count(*) from member_handover_items',
    'permission denied for table member_handover_items');
  perform pg_temp.phai_loi('ban-giao-theo-san',
    'insert into member_handovers (company_id, from_user, listings_count, contacts_count, by_user) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000000a7'', 0, 0, '
    '''00000000-0000-4000-8000-0000000000a6'')', 'permission denied for table member_handovers');
  select h.status, h.handover_id into v_status, v_handover
    from app.member_hand_over('00000000-0000-4000-8000-0000000000a7', '00000000-0000-4000-8000-0000000000a8',
                              '00000000-0000-4000-8000-0000000000a8') h;
  if v_status <> 'ok' then
    raise exception 'HỎNG ban-giao-theo-san: đối chứng — trưởng nhóm A không bàn giao được (%)', v_status;
  end if;
  -- B's team lead: nothing of A.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b6', true);
  select count(*) into n from app.handover_list();
  if n <> 0 then raise exception 'HỎNG ban-giao-theo-san: trưởng nhóm B thấy % người đã khoá của A', n; end if;
  select count(*) into n from app.handover_recipients();
  if n <> 1 then raise exception 'HỎNG ban-giao-theo-san: trưởng nhóm B chọn được % người (chỉ chính mình)', n; end if;
  select h.status into v_status
    from app.member_hand_over('00000000-0000-4000-8000-0000000000a7', '00000000-0000-4000-8000-0000000000a8',
                              '00000000-0000-4000-8000-0000000000a8') h;
  if v_status <> 'not-member' then
    raise exception 'HỎNG ban-giao-theo-san: trưởng nhóm B bàn giao người của A (%)', v_status;
  end if;
  select u.status into v_status from app.member_hand_over_undo(v_handover) u;
  if v_status <> 'not-handed-over' then
    raise exception 'HỎNG ban-giao-theo-san: trưởng nhóm B hoàn tác lần bàn giao của A (%)', v_status;
  end if;
end $$;
reset role;
do $$
declare n int;
begin
  select count(*) into n from listings
   where id = '00000000-0000-4000-8000-0000000a1801' and list_agent_user_id = '00000000-0000-4000-8000-0000000000a8';
  if n <> 1 then raise exception 'HỎNG ban-giao-theo-san: căn của A không ở người nhận của A'; end if;
  select count(*) into n from member_handovers where undone_at is not null;
  if n <> 0 then raise exception 'HỎNG ban-giao-theo-san: lần bàn giao của A bị hoàn tác từ sàn B'; end if;
  raise notice 'ok ban-giao-theo-san — chỉ hàm hẹp, chỉ sàn của phiên; sàn B không thấy, không bàn giao, không hoàn tác';
end $$;
rollback;

-- 42. A lock takes every role in that company and nothing else (row 18a, hồ sơ khoa-nguoi-ban-giao; migration 038
--     redefines app.member_roles(), which every permission check asks). P is ListAgent in A and CompanyAdmin in B; Q is
--     ListAgent in A (positive control). With P locked in A: in a session of A, P has no role, no company and no action;
--     in a session of B, P keeps B's own role and none of A's; Q keeps its role in A and has none in B.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a9', 'hai-san@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a8', 'con-lam@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a9', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000a9', '[Tên]', '{CompanyAdmin}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a8', '[Tên]', '{ListAgent}');
update company_members set locked_at = now(), locked_by = '00000000-0000-4000-8000-0000000000a8'
 where company_id = '00000000-0000-4000-8000-00000000000a' and user_id = '00000000-0000-4000-8000-0000000000a9';
set local role quy_hang_app;
do $$
begin
  -- Q, not locked: keeps its role in A (positive control), nothing in B.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a8', true);
  if app.member_roles() is distinct from '{ListAgent}'::text[] or app.allowed('viewListings') is distinct from 'company'
     or app.current_company_id() is distinct from '00000000-0000-4000-8000-00000000000a'::uuid then
    raise exception 'HỎNG khoa-mat-moi-vai: đối chứng — người chưa khoá mất vai ở sàn A';
  end if;
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  if cardinality(app.member_roles()) <> 0 then
    raise exception 'HỎNG khoa-mat-moi-vai: người chỉ thuộc sàn A có vai ở sàn B';
  end if;
  -- P, locked in A: no role, no company, no action there.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a9', true);
  if cardinality(app.member_roles()) <> 0 then
    raise exception 'HỎNG khoa-mat-moi-vai: người đã khoá còn vai % ở sàn A', app.member_roles();
  end if;
  if app.current_company_id() is not null or app.allowed('viewListings') is not null then
    raise exception 'HỎNG khoa-mat-moi-vai: người đã khoá còn sàn hay quyền ở sàn A';
  end if;
  -- P in a session of B: B's own role only, none of A's.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  if app.member_roles() is distinct from '{CompanyAdmin}'::text[] then
    raise exception 'HỎNG khoa-mat-moi-vai: ở sàn B người ấy có vai % thay vì vai sàn B giao', app.member_roles();
  end if;
  if app.allowed('createListing') is not null then
    raise exception 'HỎNG khoa-mat-moi-vai: vai Đầu chủ của sàn A lọt sang sàn B';
  end if;
  raise notice 'ok khoa-mat-moi-vai — khoá ở sàn A lấy mọi vai ở A, không đụng vai sàn B giao; người chưa khoá giữ vai';
end $$;
rollback;

-- 43. An erased contact (row 18b, hồ sơ sua-go-xoa-du-lieu, AC-4, AC-5; migration 044): A's team lead erases contact
--     Chủ 01 (positive control); after it the API role reads no name or number of it, changes nothing of it, and cannot
--     set an erase mark by itself, not even with a session flag; P (a listing agent) may not erase; B's team lead,
--     calling with A's contact id, finds nothing and changes nothing of A.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
select pg_temp.dung_chu_nha();
insert into identity.users (id, email, name)
  values ('00000000-0000-4000-8000-0000000000a7', 'truong-nhom-a@example.test', '[Tên] TN');
insert into company_members (company_id, user_id, name, roles)
  values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a7', '[Tên] TN', '{TeamLead}');
set local role quy_hang_app;
do $$
declare n int; k text;
begin
  -- B's team lead with A's contact id: not found, A's contact unchanged.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  select code into k from app.erase_contact('00000000-0000-4000-8000-0000000d0303', 1, current_date - 1);
  if k <> 'not-found' then raise exception 'HỎNG lien-he-da-xoa: sàn B xoá liên hệ của A ra %', k; end if;
  -- P may not erase.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  select code into k from app.erase_contact('00000000-0000-4000-8000-0000000d0301', 1, current_date - 1);
  if k <> 'forbidden' then raise exception 'HỎNG lien-he-da-xoa: đầu chủ xoá tên và số ra %', k; end if;
  select count(*) into n from contacts where full_name is not null
     and id in ('00000000-0000-4000-8000-0000000d0301', '00000000-0000-4000-8000-0000000d0303');
  if n <> 2 then raise exception 'HỎNG lien-he-da-xoa: một lần gọi bị từ chối đã làm rỗng % liên hệ', 2 - n; end if;
  -- A's team lead erases Chủ 01.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a7', true);
  select code into k from app.erase_contact('00000000-0000-4000-8000-0000000d0301', 1, current_date - 1);
  if k <> 'ok' then raise exception 'HỎNG lien-he-da-xoa: đối chứng — trưởng nhóm xoá ra %', k; end if;
  select count(*) into n from contacts where id = '00000000-0000-4000-8000-0000000d0301' and full_name is null;
  if n <> 1 then raise exception 'HỎNG lien-he-da-xoa: tên còn đọc được sau khi xoá'; end if;
  if cardinality(app.contact_phones('00000000-0000-4000-8000-0000000d0301')) <> 0 then
    raise exception 'HỎNG lien-he-da-xoa: số còn đọc được sau khi xoá';
  end if;
  if app.contact_for_phone('0900000012') is not null then
    raise exception 'HỎNG lien-he-da-xoa: số đã xoá còn tra ra liên hệ';
  end if;
  update contacts set full_name = '[Tên] Đổi', version = version + 1
   where id = '00000000-0000-4000-8000-0000000d0301';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG lien-he-da-xoa: sửa được liên hệ đã xoá'; end if;
  perform set_config('app.erasing', 'on', true);
  perform pg_temp.phai_loi('lien-he-da-xoa',
    'update contacts set erased_at = now(), erased_by = ''00000000-0000-4000-8000-0000000000a7'', '
    'erase_requested_on = current_date, full_name = null, phones = null, phone_key = null, version = version + 1 '
    'where id = ''00000000-0000-4000-8000-0000000d0303''', 'only app.erase_contact erases a contact');
  raise notice 'ok lien-he-da-xoa — trưởng nhóm xoá, không đọc lại tên và số, không sửa, không tự đặt dấu, sàn khác không thấy';
end $$;
rollback;

-- 44. A removed listing (row 18b, hồ sơ sua-go-xoa-du-lieu, AC-6, AC-7; migration 044): Q may not remove P's listing; P
--     removes the listing P keeps (positive control); after it the API role reads it nowhere and cannot change it,
--     cannot set a removal mark by itself, and B's team lead, calling with A's listing id, finds nothing.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
select pg_temp.dung_chu_nha();
set local role quy_hang_app;
do $$
declare n int; k text;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  select code into k from app.remove_listing('00000000-0000-4000-8000-0000000d0101', 1);
  if k <> 'not-found' then raise exception 'HỎNG can-da-xoa: sàn B xoá căn của A ra %', k; end if;
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  select code into k from app.remove_listing('00000000-0000-4000-8000-0000000d0101', 1);
  if k <> 'forbidden' then raise exception 'HỎNG can-da-xoa: Q xoá căn P giữ ra %', k; end if;
  select count(*) into n from listings where id = '00000000-0000-4000-8000-0000000d0101';
  if n <> 1 then raise exception 'HỎNG can-da-xoa: một lần gọi bị từ chối đã giấu căn của P'; end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  select code into k from app.remove_listing('00000000-0000-4000-8000-0000000d0101', 1);
  if k <> 'ok' then raise exception 'HỎNG can-da-xoa: đối chứng — P xoá căn mình giữ ra %', k; end if;
  select count(*) into n from listings where id = '00000000-0000-4000-8000-0000000d0101';
  if n <> 0 then raise exception 'HỎNG can-da-xoa: căn đã xoá còn đọc được'; end if;
  update listings set list_price = 1, version = version + 1 where id = '00000000-0000-4000-8000-0000000d0101';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG can-da-xoa: sửa được căn đã xoá'; end if;
  perform set_config('app.removing', 'on', true);
  perform pg_temp.phai_loi('can-da-xoa',
    'update listings set removed_at = now(), removed_by = ''00000000-0000-4000-8000-0000000000a2'', '
    'version = version + 1 where id = ''00000000-0000-4000-8000-0000000d0102''', 'only app.remove_listing removes a listing');
  raise notice 'ok can-da-xoa — người giữ căn xoá, căn rời mọi lối đọc, không sửa, không tự đặt dấu, sàn khác không thấy';
end $$;
rollback;

-- 45. A removed contact found by its whole number (row 18b, hồ sơ sua-go-xoa-du-lieu, Hỏi-10, Hỏi-12; migration 045,
--     replaced by app.removed_contacts_for_phone of migration 049, row 18e): an active contact is not answered; after A's
--     team lead removes Chủ 03 the team lead finds exactly it (positive control); P (a listing agent) may not ask; B's
--     team lead with the same number finds nothing of A; once erased it is not answered any more.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
select pg_temp.dung_chu_nha();
insert into identity.users (id, email, name)
  values ('00000000-0000-4000-8000-0000000000a7', 'truong-nhom-a@example.test', '[Tên] TN');
insert into company_members (company_id, user_id, name, roles)
  values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a7', '[Tên] TN', '{TeamLead}');
set local role quy_hang_app;
do $$
declare n int; k text; v uuid[];
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a7', true);
  if exists (select from app.removed_contacts_for_phone('0900000013')) then
    raise exception 'HỎNG lien-he-da-go: liên hệ còn hoạt động bị trả như đã gỡ';
  end if;
  update contacts set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000a7', version = version + 1
   where id = '00000000-0000-4000-8000-0000000d0303';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG lien-he-da-go: đối chứng — trưởng nhóm không gỡ được Chủ 03'; end if;
  select array_agg(x) into v from app.removed_contacts_for_phone('0900000013') x;
  if v is distinct from array['00000000-0000-4000-8000-0000000d0303'::uuid] then
    raise exception 'HỎNG lien-he-da-go: đối chứng — trưởng nhóm tra số đủ của liên hệ đã gỡ ra %', v;
  end if;
  -- P may not ask.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform pg_temp.phai_loi('lien-he-da-go', 'select app.removed_contacts_for_phone(''0900000013'')',
    'eraseContactPersonalData does not allow this');
  -- B's team lead with the same number: nothing of A.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  if exists (select from app.removed_contacts_for_phone('0900000013')) then
    raise exception 'HỎNG lien-he-da-go: sàn B tra ra liên hệ đã gỡ của sàn A';
  end if;
  -- Erased, it is answered no more.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a7', true);
  select code into k from app.erase_contact('00000000-0000-4000-8000-0000000d0303', 2, current_date - 1);
  if k <> 'ok' then raise exception 'HỎNG lien-he-da-go: đối chứng — trưởng nhóm xoá liên hệ đã gỡ ra %', k; end if;
  if exists (select from app.removed_contacts_for_phone('0900000013')) then
    raise exception 'HỎNG lien-he-da-go: liên hệ đã xoá còn tra ra';
  end if;
  raise notice 'ok lien-he-da-go — trưởng nhóm tra ra liên hệ đã gỡ, đầu chủ không hỏi được, sàn khác không thấy, đã xoá thì thôi';
end $$;
rollback;

-- 46. The erase and removal marks on insert (row 18b; security review of migration 044, MEDIUM-1; migration 045): the API
--     role may not add a contact that already carries an erase mark, nor a listing that already carries a removal mark,
--     with any person named; an ordinary contact and listing are still added (positive control).
begin;
select pg_temp.dung_hai_san();
select pg_temp.dung_chu_nha();
set local role quy_hang_app;
do $$
declare n int;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform pg_temp.phai_loi('dau-xoa-khi-them',
    'insert into contacts (company_id, contact_types, created_by, owner_member, removed_at, removed_by, erased_at, '
    'erased_by, erase_requested_on) values (''00000000-0000-4000-8000-00000000000a'', ''{Seller}'', '
    '''00000000-0000-4000-8000-0000000000a2'', ''00000000-0000-4000-8000-0000000000a2'', now(), '
    '''00000000-0000-4000-8000-0000000000a3'', now(), ''00000000-0000-4000-8000-0000000000a3'', current_date)',
    'only app.erase_contact erases a contact');
  perform pg_temp.phai_loi('dau-xoa-khi-them',
    'insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name, '
    'removed_at, removed_by) values (''00000000-0000-4000-8000-0000000d0108'', ''00000000-0000-4000-8000-00000000000a'', '
    '''Incomplete'', 3000000000, '
    '''00000000-0000-4000-8000-0000000000a2'', ''[Tên]'', now(), ''00000000-0000-4000-8000-0000000000a3'')',
    'only app.remove_listing removes a listing');
  insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
    values ('00000000-0000-4000-8000-00000000000a', '[Tên] Chủ 09', '{Seller}', '0900000019', '0900000019',
            '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000a2');
  insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
    values ('00000000-0000-4000-8000-0000000d0109', '00000000-0000-4000-8000-00000000000a', 'Incomplete', 3000000000,
            '00000000-0000-4000-8000-0000000000a2', '[Tên]');
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG dau-xoa-khi-them: đối chứng — đầu chủ không thêm được căn thường'; end if;
  raise notice 'ok dau-xoa-khi-them — vai API không thêm dòng mang sẵn dấu xoá hay dấu gỡ, dòng thường vẫn thêm được';
end $$;
rollback;

-- 47. Every removed contact of a number, and the marks before an erase (row 18e, hồ sơ xoa-du-lieu-khong-sot; migration
--     049): A's team lead removes Chủ 03 while Chủ 04, removed earlier, keeps the same number, and finds both (positive
--     control — the 045 function answered the newest alone); P may call neither function; B's team lead with that number
--     finds nothing of A, and a mark asked in B on B's own contact with that number typed marks nothing of A; the API
--     role cannot set the mark itself; A's team lead marking with that number typed marks both (positive control).
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
select pg_temp.dung_chu_nha();
insert into identity.users (id, email, name)
  values ('00000000-0000-4000-8000-0000000000a7', 'truong-nhom-a@example.test', '[Tên] TN');
insert into company_members (company_id, user_id, name, roles)
  values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a7', '[Tên] TN', '{TeamLead}');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, removed_at, removed_by)
  values ('00000000-0000-4000-8000-0000000d0304', '00000000-0000-4000-8000-00000000000a', '[Tên] Chủ 04', '{Seller}',
          '0900000013', '0900000013', '00000000-0000-4000-8000-0000000000a2', now() - interval '1 day',
          '00000000-0000-4000-8000-0000000000a7');
set local role quy_hang_app;
do $$
declare n int; v uuid[];
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a7', true);
  update contacts set removed_at = now(), removed_by = '00000000-0000-4000-8000-0000000000a7', version = version + 1
   where id = '00000000-0000-4000-8000-0000000d0303';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG lien-he-da-go-moi: đối chứng — trưởng nhóm không gỡ được Chủ 03'; end if;
  select array_agg(x order by x) into v from app.removed_contacts_for_phone('0900000013') x;
  if v is distinct from array['00000000-0000-4000-8000-0000000d0303'::uuid, '00000000-0000-4000-8000-0000000d0304'] then
    raise exception 'HỎNG lien-he-da-go-moi: đối chứng — trưởng nhóm tra số ra % thay vì cả Chủ 03 và Chủ 04', v;
  end if;
  -- The API role never sets the mark itself.
  perform pg_temp.phai_loi('lien-he-da-go-moi',
    'update contacts set erase_due_on = current_date where id = ''00000000-0000-4000-8000-0000000d0301''',
    'only app.mark_same_number_for_erase marks a contact');
  -- P may call neither function.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform pg_temp.phai_loi('lien-he-da-go-moi', 'select app.removed_contacts_for_phone(''0900000013'')',
    'eraseContactPersonalData does not allow this');
  perform pg_temp.phai_loi('lien-he-da-go-moi',
    'select app.mark_same_number_for_erase(''00000000-0000-4000-8000-0000000d0301'', ''0900000013'', current_date - 1)',
    'eraseContactPersonalData does not allow this');
  -- B's team lead with A's number: nothing of A found, nothing of A marked.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  if exists (select from app.removed_contacts_for_phone('0900000013')) then
    raise exception 'HỎNG lien-he-da-go-moi: sàn B tra ra liên hệ đã gỡ của sàn A';
  end if;
  if exists (select from app.mark_same_number_for_erase('00000000-0000-4000-8000-0000000d0302', '0900000013',
                                                        current_date - 1)) then
    raise exception 'HỎNG lien-he-da-go-moi: sàn B đánh dấu ra liên hệ đã gỡ của sàn A';
  end if;
end $$;
reset role;
do $$
begin
  if exists (select from contacts where company_id = '00000000-0000-4000-8000-00000000000a' and erase_due_on is not null)
  then
    raise exception 'HỎNG lien-he-da-go-moi: sàn B đánh dấu liên hệ của sàn A';
  end if;
end $$;
set local role quy_hang_app;
do $$
declare v uuid[];
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a7', true);
  select array_agg(x order by x) into v
    from app.mark_same_number_for_erase('00000000-0000-4000-8000-0000000d0301', '0900000013', current_date - 1) x;
  if v is distinct from array['00000000-0000-4000-8000-0000000d0303'::uuid, '00000000-0000-4000-8000-0000000d0304'] then
    raise exception 'HỎNG lien-he-da-go-moi: đối chứng — trưởng nhóm đánh dấu ra % thay vì cả Chủ 03 và Chủ 04', v;
  end if;
  raise notice 'ok lien-he-da-go-moi — trưởng nhóm tra ra và đánh dấu mọi liên hệ đã gỡ cùng số, đầu chủ không gọi được, sàn khác không thấy và không đánh dấu, vai API không tự đặt dấu';
end $$;
rollback;

-- 48. The count of AI calls of a company in one day (row NT-K, hồ sơ nap-tep-ai-gioi-han-goi, AC-2; migration 052): A's
--     list agent reads A's row alone and raises it with the product's own statement (positive control); a row under B's
--     id is refused; A's change leaves B's row as it was; only the count may change, never the day or the company, and no
--     row is deleted; A's company admin, who may not import, reads nothing and writes nothing; a session with no company
--     reads nothing.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into import_ai_call_days (company_id, day, calls) values
  ('00000000-0000-4000-8000-00000000000a', '2026-12-17', 3),
  ('00000000-0000-4000-8000-00000000000b', '2026-12-17', 7);
set local role quy_hang_app;
do $$
declare n int; k int;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*), min(calls) into n, k from import_ai_call_days;
  if n <> 1 or k <> 3 then
    raise exception 'HỎNG luot-goi-ai-theo-san: đầu chủ A đọc % dòng, số nhỏ nhất %, cần đúng dòng của A', n, k;
  end if;
  perform pg_temp.phai_loi('luot-goi-ai-theo-san',
    'insert into import_ai_call_days (company_id, day, calls) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''2026-12-18'', 1)', 'row-level security');
  insert into import_ai_call_days as d (company_id, day, calls) values (app.current_company_id(), '2026-12-17', 1)
    on conflict (company_id, day) do update set calls = d.calls + 1 where d.calls < 50 returning calls into k;
  if k is distinct from 4 then
    raise exception 'HỎNG luot-goi-ai-theo-san: đối chứng — đầu chủ A lấy một lượt ra %', k;
  end if;
  -- With no condition at all: every row the rules let A change.
  update import_ai_call_days set calls = 50;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG luot-goi-ai-theo-san: câu sửa của A đụng % dòng', n; end if;
  perform pg_temp.phai_loi('luot-goi-ai-theo-san', 'update import_ai_call_days set day = ''2026-12-19''',
    'permission denied for table import_ai_call_days');
  perform pg_temp.phai_loi('luot-goi-ai-theo-san',
    'update import_ai_call_days set company_id = ''00000000-0000-4000-8000-00000000000b''',
    'permission denied for table import_ai_call_days');
  perform pg_temp.phai_loi('luot-goi-ai-theo-san', 'delete from import_ai_call_days',
    'permission denied for table import_ai_call_days');
  -- A's company admin holds no importListings.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  select count(*) into n from import_ai_call_days;
  if n <> 0 then raise exception 'HỎNG luot-goi-ai-theo-san: quản trị A đọc % dòng', n; end if;
  perform pg_temp.phai_loi('luot-goi-ai-theo-san',
    'insert into import_ai_call_days (company_id, day, calls) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''2026-12-18'', 1)', 'row-level security');
  update import_ai_call_days set calls = 1;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'HỎNG luot-goi-ai-theo-san: quản trị A sửa được % dòng', n; end if;
  -- B's row is as it was.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*), min(calls) into n, k from import_ai_call_days;
  if n <> 1 or k <> 7 then
    raise exception 'HỎNG luot-goi-ai-theo-san: dòng của B còn % dòng, số %, cần 1 dòng số 7', n, k;
  end if;
  perform set_config('app.company_id', '', true);
  select count(*) into n from import_ai_call_days;
  if n <> 0 then raise exception 'HỎNG luot-goi-ai-theo-san: phiên chưa chọn sàn đọc % dòng', n; end if;
  raise notice 'ok luot-goi-ai-theo-san — đọc, thêm, tăng số đếm, không đổi ngày hay sàn, không xoá, người không nạp tệp, sàn khác';
end $$;
rollback;

-- 49. Removing a member (row 18c, hồ sơ go-thanh-vien, AC-8; migration 050): B's company admin cannot remove A's locked
--     list agent P, and P's row in A does not change; the API role cannot set the removal mark itself; A's company admin
--     removes P (positive control); afterwards no listing of A can be given to P.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a7', 'da-nghi-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b1', 'quan-tri-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a7', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', '[Tên]', '{CompanyAdmin}');
set local role quy_hang_app;
do $$
declare v_status text;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  if app.member_lock('00000000-0000-4000-8000-0000000000a7') <> 'ok' then
    raise exception 'HỎNG go-thanh-vien-theo-san: đối chứng — quản trị A không khoá được người của A';
  end if;
  perform pg_temp.phai_loi('go-thanh-vien-theo-san',
    'update company_members set removed_at = now(), removed_by = ''00000000-0000-4000-8000-0000000000a1'' '
    'where user_id = ''00000000-0000-4000-8000-0000000000a7''', 'permission denied for table company_members');
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b1', true);
  v_status := app.member_remove('00000000-0000-4000-8000-0000000000a7');
  if v_status <> 'not-member' then
    raise exception 'HỎNG go-thanh-vien-theo-san: quản trị B gỡ người của A (%)', v_status;
  end if;
end $$;
reset role;
do $$
begin
  if exists (select from company_members where user_id = '00000000-0000-4000-8000-0000000000a7'
                                            and removed_at is not null) then
    raise exception 'HỎNG go-thanh-vien-theo-san: dòng của A mang dấu gỡ sau lời gọi từ sàn B';
  end if;
end $$;
set local role quy_hang_app;
do $$
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  if app.member_remove('00000000-0000-4000-8000-0000000000a7') <> 'ok' then
    raise exception 'HỎNG go-thanh-vien-theo-san: đối chứng — quản trị A không gỡ được người đã khoá của A';
  end if;
end $$;
reset role;
do $$
begin
  perform pg_temp.phai_loi('go-thanh-vien-theo-san',
    'insert into listings (company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''Incomplete'', 3000000000, '
    '''00000000-0000-4000-8000-0000000000a7'', ''[Tên]'')', 'member-removed');
  raise notice 'ok go-thanh-vien-theo-san — chỉ quản trị của sàn gỡ được người của sàn, vai API không tự đặt dấu gỡ, không căn nào gán được cho người đã gỡ';
end $$;
rollback;

-- 50. Speed samples (row 20a, hồ sơ cwv-nguoi-dung-that, AC-4; migration 051): under the API role with company A set by the
--     door's statement, A's list agent adds a sample for A (positive control) but not one carrying B's company; the API
--     role reads, changes and removes no row, A's own included; a person with no role in A adds nothing; the table
--     forces row level security.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into web_vital_samples (company_id, metric, value, screen, form_factor) values
  ('00000000-0000-4000-8000-00000000000a', 'LCP', 1200, 'inventory', 'desktop'),
  ('00000000-0000-4000-8000-00000000000b', 'LCP', 1500, 'inventory', 'phone');
set local role quy_hang_app;
execute dat_san('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-00000000000a');
do $$
declare n int;
begin
  insert into web_vital_samples (company_id, metric, value, screen, form_factor) values
    ('00000000-0000-4000-8000-00000000000a', 'INP', 180, 'inventory', 'desktop');
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'HỎNG so-do-toc-do-theo-san: đối chứng — đầu chủ sàn A không thêm được số đo'; end if;
  perform pg_temp.phai_loi('so-do-toc-do-theo-san',
    'insert into web_vital_samples (company_id, metric, value, screen, form_factor) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''LCP'', 900, ''inventory'', ''desktop'')',
    'row-level security policy');
  perform pg_temp.phai_loi('so-do-toc-do-theo-san', 'select count(*) from web_vital_samples',
    'permission denied for table web_vital_samples');
  perform pg_temp.phai_loi('so-do-toc-do-theo-san', 'update web_vital_samples set value = 0',
    'permission denied for table web_vital_samples');
  perform pg_temp.phai_loi('so-do-toc-do-theo-san', 'delete from web_vital_samples',
    'permission denied for table web_vital_samples');
  -- B's list agent with company A set adds nothing: no role in A, so the permission table gives no cell.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform pg_temp.phai_loi('so-do-toc-do-theo-san',
    'insert into web_vital_samples (company_id, metric, value, screen, form_factor) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''CLS'', 0.1, ''inventory'', ''desktop'')',
    'row-level security policy');
end $$;
reset role;
do $$
declare n int; f boolean;
begin
  select count(*) into n from web_vital_samples where company_id = '00000000-0000-4000-8000-00000000000a';
  if n <> 2 then raise exception 'HỎNG so-do-toc-do-theo-san: sàn A có % số đo thay vì 2', n; end if;
  select count(*) into n from web_vital_samples where company_id = '00000000-0000-4000-8000-00000000000b';
  if n <> 1 then raise exception 'HỎNG so-do-toc-do-theo-san: sàn B có % số đo thay vì 1', n; end if;
  select relforcerowsecurity into f from pg_class where oid = 'web_vital_samples'::regclass;
  if not f then raise exception 'HỎNG so-do-toc-do-theo-san: bảng không ép row level security'; end if;
  raise notice 'ok so-do-toc-do-theo-san — chỉ thêm cho sàn của phiên khi có quyền, không đọc sửa xoá, ép row level security';
end $$;
rollback;

-- 51. Calls in every status (row DT-2, hồ sơ ghi-cuoc-goi-moi-trang-thai, AC-9; migration 056): each of the eight new
--     outcomes is added by A's keeper on A's listing and read by A's people only; B's list agent cannot add it on A's
--     listing, and B's people do not see it. One case per outcome, named ghi-cuoc-goi-<outcome>.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000a0001', '00000000-0000-4000-8000-00000000000a', 'Hold',
   '00000000-0000-4000-8000-0000000000a2', '[Tên]');
set local role quy_hang_app;
do $$
declare
  o text;
  n int;
begin
  foreach o in array array['Talked', 'OwnerPaused', 'DetailsCompleted', 'DepositFell', 'OwnerResumed', 'StillPaused',
                           'OwnerChangedMind', 'WantsToRelist'] loop
    perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
    perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
    insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles) values
      ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000a0001', o,
       '00000000-0000-4000-8000-0000000000a2', '{ListAgent}');
    select count(*) into n from owner_calls where outcome = o;
    if n <> 1 then
      raise exception 'HỎNG ghi-cuoc-goi-%: đối chứng — đầu chủ sàn A thấy % cuộc gọi %', o, n, o;
    end if;
    perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
    perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
    select count(*) into n from owner_calls where outcome = o;
    if n <> 0 then raise exception 'HỎNG ghi-cuoc-goi-%: sàn B thấy % cuộc gọi của sàn A', o, n; end if;
    perform pg_temp.phai_loi('ghi-cuoc-goi-' || o,
      format('insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles) values '
             '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000a0001'', %L, '
             '''00000000-0000-4000-8000-0000000000b2'', ''{ListAgent}'')', o), 'for table "owner_calls"');
    raise notice 'ok ghi-cuoc-goi-% — kết quả % chỉ người giữ căn của sàn A thêm được, chỉ sàn A đọc được', o, o;
  end loop;
end $$;
rollback;

-- 52. The brokerage's messaging channel (row ZL-1, hồ sơ noi-zalo-cua-san, AC-7; migration 064): A's channel and its scan show
--     to A's admin and to nobody else; B's admin neither adds a channel or a scan in A's name nor changes A's; the API role
--     deletes neither and writes no connection of its own. The role of the service's two functions touches these two tables
--     and the three of the inbox (row ZL-2) only, and both functions refuse a signed-in person.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name)
  values ('00000000-0000-4000-8000-0000000000b1', 'quan-tri-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles)
  values ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b1', '[Tên]', '{CompanyAdmin}');
insert into messaging_channels (id, company_id, state, account_name, connected_by, connected_at) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'connected', '[Tên]',
   '00000000-0000-4000-8000-0000000000a1', now());
insert into messaging_channel_codes (company_id, channel_id, requested_by) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1',
   '00000000-0000-4000-8000-0000000000a1');
set local role quy_hang_app;
do $$
declare dong int; ham text;
begin
  -- B first, so a table left without its row rule is named here.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select (select count(*) from messaging_channels) + (select count(*) from messaging_channel_codes) into dong;
  if dong <> 0 then
    raise exception 'HỎNG zalo-theo-san: sàn B thấy % dòng của A', dong;
  end if;
  perform pg_temp.phai_loi('zalo-theo-san',
    'insert into messaging_channels (company_id) values (''00000000-0000-4000-8000-00000000000a'')', 'row-level security');
  perform pg_temp.phai_loi('zalo-theo-san',
    'insert into messaging_channel_codes (company_id, channel_id, requested_by) values '
    '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000000f1'', ''00000000-0000-4000-8000-0000000000b1'')',
    'row-level security');
  -- A scan of B's own on A's channel: the key pair of company and channel refuses it.
  perform pg_temp.phai_loi('zalo-theo-san',
    'insert into messaging_channel_codes (company_id, channel_id, requested_by) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000f1'', ''00000000-0000-4000-8000-0000000000b1'')',
    'messaging_channel_codes_channel');
  update messaging_channels set state = 'disconnected', account_name = null, disconnected_at = now(),
    disconnected_by = '00000000-0000-4000-8000-0000000000b1';
  get diagnostics dong = row_count;
  if dong <> 0 then
    raise exception 'HỎNG zalo-theo-san: sàn B ngắt % kênh của A', dong;
  end if;
  update messaging_channel_codes set watched_at = now();
  get diagnostics dong = row_count;
  if dong <> 0 then
    raise exception 'HỎNG zalo-theo-san: sàn B sửa % lần quét của A', dong;
  end if;
  perform pg_temp.phai_loi('zalo-theo-san', 'delete from messaging_channels', 'permission denied');
  perform pg_temp.phai_loi('zalo-theo-san', 'delete from messaging_channel_codes', 'permission denied');
  perform pg_temp.phai_loi('zalo-theo-san', 'update messaging_channels set generation = 9', 'permission denied');
  perform set_config('app.company_id', '', true);
  select (select count(*) from messaging_channels) + (select count(*) from messaging_channel_codes) into dong;
  if dong <> 0 then
    raise exception 'HỎNG zalo-theo-san: phiên chưa chọn sàn thấy % dòng', dong;
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a1', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select (select count(*) from messaging_channels) + (select count(*) from messaging_channel_codes) into dong;
  if dong <> 2 then
    raise exception 'HỎNG zalo-theo-san: đối chứng — quản trị sàn A thấy % dòng', dong;
  end if;
  foreach ham in array array['report', 'work'] loop
    perform pg_temp.phai_loi('zalo-theo-san',
      format('select app.messaging_service_%s(''00000000-0000-4000-8000-0000000000c1'', ''[]'')', ham), 'not for a person');
  end loop;
  update messaging_channels set state = 'disconnected', account_name = null, disconnected_at = now(),
    disconnected_by = '00000000-0000-4000-8000-0000000000a1';
  get diagnostics dong = row_count;
  if dong <> 1 then
    raise exception 'HỎNG zalo-theo-san: đối chứng — quản trị sàn A ngắt % kênh', dong;
  end if;
end $$;
reset role;
do $$
declare quyen text;
begin
  select string_agg(format('%s %s', c.relname, q), ', ' order by c.relname::text, q) into quyen
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    cross join unnest(array['DELETE', 'INSERT', 'SELECT', 'UPDATE']) q
   where n.nspname in ('public', 'app', 'identity') and c.relkind in ('r', 'p', 'v', 'm', 'f')
     and (has_table_privilege('quy_hang_messaging', c.oid, q)
          or (q <> 'DELETE' and has_any_column_privilege('quy_hang_messaging', c.oid, q)));
  if quyen is distinct from 'contact_numbers SELECT, conversation_entries DELETE, conversation_entries INSERT, conversation_entries SELECT, '
                            'conversation_entries UPDATE, conversation_viewers DELETE, conversation_viewers INSERT, '
                            'conversation_viewers SELECT, conversation_viewers UPDATE, conversations DELETE, conversations INSERT, conversations SELECT, '
                            'conversations UPDATE, messaging_channel_codes SELECT, messaging_channel_codes UPDATE, '
                            'messaging_channels SELECT, messaging_channels UPDATE, messaging_relations DELETE, '
                            'messaging_relations INSERT, messaging_relations SELECT, messaging_relations UPDATE, messaging_tasks DELETE, '
                            'messaging_tasks INSERT, messaging_tasks SELECT, messaging_tasks UPDATE, number_lookups DELETE, '
                            'number_lookups INSERT, number_lookups SELECT, number_lookups UPDATE' then
    raise exception 'HỎNG zalo-theo-san: vai của dịch vụ có quyền %', quyen;
  end if;
  raise notice 'ok zalo-theo-san — chỉ Quản trị sàn A thấy và ngắt, dịch vụ chỉ chạm các bảng của Hộp thư';
end $$;
rollback;

-- 52b. The inbox (row ZL-2, hồ sơ hop-thu-doc-va-tra-loi, AC-1 to AC-3; migration 072): A's conversation, its entries and its task
--     show to A's list agent who keeps a unit of the owner and to nobody of B, who keeps a unit of an owner of B; B neither
--     writes a note in A's conversation nor marks it done, nor places, reads or links a task of A; no task of B points at an
--     entry of A, whoever writes it. Positive control: A's list agent reads, notes and marks.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'), ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'), ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Incomplete', 3000000000, '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-00000000000b', 'Incomplete', 3000000000, '00000000-0000-4000-8000-0000000000b2', '[Tên]');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000b', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000b2');
insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000c1', 'Seller', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000c2', 'Seller', '00000000-0000-4000-8000-0000000000b2');
insert into messaging_channels (id, company_id, state, connected_by, connected_at, account, account_generation, account_since, can,
                                service_seen_at) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'connected', '00000000-0000-4000-8000-0000000000a1', now(), 'x', 0, now(), '{send-text,find-user}', now()),
  ('00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000b', 'connected', '00000000-0000-4000-8000-0000000000b1', now(), 'x', 0, now(), '{send-text,find-user}', now());
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id, last_in_seq) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'u', '00000000-0000-4000-8000-0000000000d1', 1);
insert into conversation_entries (id, company_id, conversation_id, kind, author_user_id, author_name, text, delivery, request_id)
  values ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 'out', '00000000-0000-4000-8000-0000000000a2', '[Tên]', 'Chào', 'sending', gen_random_uuid());
insert into messaging_tasks (id, company_id, channel_id, account, kind, requested_by, request_id, contact_id, phone, zalo_user,
                             state, ended_at, found) values
  ('00000000-0000-4000-8000-0000000000e3', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'find-user', '00000000-0000-4000-8000-0000000000a2', gen_random_uuid(), '00000000-0000-4000-8000-0000000000d1', '0900000001', 'u',
   'done', now(), true);
-- One person who works in both companies (a2): in B they keep another unit of B's owner, so only the company keeps A's task away.
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}');
insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-00000000000b', 'Incomplete', 3000000000, '00000000-0000-4000-8000-0000000000a2', '[Tên]');
insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000c3', 'Seller', '00000000-0000-4000-8000-0000000000a2');
-- The keys between the tables carry the company: even the owner of the tables cannot cross them.
do $$
begin
  perform pg_temp.phai_loi('hop-thu-theo-san',
    'insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, entry_id) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000f2'', ''x'', ''send-text'', ''00000000-0000-4000-8000-0000000000b2'', gen_random_uuid(), ''00000000-0000-4000-8000-0000000000e2'')', 'messaging_tasks_entry');
  perform pg_temp.phai_loi('hop-thu-theo-san',
    'insert into conversation_entries (company_id, conversation_id, kind, text, message_ref) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000e1'', ''in'', ''x'', ''x'')', 'conversation_entries_conversation');
  perform pg_temp.phai_loi('hop-thu-theo-san',
    'insert into conversations (company_id, channel_id, account, zalo_user) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000f1'', ''x'', ''v'')', 'conversations_channel');
end $$;
set local role quy_hang_app;
do $$
declare dong int; ra jsonb; lien text;
begin
  -- B first, so a table left without its row rule is named here.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select (select count(*) from conversations) + (select count(*) from conversation_entries) into dong;
  if dong <> 0 then raise exception 'HỎNG hop-thu-theo-san: sàn B thấy % dòng của A', dong; end if;
  perform pg_temp.phai_loi('hop-thu-theo-san', 'select 1 from messaging_tasks', 'permission denied');
  update conversations set status = 'done';
  get diagnostics dong = row_count;
  if dong <> 0 then raise exception 'HỎNG hop-thu-theo-san: sàn B đổi % cuộc của A', dong; end if;
  foreach lien in array array['00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-00000000000b'] loop
    perform pg_temp.phai_loi('hop-thu-theo-san',
      format('insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id) values '
             '(%L, ''00000000-0000-4000-8000-0000000000e1'', ''note'', ''00000000-0000-4000-8000-0000000000b2'', ''[Tên]'', ''x'', gen_random_uuid())', lien), 'row-level security');
  end loop;
  ra := app.messaging_place_task('{"kind": "send-text", "conversationId": "00000000-0000-4000-8000-0000000000e1", "text": "x", "author": "[Tên]", "requestId": "00000000-0000-4000-8000-0000000000e9"}');
  if ra ->> 'why' is distinct from 'not-allowed' then raise exception 'HỎNG hop-thu-theo-san: sàn B gửi vào cuộc của A — %', ra; end if;
  ra := app.messaging_place_task('{"kind": "find-user", "contactId": "00000000-0000-4000-8000-0000000000d1", "phone": "0900000001", "requestId": "00000000-0000-4000-8000-0000000000e8"}');
  if ra ->> 'why' is distinct from 'not-allowed' then raise exception 'HỎNG hop-thu-theo-san: sàn B tìm liên hệ của A — %', ra; end if;
  if app.messaging_read_task('00000000-0000-4000-8000-0000000000e3') is not null then raise exception 'HỎNG hop-thu-theo-san: sàn B đọc việc của A'; end if;
  if app.messaging_link_found('00000000-0000-4000-8000-0000000000e3', '00000000-0000-4000-8000-0000000000d2') <> 'not-found' then
    raise exception 'HỎNG hop-thu-theo-san: sàn B gắn việc của A';
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  if app.contact_phones('00000000-0000-4000-8000-0000000000d2') <> array['0900000001'] then
    raise exception 'HỎNG hop-thu-theo-san: đối chứng — người hai sàn không đọc được số ở sàn B';
  end if;
  if app.messaging_read_task('00000000-0000-4000-8000-0000000000e3') is not null then
    raise exception 'HỎNG hop-thu-theo-san: người hai sàn đọc việc của A từ sàn B';
  end if;
  lien := app.messaging_link_found('00000000-0000-4000-8000-0000000000e3', '00000000-0000-4000-8000-0000000000d2');
  if lien <> 'not-found' then raise exception 'HỎNG hop-thu-theo-san: người hai sàn gắn việc của A từ sàn B — %', lien; end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '', true);
  select (select count(*) from conversations) + (select count(*) from conversation_entries) into dong;
  if dong <> 0 then raise exception 'HỎNG hop-thu-theo-san: phiên chưa chọn sàn thấy % dòng', dong; end if;
  if app.messaging_state() is not null then raise exception 'HỎNG hop-thu-theo-san: phiên chưa chọn sàn đọc được kết nối'; end if;

  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select (select count(*) from conversations) + (select count(*) from conversation_entries) into dong;
  if dong <> 2 then raise exception 'HỎNG hop-thu-theo-san: đối chứng — Đầu chủ sàn A thấy % dòng', dong; end if;
  insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
    values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 'note', '00000000-0000-4000-8000-0000000000a2', '[Tên]', 'x', gen_random_uuid());
  update conversations set status = 'done';
  get diagnostics dong = row_count;
  if dong <> 1 then raise exception 'HỎNG hop-thu-theo-san: đối chứng — Đầu chủ sàn A đổi % cuộc', dong; end if;
  if app.messaging_read_task('00000000-0000-4000-8000-0000000000e3') is null then raise exception 'HỎNG hop-thu-theo-san: đối chứng — không đọc được việc của mình'; end if;
  raise notice 'ok hop-thu-theo-san — chỉ Đầu chủ giữ căn của sàn A đọc, ghi chú và gửi được';
end $$;
rollback;

-- 52d. The unit a message carried (row ZL-7, hồ sơ the-can-va-anh-chu-gui, AC-3; migration 081). The person of B is the very
--     person who sent it in A, in B list agent and team lead: they read no card of A, write none in either company's name, get
--     no mark and no «may go» for A's unit. The keys carry the company: even the owner of the tables cannot cross them.
--     Positive control: in A the same person writes the card, reads it, and the unit has a mark.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'hai-san@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent,TeamLead}');
insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Active', 3000000000, '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-00000000000b', 'Active', 3000000000, '00000000-0000-4000-8000-0000000000a2', '[Tên]');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000b', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2');
insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000c1', 'Seller', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000c2', 'Seller', '00000000-0000-4000-8000-0000000000a2');
insert into messaging_channels (id, company_id, state, connected_by, connected_at, account, account_generation, account_since, can,
                                service_seen_at) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'connected', '00000000-0000-4000-8000-0000000000a1', now(), 'x', 0, now(), '{send-text,find-user}', now());
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id, last_in_seq) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'u', '00000000-0000-4000-8000-0000000000d1', 1);
insert into conversation_entries (id, company_id, conversation_id, kind, author_user_id, author_name, text, delivery, request_id) values
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 'out', '00000000-0000-4000-8000-0000000000a2', '[Tên]', 'Chào', 'sending', gen_random_uuid());
do $$
begin
  perform pg_temp.phai_loi('the-can-tin-theo-san',
    'insert into conversation_cards (company_id, entry_id, listing_id, text, mark) values (''00000000-0000-4000-8000-00000000000b'', '
    '''00000000-0000-4000-8000-0000000000e2'', ''00000000-0000-4000-8000-0000000000c2'', ''x'', repeat(''0'', 64))', 'conversation_cards_entry');
  perform pg_temp.phai_loi('the-can-tin-theo-san',
    'insert into conversation_cards (company_id, entry_id, listing_id, text, mark) values (''00000000-0000-4000-8000-00000000000a'', '
    '''00000000-0000-4000-8000-0000000000e2'', ''00000000-0000-4000-8000-0000000000c2'', ''x'', repeat(''0'', 64))', 'conversation_cards_listing');
end $$;
insert into identity.users (id, email, name) values ('00000000-0000-4000-8000-0000000000a9', 'truong-nhom-go@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles)
  values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a9', '[Tên]', '{TeamLead}');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, removed_at, removed_by) values
  ('00000000-0000-4000-8000-0000000000d9', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Seller}', '0900000009', '0900000009',
   '00000000-0000-4000-8000-0000000000a2', now(), '00000000-0000-4000-8000-0000000000a2');
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id, last_in_seq) values
  ('00000000-0000-4000-8000-0000000000e9', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'u9', '00000000-0000-4000-8000-0000000000d9', 1);
insert into conversation_entries (company_id, conversation_id, kind, body, message_ref, picture_small, picture_large, photo_key) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e9', 'in', 'photo', 'm9', 'https://example.zdn.vn/s', 'https://example.zdn.vn/l', gen_random_uuid());
set local role quy_hang_app;
do $$
declare n int; san text;
begin
  -- Positive control first: the card B must not see is really there.
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  insert into conversation_cards (company_id, entry_id, listing_id, text, mark) values
    ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-0000000000c1', 'x', repeat('0', 64));
  select count(*) into n from conversation_cards;
  if n <> 1 then raise exception 'HỎNG the-can-tin-theo-san: đối chứng — người gửi ở sàn A thấy % thẻ', n; end if;
  if app.unit_card_mark('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000c1') is null then
    raise exception 'HỎNG the-can-tin-theo-san: đối chứng — căn của sàn A không có dấu';
  end if;

  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  -- The widest reader there is (074: a team lead reads every conversation of the company), and still no card of A.
  if app.allowed('viewConversations') is distinct from 'company' then
    raise exception 'HỎNG the-can-tin-theo-san: người của sàn B không đọc được cả sàn B, ca này không đo được gì';
  end if;
  select count(*) into n from conversation_cards;
  if n <> 0 then raise exception 'HỎNG the-can-tin-theo-san: sàn B thấy % thẻ của A', n; end if;
  foreach san in array array['00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-00000000000b'] loop
    perform pg_temp.phai_loi('the-can-tin-theo-san',
      format('insert into conversation_cards (company_id, entry_id, listing_id, text, mark) values (%L, '
             '''00000000-0000-4000-8000-0000000000e2'', ''00000000-0000-4000-8000-0000000000c1'', ''x'', repeat(''0'', 64))', san), 'row-level security');
    if app.unit_card_mark(san::uuid, '00000000-0000-4000-8000-0000000000c1') is not null then
      raise exception 'HỎNG the-can-tin-theo-san: sàn B có dấu căn của A, hỏi tên sàn %', san;
    end if;
    if app.unit_card_refusal(san::uuid, '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000d1',
                             '00000000-0000-4000-8000-0000000000c1', repeat('0', 64)) is distinct from 'unit-not-kept' then
      raise exception 'HỎNG the-can-tin-theo-san: sàn B biết tình trạng căn của A, hỏi tên sàn %', san;
    end if;
  end loop;

  -- What a removed contact of A sent (081): A's team lead is told, the same person at B is not, and neither is a session without a company.
  if exists (select from app.photo_keys_of_removed_contact('00000000-0000-4000-8000-0000000000d9')) then
    raise exception 'HỎNG the-can-tin-theo-san: sàn B biết ảnh của liên hệ đã gỡ ở sàn A';
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a9', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into n from app.photo_keys_of_removed_contact('00000000-0000-4000-8000-0000000000d9');
  if n <> 1 then raise exception 'HỎNG the-can-tin-theo-san: đối chứng — trưởng nhóm sàn A thấy % ảnh của liên hệ đã gỡ', n; end if;

  perform set_config('app.company_id', '', true);
  if exists (select from app.photo_keys_of_removed_contact('00000000-0000-4000-8000-0000000000d9')) then
    raise exception 'HỎNG the-can-tin-theo-san: phiên chưa chọn sàn biết ảnh của liên hệ đã gỡ';
  end if;
  select count(*) into n from conversation_cards;
  if n <> 0 then raise exception 'HỎNG the-can-tin-theo-san: phiên chưa chọn sàn thấy % thẻ', n; end if;
  raise notice 'ok the-can-tin-theo-san — thẻ, dấu và lý do của căn sàn A không tới sàn B, dù cùng một người';
end $$;
rollback;

-- 52c. What is known of an owner on Zalo (row ZL-4, hồ sơ so-co-zalo-va-ket-ban, AC-7, AC-8; migration 073): A's relation, of a
--     person and of a contact, shows to A's list agent who keeps a unit of the owner and to nobody of B; the API role writes
--     none; B does not invite A's owner and reads no name of A's members; no relation of B points at a conversation or a task
--     of A, whoever writes it. Positive control: A's list agent reads both rows, the name, and invites.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'), ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'), ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}');
insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Incomplete', 3000000000, '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-00000000000b', 'Incomplete', 3000000000, '00000000-0000-4000-8000-0000000000b2', '[Tên]');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000b', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000b2');
insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000c1', 'Seller', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000c2', 'Seller', '00000000-0000-4000-8000-0000000000b2');
insert into messaging_channels (id, company_id, state, connected_by, connected_at, account, account_generation, account_since, can,
                                service_seen_at) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'connected', '00000000-0000-4000-8000-0000000000a1', now(), 'x', 0, now(), '{send-text,find-user,ask-friend}', now()),
  ('00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000b', 'connected', '00000000-0000-4000-8000-0000000000b1', now(), 'x', 0, now(), '{send-text,find-user,ask-friend}', now());
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id, last_in_seq) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'u', '00000000-0000-4000-8000-0000000000d1', 1);
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by) values
  ('00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Seller}', '0900000003', '0900000003', '00000000-0000-4000-8000-0000000000a2');
insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-0000000000c1', 'Seller', '00000000-0000-4000-8000-0000000000a2');
insert into messaging_tasks (id, company_id, channel_id, account, kind, requested_by, request_id, contact_id, zalo_user, state, ended_at) values
  ('00000000-0000-4000-8000-0000000000e4', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'find-user', '00000000-0000-4000-8000-0000000000a2', gen_random_uuid(), '00000000-0000-4000-8000-0000000000d1', 'u', 'done', now());
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id) values
  ('00000000-0000-4000-8000-0000000000e5', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000f2', 'x', 'v', '00000000-0000-4000-8000-0000000000d2');
-- The keys carry the company: even the owner of the tables cannot cross them. Before A's own rows, whose uniqueness would
-- answer first.
do $$
begin
  perform pg_temp.phai_loi('quan-he-zalo-theo-san',
    'insert into messaging_relations (company_id, conversation_id) values (''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000e1'')', 'messaging_relations_conversation');
  perform pg_temp.phai_loi('quan-he-zalo-theo-san',
    'insert into messaging_relations (company_id, conversation_id, invited_at, invited_by, invite_task) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000e5'', now(), ''00000000-0000-4000-8000-0000000000b2'', ''00000000-0000-4000-8000-0000000000e4'')', 'messaging_relations_task');
end $$;
insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 'none', now(), now(), '00000000-0000-4000-8000-0000000000a2');
insert into messaging_relations (company_id, contact_id, account, result, looked_at, looked_by) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d3', 'x', 'not-found', now(), '00000000-0000-4000-8000-0000000000a2');
set local role quy_hang_app;
do $$
declare dong int; ra jsonb;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000b2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) from messaging_relations into dong;
  if dong <> 0 then raise exception 'HỎNG quan-he-zalo-theo-san: sàn B thấy % dòng của A', dong; end if;
  select count(*) from app.messaging_member_names(array['00000000-0000-4000-8000-0000000000a2']::uuid[]) into dong;
  if dong <> 0 then raise exception 'HỎNG quan-he-zalo-theo-san: sàn B đọc tên người của A'; end if;
  ra := app.messaging_place_task('{"kind": "ask-friend", "conversationId": "00000000-0000-4000-8000-0000000000e1", "greeting": "x", "requestId": "00000000-0000-4000-8000-0000000000e9"}');
  if ra ->> 'why' is distinct from 'not-allowed' then raise exception 'HỎNG quan-he-zalo-theo-san: sàn B mời chủ nhà của A — %', ra; end if;
  perform set_config('app.company_id', '', true);
  select count(*) from messaging_relations into dong;
  if dong <> 0 then raise exception 'HỎNG quan-he-zalo-theo-san: phiên chưa chọn sàn thấy % dòng', dong; end if;
  select count(*) from app.messaging_member_names(array['00000000-0000-4000-8000-0000000000a2']::uuid[]) into dong;
  if dong <> 0 then raise exception 'HỎNG quan-he-zalo-theo-san: phiên chưa chọn sàn đọc được tên'; end if;

  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) from messaging_relations into dong;
  if dong <> 2 then raise exception 'HỎNG quan-he-zalo-theo-san: đối chứng — Đầu chủ sàn A thấy % dòng', dong; end if;
  perform pg_temp.phai_loi('quan-he-zalo-theo-san',
    'insert into messaging_relations (company_id, conversation_id) values (''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000000e1'')', 'permission denied');
  perform pg_temp.phai_loi('quan-he-zalo-theo-san', 'update messaging_relations set relation = ''friend''', 'permission denied');
  perform pg_temp.phai_loi('quan-he-zalo-theo-san', 'delete from messaging_relations', 'permission denied');
  select count(*) from app.messaging_member_names(array['00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000b2']::uuid[]) into dong;
  if dong <> 1 then raise exception 'HỎNG quan-he-zalo-theo-san: đối chứng — đọc được % tên', dong; end if;
  ra := app.messaging_place_task('{"kind": "ask-friend", "conversationId": "00000000-0000-4000-8000-0000000000e1", "greeting": "x", "requestId": "00000000-0000-4000-8000-0000000000e8"}');
  if not ra ? 'taskId' then raise exception 'HỎNG quan-he-zalo-theo-san: đối chứng — Đầu chủ sàn A không mời được: %', ra; end if;
  raise notice 'ok quan-he-zalo-theo-san — chỉ Đầu chủ giữ căn của sàn A thấy và mời được';
end $$;
rollback;

-- 52d. Who looks after a conversation (row ZL-3, hồ sơ hop-thu-giao-va-quyen, AC-2 and AC-3; migration 074): A's conversation is given
--     to a person who works at B. Nobody of B is in charge of it, sees it, or reads where a number of A comes from, what Zalo
--     said about it or who has the conversation open; a side, a lookup and a viewer never cross two companies. The identity
--     role reads twelve columns of a conversation, one of them a number (the one a stranger gave), and the service does not read a number. Positive control: A's team lead
--     reads the conversation nobody gave them; given to A's own list agent who keeps no unit, they read it.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'), ('00000000-0000-4000-8000-0000000000a3', 'truong-nhom-a@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]'), ('00000000-0000-4000-8000-0000000000b3', 'truong-nhom-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'), ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a3', '[Tên]', '{TeamLead}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}'), ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b3', '[Tên]', '{TeamLead}');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000b', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000b2');
-- Units nobody keeps: nobody is in charge of a conversation by them.
insert into listings (id, company_id, standard_status) values
  ('00000000-0000-4000-8000-0000000d5201', '00000000-0000-4000-8000-00000000000a', 'Incomplete'),
  ('00000000-0000-4000-8000-0000000d5202', '00000000-0000-4000-8000-00000000000b', 'Incomplete');
insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by, side) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000d5201', 'Seller', '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000d1');
insert into messaging_channels (id, company_id, state, connected_by, connected_at, account, account_generation, account_since, can,
                                service_seen_at) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'connected', '00000000-0000-4000-8000-0000000000a1', now(), 'x', 0, now(), '{send-text,find-user}', now());
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id, last_in_seq, assigned_to, assigned_by,
                           assigned_at, assignment) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'u', '00000000-0000-4000-8000-0000000000d1', 1, '00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000a3', now(), gen_random_uuid());
insert into number_lookups (company_id, number_id, account, conversation_id)
  select company_id, id, 'x', '00000000-0000-4000-8000-0000000000e1' from contact_numbers where contact_id = '00000000-0000-4000-8000-0000000000d1';
-- A number they gave of themselves, the owner's own: without one, whose it is has no answer for anybody, and the question below would prove nothing.
update conversations set claimed_phone = '0900000001' where id = '00000000-0000-4000-8000-0000000000e1';
insert into conversation_viewers (company_id, conversation_id, user_id) values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-0000000000a3');
insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 'note', '00000000-0000-4000-8000-0000000000a3', '[Tên]', 'x', gen_random_uuid());
do $$
declare dong int; cot text;
begin
  select count(*) into dong from contact_numbers;
  if dong <> 2 then raise exception 'HỎNG giao-cuoc-theo-san: hai liên hệ có % dòng nguồn số', dong; end if;
  -- The keys carry the company: even the owner of the tables cannot cross them.
  perform pg_temp.phai_loi('giao-cuoc-theo-san',
    'insert into contact_numbers (company_id, contact_id, phone) values (''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000d1'', ''0900000009'')', 'contact_numbers_contact');
  perform pg_temp.phai_loi('giao-cuoc-theo-san',
    'insert into contact_numbers (company_id, contact_id, phone, side) values (''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000d2'', ''0900000009'', ''00000000-0000-4000-8000-0000000000d1'')', 'contact_numbers_side');
  perform pg_temp.phai_loi('giao-cuoc-theo-san',
    'insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by, side) values (''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000d2'', ''00000000-0000-4000-8000-0000000d5202'', ''Seller'', ''00000000-0000-4000-8000-0000000000b2'', ''00000000-0000-4000-8000-0000000000d1'')', 'listing_owners_side');
  perform pg_temp.phai_loi('giao-cuoc-theo-san',
    'insert into number_lookups (company_id, number_id, account, conversation_id) values (''00000000-0000-4000-8000-00000000000b'', gen_random_uuid(), ''x'', ''00000000-0000-4000-8000-0000000000e1'')', 'number_lookups_conversation');
  perform pg_temp.phai_loi('giao-cuoc-theo-san',
    'insert into conversation_viewers (company_id, conversation_id, user_id) values (''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000e1'', ''00000000-0000-4000-8000-0000000000b2'')', 'conversation_viewers_conversation');
  if exists (select from app.messaging_in_charge('00000000-0000-4000-8000-00000000000a')) or exists (select from app.messaging_in_charge('00000000-0000-4000-8000-00000000000b')) then
    raise exception 'HỎNG giao-cuoc-theo-san: assignee of another company';
  end if;
  select string_agg(a.attname, ', ' order by a.attnum) into cot from pg_attribute a
   where a.attrelid = 'conversations'::regclass and a.attnum > 0 and not a.attisdropped
     and has_column_privilege('quy_hang_identity', a.attrelid, a.attnum, 'SELECT');
  -- earlier_contact_ids is of 073 (row ZL-4), ids only. claimed_phone is a number: 076 lets app.messaging_pointed read the claim itself, so that nobody hands it one. started_at, last_in_seq and the two of the assignment are of 083 and 084, left_merge_at of 085 (row ZL-8a).
  if cot is distinct from 'id, company_id, contact_id, started_at, last_in_seq, earlier_contact_ids, assigned_to, assigned_at, assignment, assignment_seen_at, saved_contact, claimed_phone, left_merge_at' then
    raise exception 'HỎNG giao-cuoc-theo-san: vai danh tính đọc các cột % của cuộc', cot;
  end if;
  select string_agg(a.attname, ', ' order by a.attnum) into cot from pg_attribute a
   where a.attrelid = 'contact_numbers'::regclass and a.attnum > 0 and not a.attisdropped
     and has_column_privilege('quy_hang_messaging', a.attrelid, a.attnum, 'SELECT');
  if cot is distinct from 'id' then
    raise exception 'HỎNG giao-cuoc-theo-san: vai của dịch vụ đọc các cột % của nguồn số', cot;
  end if;
end $$;
set local role quy_hang_app;
do $$
declare dong int; nguoi text; bang text; cot text;
begin
  foreach nguoi in array array['00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000b3'] loop
    perform set_config('app.user_id', nguoi, true);
    perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
    select (select count(*) from conversations) + (select count(*) from app.my_conversations())
         + (select count(*) from app.conversations_of_removed_contacts()) into dong;
    if dong <> 0 then raise exception 'HỎNG giao-cuoc-theo-san: sàn B thấy % cuộc của A', dong; end if;
    update conversations set status = 'done';
    get diagnostics dong = row_count;
    if dong <> 0 then raise exception 'HỎNG giao-cuoc-theo-san: sàn B đổi % cuộc của A', dong; end if;
    if app.contact_number_side('00000000-0000-4000-8000-0000000000d1', '0900000001') is not null or app.contact_number_side('00000000-0000-4000-8000-0000000000d1', null) is not null then
      raise exception 'HỎNG giao-cuoc-theo-san: sàn B đọc được nguồn số của A';
    end if;
    select (select count(*) from app.conversation_people()) + (select count(*) from app.conversation_units()) into dong;
    if dong <> 0 then raise exception 'HỎNG giao-cuoc-theo-san: sàn B đọc % tên hay căn cạnh cuộc của A', dong; end if;
    if app.messaging_here('00000000-0000-4000-8000-0000000000e1') is not null then
      raise exception 'HỎNG giao-cuoc-theo-san: sàn B biết ai đang mở cuộc của A';
    end if;
    if coalesce(app.messaging_assign('00000000-0000-4000-8000-0000000000e1', null, null, gen_random_uuid()) ->> 'why', '')
       not in ('not-found', 'not-allowed') then
      raise exception 'HỎNG giao-cuoc-theo-san: sàn B giao được cuộc của A';
    end if;
    if app.conversation_lock('00000000-0000-4000-8000-0000000000e1') is not null
       or coalesce(app.messaging_call_card('00000000-0000-4000-8000-0000000000e1') ->> 'why', '') not in ('not-found', 'not-allowed')
       or coalesce(app.messaging_confirm('00000000-0000-4000-8000-0000000000e1', gen_random_uuid(), gen_random_uuid()) ->> 'why', '')
          not in ('not-found', 'not-allowed')
       or app.messaging_claim('00000000-0000-4000-8000-0000000000e1', '0900000008') not in ('not-found', 'not-allowed')
       or app.messaging_claimed_is('00000000-0000-4000-8000-0000000000e1') is not null then
      raise exception 'HỎNG giao-cuoc-theo-san: sàn B đọc, gỡ hay sửa được cái khoá của cuộc của A';
    end if;
  end loop;
  foreach bang in array array['contact_numbers', 'number_lookups', 'conversation_viewers'] loop
    perform pg_temp.phai_loi('giao-cuoc-theo-san', format('select 1 from %I', bang), 'permission denied');
  end loop;
  -- What the lock reads is written by the functions of 076 alone, whoever asks.
  foreach cot in array array['contact_id', 'earlier_contact_ids', 'saved_contact', 'claimed_phone', 'left_merge_at', 'stood_before'] loop
    perform pg_temp.phai_loi('giao-cuoc-theo-san', format('update conversations set %I = null', cot), 'permission denied');
  end loop;
  -- Who a conversation was given to, by whom and when: 083 (row ZL-8a) takes these columns from the API role altogether, so that no
  -- buyer's agent learns there that a buyer owns a unit. Nobody reads or writes them by name, in any company.
  foreach cot in array array['assigned_to', 'assigned_by', 'assigned_at', 'assignment', 'assignment_seen_at'] loop
    perform pg_temp.phai_loi('giao-cuoc-theo-san', format('select %I from conversations', cot), 'permission denied');
    perform pg_temp.phai_loi('giao-cuoc-theo-san', format('update conversations set %I = null', cot), 'permission denied');
  end loop;
  -- The other new columns, each by name: company B reads none of A's rows by it and changes none.
  foreach cot in array array['conversations.claimed_result',
                             'conversation_entries.about_user_id', 'conversation_entries.about_name', 'conversation_entries.owner_contact_id',
                             'conversation_entries.told_apart', 'conversation_entries.number_id',
                             'messaging_channels.first_connected_at', 'messaging_channels.account_changed_at',
                             'listing_owners.side'] loop
    bang := split_part(cot, '.', 1);
    execute format('select count(*) from (select %I from %I where company_id = ''00000000-0000-4000-8000-00000000000a'') x', split_part(cot, '.', 2), bang) into dong;
    if dong <> 0 then raise exception 'HỎNG giao-cuoc-theo-san: sàn B đọc % dòng của A theo cột %', dong, cot; end if;
    begin
      execute format('update %I set %I = null where company_id = ''00000000-0000-4000-8000-00000000000a''', bang, split_part(cot, '.', 2));
      get diagnostics dong = row_count;
      if dong <> 0 then raise exception 'HỎNG giao-cuoc-theo-san: sàn B đổi % dòng của A ở cột %', dong, cot; end if;
    exception when insufficient_privilege then null;
    end;
  end loop;
  perform pg_temp.phai_loi('giao-cuoc-theo-san', 'insert into conversation_entries (company_id, conversation_id, kind, number_id) values (app.current_company_id(), ''00000000-0000-4000-8000-0000000000e1'', ''confirm'', gen_random_uuid())', 'permission denied');

  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a3', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into dong from conversations;
  if dong <> 1 then raise exception 'HỎNG giao-cuoc-theo-san: đối chứng — Trưởng nhóm sàn A thấy % cuộc', dong; end if;
  select count(*) into dong from conversation_entries;
  if dong <> 1 then raise exception 'HỎNG giao-cuoc-theo-san: đối chứng — Trưởng nhóm sàn A thấy % dòng', dong; end if;
  if app.contact_number_side('00000000-0000-4000-8000-0000000000d1', '0900000001') is distinct from '00000000-0000-4000-8000-0000000000d1' then
    raise exception 'HỎNG giao-cuoc-theo-san: đối chứng — sàn A không đọc được nguồn số của mình';
  end if;
  if app.messaging_claimed_is('00000000-0000-4000-8000-0000000000e1') is distinct from 'owner' then
    raise exception 'HỎNG giao-cuoc-theo-san: đối chứng — sàn A không biết số tự khai ở cuộc của mình là của ai';
  end if;
  if app.messaging_assign('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-0000000000b2',
                          (select assignment from app.conversation_given()), gen_random_uuid()) ->> 'why' is distinct from 'not-a-member' then
    raise exception 'HỎNG giao-cuoc-theo-san: sàn A giao được cuộc cho người sàn B';
  end if;
  if exists (select from app.conversation_assignees() n where n.user_id = '00000000-0000-4000-8000-0000000000b2') then
    raise exception 'HỎNG giao-cuoc-theo-san: danh sách người nhận của sàn A có người sàn B';
  end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  select count(*) into dong from conversations;
  if dong <> 0 then raise exception 'HỎNG giao-cuoc-theo-san: Đầu chủ không phụ trách thấy % cuộc', dong; end if;
end $$;
reset role;
update conversations set assigned_to = '00000000-0000-4000-8000-0000000000a2';
set local role quy_hang_app;
do $$
declare dong int;
begin
  select count(*) into dong from conversations;
  if dong <> 1 then raise exception 'HỎNG giao-cuoc-theo-san: đối chứng — người được giao thấy % cuộc', dong; end if;
  raise notice 'ok giao-cuoc-theo-san — cuộc của A giao cho người sàn B thì không ai ở B thấy; ba bảng mới không qua sàn';
end $$;
rollback;

-- 52e. Which unit a message asks about (row ZL-5, hồ sơ nhan-chu-nha-tu-hom-nay, AC-8; migration 078): one person keeps a unit of A and
--     works at B too. From B they ask about A's unit through no door, a unit of A never counts as one of B, a message of B points
--     at no unit of A, and nobody of B reads which unit was asked about. Positive control: from A the same person asks.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'), ('00000000-0000-4000-8000-0000000000b3', 'truong-nhom-b@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b3', '[Tên]', '{TeamLead}');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Incomplete', '00000000-0000-4000-8000-0000000000a2', '[Tên]');
insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000c1', 'Seller', '00000000-0000-4000-8000-0000000000a2');
insert into messaging_channels (id, company_id, state, connected_by, connected_at, account, account_generation, account_since, can,
                                service_seen_at) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'connected', '00000000-0000-4000-8000-0000000000a2', now(), 'x', 0, now(), '{send-text}', now()),
  ('00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000b', 'connected', '00000000-0000-4000-8000-0000000000b3', now(), 'y', 0, now(), '{send-text}', now());
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id, last_in_seq) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'u', '00000000-0000-4000-8000-0000000000d1', 1),
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000f2', 'y', 'u', null, 1);
insert into conversation_entries (id, company_id, conversation_id, kind, author_user_id, author_name, text, delivery, request_id, listing_id) values
  ('00000000-0000-4000-8000-0000000000e3', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 'out', '00000000-0000-4000-8000-0000000000a2', '[Tên]', 'x',
   'delivered', gen_random_uuid(), '00000000-0000-4000-8000-0000000000c1');
do $$
begin
  if app.messaging_ask_refusal('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000d1',
                               '00000000-0000-4000-8000-0000000000c1') is not null then
    raise exception 'HỎNG tin-hoi-can-theo-san: đối chứng — sàn A không hỏi được căn của mình';
  end if;
  if app.messaging_ask_refusal('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000d1',
                               '00000000-0000-4000-8000-0000000000c1') is null then
    raise exception 'HỎNG tin-hoi-can-theo-san: unit of another company';
  end if;
  -- The key carries the company: even the owner of the tables writes no message of B about a unit of A.
  perform pg_temp.phai_loi('tin-hoi-can-theo-san',
    'insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, delivery, request_id, listing_id) values (''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000e2'', ''out'', ''00000000-0000-4000-8000-0000000000a2'', ''[Tên]'', ''x'', ''sending'', gen_random_uuid(), ''00000000-0000-4000-8000-0000000000c1'')', 'conversation_entries_listing');
end $$;
set local role quy_hang_app;
do $$
declare dong int; nguoi text; cuoc text;
begin
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  foreach nguoi in array array['00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000b3'] loop
    perform set_config('app.user_id', nguoi, true);
    select count(*) into dong from conversation_entries where listing_id is not null;
    if dong <> 0 then raise exception 'HỎNG tin-hoi-can-theo-san: sàn B đọc % tin hỏi về căn của A', dong; end if;
    foreach cuoc in array array['00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-0000000000e2'] loop
      if app.messaging_may_send(cuoc::uuid, '00000000-0000-4000-8000-0000000000c1') is distinct from 'unit-moved' then
        raise exception 'HỎNG tin-hoi-can-theo-san: từ sàn B hỏi được về căn của A (cuộc %)', cuoc;
      end if;
      if app.messaging_place_task(jsonb_build_object('kind', 'send-text', 'conversationId', cuoc, 'text', 'x', 'author', '[Tên]', 'requestId', gen_random_uuid(),
                                                     'listingId', '00000000-0000-4000-8000-0000000000c1')) ->> 'why' is distinct from 'unit-moved'
         or app.messaging_place_task(jsonb_build_object('kind', 'send-text', 'conversationId', cuoc, 'text', 'x', 'author', '[Tên]', 'requestId', gen_random_uuid(),
                                                        'again', '00000000-0000-4000-8000-0000000000e3')) ->> 'why' is distinct from 'not-allowed' then
        raise exception 'HỎNG tin-hoi-can-theo-san: từ sàn B gửi được tin hỏi về căn của A (cuộc %)', cuoc;
      end if;
    end loop;
  end loop;
  perform pg_temp.phai_loi('tin-hoi-can-theo-san', 'update conversation_entries set listing_id = null', 'permission denied');
  perform pg_temp.phai_loi('tin-hoi-can-theo-san', 'insert into conversation_entries (company_id, conversation_id, kind, listing_id) values (app.current_company_id(), ''00000000-0000-4000-8000-0000000000e2'', ''out'', ''00000000-0000-4000-8000-0000000000c1'')', 'permission denied');

  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  select count(*) into dong from conversation_entries where listing_id is not null;
  if dong <> 1 then raise exception 'HỎNG tin-hoi-can-theo-san: đối chứng — người giữ căn ở sàn A đọc % tin', dong; end if;
  if app.messaging_may_send('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-0000000000c1') is not distinct from 'unit-moved' then
    raise exception 'HỎNG tin-hoi-can-theo-san: đối chứng — sàn A không hỏi được căn của mình';
  end if;
  raise notice 'ok tin-hoi-can-theo-san — người làm ở hai sàn hỏi về một căn từ đúng sàn giữ nó';
end $$;
rollback;

-- 52f. The side of a line (row ZL-8a, hồ sơ ket-ban-va-nhan-tin-khach, AC-1, AC-4, AC-8; migrations 082 to 084): the API role reads
--     the state of a side it reads and changes that state alone, never of another company; it touches no task of a buyer, and
--     names no side on a line it writes; the service has no right on the two tables and asks, of the new functions, only how much of
--     the day is left for buyers and who is told why; the buyers of a session are those of its own company; no side of B points at a
--     conversation of A, whoever writes it. Positive control: A's buyer's agent finds their own buyer and that side, and the line,
--     the side and the task of that buyer are there.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-khach-a@example.test', '[Tên]'), ('00000000-0000-4000-8000-0000000000b2', 'dau-khach-b@example.test', '[Tên]');
-- The same person is a buyer's agent of B too, and looks after nobody there.
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{BuyerAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{BuyerAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{BuyerAgent}');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, owner_member, created_by) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Buyer}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000b', '[Tên]', '{Buyer}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000b2');
insert into messaging_channels (id, company_id, state, connected_by, connected_at, account, account_generation, account_since, can,
                                service_seen_at) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'connected', '00000000-0000-4000-8000-0000000000a1', now(), 'x', 0, now(), '{send-text,find-user}', now());
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'u', '00000000-0000-4000-8000-0000000000d1');
insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
  values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 'in', 'x', 'x');
insert into messaging_tasks (id, company_id, channel_id, account, kind, requested_by, request_id, contact_id, phone) values
  ('00000000-0000-4000-8000-0000000000e3', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'find-user', '00000000-0000-4000-8000-0000000000a2', gen_random_uuid(), '00000000-0000-4000-8000-0000000000d1', '0900000001');
do $$
declare dong text; f regprocedure;
begin
  select format('%s %s %s', (select string_agg(transaction_side, ',') from conversation_entries),
                (select string_agg(transaction_side, ',') from conversation_sides), (select count(*) from messaging_buyer_tasks)) into dong;
  if dong <> 'buyer buyer 1' then raise exception 'HỎNG phia-dong-theo-san: đối chứng — dòng, phía, việc là %', dong; end if;
  perform pg_temp.phai_loi('phia-dong-theo-san',
    'insert into conversation_sides (company_id, conversation_id, transaction_side) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000e1'', ''list'')', 'conversation_sides_conversation');
  if has_any_column_privilege('quy_hang_messaging', 'conversation_sides', 'SELECT, INSERT, UPDATE')
     or has_any_column_privilege('quy_hang_messaging', 'messaging_buyer_tasks', 'SELECT, INSERT, UPDATE') then
    raise exception 'HỎNG phia-dong-theo-san: vai của dịch vụ chạm được phía hay việc của khách mua';
  end if;
  foreach f in array array['app.messaging_person_now(uuid, uuid)', 'app.messaging_side_of(text, timestamptz, uuid, uuid, uuid)',
                           'app.messaging_first_side(uuid, uuid)', 'app.messaging_keeps_a_unit(uuid, uuid, uuid)',
                           'app.messaging_buyer_in_charge(uuid, uuid, uuid)', 'app.my_buyer_contacts()',
                           'app.messaging_buyer_has_room(uuid, text)', 'app.messaging_buyer_full(uuid, uuid, text)',
                           'app.messaging_told_why(uuid)', 'app.messaging_stands(uuid, uuid, uuid)',
                           'app.messaging_may_reach(uuid, uuid, uuid)']::regprocedure[] loop
    if has_function_privilege('quy_hang_messaging', f, 'EXECUTE')
       is distinct from (f = any (array['app.messaging_buyer_has_room(uuid, text)', 'app.messaging_buyer_full(uuid, uuid, text)',
                                        'app.messaging_told_why(uuid)']::regprocedure[])) then
      raise exception 'HỎNG phia-dong-theo-san: quyền của vai dịch vụ ở % không như bảng quyền', f;
    end if;
    if f <> 'app.my_buyer_contacts()'::regprocedure and has_function_privilege('quy_hang_app', f, 'EXECUTE') then
      raise exception 'HỎNG phia-dong-theo-san: vai API hỏi được %', f;
    end if;
  end loop;
end $$;
set local role quy_hang_app;
do $$
declare ai text[]; khach text; cau text; dong int; doi int;
begin
  -- Person, company, and the buyers they look after there.
  foreach ai slice 1 in array array[
    ['00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-00000000000b', ''],
    ['00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-00000000000a', ''],
    ['00000000-0000-4000-8000-0000000000a2', '', ''],
    ['00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000d2'],
    ['00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d1']] loop
    perform set_config('app.user_id', ai[1], true);
    perform set_config('app.company_id', ai[2], true);
    select coalesce(string_agg(k::text, ','), '') into khach from app.my_buyer_contacts() k;
    if khach <> ai[3] then
      raise exception 'HỎNG phia-dong-theo-san: người % ở sàn «%» phụ trách «%», đúng ra «%»', ai[1], ai[2], khach, ai[3];
    end if;
    select count(*) into dong from conversation_sides;
    update conversation_sides set status = 'done';
    get diagnostics doi = row_count;
    if (dong, doi) is distinct from (case when ai[3] like '%d1' then 1 else 0 end, case when ai[3] like '%d1' then 1 else 0 end) then
      raise exception 'HỎNG phia-dong-theo-san: người % ở sàn «%» đọc % phía, đổi % phía', ai[1], ai[2], dong, doi;
    end if;
    foreach cau in array array[
      'update conversation_sides set last_in_seq = 1', 'delete from conversation_sides',
      'insert into conversation_sides (company_id, conversation_id, transaction_side) values '
        '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000000e1'', ''list'')',
      'select 1 from messaging_buyer_tasks', 'update messaging_buyer_tasks set handed_over = false', 'delete from messaging_buyer_tasks',
      'insert into messaging_buyer_tasks (task_id, company_id) values '
        '(''00000000-0000-4000-8000-0000000000e3'', ''00000000-0000-4000-8000-00000000000a'')',
      'update conversation_entries set transaction_side = ''list''',
      'insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id, transaction_side) values '
        '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000000e1'', ''note'', ''00000000-0000-4000-8000-0000000000a2'', ''[Tên]'', ''x'', gen_random_uuid(), ''list'')'] loop
      perform pg_temp.phai_loi('phia-dong-theo-san', cau, 'permission denied');
    end loop;
  end loop;
  raise notice 'ok phia-dong-theo-san — vai API chỉ đọc và đổi trạng thái ở phía của khách mua mình phụ trách, ở đúng sàn';
end $$;
rollback;

-- 52f. What was understood of an owner's reply (row ZL-6, hồ sơ tra-loi-thanh-ket-qua-goi, AC-7, AC-8; migration 085): of its five
--      tables, B and a session with no company read, change and add nothing of A's; no row of B points at a conversation, a
--      suggestion or a unit of A, whoever writes it; the narrow question answers nobody of B about an owner of A; nothing is
--      deleted. Positive control: A's list agent who keeps the unit reads them and records. Another list agent of A reads
--      nothing recorded until the conversation is given to them, and then reads it and writes nothing; given to a person who works
--      at B, it shows them nothing.
begin;
select pg_temp.dung_hai_san();
insert into identity.users (id, email, name) values
  ('00000000-0000-4000-8000-0000000000a2', 'dau-chu-a@example.test', '[Tên]'), ('00000000-0000-4000-8000-0000000000b2', 'dau-chu-b@example.test', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000a4', 'dau-chu-a-khac@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{ListAgent}'), ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000b2', '[Tên]', '{ListAgent}'),
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a4', '[Tên]', '{ListAgent}');
insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Incomplete', 3000000000, '00000000-0000-4000-8000-0000000000a2', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-00000000000b', 'Incomplete', 3000000000, '00000000-0000-4000-8000-0000000000b2', '[Tên]');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000b', '[Tên]', '{Seller}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000b2');
insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000c1', 'Seller', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000c2', 'Seller', '00000000-0000-4000-8000-0000000000b2');
insert into messaging_channels (id, company_id, state, connected_by, connected_at) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a', 'connected', '00000000-0000-4000-8000-0000000000a1', now()),
  ('00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000b', 'connected', '00000000-0000-4000-8000-0000000000b1', now());
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'u', '00000000-0000-4000-8000-0000000000d1'),
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000f2', 'x', 'v', '00000000-0000-4000-8000-0000000000d2');
update conversations set assigned_to = '00000000-0000-4000-8000-0000000000b2', assigned_by = '00000000-0000-4000-8000-0000000000a1',
                         assigned_at = now(), assignment = gen_random_uuid() where id = '00000000-0000-4000-8000-0000000000e1';
insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
  values ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 'in', 'x', 'x');
-- The numbers of the lines run through the whole table: which one this case wrote is asked, never guessed. Over a span without a line
-- the question below answers «no» to everybody, and every refusal would be green with nothing measured.
do $$
declare v_seq bigint; dong int;
begin
  select min(seq), count(*) into v_seq, dong from conversation_entries
   where company_id = '00000000-0000-4000-8000-00000000000a' and conversation_id = '00000000-0000-4000-8000-0000000000e1';
  if dong <> 1 then raise exception 'HỎNG goi-y-tra-loi-theo-san: cuộc của sàn A có % dòng, ca này cần đúng 1', dong; end if;
  perform set_config('kiem.dong', v_seq::text, true);
end $$;
insert into owner_reply_suggestions (id, company_id, conversation_id, from_seq, to_seq, state, outcome) values
  ('00000000-0000-4000-8000-0000000000e6', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 1, 1, 'suggested', 'PriceKept'),
  ('00000000-0000-4000-8000-0000000000e7', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000e2', 1, 1, 'suggested', 'PriceKept');
-- The keys carry the company: even the owner of the tables cannot cross them.
do $$
begin
  perform pg_temp.phai_loi('goi-y-tra-loi-theo-san',
    'insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq) values '
    '(''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000e1'', 2, 2)', 'owner_reply_suggestions_conversation');
  perform pg_temp.phai_loi('goi-y-tra-loi-theo-san',
    'insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id) values (''00000000-0000-4000-8000-00000000000b'', '
    '''00000000-0000-4000-8000-0000000000e2'', ''00000000-0000-4000-8000-0000000000e6'', ''00000000-0000-4000-8000-0000000000b2'')', 'owner_reply_dismissals_suggestion');
  perform pg_temp.phai_loi('goi-y-tra-loi-theo-san',
    'insert into owner_reply_records (company_id, conversation_id, suggestion_id, listing_id, to_seq, request_id, outcome, edited, recorded_by, recorded_name) '
    'values (''00000000-0000-4000-8000-00000000000b'', ''00000000-0000-4000-8000-0000000000e2'', ''00000000-0000-4000-8000-0000000000e7'', '
    '''00000000-0000-4000-8000-0000000000c1'', 1, gen_random_uuid(), ''PriceKept'', false, ''00000000-0000-4000-8000-0000000000b2'', ''[Tên]'')', 'owner_reply_records_3_listing');
end $$;
insert into owner_reply_records (company_id, conversation_id, suggestion_id, listing_id, to_seq, request_id, outcome, edited, recorded_by, recorded_name) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-0000000000e6', '00000000-0000-4000-8000-0000000000c1', 1,
   gen_random_uuid(), 'PriceKept', false, '00000000-0000-4000-8000-0000000000a2', '[Tên]');
insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-0000000000e6', '00000000-0000-4000-8000-0000000000a2');
insert into owner_reply_call_days (company_id, day, calls) values
  ('00000000-0000-4000-8000-00000000000a', '2026-12-25', 3), ('00000000-0000-4000-8000-00000000000b', '2026-12-25', 7);
insert into owner_reply_switches (company_id, reading, changed_by, changed_name) values
  ('00000000-0000-4000-8000-00000000000a', true, '00000000-0000-4000-8000-0000000000a1', '[Tên]');
set local role quy_hang_app;
do $$
declare dong int; bang text; nguoi text; san text; v_seq bigint := current_setting('kiem.dong')::bigint;
begin
  -- B's two people, then a session with no company.
  foreach nguoi in array array['b1', 'b2', 'a2'] loop
    san := case nguoi when 'a2' then '' else '00000000-0000-4000-8000-00000000000b' end;
    perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000' || nguoi, true);
    perform set_config('app.company_id', san, true);
    foreach bang in array array['suggestions', 'records', 'dismissals', 'call_days', 'switches'] loop
      execute format('select count(*) from owner_reply_%s where company_id = ''00000000-0000-4000-8000-00000000000a'' or %L = ''''', bang, san) into dong;
      if dong <> 0 then raise exception 'HỎNG goi-y-tra-loi-theo-san: % thấy % dòng của owner_reply_%', nguoi, dong, bang; end if;
    end loop;
    perform pg_temp.phai_loi('goi-y-tra-loi-theo-san',
      'insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq) values '
      '(''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000000e1'', 2, 2)', 'row-level security');
    perform pg_temp.phai_loi('goi-y-tra-loi-theo-san',
      'insert into owner_reply_call_days (company_id, day, calls) values (''00000000-0000-4000-8000-00000000000a'', ''2026-12-26'', 1)', 'row-level security');
    perform pg_temp.phai_loi('goi-y-tra-loi-theo-san',
      'insert into owner_reply_switches (company_id, reading, changed_by, changed_name) values (''00000000-0000-4000-8000-00000000000a'', true, '
      || quote_literal('00000000-0000-4000-8000-0000000000' || nguoi) || ', ''[Tên]'')', 'row-level security');
    perform pg_temp.phai_loi('goi-y-tra-loi-theo-san',
      'select app.owner_has_unit_elsewhere(''00000000-0000-4000-8000-0000000000d1'')', 'only for an owner of a unit you keep');
    select count(*) into dong from app.reply_names_to_hide('00000000-0000-4000-8000-0000000000e1');
    if dong <> 0 then raise exception 'HỎNG goi-y-tra-loi-theo-san: % đọc % tên người của sàn A', nguoi, dong; end if;
    if app.reply_all_owners('00000000-0000-4000-8000-0000000000e1', v_seq, v_seq) is distinct from false then
      raise exception 'HỎNG goi-y-tra-loi-theo-san: % hỏi được phía của dòng ở sàn A', nguoi; end if;
    update owner_reply_switches set reading = false, changed_by = ('00000000-0000-4000-8000-0000000000' || nguoi)::uuid;
    get diagnostics dong = row_count;
    if dong <> 0 then raise exception 'HỎNG goi-y-tra-loi-theo-san: % đổi công tắc của sàn A', nguoi; end if;
  end loop;

  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  foreach bang in array array['suggestions', 'records', 'dismissals', 'call_days', 'switches'] loop
    execute format('select count(*) from owner_reply_%s', bang) into dong;
    if dong <> 1 then raise exception 'HỎNG goi-y-tra-loi-theo-san: đối chứng — Đầu chủ sàn A thấy % dòng của owner_reply_%', dong, bang; end if;
    perform pg_temp.phai_loi('goi-y-tra-loi-theo-san', 'delete from owner_reply_' || bang, 'permission denied');
  end loop;
  if app.owner_has_unit_elsewhere('00000000-0000-4000-8000-0000000000d1') then
    raise exception 'HỎNG goi-y-tra-loi-theo-san: đối chứng — chủ nhà chỉ có một căn mà nói còn căn khác'; end if;
  select count(*) into dong from app.reply_names_to_hide('00000000-0000-4000-8000-0000000000e1');
  if dong = 0 then raise exception 'HỎNG goi-y-tra-loi-theo-san: đối chứng — Đầu chủ giữ căn không đọc được tên nào để che'; end if;
  if app.reply_all_owners('00000000-0000-4000-8000-0000000000e1', v_seq, v_seq) is distinct from true then
    raise exception 'HỎNG goi-y-tra-loi-theo-san: đối chứng — Đầu chủ giữ căn không hỏi được phía của dòng'; end if;
  update owner_reply_records set call_id = gen_random_uuid();
  get diagnostics dong = row_count;
  if dong <> 1 then raise exception 'HỎNG goi-y-tra-loi-theo-san: đối chứng — Đầu chủ sàn A điền % dòng đã ghi', dong; end if;
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a4', true);
  select count(*) into dong from owner_reply_records;
  if dong <> 0 then raise exception 'HỎNG goi-y-tra-loi-theo-san: Đầu chủ không giữ căn, không được giao thấy % dòng đã ghi', dong; end if;
  select count(*) into dong from app.reply_names_to_hide('00000000-0000-4000-8000-0000000000e1');
  if dong <> 0 then raise exception 'HỎNG goi-y-tra-loi-theo-san: Đầu chủ không giữ căn của chủ nhà đọc % tên', dong; end if;
  if app.reply_all_owners('00000000-0000-4000-8000-0000000000e1', v_seq, v_seq) is distinct from false then
    raise exception 'HỎNG goi-y-tra-loi-theo-san: Đầu chủ không giữ căn hỏi được phía của dòng'; end if;
end $$;
reset role;
update owner_reply_records set call_id = null;
update conversations set assigned_to = '00000000-0000-4000-8000-0000000000a4' where id = '00000000-0000-4000-8000-0000000000e1';
set local role quy_hang_app;
do $$
declare dong int; bang text;
begin
  select count(*) into dong from owner_reply_records;
  if dong <> 1 then raise exception 'HỎNG goi-y-tra-loi-theo-san: đối chứng — người được giao thấy % dòng đã ghi', dong; end if;
  foreach bang in array array['suggestions', 'dismissals'] loop
    execute format('select count(*) from owner_reply_%s', bang) into dong;
    if dong <> 0 then raise exception 'HỎNG goi-y-tra-loi-theo-san: người được giao thấy % dòng của owner_reply_%', dong, bang; end if;
  end loop;
  update owner_reply_records set call_id = gen_random_uuid();
  get diagnostics dong = row_count;
  if dong <> 0 then raise exception 'HỎNG goi-y-tra-loi-theo-san: người được giao điền % dòng đã ghi', dong; end if;
  perform pg_temp.phai_loi('goi-y-tra-loi-theo-san',
    'insert into owner_reply_records (company_id, conversation_id, suggestion_id, listing_id, to_seq, request_id, outcome, edited, recorded_by, recorded_name) '
    'values (''00000000-0000-4000-8000-00000000000a'', ''00000000-0000-4000-8000-0000000000e1'', ''00000000-0000-4000-8000-0000000000e6'', '
    '''00000000-0000-4000-8000-0000000000c1'', 1, gen_random_uuid(), ''PriceKept'', false, ''00000000-0000-4000-8000-0000000000a4'', ''[Tên]'')', 'row-level security');
  raise notice 'ok goi-y-tra-loi-theo-san — năm bảng: sàn B và phiên chưa chọn sàn không thấy, không thêm, không đổi gì của sàn A';
end $$;
rollback;

-- 52g. The units sent to a buyer (row ZL-8, hồ sơ gui-can-qua-zalo-cua-san, AC-1, AC-7; migration 086): a buyer's agent of A who works
--      at B too attaches no unit of the other company and none to a message of the other company, reads none of either from the wrong
--      side, and sees no message of A while at B; a unit of B is not called «sent» for a message of A. Positive control: at A, the same
--      person writes that very message with that very unit, and reads it.
begin;
select pg_temp.dung_hai_san();
select pg_temp.them_quan_tri_a();
insert into identity.users (id, email, name) values ('00000000-0000-4000-8000-0000000000a2', 'dau-khach-a@example.test', '[Tên]');
insert into company_members (company_id, user_id, name, roles) values
  ('00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{BuyerAgent}'),
  ('00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000a2', '[Tên]', '{BuyerAgent,ListAgent}');
insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, owner_member, created_by) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-00000000000a', '[Tên]', '{Buyer}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000a2'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-00000000000b', '[Tên]', '{Buyer}', '0900000001', '0900000001', '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000a2');
insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-00000000000a', 'Active', '00000000-0000-4000-8000-0000000000a1', '[Tên]'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-00000000000b', 'Active', '00000000-0000-4000-8000-0000000000a2', '[Tên]');
insert into messaging_channels (id, company_id) values
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000000a'),
  ('00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-00000000000b');
insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id) values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000f1', 'x', 'u', '00000000-0000-4000-8000-0000000000d1'),
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000f2', 'x', 'u', '00000000-0000-4000-8000-0000000000d2');
insert into conversation_entries (id, company_id, conversation_id, kind, text, author_user_id, author_name, delivery, request_id) values
  ('00000000-0000-4000-8000-0000000000e5', '00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-0000000000e1', 'out', 'x', '00000000-0000-4000-8000-0000000000a2', '[Tên]', 'delivered', gen_random_uuid()),
  ('00000000-0000-4000-8000-0000000000e6', '00000000-0000-4000-8000-00000000000b', '00000000-0000-4000-8000-0000000000e2', 'out', 'x', '00000000-0000-4000-8000-0000000000a2', '[Tên]', 'delivered', gen_random_uuid());
create function pg_temp.the(san text, tin text, can text) returns text language sql as $f$
  select format('insert into conversation_cards (company_id, entry_id, position, listing_id, text, mark, for_buyer) values '
                '(%L, %L, 1, %L, ''x'', repeat(''0'', 64), true)',
                '00000000-0000-4000-8000-00000000000' || san, '00000000-0000-4000-8000-0000000000' || tin, '00000000-0000-4000-8000-0000000000' || can)
$f$;
set local role quy_hang_app;
do $$
declare dong int; ma text;
begin
  perform set_config('app.user_id', '00000000-0000-4000-8000-0000000000a2', true);
  -- At B: the message or the unit of A, under either company's name.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  perform pg_temp.phai_loi('the-gui-khach-theo-san', pg_temp.the('a', 'e5', 'c1'), 'row-level security');
  perform pg_temp.phai_loi('the-gui-khach-theo-san', pg_temp.the('b', 'e5', 'c2'), 'row-level security');
  perform pg_temp.phai_loi('the-gui-khach-theo-san', pg_temp.the('b', 'e6', 'c1'), 'row-level security');
  -- At A: its own message with a unit of B; then the control.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000a', true);
  perform pg_temp.phai_loi('the-gui-khach-theo-san', pg_temp.the('a', 'e5', 'c2'), 'row-level security');
  execute pg_temp.the('a', 'e5', 'c1');
  select count(*) into dong from conversation_cards where for_buyer;
  if dong <> 1 then raise exception 'HỎNG the-gui-khach-theo-san: đối chứng — ở sàn A đọc % căn đã gửi', dong; end if;
  -- Back at B: nothing of that message, and their own unit is removed as one never sent.
  perform set_config('app.company_id', '00000000-0000-4000-8000-00000000000b', true);
  select count(*) into dong from conversation_cards;
  if dong <> 0 then raise exception 'HỎNG the-gui-khach-theo-san: ở sàn B đọc % căn mà sàn A đã gửi', dong; end if;
  select code into ma from app.remove_listing('00000000-0000-4000-8000-0000000000c1', 1);
  if ma is distinct from 'not-found' then raise exception 'HỎNG the-gui-khach-theo-san: xoá căn của sàn A từ sàn B trả «%»', ma; end if;
  select code into ma from app.remove_listing('00000000-0000-4000-8000-0000000000c2', 1);
  if ma is distinct from 'ok' then raise exception 'HỎNG the-gui-khach-theo-san: căn của sàn B không gửi cho ai mà xoá trả «%»', ma; end if;
  raise notice 'ok the-gui-khach-theo-san — căn và tin của A không ghép được với sàn B, và ở B không ai thấy căn A đã gửi';
end $$;
rollback;
