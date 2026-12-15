-- Stage 10.3. Run once in a NEW Supabase project after approval.
-- Intentionally fail on name collisions. No DROP, no user seeds, no extension required.
begin;

create schema fridge_private;
revoke all on schema fridge_private from public, anon, authenticated;

create table public.inventories (
  user_id uuid primary key references auth.users(id) on delete cascade,
  items jsonb not null default '[]'::jsonb,
  revision bigint not null default 0 check (revision between 0 and 9007199254740991),
  updated_at timestamptz not null default now(),
  constraint inventory_shape check (
    jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 500
    and octet_length(items::text) <= 524288
  )
);

alter table public.inventories enable row level security;
alter table public.inventories force row level security;
revoke all on public.inventories from public, anon, authenticated;
grant select (user_id, items, revision) on public.inventories to authenticated;
grant insert (user_id, items) on public.inventories to authenticated;
grant update (items, revision) on public.inventories to authenticated;

-- Anonymous Auth users have the authenticated role. No access for unauthenticated anon.
create policy inventory_read on public.inventories for select to authenticated
  using ((select auth.uid()) = user_id);
create policy inventory_create on public.inventories for insert to authenticated
  with check ((select auth.uid()) = user_id and revision = 0);
create policy inventory_change on public.inventories for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Private trigger only. No SECURITY DEFINER function, no RPC and no RLS bypass.
create function fridge_private.guard_inventory() returns trigger
language plpgsql security invoker set search_path = pg_catalog as $$
declare
  item jsonb;
  q jsonb;
  ai jsonb;
  ids text[] := '{}';
begin
  if tg_op = 'UPDATE' then
    if new.user_id is distinct from old.user_id or new.revision is distinct from old.revision + 1 then
      raise exception 'Inventory revision conflict' using errcode = '40001';
    end if;
  elsif new.revision is distinct from 0 then
    raise exception 'Invalid initial inventory revision' using errcode = '23514';
  end if;
  new.updated_at := statement_timestamp();

  if jsonb_typeof(new.items) is distinct from 'array' or jsonb_array_length(new.items) > 500
     or octet_length(new.items::text) > 524288 then
    raise exception 'Invalid inventory size' using errcode = '23514';
  end if;
  for item in select value from jsonb_array_elements(new.items) loop
    if (
      jsonb_typeof(item) = 'object'
      and item ?& array['id','name','ingredientId','quantity','expiresOn']
      and item - array['id','name','ingredientId','quantity','expiresOn'] = '{}'::jsonb
      and jsonb_typeof(item->'id') = 'string' and length(btrim(item->>'id')) between 1 and 128
      and not ((item->>'id') = any(ids))
      and jsonb_typeof(item->'name') = 'string' and length(item->>'name') between 1 and 120
      and (item->>'name') ~ '[^[:space:]]'
      and jsonb_typeof(item->'ingredientId') = 'string'
      and ((item->>'ingredientId') in (
        'catalog:egg','catalog:tofu','catalog:green_onion','catalog:potato','catalog:tomato',
        'catalog:onion','catalog:red_onion','catalog:mushroom','catalog:zucchini','catalog:cabbage',
        'catalog:cooked_rice','catalog:carrot','catalog:cucumber','catalog:broccoli','catalog:garlic',
        'catalog:milk','catalog:chicken','catalog:water','catalog:salt','catalog:cooking_oil'
      ) or (item->>'ingredientId') ~ '^custom:([0-9a-f]{4}){1,240}$')
      and (item->'expiresOn' = 'null'::jsonb or (
        jsonb_typeof(item->'expiresOn') = 'string'
        and (item->>'expiresOn') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
        and to_char((item->>'expiresOn')::date,'YYYY-MM-DD') = item->>'expiresOn'))
    ) is not true then
      raise exception 'Invalid inventory item' using errcode = '23514';
    end if;
    ids := array_append(ids, item->>'id');
    q := item->'quantity';
    if (
      jsonb_typeof(q) = 'object'
      and q ?& array['status','value','unitId','basisId','source']
      and q - array['status','value','unitId','basisId','source','ai'] = '{}'::jsonb
      and q->>'source' in ('manual','legacy','ai')
      and (q->>'source' <> 'ai' or q ? 'ai')
      and (q->'basisId' = 'null'::jsonb or
        (jsonb_typeof(q->'basisId') = 'string' and length(q->>'basisId') between 1 and 128
         and (q->>'basisId') ~ '[^[:space:]]'))
      and (q->>'unitId' in ('count','block','stalk','bag','pack','handful','piece','cup',
            'tablespoon','teaspoon','gram','milliliter')
        or (q->>'status' = 'unknown' and q->'unitId' = 'null'::jsonb and q->'basisId' = 'null'::jsonb))
      and ((q->>'status' = 'unknown' and q->'value' = 'null'::jsonb)
        or (q->>'status' in ('confirmed','estimated') and jsonb_typeof(q->'value') = 'number'
          and (q->>'value')::double precision > 0))
    ) is not true then
      raise exception 'Invalid quantity' using errcode = '23514';
    end if;
    if q ? 'ai' then
      ai := q->'ai';
      if (
        jsonb_typeof(ai) = 'object'
        and ai ?& array['kind','value','unitId','uncertain','overlapping','possibleDuplicate','photoIndices']
        and ai - array['recognizedName','kind','value','unitId','uncertain','overlapping','possibleDuplicate','photoIndices'] = '{}'::jsonb
        and (not (ai ? 'recognizedName') or (jsonb_typeof(ai->'recognizedName') = 'string'
          and (ai->>'recognizedName') collate "C" ~ '^[가-힣][가-힣[:space:]·()-]{0,39}$'))
        and jsonb_typeof(ai->'uncertain') = 'boolean'
        and jsonb_typeof(ai->'overlapping') = 'boolean'
        and jsonb_typeof(ai->'possibleDuplicate') = 'boolean'
        and jsonb_typeof(ai->'photoIndices') = 'array'
        and jsonb_array_length(ai->'photoIndices') between 1 and 4
        and ai->'photoIndices' <@ '[0,1,2,3]'::jsonb
        and (select count(distinct value) from jsonb_array_elements(ai->'photoIndices')) = jsonb_array_length(ai->'photoIndices')
        and ((ai->>'kind' = 'unknown' and ai->'value' = 'null'::jsonb and ai->'unitId' = 'null'::jsonb)
          or (ai->>'kind' in ('visible_count','estimated_count') and ai->>'unitId' in ('count','stalk')
            and jsonb_typeof(ai->'value') = 'number' and (ai->>'value')::numeric between 1 and 100
            and trunc((ai->>'value')::numeric) = (ai->>'value')::numeric))
      ) is not true then
        raise exception 'Invalid recognition evidence' using errcode = '23514';
      end if;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function fridge_private.guard_inventory() from public, anon, authenticated;
create trigger guard_inventory before insert or update on public.inventories
  for each row execute function fridge_private.guard_inventory();

commit;
