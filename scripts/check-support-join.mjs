// Checks the optional support-server question after login: members do not see it, the first login does not request `guilds.join`, and a yes
// requests that permission only on the follow-up authorization.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { loginScope, safeLoginReturnTo } from '../src/utils/dashLogin.mjs';

assert.equal(loginScope(false), 'identify guilds email', 'the normal login asks who you are, your servers and your email (to offer it as the contact email)');
assert.equal(loginScope(true), 'identify guilds email guilds.join', 'a yes adds the permission to join');

assert.equal(safeLoginReturnTo('/es/dash/me'), '/es/dash/me');
assert.equal(safeLoginReturnTo('/feedback/new'), '/feedback/new');
assert.equal(safeLoginReturnTo('//outside.example'), '/dash/me', 'the optional return path cannot leave the site');

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const login = read('src/pages/dash/login.ts');
assert.match(login, /support === 'after'/, 'the question is rendered only after login');
assert.match(login, /getDashboardSession/, 'the support question requires an authenticated session');
assert.match(login, /joinSupport: true/, 'only a yes requests the permission to join');
assert.match(login, /petto_join_support/, 'a short cookie carries the yes to the callback');
const callback = read('src/pages/dash/callback.ts');
assert.match(callback, /petto_join_support[\s\S]*guilds\.join[\s\S]*callPettoSupportJoin/, 'the callback joins only with the cookie and the permission Discord gave');
assert.match(callback, /callPettoSupportJoin\([^)]*\)\.catch/, 'a failed join never fails the login');
assert.match(callback, /isSupportServerMember[\s\S]*support=after/, 'the callback checks membership before displaying the question');
for (const file of ['src/i18n/dash-es.ts', 'src/i18n/dash-pt.ts']) {
  const text = read(file);
  for (const key of ['Join the support server?', 'Yes, add me', 'No, thanks']) assert.ok(text.includes(`"${key}":`), `${file} translates "${key}"`);
}
console.log('check-support-join: the question, the permission only after a yes, and the callback.');
