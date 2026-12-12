-- 035_o_quyen_ghi_cuoc_goi.sql · Ô quyền của «Ghi cuộc gọi chủ nhà» (hàng 14a, hồ sơ ghi-cuoc-goi; quyết định 0079):
-- bảng quyền sinh từ ontology/actions.yaml có thao tác recordOwnerCall, chỉ Đầu chủ, trên căn mình giữ. Luật hàng
-- owner_calls_insert_by_permission của 034 vẫn là chốt ghi; dòng này chỉ cho app.permissions khớp bảng sinh.
insert into app.permissions (action, role, scope) values
  ('recordOwnerCall', 'ListAgent', 'own')
on conflict do nothing;
