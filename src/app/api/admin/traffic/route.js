import {authClient, configured, database, isAdmin, reply} from '../../../../lib/admin-server';

export async function GET(request) {
  if (!configured()) return reply({error:'Analytics setup is incomplete.'},503);
  try {
    if (!(await isAdmin(await authClient()))) return reply({error:'Please sign in.'},401);
    const params = new URL(request.url).searchParams;
    const start = params.get('start');
    const end = params.get('end');
    const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
    if (!validDate(start) || !validDate(end) || end < start || (Date.parse(end)-Date.parse(start))/86400000 > 365) {
      return reply({error:'Choose a valid date range of up to 366 days.'},400);
    }
    const filters = ['source','medium','campaign'].map(key => params.get(key)?.trim() || null);
    if (filters.some(value => value && value.length > 128)) return reply({error:'Filter is too long.'},400);
    const {data, error} = await database().rpc('portfolio_report', {
      p_start:start, p_end:end, p_source:filters[0], p_medium:filters[1], p_campaign:filters[2]
    });
    if (error) throw error;
    return reply(data);
  } catch {return reply({error:'Report unavailable. Check the server configuration and database functions.'},503);}
}
