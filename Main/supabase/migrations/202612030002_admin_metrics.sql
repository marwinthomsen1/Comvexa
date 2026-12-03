begin;
create table public.admin_page_views (day date primary key, views bigint not null default 0);
create table public.admin_activity (user_id uuid primary key references auth.users(id) on delete cascade, last_seen timestamptz not null default now());
create table public.admin_email_events (request_id uuid primary key, admin_id uuid not null, recipient_id uuid not null, fingerprint text not null, status text not null default 'pending', created_at timestamptz not null default now());
alter table public.admin_page_views enable row level security;
alter table public.admin_page_views force row level security;
alter table public.admin_activity enable row level security;
alter table public.admin_activity force row level security;
alter table public.admin_email_events enable row level security;
alter table public.admin_email_events force row level security;
revoke all on public.admin_page_views,public.admin_activity,public.admin_email_events from public,anon,authenticated;
grant select,insert,update on public.admin_page_views,public.admin_activity,public.admin_email_events to service_role;
create function public.record_public_page_view() returns void language sql security definer set search_path='' as $$
 insert into public.admin_page_views(day,views) values((now() at time zone 'UTC')::date,1)
 on conflict(day) do update set views=public.admin_page_views.views+1;
$$;
revoke all on function public.record_public_page_view() from public,anon,authenticated;
grant execute on function public.record_public_page_view() to service_role;
commit;
