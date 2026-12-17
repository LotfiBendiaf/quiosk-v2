// Run only against an explicitly selected local development origin and database.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';

const origin = process.env.BETTER_AUTH_URL;
assert.equal(origin, 'http://localhost:3000');
assert.equal(process.env.AUTH_DEV_MAILBOX, '1');
const email = `auth-test-${randomBytes(8).toString('hex')}@example.test`;
const password = `Test-${randomBytes(16).toString('hex')}!`;
let cookie = '';
async function post(path, body) {
  const response = await fetch(`${origin}/api/auth/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin, cookie },
    body: JSON.stringify(body),
    redirect: 'manual',
  });
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  return { response, data: await response.json().catch(() => ({})) };
}
async function inbox(subject) {
  const lines = (await readFile('.auth-dev-mailbox/messages.jsonl', 'utf8'))
    .trim()
    .split('\n')
    .map(JSON.parse);
  const entry = lines.findLast(
    (item) => item.to === email && item.subject.includes(subject),
  );
  assert.ok(entry, `Missing local ${subject} email`);
  return entry.url;
}

assert.equal(
  (await post('sign-up/email', { name: 'Integration Reader', email, password }))
    .response.status,
  200,
);
assert.equal(
  (await post('sign-in/email', { email, password })).response.status,
  403,
);
const verification = await inbox('Vérifiez');
assert.equal(new URL(verification).origin, origin);
assert.ok((await fetch(verification, { redirect: 'manual' })).status < 400);
assert.equal(
  (await post('sign-in/email', { email, password })).response.status,
  200,
);
let session = await fetch(`${origin}/api/auth/get-session`, {
  headers: { cookie },
}).then((r) => r.json());
assert.equal(session.user.email, email);
assert.equal(session.user.role, undefined); // Internal authorization field stays server-side.
assert.ok(!JSON.stringify(session).includes(password));
assert.ok(!('password' in session.user));
assert.equal(
  (await fetch(`${origin}/salon`, { headers: { cookie } })).status,
  200,
);
assert.ok((await fetch(`${origin}/salon`)).status < 400); // PPR may stream a redirect inside a 200 shell.
assert.equal(
  (await post('update-user', { name: 'Updated Reader' })).response.status,
  200,
);
session = await fetch(`${origin}/api/auth/get-session`, {
  headers: { cookie },
}).then((r) => r.json());
assert.equal(session.user.name, 'Updated Reader');
assert.equal(
  (
    await post('request-password-reset', {
      email,
      redirectTo: '/reinitialiser-mot-de-passe',
    })
  ).response.status,
  200,
);
const reset = await inbox('Réinitialiser');
const resetRedirect = await fetch(reset, { redirect: 'manual' });
assert.ok(resetRedirect.status >= 300 && resetRedirect.status < 400);
const resetToken = new URL(
  resetRedirect.headers.get('location'),
  origin,
).searchParams.get('token');
assert.ok(resetToken);
assert.equal(
  (
    await post('reset-password', {
      token: resetToken,
      newPassword: `${password}New`,
    })
  ).response.status,
  200,
);
assert.equal((await post('sign-out', {})).response.status, 200);
assert.equal(
  await fetch(`${origin}/api/auth/get-session`, {
    headers: { cookie: 'better-auth.session_token=invalid' },
  }).then((r) => r.json()),
  null,
);
assert.equal(
  (await post('sign-in/email', { email, password: `${password}New` })).response
    .status,
  200,
);
console.log('Authentication integration passed:', email);
