begin;
-- Optional online beta tools. Apply to the verified development project before enabling flags.
create table public.beta_usage(owner_id uuid not null references auth.users(id) on delete cascade,day date not null,feature text not null,uses integer not null default 0,primary key(owner_id,day,feature));
alter table public.beta_usage enable row level security;
revoke all on public.beta_usage from public,anon,authenticated;
create function public.reserve_beta_usage(feature_name text) returns boolean language plpgsql security definer set search_path='' as $$
declare cap integer;used integer;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 cap:=case feature_name when 'ai' then 20 when 'email' then 10 when 'publish' then 30 else 0 end;
 if cap=0 then raise exception 'Unsupported feature'; end if;
 insert into public.beta_usage(owner_id,day,feature) values(auth.uid(),(now() at time zone 'UTC')::date,feature_name) on conflict do nothing;
 select uses into used from public.beta_usage where owner_id=auth.uid() and day=(now() at time zone 'UTC')::date and feature=feature_name for update;
 if used>=cap then return false; end if;
 update public.beta_usage set uses=uses+1 where owner_id=auth.uid() and day=(now() at time zone 'UTC')::date and feature=feature_name;
 return true;
end;$$;
revoke all on function public.reserve_beta_usage(text) from public,anon;
grant execute on function public.reserve_beta_usage(text) to authenticated;

create table public.shared_boards(id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id) on delete cascade,document jsonb not null,revision integer not null default 1,invite_token uuid unique,updated_at timestamptz not null default now(),check(octet_length(document::text)<=1500000));
create table public.shared_board_members(board_id uuid not null references public.shared_boards(id) on delete cascade,user_id uuid not null references auth.users(id) on delete cascade,primary key(board_id,user_id));
alter table public.shared_boards enable row level security;
alter table public.shared_board_members enable row level security;
revoke all on public.shared_boards,public.shared_board_members from public,anon,authenticated;
create function public.can_access_shared_board(board_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from public.shared_boards b where b.id=board_id and (b.owner_id=auth.uid() or exists(select 1 from public.shared_board_members m where m.board_id=b.id and m.user_id=auth.uid())));
$$;
revoke all on function public.can_access_shared_board(uuid) from public,anon;
grant execute on function public.can_access_shared_board(uuid) to authenticated;
-- Tokens are never exposed through a table select, including to existing members.
grant select(id,owner_id,document,revision,updated_at) on public.shared_boards to authenticated;
create policy shared_board_read on public.shared_boards for select to authenticated using(public.can_access_shared_board(id));
create function public.valid_shared_board_payload(p jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare n jsonb;l jsonb;ids text[]:=array[]::text[];link_ids text[]:=array[]::text[];pairs text[]:=array[]::text[];w numeric;h numeric;x numeric;y numeric;
begin
 if p is null or octet_length(p::text)>1500000 or jsonb_typeof(p->'name') is distinct from 'string' or length(trim(p->>'name'))<1 or length(p->>'name')>100 or jsonb_typeof(p->'id') is distinct from 'string' or (p->>'id') is null or (p->>'id') !~ '^[a-zA-Z0-9-]{1,80}$' or jsonb_typeof(p->'nodes') is distinct from 'array' or jsonb_typeof(p->'links') is distinct from 'array' then return false; end if;
 if jsonb_array_length(p->'nodes')>200 or jsonb_array_length(p->'links')>300 then return false; end if;
 for n in select value from jsonb_array_elements(p->'nodes') loop
  if jsonb_typeof(n->'id') is distinct from 'string' or (n->>'id') is null or (n->>'id') !~ '^[a-zA-Z0-9-]{1,80}$' or n->>'id'=any(ids) or coalesce(n->>'type','') not in ('sticky','card','ellipse') or coalesce(n->>'color','') not in ('#fff0a6','#f5c9dd','#d9cef9','#c8ede6','#d8ecb6','#ffffff') or jsonb_typeof(n->'text') is distinct from 'string' or length(n->>'text')>2000 then return false; end if;
  if jsonb_typeof(n->'width') is distinct from 'number' or jsonb_typeof(n->'height') is distinct from 'number' or jsonb_typeof(n->'x') is distinct from 'number' or jsonb_typeof(n->'y') is distinct from 'number' then return false; end if;
  w:=(n->>'width')::numeric;h:=(n->>'height')::numeric;x:=(n->>'x')::numeric;y:=(n->>'y')::numeric;
  if w<120 or w>600 or h<80 or h>600 or x<0 or y<0 or x+w>8000 or y+h>6000 then return false; end if;
  ids:=array_append(ids,n->>'id');
 end loop;
 for l in select value from jsonb_array_elements(p->'links') loop
  if jsonb_typeof(l->'id') is distinct from 'string' or jsonb_typeof(l->'from') is distinct from 'string' or jsonb_typeof(l->'to') is distinct from 'string' or (l->>'id') is null or (l->>'id') !~ '^[a-zA-Z0-9-]{1,80}$' or l->>'id'=any(link_ids) or not coalesce(l->>'from'=any(ids),false) or not coalesce(l->>'to'=any(ids),false) or l->>'from'=l->>'to' or ((l->>'from')||'|'||(l->>'to'))=any(pairs) then return false; end if;
  link_ids:=array_append(link_ids,l->>'id');pairs:=array_append(pairs,(l->>'from')||'|'||(l->>'to'));
 end loop;
 return true;
exception when others then return false;
end;$$;
revoke all on function public.valid_shared_board_payload(jsonb) from public,anon,authenticated;
create function public.shared_board_action(action_name text,board_id uuid default null,payload jsonb default null,expected_revision integer default null,token uuid default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare b public.shared_boards;uid uuid:=auth.uid();
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if action_name='create' then
  if (select count(*) from public.shared_boards where owner_id=uid)>=20 then raise exception 'Board limit reached'; end if;
  if not public.valid_shared_board_payload(payload) then raise exception 'Invalid board'; end if;
  insert into public.shared_boards(owner_id,document) values(uid,payload) returning * into b;
  return jsonb_build_object('id',b.id,'revision',b.revision);
 end if;
 if action_name='join' then
  if token is null then raise exception 'Invalid invitation'; end if;
  select * into b from public.shared_boards where invite_token=token for update;
  if b.id is null then raise exception 'Invitation unavailable'; end if;
  if b.owner_id<>uid and not exists(select 1 from public.shared_board_members where shared_board_members.board_id=b.id and user_id=uid) then
   if (select count(*) from public.shared_board_members where shared_board_members.board_id=b.id)>=20 then raise exception 'Member limit reached'; end if;
   insert into public.shared_board_members(board_id,user_id) values(b.id,uid);
  end if;
  return jsonb_build_object('id',b.id);
 end if;
 select * into b from public.shared_boards where id=board_id for update;
 if b.id is null or not public.can_access_shared_board(b.id) then raise exception 'Board unavailable'; end if;
 if action_name='save' then
  if expected_revision is null or b.revision<>expected_revision then raise exception 'shared_revision_conflict' using errcode='40001'; end if;
  if not public.valid_shared_board_payload(payload) then raise exception 'Invalid board'; end if;
  update public.shared_boards set document=payload,revision=revision+1,updated_at=now() where id=b.id returning * into b;
  return jsonb_build_object('id',b.id,'revision',b.revision);
 end if;
 if b.owner_id<>uid then raise exception 'Owner permission required'; end if;
 if action_name='invite' then
  update public.shared_boards set invite_token=gen_random_uuid() where id=b.id returning * into b;
  return jsonb_build_object('token',b.invite_token);
 elsif action_name='revoke' then
  update public.shared_boards set invite_token=null where id=b.id;
  delete from public.shared_board_members where shared_board_members.board_id=b.id;
  return jsonb_build_object('ok',true);
 else raise exception 'Unsupported action'; end if;
end;$$;
revoke all on function public.shared_board_action(text,uuid,jsonb,integer,uuid) from public,anon;
grant execute on function public.shared_board_action(text,uuid,jsonb,integer,uuid) to authenticated;

create table public.published_websites(id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id) on delete cascade,source_id text not null,document jsonb not null,updated_at timestamptz not null default now(),unique(owner_id,source_id),check(octet_length(document::text)<=5000000),check((document->>'kind') is not distinct from 'website'));
alter table public.published_websites enable row level security;
revoke all on public.published_websites from public,anon,authenticated;
grant select,insert,update,delete on public.published_websites to authenticated;
create policy published_website_owner on public.published_websites for all to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
-- Only a generated HTML route reads a specific published record. No anonymous listing.
create function public.read_published_website(site_id uuid) returns jsonb language sql stable security definer set search_path='' as $$select document from public.published_websites where id=site_id;$$;
revoke all on function public.read_published_website(uuid) from public;
grant execute on function public.read_published_website(uuid) to anon,authenticated;
commit;
