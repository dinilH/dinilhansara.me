-- Local follow-up only. Preserves existing tables, rows and function permissions.
-- Review the baseline and remote migration history before any future application.
begin;
create or replace function public.portfolio_rate_limit(p_key text, p_limit integer, p_seconds integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare count_hits integer;
begin
  delete from public.portfolio_rate_limits where expires_at <= now();
  insert into public.portfolio_rate_limits(key,hits,expires_at)
  values(p_key,1,now()+make_interval(secs=>p_seconds))
  on conflict(key) do update set
    hits=case when public.portfolio_rate_limits.expires_at <= now() then 1
      else public.portfolio_rate_limits.hits+1 end,
    expires_at=case when public.portfolio_rate_limits.expires_at <= now()
      then now()+make_interval(secs=>p_seconds) else public.portfolio_rate_limits.expires_at end
  returning hits into count_hits;
  return count_hits <= p_limit;
end;
$$;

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
  from filtered group by source,medium,campaign,term,content order by views desc,source,medium,campaign,term,content limit 100
), pages as (
  select path as name,count(*) as views,count(distinct session_id) as sessions
  from filtered group by path order by views desc
), landings as (
  select landing_page as name,count(distinct session_id) as sessions
  from filtered group by landing_page order by sessions desc
), referrers as (
  select coalesce(nullif(referrer,''),'Direct / unavailable') as name,count(*) as views,count(distinct session_id) as sessions
  from filtered group by referrer order by views desc, referrer limit 50
), devices as (
  select device as name,count(*) as views,count(distinct session_id) as sessions
  from filtered group by device order by views desc
)
select jsonb_build_object(
  'views',(select count(*) from filtered),
  'sessions',(select count(distinct session_id) from filtered),
  'daily',coalesce((select jsonb_agg(daily order by daily.date) from daily),'[]'::jsonb),
  'sources',coalesce((select jsonb_agg(sources order by sources.views desc, sources.name) from sources),'[]'::jsonb),
  'campaigns',coalesce((select jsonb_agg(campaigns order by campaigns.views desc, campaigns.source, campaigns.medium, campaigns.campaign, campaigns.term, campaigns.content) from campaigns),'[]'::jsonb),
  'pages',coalesce((select jsonb_agg(pages order by pages.views desc, pages.name) from pages),'[]'::jsonb),
  'landings',coalesce((select jsonb_agg(landings order by landings.sessions desc, landings.name) from landings),'[]'::jsonb),
  'referrers',coalesce((select jsonb_agg(referrers order by referrers.views desc, referrers.name) from referrers),'[]'::jsonb),
  'devices',coalesce((select jsonb_agg(devices order by devices.views desc, devices.name) from devices),'[]'::jsonb)
);
$$;
commit;
