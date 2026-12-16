# Post-class Supabase review

**Production restoration completed · 16 December 2026.** The owner restored the standard daily allowance and confirmed the following seven results in a final read-only check. These values describe the database at verification time. No new production queries were run for this documentation update.

| Production check           | Owner-confirmed result |
| -------------------------- | ---------------------- |
| `daily_limit_10`           | `true`                 |
| `temporary_limit_removed`  | `true`                 |
| `active_grants`            | `0`                    |
| `active_locks`             | `0`                    |
| `classroom_access_rls`     | `true`                 |
| `recognition_lock_rls`     | `true`                 |
| `recognition_requests_rls` | `true`                 |

The service switch remains enabled. No classroom session had an active grant at the time of the check. The owner reported a temporary phone grant and a 20-request daily allowance scheduled to end at 16:26:46 KST (07:26:46 UTC). The procedures below are retained for reference. No repeat restoration is needed for this event.

## Standard rules and maintenance reference

- A grant stops allowing access at its expiry. Keep the expired row. Do not delete accounts, shorten unrelated grants, clear counters or reset the singleton lock.
- The owner confirmed removal of the temporary 20-request exception. Usage already counted that UTC day continues to count.
- The [original gate](../supabase/migrations/202612160001_recognition_limits.sql) allows each user 2 reservations per rolling 60 seconds and 10 per UTC day. Global limits are 5 and 40 respectively. One 60-second lease is allowed. The maximum grant duration in the original schema is two hours.
- The original migration revoked direct access to three private tables. The owner later enabled RLS in the dashboard. The [supplemental migration](../supabase/migrations/202612160002_recognition_private_rls.sql) records that change for fresh databases. Apply migrations in filename order. Skip this supplement on an existing deployment if all three flags are already enabled. No new client policy or forced RLS is needed for the owner-run gate.

## Read-only preflight and verification

After separate approval, use the project owner's SQL Editor. Keep results private. Run this query before and after maintenance. It exposes only counts and booleans. The digest below identifies the public migration's function body, unrelated to the guard secret.

```sql
select
  clock_timestamp() >= timestamptz '2026-12-16 16:26:46+09' as window_ended,
  (select count(*) from fridge_private.classroom_access
    where expires_at > clock_timestamp()) as unexpired_grants,
  (select count(*) from fridge_private.recognition_lock
    where until_at > clock_timestamp()) as active_leases,
  (select count(*) from pg_class c
    where c.relnamespace='fridge_private'::regnamespace
      and c.relname in ('classroom_access','recognition_lock','recognition_requests')
      and c.relrowsecurity) as private_rls_count,
  (select bool_and(not has_table_privilege(r.role_name,c.oid,
      'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'))
    from pg_class c cross join (values ('anon'),('authenticated')) r(role_name)
    where c.relnamespace='fridge_private'::regnamespace
      and c.relname in ('classroom_access','recognition_lock','recognition_requests'))
    as no_direct_table_access,
  p.prosecdef and p.proconfig=array['search_path=pg_catalog'] as gate_security,
  not has_function_privilege('anon',p.oid,'EXECUTE')
    and has_function_privilege('authenticated',p.oid,'EXECUTE') as gate_permissions,
  encode(sha256(convert_to(replace(p.prosrc,chr(13),''),'UTF8')),'hex')
    = '537e4557d38b8451665c998bb3372d4b83304e3ea88a54c35b836fd1193dc752'
    as original_body
from pg_proc p where p.oid='public.recognition_gate(text,uuid)'::regprocedure;
```

Expect one row, the window ended, zero unexpired grants and leases, three RLS flags and all access checks true. Stop if any of those checks fail. If only the RLS count differs, privately review the three tables and apply the supplement only after approval. If `original_body` is already true, skip restoration.

## Owner-only restoration after approval

1. Privately compare the live function with the original migration. Keep any private recovery copy outside Git and chat. Stop if there were other edits, including a change to the two-hour constraint. Do not rerun the original table-creation script.
2. After expiry and during an idle window, run the **entire** [manual restoration](../supabase/maintenance/restore_recognition_gate.sql) as the function owner. It checks for unexpired grants, active leases and unexpected changes. It accepts the original body or a localized daily threshold expression using the actor and a 20/10 CASE branch. A variable declaration, different formatting beyond whitespace or a different implementation can stop the script. On error roll back any open transaction and review privately. Do not remove safety checks to force a match.
3. The transaction replaces only the function definition using the original body, preserves its identity and checks execution permissions before commit. It never invokes the gate. The original pruning statement remains inside the definition for future reservations. No maintenance step changes inventory, grants, request history, guard values or Vercel settings.
4. Repeat the read-only query. Require all booleans true, including `original_body`. Keep the global AI switch unchanged. Report only pass/fail and aggregate counts. A database change does not require a web redeployment.
