-- Break: the role of the Zalo service owns a third function with raised rights.
create function app.messaging_break() returns integer language sql security definer
  set search_path = pg_catalog as 'select 1';
revoke all on function app.messaging_break() from public;
grant create on schema app to quy_hang_messaging;
alter function app.messaging_break() owner to quy_hang_messaging;
revoke create on schema app from quy_hang_messaging;
