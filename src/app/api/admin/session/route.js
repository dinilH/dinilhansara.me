import {authClient, configured, isAdmin, limited, readBody, reply, sameOrigin} from '../../../../lib/admin-server';

const setupError = 'Admin environment configuration is incomplete. Check the server environment variables and restart or redeploy the application.';

export async function GET() {
  if (!configured()) return reply({error: setupError}, 503);
  try {
    return reply({authenticated: await isAdmin(await authClient())});
  } catch {
    return reply({error: 'Unable to verify your session. Please try again.'}, 503);
  }
}

export async function POST(request) {
  if (!sameOrigin(request)) return reply({error: 'Request origin rejected.'}, 403);
  if (!configured()) return reply({error: setupError}, 503);
  let body;
  try {body = await readBody(request);} catch {return reply({error: 'Invalid login request.'}, 400);}
  if (typeof body?.email !== 'string' || body.email.length > 254 ||
      typeof body.password !== 'string' || body.password.length > 1024) return reply({error: 'Enter your email and password.'}, 400);
  try {
    if (await limited(request, 'login', 10, 900)) return reply({error: 'Too many login attempts. Try again in 15 minutes.'}, 429);
    const client = await authClient();
    const {error} = await client.auth.signInWithPassword({email: body.email.trim(), password: body.password});
    if (error || !(await isAdmin(client))) {
      await client.auth.signOut({scope: 'local'});
      return reply({error: 'Unable to sign in with these credentials.'}, 401);
    }
    return reply({authenticated: true});
  } catch {
    return reply({error: 'Login is temporarily unavailable. Check the server configuration.'}, 503);
  }
}

export async function DELETE(request) {
  if (!sameOrigin(request)) return reply({error: 'Request origin rejected.'}, 403);
  if (!configured()) return reply({error: setupError}, 503);
  try {
    const {error} = await (await authClient()).auth.signOut({scope: 'local'});
    if (error) throw error;
    return reply({authenticated: false});
  } catch {return reply({error: 'Sign out failed. Please retry.'}, 503);}
}
