-- 063_hoi_quyen_mot_lan_moi_luat.sql · Mọi luật RLS chỉ hỏi quyền một lần cho cả câu (hàng doc-moc-nhac-nhanh-e10-cua).
-- Bài đo E10 của màn Hôm nay (300 căn, ngưỡng 300 ms) đỏ trên máy CI: 529 và 535 ms. Trên Mini M6, 175 trong 236 ms nằm
-- ở luật đọc của sổ việc gọi app.allowed cho từng dòng. Hàm ấy chỉ nhận tên việc, không nhận gì từ dòng, nên hỏi một lần
-- hay hỏi từng dòng ra cùng một câu trả lời. Bọc nó trong một câu select con thì PostgreSQL tính một lần ở đầu mỗi câu
-- lệnh, như 062 đã làm cho căn chờ khớp. Chủ kho chọn bọc cả lớp (Cổng Phạm vi, Hỏi-1 (a)): 65 luật trên 28 bảng còn gọi
-- trần ở 062 — luật đọc, thêm, sửa và xoá, gồm 15 luật 010 tạo trong vòng lặp. Danh sách sinh bằng
-- _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/sinh-063.sql từ pg_policies của cơ sở dữ liệu dừng ở 062.
-- Chỉ dùng alter policy: luật giữ nguyên loại RESTRICTIVE, vai và lệnh; chỉ biểu thức có lời gọi trần được viết lại, mọi
-- vế khác giữ nguyên. Người không có quyền, đã bị khoá, bị gỡ hay chưa chọn sàn vẫn nhận câu trả lời rỗng, tức vẫn bị chặn;
-- ai đọc hay ghi được dòng nào không đổi. Quay lại: một migration mới viết lại các biểu thức của 062. Bài đo:
-- tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts và E10 tests/db/nhac-coc-tam-ngung-gia.db.test.ts. Chạy hai lần không
-- đổi gì thêm.
alter policy admin_events_read_by_permission on public.admin_events
  using ((( SELECT app.allowed('viewAdminLog'::text) AS allowed) IS NOT NULL));
alter policy agreements_insert_by_permission on public.agreements
  with check ((( SELECT app.allowed('manageAgreements'::text) AS allowed) = 'company'::text));
alter policy agreements_update_by_permission on public.agreements
  using ((( SELECT app.allowed('manageAgreements'::text) AS allowed) = 'company'::text))
  with check ((( SELECT app.allowed('manageAgreements'::text) AS allowed) = 'company'::text));
alter policy company_catalog_aliases_insert_by_permission on public.company_catalog_aliases
  with check ((( SELECT app.allowed('manageCompanyCodes'::text) AS allowed) = 'company'::text));
alter policy company_catalog_aliases_update_by_permission on public.company_catalog_aliases
  using ((( SELECT app.allowed('manageCompanyCodes'::text) AS allowed) = 'company'::text))
  with check ((( SELECT app.allowed('manageCompanyCodes'::text) AS allowed) = 'company'::text));
alter policy company_fee_items_insert_by_permission on public.company_fee_items
  with check ((( SELECT app.allowed('setFeeSchedule'::text) AS allowed) = 'company'::text));
alter policy company_fee_items_read_by_permission on public.company_fee_items
  using ((( SELECT app.allowed('readFeeSchedule'::text) AS allowed) = 'company'::text));
alter policy company_fee_items_update_by_permission on public.company_fee_items
  using ((( SELECT app.allowed('setFeeSchedule'::text) AS allowed) = 'company'::text))
  with check ((( SELECT app.allowed('setFeeSchedule'::text) AS allowed) = 'company'::text));
alter policy company_fee_schedule_versions_insert_by_permission on public.company_fee_schedule_versions
  with check ((( SELECT app.allowed('setFeeSchedule'::text) AS allowed) = 'company'::text));
alter policy company_fee_schedule_versions_read_by_permission on public.company_fee_schedule_versions
  using ((( SELECT app.allowed('readFeeSchedule'::text) AS allowed) = 'company'::text));
alter policy company_fields_insert_by_permission on public.company_fields
  with check ((( SELECT app.allowed('addCompanyLayer'::text) AS allowed) = 'company'::text));
alter policy company_fields_read_by_permission on public.company_fields
  using ((( SELECT app.allowed('readCompanyLayer'::text) AS allowed) = 'company'::text));
alter policy company_fields_update_by_permission on public.company_fields
  using (((( SELECT app.allowed('editCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text)))
  with check (((( SELECT app.allowed('editCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text)));
alter policy company_import_templates_insert_by_permission on public.company_import_templates
  with check ((( SELECT app.allowed('addCompanyLayer'::text) AS allowed) = 'company'::text));
alter policy company_import_templates_read_by_permission on public.company_import_templates
  using ((( SELECT app.allowed('readCompanyLayer'::text) AS allowed) = 'company'::text));
alter policy company_import_templates_update_by_permission on public.company_import_templates
  using (((( SELECT app.allowed('editCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text)))
  with check (((( SELECT app.allowed('editCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text)));
alter policy company_labels_insert_by_permission on public.company_labels
  with check ((( SELECT app.allowed('addCompanyLayer'::text) AS allowed) = 'company'::text));
alter policy company_labels_read_by_permission on public.company_labels
  using ((( SELECT app.allowed('readCompanyLayer'::text) AS allowed) = 'company'::text));
alter policy company_labels_update_by_permission on public.company_labels
  using (((( SELECT app.allowed('editCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text)))
  with check (((( SELECT app.allowed('editCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text)));
alter policy company_members_by_permission on public.company_members
  using ((((user_id)::text = current_setting('app.user_id'::text, true)) OR (( SELECT app.allowed('listMembers'::text) AS allowed) = 'company'::text)));
alter policy company_pending_units_insert_by_permission on public.company_pending_units
  with check ((( SELECT app.allowed('addCompanyLayer'::text) AS allowed) = 'company'::text));
alter policy company_pending_units_update_by_permission on public.company_pending_units
  using (((( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('matchPendingUnits'::text) AS allowed) = 'company'::text)))
  with check (((( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('matchPendingUnits'::text) AS allowed) = 'company'::text)));
alter policy company_value_aliases_insert_by_permission on public.company_value_aliases
  with check ((( SELECT app.allowed('addCompanyLayer'::text) AS allowed) = 'company'::text));
alter policy company_value_aliases_read_by_permission on public.company_value_aliases
  using ((( SELECT app.allowed('readCompanyLayer'::text) AS allowed) = 'company'::text));
alter policy company_value_aliases_update_by_permission on public.company_value_aliases
  using (((( SELECT app.allowed('editCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text)))
  with check (((( SELECT app.allowed('editCompanyLayer'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('retireCompanyLayer'::text) AS allowed) = 'company'::text)));
alter policy contacts_insert_by_permission on public.contacts
  with check ((((created_by)::text = current_setting('app.user_id'::text, true)) AND ((owner_member)::text = current_setting('app.user_id'::text, true)) AND ((( SELECT app.allowed('createContact'::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed('addListingOwner'::text) AS allowed) IS NOT NULL))));
alter policy contacts_read_by_permission on public.contacts
  using (((( SELECT app.allowed('viewContacts'::text) AS allowed) IS NOT NULL) OR ((( SELECT app.allowed('viewOwnerPhone'::text) AS allowed) IS NOT NULL) AND (EXISTS ( SELECT
   FROM listing_owners o
  WHERE ((o.contact_id = contacts.id) AND (o.removed_at IS NULL)))))));
alter policy contacts_update_by_permission on public.contacts
  using (((removed_at IS NULL) AND ((( SELECT app.allowed('updateContact'::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed('removeContact'::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed('mergeContacts'::text) AS allowed) IS NOT NULL))));
alter policy import_ai_call_days_insert_by_permission on public.import_ai_call_days
  with check ((( SELECT app.allowed('importListings'::text) AS allowed) IS NOT NULL));
alter policy import_ai_call_days_read_by_permission on public.import_ai_call_days
  using ((( SELECT app.allowed('importListings'::text) AS allowed) IS NOT NULL));
alter policy import_ai_call_days_update_by_permission on public.import_ai_call_days
  using ((( SELECT app.allowed('importListings'::text) AS allowed) IS NOT NULL))
  with check ((( SELECT app.allowed('importListings'::text) AS allowed) IS NOT NULL));
alter policy import_runs_insert_by_permission on public.import_runs
  with check ((((imported_by)::text = current_setting('app.user_id'::text, true)) AND ((( SELECT app.allowed('importListings'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('importListings'::text) AS allowed) = 'own'::text) AND ((list_agent_user_id)::text = current_setting('app.user_id'::text, true))))));
alter policy import_runs_read_by_permission on public.import_runs
  using ((( SELECT app.allowed('viewImports'::text) AS allowed) = 'company'::text));
alter policy import_runs_update_by_permission on public.import_runs
  using (((( SELECT app.allowed('continueImport'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('undoImport'::text) AS allowed) = 'company'::text) OR (((imported_by)::text = current_setting('app.user_id'::text, true)) AND ((( SELECT app.allowed('continueImport'::text) AS allowed) = 'own'::text) OR (( SELECT app.allowed('undoImport'::text) AS allowed) = 'own'::text)))))
  with check (((( SELECT app.allowed('continueImport'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('undoImport'::text) AS allowed) = 'company'::text) OR (((imported_by)::text = current_setting('app.user_id'::text, true)) AND ((( SELECT app.allowed('continueImport'::text) AS allowed) = 'own'::text) OR (( SELECT app.allowed('undoImport'::text) AS allowed) = 'own'::text)))));
alter policy listing_events_insert_by_permission on public.listing_events
  with check ((((actor_user_id)::text = current_setting('app.user_id'::text, true)) AND ((( SELECT app.allowed('updateListing'::text) AS allowed) IS NOT NULL) OR (( SELECT app.allowed('createListing'::text) AS allowed) IS NOT NULL))));
alter policy listing_events_read_by_permission on public.listing_events
  using ((( SELECT app.allowed('viewListings'::text) AS allowed) = 'company'::text));
alter policy listing_owners_insert_by_permission on public.listing_owners
  with check ((((created_by)::text = current_setting('app.user_id'::text, true)) AND (removed_at IS NULL) AND ((( SELECT app.allowed('addListingOwner'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('addListingOwner'::text) AS allowed) = 'own'::text) AND app.listing_kept_by_me(listing_id)))));
alter policy listing_owners_read_by_permission on public.listing_owners
  using (((( SELECT app.allowed('viewOwnerPhone'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('viewOwnerPhone'::text) AS allowed) = 'own'::text) AND app.listing_kept_by_me(listing_id))));
alter policy listing_owners_update_by_permission on public.listing_owners
  using (((removed_at IS NULL) AND ((( SELECT app.allowed('removeListingOwner'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('removeListingOwner'::text) AS allowed) = 'own'::text) AND app.listing_kept_by_me(listing_id)))))
  with check (((removed_at IS NOT NULL) AND ((removed_by)::text = current_setting('app.user_id'::text, true)) AND ((( SELECT app.allowed('removeListingOwner'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('removeListingOwner'::text) AS allowed) = 'own'::text) AND app.listing_kept_by_me(listing_id)))));
alter policy listing_pending_units_insert_by_permission on public.listing_pending_units
  with check (((( SELECT app.allowed('createListing'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('createListing'::text) AS allowed) = 'own'::text) AND app.listing_kept_by_me(listing_id))));
alter policy listing_pending_units_read_by_permission on public.listing_pending_units
  using ((( SELECT app.allowed('viewListings'::text) AS allowed) = 'company'::text));
alter policy listing_pending_units_update_by_permission on public.listing_pending_units
  using ((( SELECT app.allowed('updateListing'::text) AS allowed) = 'company'::text))
  with check ((( SELECT app.allowed('updateListing'::text) AS allowed) = 'company'::text));
alter policy listing_photos_insert_by_permission on public.listing_photos
  with check (((( SELECT app.allowed('addListingPhoto'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('addListingPhoto'::text) AS allowed) = 'own'::text) AND app.listing_kept_by_me(listing_id))));
alter policy listing_photos_read_by_permission on public.listing_photos
  using ((((permission = 'Public'::text) AND (( SELECT app.allowed('viewListings'::text) AS allowed) = 'company'::text)) OR (( SELECT app.allowed('viewInternalPhotos'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('viewInternalPhotos'::text) AS allowed) = 'own'::text) AND app.listing_kept_by_me(listing_id))));
alter policy listing_photos_update_by_permission on public.listing_photos
  using (((( SELECT app.allowed('updateListingPhoto'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('removeListingPhoto'::text) AS allowed) = 'company'::text) OR (((( SELECT app.allowed('updateListingPhoto'::text) AS allowed) = 'own'::text) OR (( SELECT app.allowed('removeListingPhoto'::text) AS allowed) = 'own'::text)) AND app.listing_kept_by_me(listing_id))))
  with check (((( SELECT app.allowed('updateListingPhoto'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('removeListingPhoto'::text) AS allowed) = 'company'::text) OR (((( SELECT app.allowed('updateListingPhoto'::text) AS allowed) = 'own'::text) OR (( SELECT app.allowed('removeListingPhoto'::text) AS allowed) = 'own'::text)) AND app.listing_kept_by_me(listing_id))));
alter policy listing_units_insert_by_permission on public.listing_units
  with check (((( SELECT app.allowed('createListing'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('createListing'::text) AS allowed) = 'own'::text) AND app.listing_kept_by_me(listing_id)) OR ((( SELECT app.allowed('updateListing'::text) AS allowed) = 'company'::text) AND (EXISTS ( SELECT
   FROM listing_pending_units p
  WHERE ((p.listing_id = listing_units.listing_id) AND (p.moved_at IS NOT NULL)))))));
alter policy listing_units_read_by_permission on public.listing_units
  using ((( SELECT app.allowed('viewListings'::text) AS allowed) = 'company'::text));
alter policy listing_units_update_by_permission on public.listing_units
  using ((( SELECT app.allowed('updateListing'::text) AS allowed) = 'company'::text))
  with check ((( SELECT app.allowed('updateListing'::text) AS allowed) = 'company'::text));
alter policy listings_delete_by_permission on public.listings
  using (((import_run_id IS NOT NULL) AND (version = 1) AND (EXISTS ( SELECT
   FROM import_runs r
  WHERE ((r.id = listings.import_run_id) AND (r.status <> 'undone'::text) AND ((( SELECT app.allowed('undoImport'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('undoImport'::text) AS allowed) = 'own'::text) AND ((r.imported_by)::text = current_setting('app.user_id'::text, true)))))))));
alter policy listings_insert_by_permission on public.listings
  with check (((( SELECT app.allowed('createListing'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('createListing'::text) AS allowed) = 'own'::text) AND ((list_agent_user_id)::text = current_setting('app.user_id'::text, true)))));
alter policy listings_read_by_permission on public.listings
  using ((( SELECT app.allowed('viewListings'::text) AS allowed) = 'company'::text));
alter policy listings_update_by_permission on public.listings
  using ((( SELECT app.allowed('updateListing'::text) AS allowed) = 'company'::text))
  with check ((( SELECT app.allowed('updateListing'::text) AS allowed) = 'company'::text));
alter policy owner_calls_read_by_permission on public.owner_calls
  using ((( SELECT app.allowed('viewListings'::text) AS allowed) = 'company'::text));
alter policy owner_floor_prices_read_by_permission on public.owner_floor_prices
  using (((( SELECT app.allowed('viewOwnerPhone'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('viewOwnerPhone'::text) AS allowed) = 'own'::text) AND app.listing_kept_by_me(listing_id))));
alter policy owner_phone_reveals_insert_by_permission on public.owner_phone_reveals
  with check ((((user_id)::text = current_setting('app.user_id'::text, true)) AND (( SELECT app.allowed('viewOwnerPhone'::text) AS allowed) IS NOT NULL) AND (EXISTS ( SELECT
   FROM listing_owners o
  WHERE ((o.listing_id = owner_phone_reveals.listing_id) AND (o.contact_id = owner_phone_reveals.contact_id) AND (o.removed_at IS NULL))))));
alter policy photo_bytes_delete_by_permission on public.photo_bytes
  using ((EXISTS ( SELECT
   FROM listing_photos p
  WHERE ((p.id = photo_bytes.photo_id) AND ((( SELECT app.allowed('removeListingPhoto'::text) AS allowed) = 'company'::text) OR (( SELECT app.allowed('addListingPhoto'::text) AS allowed) = 'company'::text) OR (((( SELECT app.allowed('removeListingPhoto'::text) AS allowed) = 'own'::text) OR (( SELECT app.allowed('addListingPhoto'::text) AS allowed) = 'own'::text)) AND app.listing_kept_by_me(p.listing_id)))))));
alter policy photo_bytes_insert_by_permission on public.photo_bytes
  with check ((( SELECT app.allowed('addListingPhoto'::text) AS allowed) IS NOT NULL));
alter policy saved_view_own_delete on public.saved_view
  using ((((user_id)::text = current_setting('app.user_id'::text, true)) AND (( SELECT app.allowed('removeView'::text) AS allowed) IS NOT NULL)));
alter policy saved_view_own_insert on public.saved_view
  with check ((((user_id)::text = current_setting('app.user_id'::text, true)) AND (( SELECT app.allowed('saveView'::text) AS allowed) IS NOT NULL)));
alter policy saved_view_own_read on public.saved_view
  using ((((user_id)::text = current_setting('app.user_id'::text, true)) AND (( SELECT app.allowed('listSavedViews'::text) AS allowed) IS NOT NULL)));
alter policy saved_view_own_update on public.saved_view
  using ((((user_id)::text = current_setting('app.user_id'::text, true)) AND (( SELECT app.allowed('editView'::text) AS allowed) IS NOT NULL)))
  with check ((((user_id)::text = current_setting('app.user_id'::text, true)) AND (( SELECT app.allowed('editView'::text) AS allowed) IS NOT NULL)));
alter policy share_link_insert_by_permission on public.share_link
  with check (((( SELECT app.allowed('createShareLink'::text) AS allowed) IS NOT NULL) AND ((sender_id)::text = current_setting('app.user_id'::text, true))));
alter policy share_link_read_by_permission on public.share_link
  using (((( SELECT app.allowed('listShareLinks'::text) AS allowed) = 'company'::text) OR ((( SELECT app.allowed('listShareLinks'::text) AS allowed) = 'own'::text) AND ((sender_id)::text = current_setting('app.user_id'::text, true)))));
alter policy share_link_listing_insert_by_permission on public.share_link_listing
  with check (((( SELECT app.allowed('createShareLink'::text) AS allowed) IS NOT NULL) AND (EXISTS ( SELECT
   FROM share_link l
  WHERE ((l.id = share_link_listing.share_link_id) AND ((l.sender_id)::text = current_setting('app.user_id'::text, true)))))));
alter policy web_vital_samples_insert_by_permission on public.web_vital_samples
  with check ((( SELECT app.allowed('recordWebVitals'::text) AS allowed) IS NOT NULL));
