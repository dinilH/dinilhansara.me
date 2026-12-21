import 'server-only';
import {cookies} from 'next/headers';
import {createClient} from '@supabase/supabase-js';
import {createServerClient} from '@supabase/ssr';
import {createHmac} from 'node:crypto';

export function configured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY &&
    process.env.SUPABASE_SECRET_KEY && process.env.ADMIN_USER_ID &&
    process.env.RATE_LIMIT_SECRET?.length >= 32);
}

export function database() {
  if (!configured()) throw new Error('Analytics is not configured');
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: {persistSession: false, autoRefreshToken: false}
  });
}

export async function authClient() {
  const jar = await cookies();
  return createServerClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: {httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/'},
    cookies: {
      getAll: () => jar.getAll(),
      setAll: values => values.forEach(({name, value, options}) => jar.set(name, value, {
        ...options, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production'
      }))
    }
  });
}

export async function isAdmin(client) {
  const {data, error} = await client.auth.getUser();
  return !error && Boolean(data.user?.email_confirmed_at) && data.user?.id === process.env.ADMIN_USER_ID;
}

export function reply(body, status = 200) {
  return Response.json(body, {status, headers: {'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'}});
}

export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  const expected = process.env.SITE_ORIGIN || 'http://localhost:3000';
  return origin === expected || (process.env.NODE_ENV !== 'production' && origin === new URL(request.url).origin);
}

export async function limited(request, scope, limit, seconds) {
  // Vercel supplies this header. Local development shares a single bucket.
  const address = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const key = createHmac('sha256', process.env.RATE_LIMIT_SECRET)
    .update(scope + ':' + address).digest('hex');
  const {data, error} = await database().rpc('portfolio_rate_limit', {
    p_key: key, p_limit: limit, p_seconds: seconds
  });
  if (error) throw error;
  return !data;
}

export async function readBody(request) {
  if (!request.headers.get('content-type')?.includes('application/json')) throw new Error('Expected JSON');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Missing body');
  let size = 0;
  let text = '';
  const decoder = new TextDecoder();
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4096) {await reader.cancel(); throw new Error('Body too large');}
    text += decoder.decode(value, {stream: true});
  }
  return JSON.parse(text + decoder.decode());
}
