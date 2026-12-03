begin;
create table public.billing_reminders (
 subscription_id text not null,
 renewal_at timestamptz not null,
 claimed_at timestamptz not null default now(),
 sent_at timestamptz,
 primary key(subscription_id, renewal_at)
);
alter table public.billing_reminders enable row level security;
alter table public.billing_reminders force row level security;
revoke all on public.billing_reminders from public, anon, authenticated;
create function public.claim_billing_reminder(subscription text, renewal timestamptz) returns boolean
language plpgsql security definer set search_path='' as $$
declare claimed integer;
begin
 insert into public.billing_reminders(subscription_id,renewal_at) values(subscription,renewal)
 on conflict(subscription_id,renewal_at) do update set claimed_at=now()
 where billing_reminders.sent_at is null and billing_reminders.claimed_at < now()-interval '15 minutes'
   and billing_reminders.claimed_at > now()-interval '23 hours';
 get diagnostics claimed=row_count; return claimed=1;
end;$$;
create function public.finish_billing_reminder(subscription text, renewal timestamptz, delivered boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if delivered then update public.billing_reminders set sent_at=now() where subscription_id=subscription and renewal_at=renewal;
 else delete from public.billing_reminders where subscription_id=subscription and renewal_at=renewal and sent_at is null; end if;
end;$$;
revoke all on function public.claim_billing_reminder(text,timestamptz),public.finish_billing_reminder(text,timestamptz,boolean) from public,anon,authenticated;
grant execute on function public.claim_billing_reminder(text,timestamptz),public.finish_billing_reminder(text,timestamptz,boolean) to service_role;
commit;
