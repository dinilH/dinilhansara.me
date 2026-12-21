-- Optional read-only inspection for an authorized operator. Not run by this task.
-- No traffic rows, credentials or Auth user records are selected.
select table_name,column_name,data_type,is_nullable,column_default
from information_schema.columns
where table_schema='public' and table_name in ('portfolio_pageviews','portfolio_rate_limits')
order by table_name,ordinal_position;

select tablename,indexname,indexdef from pg_indexes
where schemaname='public' and tablename in ('portfolio_pageviews','portfolio_rate_limits')
order by indexname;

select c.relname,con.conname,pg_get_constraintdef(con.oid) as definition
from pg_constraint con join pg_class c on c.oid=con.conrelid
join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in ('portfolio_pageviews','portfolio_rate_limits');

select c.relname,c.relrowsecurity,c.relacl
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in ('portfolio_pageviews','portfolio_rate_limits');

select schemaname,tablename,policyname,roles,cmd,qual,with_check from pg_policies
where schemaname='public' and tablename in ('portfolio_pageviews','portfolio_rate_limits');

select p.oid::regprocedure as signature,p.prosecdef,p.proconfig,p.proacl,
  pg_get_functiondef(p.oid) as definition
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('portfolio_rate_limit','portfolio_report');
