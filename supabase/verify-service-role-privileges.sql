-- Read-only metadata query. No visitor rows, Auth users or credentials are selected.
-- Includes MAINTAIN; the database must support this privilege.
with tables(table_name) as (
  values ('portfolio_pageviews'), ('portfolio_rate_limits')
), privileges(privilege,position) as (
  values ('SELECT',1),('INSERT',2),('UPDATE',3),('DELETE',4),
         ('TRUNCATE',5),('REFERENCES',6),('TRIGGER',7),('MAINTAIN',8)
)
select t.table_name, p.privilege,
  has_table_privilege('service_role',format('public.%I',t.table_name),p.privilege) as granted,
  (p.privilege in ('SELECT','INSERT','UPDATE') or
    (t.table_name='portfolio_rate_limits' and p.privilege='DELETE')) as intended,
  has_schema_privilege('service_role','public','USAGE') as schema_usage
from tables t cross join privileges p
order by t.table_name,p.position;
