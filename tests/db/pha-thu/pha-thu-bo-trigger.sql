-- Bản phá của hàng 18d (tests/db/nhan-can-doi-nguoi-giu.db.test.ts): bỏ trigger listing_keeper_guard, vai API sửa thẳng được hai cột người giữ.
drop trigger listing_keeper_guard on listings;
