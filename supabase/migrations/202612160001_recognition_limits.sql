-- Stage 10.4. Owner only, AFTER inventory_v2. Empty and disabled by default.
begin;
create table fridge_private.classroom_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now() check (isfinite(granted_at)),
  expires_at timestamptz not null check (expires_at > granted_at and expires_at <= granted_at + interval '2 hours')
);
create table fridge_private.recognition_lock (
  singleton boolean primary key default true check (singleton),
  guard_hash bytea not null check (octet_length(guard_hash)=32),
  holder uuid, until_at timestamptz
);
create table fridge_private.recognition_requests (
  actor uuid not null, reserved_at timestamptz not null
);
revoke all on fridge_private.classroom_access, fridge_private.recognition_lock,
  fridge_private.recognition_requests from public, anon, authenticated;

-- The caller's verified JWT supplies the UID. A separate server-only proof
-- prevents direct client reservations. Never include photos, tokens or prompts.
create function public.recognition_gate(operation text, lease uuid)
returns text language plpgsql security definer set search_path = pg_catalog as $$
declare
  actor_id uuid := auth.uid();
  proof text := current_setting('request.headers',true)::jsonb ->> 'x-fridge-guard';
  gate fridge_private.recognition_lock%rowtype;
  t timestamptz;
  day_start timestamptz;
  exhausted boolean;
begin
  if actor_id is null or lease is null or proof is null or length(proof) <> 64
    or (auth.jwt()->>'is_anonymous') is distinct from 'true'
    or operation is null or operation not in ('check','reserve','release') then
    return 'denied';
  end if;
  select * into gate from fridge_private.recognition_lock
    where singleton and guard_hash=sha256(convert_to(proof,'UTF8')) for update;
  if not found then return 'denied'; end if;
  if operation='release' then
    update fridge_private.recognition_lock set holder=null,until_at=null where holder=lease;
    return 'ok';
  end if;
  t := clock_timestamp();
  if not exists (select 1 from fridge_private.classroom_access
                where user_id=actor_id and granted_at<=t and expires_at>t) then return 'denied'; end if;
  if operation='check' then return 'ok'; end if;
  if gate.until_at>t then return 'busy'; end if;
  delete from fridge_private.recognition_requests where reserved_at<=t-interval '24 hours';
  day_start := date_trunc('day',t,'UTC');
  select count(*) filter(where reserved_at>=day_start)>=40
    or count(*) filter(where actor=actor_id and reserved_at>=day_start)>=10
    or count(*) filter(where reserved_at>t-interval '60 seconds')>=5
    or count(*) filter(where actor=actor_id and reserved_at>t-interval '60 seconds')>=2
    into exhausted from fridge_private.recognition_requests;
  if exhausted then return 'limited'; end if;
  insert into fridge_private.recognition_requests values(actor_id,t);
  update fridge_private.recognition_lock set holder=lease,until_at=t+interval '60 seconds'
    where singleton;
  return 'ok';
end $$;
revoke all on function public.recognition_gate(text,uuid) from public, anon, authenticated;
grant execute on function public.recognition_gate(text,uuid) to authenticated;
commit;
