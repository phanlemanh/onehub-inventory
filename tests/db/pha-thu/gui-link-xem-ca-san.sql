-- Break file of tests/db/gui-link-quyen-xem.db.test.ts (row 16, E4): a buyer agent reads every link of the company.
update app.permissions set scope = 'company' where action = 'listShareLinks' and role = 'BuyerAgent';
