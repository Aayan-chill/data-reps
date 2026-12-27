// Makes and deletes accounts. A username and a password are all we ask for, so no email is needed or sent.
// verify_jwt is off because new visitors have no session yet; 'delete' checks the caller's session itself.
import { createClient } from 'npm:@supabase/supabase-js@2';

const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(Deno.env.get('SUPABASE_URL')!, secret, { auth: { persistSession: false } });
// only our own pages may call this from a browser
const ours = (o: string) => /^https:\/\/([a-z0-9-]+\.)?data-reps\.pages\.dev$/.test(o) ? o : 'https://data-reps.pages.dev';
const base = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Vary': 'Origin', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };

// Is this password in a known leak? Only the first 5 letters of its fingerprint leave this server (haveibeenpwned.com).
async function leaked(password: string) {
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(password)))].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  try {
    const r = await fetch('https://api.pwnedpasswords.com/range/' + h.slice(0, 5), { headers: { 'Add-Padding': 'true' }, signal: AbortSignal.timeout(3000) });
    return r.ok && (await r.text()).split('\n').some((l) => { const [end, n] = l.trim().split(':'); return end === h.slice(5) && +n > 0; });
  } catch { return false; }
}

async function hash(text: string) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret + text));
  return [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  const headers = { ...base, 'Access-Control-Allow-Origin': ours(req.headers.get('origin') ?? '') };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  let body: Record<string, unknown>;
  try { body = JSON.parse((await req.text()).slice(0, 2000)); } catch { return reply(400, { error: 'body' }); }

  if (body?.action === 'signup') {
    const name = String(body.username ?? '').toLowerCase(), password = String(body.password ?? '');
    if (!/^[a-z0-9_]{3,20}$/.test(name)) return reply(400, { error: 'username' });
    if (password.length < 8 || password.length > 72) return reply(400, { error: 'password' });
    const who = await hash((req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()), hour = new Date(Date.now() - 36e5).toISOString();
    const mine = await db.from('signup_hits').select('id', { count: 'exact', head: true }).eq('who', who).gte('at', hour);
    const all = await db.from('signup_hits').select('id', { count: 'exact', head: true }).gte('at', hour);
    if (mine.error || all.error) return reply(503, { error: 'busy' });
    if ((mine.count ?? 0) >= 20 || (all.count ?? 0) >= 300) return reply(429, { error: 'limit' });
    await db.from('signup_hits').insert({ who });
    await db.from('signup_hits').delete().lt('at', new Date(Date.now() - 864e5).toISOString());
    if (password.toLowerCase().includes(name) || await leaked(password)) return reply(400, { error: 'leaked' });
    const { error } = await db.auth.admin.createUser({ email: `${name}@data-reps.invalid`, password, email_confirm: true });
    if (error) return error.code === 'email_exists' ? reply(409, { error: 'taken' }) : error.code === 'weak_password' ? reply(400, { error: 'password' }) : (console.error(error), reply(500, { error: 'failed' }));
    return reply(200, { ok: true });
  }

  if (body?.action === 'delete') {
    const { data, error } = await db.auth.getUser((req.headers.get('authorization') ?? '').replace(/^Bearer /i, ''));
    if (error || !data.user) return reply(401, { error: 'session' });
    const gone = await db.auth.admin.deleteUser(data.user.id);
    return gone.error ? reply(500, { error: 'failed' }) : reply(200, { ok: true });
  }
  return reply(400, { error: 'action' });
});
