import {configured, database, limited, readBody, reply, sameOrigin} from '../../../lib/admin-server';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const paths = new Set(['/', '/about', '/works']);
const clean = value => typeof value === 'string' ? value.trim().replace(/[\u0000-\u001f]/g, '').slice(0, 128) : '';

export async function POST(request) {
  if (!sameOrigin(request)) return reply({error: 'Request origin rejected.'}, 403);
  if (!configured()) return reply({error: 'Analytics is not configured.'}, 503);
  if (request.headers.get('dnt') === '1' || request.headers.get('sec-gpc') === '1') return new Response(null, {status:204});
  let body;
  try {body = await readBody(request);} catch {return reply({error:'Invalid event.'}, 400);}
  if (!body || !uuid.test(body.eventId) || !uuid.test(body.sessionId) ||
      !paths.has(body.path) || !paths.has(body.landingPage)) return reply({error:'Invalid event.'},400);
  try {
    if (await limited(request, 'traffic', 120, 60)) return reply({error:'Rate limit exceeded.'},429);
    let referrer = '';
    try {
      const url = new URL(body.referrer);
      if (['https:', 'http:'].includes(url.protocol)) referrer = url.hostname.slice(0,253);
    } catch {}
    const {error} = await database().from('portfolio_pageviews').upsert({
      id: body.eventId, session_id: body.sessionId, path: body.path, landing_page: body.landingPage,
      source: clean(body.source) || (referrer ? 'referral' : 'direct'),
      medium: clean(body.medium) || '(none)', campaign: clean(body.campaign) || '(none)',
      term: clean(body.term), content: clean(body.content), referrer,
      device: ['mobile','tablet','desktop'].includes(body.device) ? body.device : 'unknown'
    }, {onConflict:'id', ignoreDuplicates:true});
    if (error) throw error;
    return new Response(null,{status:204});
  } catch {return reply({error:'Unable to record event.'},503);}
}
