begin;
create table if not exists public.portfolio_pageviews (
  id uuid primary key,
  session_id uuid not null,
  created_at timestamptz not null default now(),
  path text not null check (path in ('/', '/about', '/works')),
  landing_page text not null check (landing_page in ('/', '/about', '/works')),
  source text not null check (length(source) <= 128),
  medium text not null check (length(medium) <= 128),
  campaign text not null check (length(campaign) <= 128),
  term text not null default '' check (length(term) <= 128),
  content text not null default '' check (length(content) <= 128),
  referrer text not null default '' check (length(referrer) <= 253),
  device text not null check (device in ('mobile','tablet','desktop','unknown'))
);
create index if not exists portfolio_pageviews_date on public.portfolio_pageviews(created_at);
create index if not exists portfolio_pageviews_session on public.portfolio_pageviews(session_id);
alter table public.portfolio_pageviews enable row level security;
revoke all on public.portfolio_pageviews from anon, authenticated;
grant select, insert, update on public.portfolio_pageviews to service_role;

create table if not exists public.portfolio_rate_limits (
  key text primary key, hits integer not null, expires_at timestamptz not null
);
create index if not exists portfolio_rate_limits_expiry on public.portfolio_rate_limits(expires_at);
alter table public.portfolio_rate_limits enable row level security;
revoke all on public.portfolio_rate_limits from anon, authenticated;
grant select, insert, update, delete on public.portfolio_rate_limits to service_role;

create or replace function public.portfolio_rate_limit(p_key text, p_limit integer, p_seconds integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare count_hits integer;
begin
  delete from public.portfolio_rate_limits where expires_at < now();
  insert into public.portfolio_rate_limits(key,hits,expires_at)
  values(p_key,1,now()+make_interval(secs=>p_seconds))
  on conflict(key) do update set hits=public.portfolio_rate_limits.hits+1
  returning hits into count_hits;
  return count_hits <= p_limit;
end;
$$;
revoke all on function public.portfolio_rate_limit(text,integer,integer) from public, anon, authenticated;
grant execute on function public.portfolio_rate_limit(text,integer,integer) to service_role;

create or replace function public.portfolio_report(
  p_start date, p_end date, p_source text default null, p_medium text default null, p_campaign text default null
) returns jsonb language sql stable security invoker set search_path = '' as $$
with filtered as (
  select * from public.portfolio_pageviews
  where created_at >= (p_start::timestamp at time zone 'Asia/Colombo')
    and created_at < ((p_end+1)::timestamp at time zone 'Asia/Colombo')
    and (p_source is null or source=p_source)
    and (p_medium is null or medium=p_medium)
    and (p_campaign is null or campaign=p_campaign)
), daily_counts as (
  select (created_at at time zone 'Asia/Colombo')::date as day,
    count(*) as views, count(distinct session_id) as sessions from filtered group by 1
), daily as (
  select to_char(d.day,'YYYY-MM-DD') as date, coalesce(c.views,0) as views, coalesce(c.sessions,0) as sessions
  from generate_series(p_start::timestamp,p_end::timestamp,interval '1 day') d(day)
  left join daily_counts c on c.day=d.day::date order by d.day
), sources as (
  select source as name, count(*) as views, count(distinct session_id) as sessions
  from filtered group by source order by views desc, source limit 50
), campaigns as (
  select source,medium,campaign,term,content,count(*) as views,count(distinct session_id) as sessions
  from filtered group by source,medium,campaign,term,content order by views desc,source,medium,campaign limit 100
), pages as (
  select path as name,count(*) as views,count(distinct session_id) as sessions
  from filtered group by path order by views desc
), landings as (
  select landing_page as name,count(distinct session_id) as sessions
  from filtered group by landing_page order by sessions desc
), referrers as (
  select coalesce(nullif(referrer,''),'Direct / unavailable') as name,count(*) as views,count(distinct session_id) as sessions
  from filtered group by referrer order by views desc limit 50
), devices as (
  select device as name,count(*) as views,count(distinct session_id) as sessions
  from filtered group by device order by views desc
)
select jsonb_build_object(
  'views',(select count(*) from filtered),
  'sessions',(select count(distinct session_id) from filtered),
  'daily',coalesce((select jsonb_agg(daily) from daily),'[]'::jsonb),
  'sources',coalesce((select jsonb_agg(sources) from sources),'[]'::jsonb),
  'campaigns',coalesce((select jsonb_agg(campaigns) from campaigns),'[]'::jsonb),
  'pages',coalesce((select jsonb_agg(pages) from pages),'[]'::jsonb),
  'landings',coalesce((select jsonb_agg(landings) from landings),'[]'::jsonb),
  'referrers',coalesce((select jsonb_agg(referrers) from referrers),'[]'::jsonb),
  'devices',coalesce((select jsonb_agg(devices) from devices),'[]'::jsonb)
);
$$;
revoke all on function public.portfolio_report(date,date,text,text,text) from public, anon, authenticated;
grant execute on function public.portfolio_report(date,date,text,text,text) to service_role;
commit;
