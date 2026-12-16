-- Apply after 202612160001_recognition_limits.sql. Safe to repeat.
-- Match production without adding client policies, grants or FORCE RLS.
begin;
set local lock_timeout = '3s';
alter table fridge_private.classroom_access enable row level security;
alter table fridge_private.recognition_lock enable row level security;
alter table fridge_private.recognition_requests enable row level security;
commit;
