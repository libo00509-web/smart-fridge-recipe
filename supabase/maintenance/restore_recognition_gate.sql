-- Manual owner maintenance only. Read docs/POST_CLASS.md first.
-- Run the whole file. No gate invocation or data changes. The pruning
-- statement inside the quoted function definition is never run here.
begin;
set local lock_timeout = '3s';
set local statement_timeout = '15s';

do $restore$
declare
  baseline constant text := $original$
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
end $original$;
  current_body text;
  before_limit constant text := 'or count(*) filter(where actor=actor_id and reserved_at>=day_start)>=';
  after_limit constant text := 'or count(*) filter(where reserved_at>t-interval ''60 seconds'')>=5';
  prefix text;
  suffix text;
  compact text;
  candidate text;
  gate_oid oid := 'public.recognition_gate(text,uuid)'::regprocedure;
begin
  if clock_timestamp() < timestamptz '2026-12-16 16:26:46+09' then
    raise exception 'Stop: the classroom window has not ended';
  end if;

  lock table fridge_private.recognition_lock, fridge_private.classroom_access in share mode;
  if exists (select 1 from fridge_private.classroom_access where expires_at > clock_timestamp())
     or exists (select 1 from fridge_private.recognition_lock where until_at > clock_timestamp()) then
    raise exception 'Stop: a current/future grant or lease still exists';
  end if;
  select p.prosrc into strict current_body from pg_proc p
    where p.oid=gate_oid and p.proowner=current_user::regrole
      and p.prosecdef and p.proconfig=array['search_path=pg_catalog']
      and p.prorettype='text'::regtype
      and p.prolang=(select oid from pg_language where lanname='plpgsql');

  if current_body <> baseline then
    -- Only the per-user day threshold may differ. Reject unknown layouts.
    prefix := split_part(baseline, before_limit, 1) || before_limit;
    suffix := after_limit || split_part(baseline, after_limit, 2);
    prefix := regexp_replace(prefix, '[[:space:]]', '', 'g');
    suffix := regexp_replace(suffix, '[[:space:]]', '', 'g');
    compact := regexp_replace(current_body, '[[:space:]]', '', 'g');
    if not starts_with(compact,prefix) or right(compact,length(suffix)) <> suffix then
      raise exception 'Stop: edits outside the expected threshold. Review privately';
    end if;
    candidate := substr(compact,length(prefix)+1,length(compact)-length(prefix)-length(suffix));
    if candidate <> '10' and not (
      position('actor_id' in candidate)>0 and candidate ~* 'then20else10end'
      and position(';' in candidate)=0
    ) then
      raise exception 'Stop: unknown daily threshold. Review privately';
    end if;

    -- Only use the trusted original body. Preserve the owner, signature and ACL.
    execute format(
      'create or replace function public.recognition_gate(operation text, lease uuid)
       returns text language plpgsql security definer set search_path = pg_catalog as %L',
      baseline
    );
  end if;
  if (select prosrc from pg_proc where oid=gate_oid) is distinct from baseline
     or has_function_privilege('anon',gate_oid,'EXECUTE')
     or not has_function_privilege('authenticated',gate_oid,'EXECUTE')
     or exists (
       select 1 from pg_proc p, lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a
       where p.oid=gate_oid and a.grantee=0
     ) then
    raise exception 'Stop: unexpected function body or permissions';
  end if;
end
$restore$;
commit;
