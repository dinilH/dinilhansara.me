export const publicPages = new Set(['/', '/about', '/works']);
const fields = ['source', 'medium', 'campaign', 'term', 'content'];
const lifetime = 30 * 60 * 1000;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Pure attribution logic. Storage access stays in the tracker and can fail safely.
export function nextSession({previous, path, search, referrer, hostname, now, newId}) {
  const params = new URLSearchParams(search);
  const campaign = Object.fromEntries(fields.map(field => [field, (params.get('utm_' + field) || '').trim().slice(0,128)]));
  const valid = previous && uuid.test(previous.sessionId) && publicPages.has(previous.landingPage) &&
    Number.isFinite(previous.lastSeen) && now >= previous.lastSeen && now - previous.lastSeen < lifetime &&
    fields.every(field => typeof previous[field] === 'string' && previous[field].length <= 128) &&
    typeof previous.referrer === 'string';
  const tagged = fields.some(field => campaign[field]);
  const changed = tagged && fields.some(field => previous?.[field] !== campaign[field]);
  if (valid && !changed) return {...previous, lastSeen: now};
  let externalReferrer = '';
  try {
    const url = new URL(referrer);
    if (['https:', 'http:'].includes(url.protocol) &&
      !['dinilhansara.me','www.dinilhansara.me',hostname].includes(url.hostname)) externalReferrer = url.origin;
  } catch {}
  return {sessionId:newId(), landingPage:path, ...campaign, referrer:externalReferrer, lastSeen:now};
}
