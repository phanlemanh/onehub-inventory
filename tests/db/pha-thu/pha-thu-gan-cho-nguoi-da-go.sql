-- Bản phá của hàng 18c (tests/db/go-thanh-vien-pha.db.test.ts): bỏ chốt chặn gán người giữ căn và người phụ trách khách cho người đã gỡ.
drop trigger listing_keeper_not_removed on listings;
drop trigger contact_owner_not_removed on contacts;
