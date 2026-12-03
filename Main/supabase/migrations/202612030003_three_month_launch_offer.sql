-- Keep existing one-year awards; new launch gifts last three calendar months.
begin;
do $$
declare constraint_name text;
begin
 select conname into constraint_name from pg_constraint
 where conrelid='public.account_memberships'::regclass and contype='c'
   and pg_get_constraintdef(oid) like '%founder_ends_at%founder_started_at%';
 if constraint_name is null then raise exception 'Founder grant constraint not found'; end if;
 execute format('alter table public.account_memberships drop constraint %I',constraint_name);
end;$$;
alter table public.account_memberships add constraint account_memberships_founder_duration_check
 check ((founder_number is null and founder_started_at is null and founder_ends_at is null)
  or (founder_number is not null and founder_started_at is not null and founder_ends_at is not null
   and founder_ends_at in (founder_started_at + interval '1 year', founder_started_at + interval '3 months')));
create or replace function public.ensure_membership(target uuid) returns void language plpgsql security definer set search_path='' as $$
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
  update public.account_memberships set founder_number=seat,founder_started_at=started,founder_ends_at=started+interval '3 months' where user_id=target;
 end if;
end;$$;
commit;
