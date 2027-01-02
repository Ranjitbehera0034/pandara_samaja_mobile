// Real Axios interceptors and member provider, with storage and HTTP kept in memory.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const tick = () => new Promise(resolve => setImmediate(resolve));
const saved = new Map();
const storage = {
  getItem: async key => saved.get(key) ?? null,
  setItem: async (key, value) => saved.set(key, value),
  removeItem: async key => saved.delete(key),
};
let resets = 0, sends = 0, clears = 0, cursor = 0, mounted = false;
const state = [], effects = [], deps = [];
const mocks = {
  axios: require('axios'),
  'react/jsx-runtime': require('react/jsx-runtime'),
  react: {
    createContext: () => ({ Provider: 'Provider' }),
    useState: initial => {
      const i = cursor++;
      if (!mounted) state[i] = initial;
      return [state[i], value => { state[i] = value; }];
    },
    useEffect: (fn, values) => {
      const i = cursor++;
      if (!mounted || values.some((v, j) => deps[i][j] !== v)) effects.push(fn);
      deps[i] = values;
    },
  },
  '../config/constants': { API_URL: 'https://test.invalid', STORAGE_KEYS: {
    PORTAL_TOKEN: 'token', PORTAL_MEMBER: 'member', PORTAL_USER: 'user',
  } },
  '../utils/secureStorage': { storage },
  '../utils/biometricAuth': { clearBiometricLock: async () => { clears++; } },
  '../components/common/FirebaseRecaptcha': { usePhoneVerification: () => ({
    session: { reset: () => { resets++; }, send: async () => { sends++; }, verify: async () => 'proof' },
  }) },
  'expo-device': { isDevice: false },
};
function load(file) {
  const src = readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(src, { compilerOptions: {
    target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS,
    esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX,
  } });
  const exports = {};
  new Function('require', 'exports', 'console', outputText)(
    id => mocks[id] ?? {}, exports, { ...console, warn: () => {} },
  );
  return exports;
}
const api = load('api/client.ts');
mocks['./client'] = mocks['../api/client'] = api;
mocks['../api/members'] = load('api/members.ts');
mocks['../utils/pushNotifications'] = load('utils/pushNotifications.ts');
const { AuthProvider } = load('context/AuthContext.tsx');
const render = () => {
  cursor = 0;
  const auth = AuthProvider({ children: null }).props.value;
  mounted = true;
  effects.splice(0).forEach(run => run());
  return auth;
};

const client = api.default;
let invalid = true, rejectLate, loginToken = 'member-a';
const calls = [];
client.defaults.adapter = async config => {
  const { url, headers } = config;
  calls.push([url, headers.Authorization]);
  if (calls.length > 15) throw new Error('Unexpected request loop');
  if (url === '/late') return new Promise((_, reject) => {
    rejectLate = () => reject({ response: { status: 401 }, config });
  });
  if (url === '/portal/login' && !invalid) return { data: { success: true } };
  if (url === '/portal/login/firebase') {
    return { data: { success: true, member: { name: 'Test' }, token: loginToken } };
  }
  throw { response: { status: 401 }, config };
};
render();
await tick();
const auth = render();
await assert.rejects(auth.requestOtp('test', 'test'));
await tick();
assert.deepEqual(calls, [['/portal/login', undefined]]);
assert.equal(resets, 0);
invalid = false;
await auth.requestOtp('test', 'test');
assert.equal(sends, 1);
await auth.verifyFirebaseOtp('test', 'test', 'test');
assert.equal(render().isAuthenticated, true);

// A voluntary logout must send exactly one authenticated revoke. Even a 401
// from that revoke must leave the next OTP and the next member alone.
const late = assert.rejects(client.get('/late'));
await tick();
await render().logout();
await tick();
assert.deepEqual(calls.filter(([url]) => url === '/portal/push-token'),
  [['/portal/push-token', 'Bearer member-a']]);
assert.equal(saved.size, 0);
assert.equal(resets, 1);
assert.equal(clears, 1);
assert.equal(render().isAuthenticated, false);
loginToken = 'member-b';
await render().requestOtp('test', 'test');
await render().verifyFirebaseOtp('test', 'test', 'test');
rejectLate();
await late;
assert.ok(api.isCurrentPortalToken('member-b'));
assert.equal(saved.get('token'), 'member-b');
assert.equal(resets, 1);

// A real expiry does log out locally once, even with concurrent requests.
await Promise.all([assert.rejects(client.get('/me')), assert.rejects(client.get('/events'))]);
await tick();
assert.equal(calls.filter(([url]) => url === '/portal/push-token').length, 1);
assert.equal(resets, 2);
assert.equal(clears, 2);
assert.equal(client.defaults.headers.common.Authorization, undefined);
assert.equal(saved.size, 0);
assert.equal(render().isAuthenticated, false);
console.log('Invalid login, OTP retry, voluntary logout, stale and concurrent 401 checks passed');
