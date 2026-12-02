-- Apply only to the verified Comvexa project. Paid fields are server controlled.
begin;
create table public.launch_offer (
 id boolean primary key default true check(id), claimed integer not null default 0 check(claimed between 0 and 1000), enabled boolean not null default true
);
insert into public.launch_offer(id) values(true);
create table public.account_memberships (
 user_id uuid primary key references auth.users(id) on delete cascade,
 selected_plan text not null default 'free' check(selected_plan in ('free','plus','studio')),
 billing_interval text not null default 'monthly' check(billing_interval in ('monthly','yearly')),
 founder_number integer unique check(founder_number between 1 and 1000), founder_started_at timestamptz, founder_ends_at timestamptz,
 paid_plan text check(paid_plan in ('plus','studio')), paid_until timestamptz,
 subscription_id text unique, customer_id text, subscription_status text,
 last_billing_event_at timestamptz, created_at timestamptz not null default now(),
 check((founder_number is null and founder_started_at is null and founder_ends_at is null) or (founder_number is not null and founder_ends_at=founder_started_at+interval '1 year'))
);
-- Keep grant records even if an account is deleted; seats are never recycled.
create table public.founder_grants (seat integer primary key check(seat between 1 and 1000), user_id uuid unique not null, granted_at timestamptz not null default now());
create table public.billing_events (event_id text primary key, subscription_id text not null, occurred_at timestamptz not null, recorded_at timestamptz not null default now());
create table public.billing_checkouts (transaction_id text primary key, user_id uuid not null references auth.users(id) on delete cascade, plan text not null check(plan in ('plus','studio')), billing_interval text not null check(billing_interval in ('monthly','yearly')), created_at timestamptz not null default now());
create table public.billing_subscription_links(subscription_id text primary key,user_id uuid not null references auth.users(id) on delete cascade,transaction_id text not null references public.billing_checkouts(transaction_id),created_at timestamptz not null default now());
alter table public.billing_subscription_links enable row level security;alter table public.billing_subscription_links force row level security;
revoke all on public.billing_subscription_links from anon,authenticated;
grant select on public.billing_subscription_links to service_role;
alter table public.launch_offer enable row level security;alter table public.launch_offer force row level security;
alter table public.account_memberships enable row level security;alter table public.account_memberships force row level security;
alter table public.founder_grants enable row level security;alter table public.founder_grants force row level security;
alter table public.billing_events enable row level security;alter table public.billing_events force row level security;
alter table public.billing_checkouts enable row level security;alter table public.billing_checkouts force row level security;
revoke all on public.launch_offer,public.account_memberships,public.founder_grants,public.billing_events,public.billing_checkouts from anon,authenticated;
grant select on public.account_memberships to authenticated;
create policy membership_read on public.account_memberships for select to authenticated using(user_id=(select auth.uid()));
create function public.launch_offer_status() returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('enabled',enabled,'claimed',claimed,'remaining',1000-claimed,'limit',1000) from public.launch_offer where id=true;
$$;
create function public.ensure_membership(target uuid) returns void language plpgsql security definer set search_path='' as $$
declare chosen text; cycle text; confirmed boolean; available boolean; seat integer; started timestamptz;
begin
 select coalesce(raw_user_meta_data->>'selected_plan','free'),coalesce(raw_user_meta_data->>'billing_interval','monthly'),email_confirmed_at is not null into chosen,cycle,confirmed from auth.users where id=target;
 if not found then raise exception 'account_missing';end if;
 if chosen not in ('free','plus','studio') then chosen:='free';end if;
 if cycle not in ('monthly','yearly') then cycle:='monthly';end if;
 insert into public.account_memberships(user_id,selected_plan,billing_interval) values(target,chosen,cycle) on conflict(user_id) do nothing;
 -- Serialize every claimant through a single locked row, including duplicate calls.
 select enabled,claimed into available,seat from public.launch_offer where id=true for update;
 if confirmed and available and seat<1000 and not exists(select 1 from public.founder_grants where user_id=target) then
  -- Existing paid customers are also eligible; the gift itself never creates a subscription.
  seat:=seat+1;started:=clock_timestamp();
  insert into public.founder_grants(seat,user_id,granted_at) values(seat,target,started);
  update public.launch_offer set claimed=seat where id=true;
  update public.account_memberships set founder_number=seat,founder_started_at=started,founder_ends_at=started+interval '1 year' where user_id=target;
 end if;
end;$$;
revoke all on function public.ensure_membership(uuid) from public,anon,authenticated;
create function public.membership_on_auth() returns trigger language plpgsql security definer set search_path='' as $$begin perform public.ensure_membership(new.id);return new;end;$$;
revoke all on function public.membership_on_auth() from public,anon,authenticated;
create trigger membership_new_account after insert on auth.users for each row execute function public.membership_on_auth();
create trigger membership_confirmed_account after update of email_confirmed_at on auth.users for each row when(old.email_confirmed_at is null and new.email_confirmed_at is not null) execute function public.membership_on_auth();
create function public.my_membership() returns jsonb language plpgsql security definer set search_path='' as $$declare result jsonb;begin
 if auth.uid() is null then raise exception 'sign_in_required';end if;
 perform public.ensure_membership(auth.uid());select to_jsonb(m) into result from public.account_memberships m where user_id=auth.uid();return result;
end;$$;
create function public.choose_membership(chosen_plan text,chosen_interval text) returns jsonb language plpgsql security definer set search_path='' as $$begin
 if auth.uid() is null then raise exception 'sign_in_required';end if;
 if chosen_plan not in ('free','plus','studio') or chosen_interval not in ('monthly','yearly') or chosen_plan is null or chosen_interval is null then raise exception 'invalid_package';end if;
 perform public.ensure_membership(auth.uid());update public.account_memberships set selected_plan=chosen_plan,billing_interval=chosen_interval where user_id=auth.uid();return public.my_membership();
end;$$;
create function public.has_plan_feature(feature_name text) returns boolean language plpgsql security definer set search_path='' as $$declare m public.account_memberships;rank integer:=0;required integer;begin
 if auth.uid() is null then return false;end if;
 select * into m from public.account_memberships where user_id=auth.uid();
 if m.founder_ends_at>now() then rank:=2;elsif m.subscription_status in ('active','trialing') and m.paid_until>now() then rank:=case m.paid_plan when 'studio' then 2 when 'plus' then 1 else 0 end;end if;
 required:=case when feature_name in ('ai','sharing','publishing','email') then 2 when feature_name in ('brands','bulk','background','resize','fileImport','powerpoint','videoHD') then 1 else 99 end;
 return rank>=required;
end;$$;
revoke all on function public.launch_offer_status(),public.my_membership(),public.choose_membership(text,text),public.has_plan_feature(text) from public;
grant execute on function public.launch_offer_status() to anon,authenticated;
grant execute on function public.my_membership(),public.choose_membership(text,text),public.has_plan_feature(text) to authenticated;
-- Webhook and checkout records can only be written by server-held secret credentials.
grant select,insert,update on public.billing_checkouts to service_role;
grant select on public.account_memberships to service_role;
create function public.apply_subscription_event(event_key text,event_time timestamptz,owner uuid,subscription text,customer text,plan_name text,interval_name text,state text,valid_until timestamptz,transaction_key text) returns boolean language plpgsql security definer set search_path='' as $$
declare previous public.account_memberships; inserted integer;
begin
 if event_key is null or event_time is null or owner is null or subscription is null or customer is null or plan_name is null or interval_name is null or state is null then raise exception 'invalid_billing_event';end if;
 if event_key !~ '^evt_[a-z0-9]+$' or subscription !~ '^sub_[a-z0-9]+$' or customer !~ '^ctm_[a-z0-9]+$' or plan_name not in ('plus','studio') or interval_name not in ('monthly','yearly') or state not in ('active','trialing','past_due','paused','canceled') then raise exception 'invalid_billing_event';end if;
 if state in ('active','trialing') and valid_until is null then raise exception 'missing_billing_period';end if;
 if exists(select 1 from public.billing_events where event_id=event_key) then return false;end if;
 -- Account linkage must originate in a checkout created by our authenticated server.
 select * into previous from public.account_memberships where user_id=owner for update;
 if not found then raise exception 'account_missing';end if;
 if previous.subscription_id is distinct from subscription and exists(select 1 from public.billing_subscription_links where subscription_id=subscription and user_id=owner) then
  insert into public.billing_events(event_id,subscription_id,occurred_at) values(event_key,subscription,event_time) on conflict do nothing;return false;
 end if;
 if previous.subscription_id is distinct from subscription and not exists(select 1 from public.billing_checkouts where transaction_id=transaction_key and user_id=owner and plan=plan_name and billing_interval=interval_name) then raise exception 'unrecognized_checkout';end if;
 if previous.subscription_id is not null and previous.subscription_id<>subscription and previous.subscription_status in ('active','trialing','past_due','paused') then raise exception 'existing_subscription';end if;
 insert into public.billing_events(event_id,subscription_id,occurred_at) values(event_key,subscription,event_time) on conflict do nothing;get diagnostics inserted=row_count;if inserted=0 then return false;end if;
 if previous.last_billing_event_at is not null and event_time<=previous.last_billing_event_at then return false;end if;
 if not exists(select 1 from public.billing_subscription_links where subscription_id=subscription) then insert into public.billing_subscription_links(subscription_id,user_id,transaction_id) values(subscription,owner,transaction_key);end if;
 update public.account_memberships set paid_plan=plan_name,selected_plan=plan_name,billing_interval=interval_name,subscription_id=subscription,customer_id=customer,subscription_status=state,paid_until=valid_until,last_billing_event_at=event_time where user_id=owner;
 return true;
end;$$;
revoke all on function public.apply_subscription_event(text,timestamptz,uuid,text,text,text,text,text,timestamptz,text) from public,anon,authenticated;
grant execute on function public.apply_subscription_event(text,timestamptz,uuid,text,text,text,text,text,timestamptz,text) to service_role;
do $guards$
begin
 if to_regprocedure('public.reserve_beta_usage(text)') is not null then
  alter function public.reserve_beta_usage(text) rename to reserve_beta_usage_internal;
  revoke all on function public.reserve_beta_usage_internal(text) from public,anon,authenticated;
  execute $function$create function public.reserve_beta_usage(feature_name text) returns boolean language plpgsql security definer set search_path='' as $body$begin
   if not public.has_plan_feature(case feature_name when 'publish' then 'publishing' else feature_name end) then raise exception 'package_upgrade_required';end if;
   return public.reserve_beta_usage_internal(feature_name);
  end;$body$$function$;
  revoke all on function public.reserve_beta_usage(text) from public,anon;
  grant execute on function public.reserve_beta_usage(text) to authenticated;
 end if;
 if to_regprocedure('public.shared_board_action(text,uuid,jsonb,integer,uuid)') is not null then
  alter function public.shared_board_action(text,uuid,jsonb,integer,uuid) rename to shared_board_action_internal;
  revoke all on function public.shared_board_action_internal(text,uuid,jsonb,integer,uuid) from public,anon,authenticated;
  execute $function$create function public.shared_board_action(action_name text,board_id uuid default null,payload jsonb default null,expected_revision integer default null,token uuid default null) returns jsonb language plpgsql security definer set search_path='' as $body$begin
   if action_name<>'revoke' and not public.has_plan_feature('sharing') then raise exception 'package_upgrade_required';end if;
   return public.shared_board_action_internal(action_name,board_id,payload,expected_revision,token);
  end;$body$$function$;
  revoke all on function public.shared_board_action(text,uuid,jsonb,integer,uuid) from public,anon;
  grant execute on function public.shared_board_action(text,uuid,jsonb,integer,uuid) to authenticated;
 end if;
 if to_regclass('public.published_websites') is not null then
  create policy publishing_package_insert on public.published_websites as restrictive for insert to authenticated with check(public.has_plan_feature('publishing'));
  create policy publishing_package_update on public.published_websites as restrictive for update to authenticated using(public.has_plan_feature('publishing')) with check(public.has_plan_feature('publishing'));
 end if;
end;$guards$;
commit;
