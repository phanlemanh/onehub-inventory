-- Break: a function of the Zalo service runs with the rights of the identity role.
grant create on schema app to quy_hang_identity;
alter function app.messaging_service_work(text, jsonb) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
