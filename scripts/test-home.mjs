// Execute the Home and Settings click handlers with lightweight platform doubles.
// This tests navigation and side effects, not native layout or OS permission UI.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = path => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');
const jsx = require('react/jsx-runtime');
let expanded = false, language = 'en', width = 400, fontScale = 1;
const navigated = [], intents = [];
let deniedIntent = false, openedFallback = 0;
const native = {
  useWindowDimensions: () => ({ width, fontScale }),
  Platform: { OS: 'android', Version: 36 },
  Linking: {
    async sendIntent(action, extras) {
      if (deniedIntent) throw new Error('unsupported');
      intents.push({action, extras});
    },
    async openSettings() { openedFallback++; },
  },
};
const mocks = {
  'react/jsx-runtime': jsx,
  react: {
    useEffect: () => {},
    useState: initial => [initial === false ? expanded : initial,
      update => { expanded = typeof update === 'function' ? update(expanded) : update; }],
    useRef: current => ({current}),
  },
  'react-native': new Proxy(native, { get: (obj, k) => obj[k] ?? k }),
  '@react-navigation/native': { useNavigation: () => ({ navigate: name => navigated.push(name) }) },
  'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) },
  'lucide-react-native': new Proxy({}, { get: (_, k) => k }),
  'expo-constants': { expoConfig: { android: { package: 'app.test' } } },
  '../../context/LanguageContext': { useLanguage: () => ({lang: language, t: (_, k) => k}) },
  '../../context/AuthContext': { useAuth: () => ({}) },
  '../../theme/ThemeContext': { useTheme: () => ({colors: {}, spacing: {}, radius: {}, typography: {}}) },
};
function load(path) {
  const {outputText} = ts.transpileModule(read(path), { compilerOptions: {
    target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS,
    esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX,
  }});
  const exports = {};
  new Function('require', 'exports', outputText)(id => mocks[id] ?? {}, exports);
  return exports;
}
function flatten(node) {
  if (Array.isArray(node)) return node.flatMap(flatten);
  return node?.props ? [node, ...flatten(node.props.children)] : [];
}
const HomeServices = load('components/feed/HomeServices.tsx').default;
const buttons = () => flatten(HomeServices()).filter(x => x.type === 'TouchableOpacity').map(x => x.props);
const nav = read('navigation/MainTabs.tsx');
const feedStack = nav.slice(nav.indexOf('function FeedStack'), nav.indexOf('function ExploreStack'));
const profileStack = nav.slice(nav.indexOf('function ProfileStack'), nav.indexOf('export default function MainTabs'));
const profile = read('screens/profile/ProfileScreen.tsx');
const settingsSource = read('screens/profile/SettingsScreen.tsx');
assert.ok(profile.includes("navigation.navigate('Settings')"));
assert.match(profile, /familyMembersHeader/);
assert.match(profile, /handleEditToggle/);
assert.doesNotMatch(profile, /familyHubHeader/);
assert.ok(!profile.includes("navigation.navigate('Feed'"));
assert.ok(!read('screens/feed/FeedScreen.tsx').includes("navigation.navigate('Announcements'"));
for (language of ['od', 'en']) {
  const [toggle,...first] = buttons();
  assert.equal(first.length, 4);
  toggle.onPress();
  const [collapse,...all] = buttons();
  assert.equal(all.length, 12);
  navigated.length = 0;
  for (const button of all) {
    assert.ok(button.accessibilityLabel);
    button.onPress();
  }
  assert.deepEqual(navigated.slice(0,4), ['Jobs','Events','Matrimony','FamilyTree']);
  assert.equal(new Set(navigated).size, 12);
  for (const name of navigated) {
    assert.ok(feedStack.includes('<S.Screen name="' + name + '"'), name);
    assert.ok(!profileStack.includes('<S.Screen name="' + name + '"'), name);
    for (const source of [profile, settingsSource]) {
      assert.ok(!source.includes("'" + name + "'"), 'Duplicate profile shortcut to ' + name);
    }
  }
  collapse.onPress();
  assert.equal(buttons().length, 5);
}
assert.match(read('screens/community/MatrimonyScreen.tsx'), /<AdultAccess><Directory/);
assert.equal(buttons()[1].style.width, '25%');
width = 320;
assert.equal(buttons()[1].style.width, '50%');
width = 410; fontScale = 1.5;
assert.equal(buttons()[1].style.width, '50%');
const { mergeHomeFeed, announcementRows } = load('utils/homeFeed.ts');
const noticeRows = [{ id: 23, title: 'Update', content: null, created_at: '2027-01-03' }];
for (const result of [noticeRows, {success:true,posts:noticeRows}, {data:noticeRows}]) {
  assert.deepEqual(announcementRows(result), noticeRows);
}
assert.deepEqual(announcementRows([]), []);
for (const invalid of [{success:false,posts:[]}, undefined, {posts:{}}, [null]]) {
  assert.equal(announcementRows(invalid), null);
}
const a = { id:'annc_1', timestamp:'2027-01-01' };
const p = { id:'1', timestamp:'2027-01-02' };
const latest = { id:'annc_2', timestamp:'2027-01-03' };
assert.deepEqual(mergeHomeFeed([], [p], [a]), [p,a]);
assert.deepEqual(mergeHomeFeed([p,a], null, null), [p,a]);
assert.deepEqual(mergeHomeFeed([p,a], null, [latest]), [latest,p]);
assert.deepEqual(mergeHomeFeed([p,a], [], null), [a]);
assert.deepEqual(mergeHomeFeed([p,a], [], []), []);
const settings = flatten(load('screens/profile/SettingsScreen.tsx').default());
const manage = settings.find(node => node.props.accessibilityHint === 'Opens your phone settings');
assert.ok(manage);
await manage.props.onPress();
assert.deepEqual(intents, [{action:'android.settings.APP_NOTIFICATION_SETTINGS',
  extras:[{key:'android.provider.extra.APP_PACKAGE',value:'app.test'}]}]);
deniedIntent = true;
await manage.props.onPress();
assert.equal(openedFallback,1);
assert.equal(settings.filter(node => node.type === 'Switch').length, 1);
assert.ok(settings.some(node => node.props.accessibilityLabel === 'toggleTitle'));
// Empty translations are intentional sentence fragments, not missing keys.
mocks.react.createContext = () => ({ Provider: 'Provider' });
mocks.react.useState = () => [language, () => {}];
const { LanguageProvider } = load('context/LanguageContext.tsx');
for (language of ['od', 'en']) {
  const { t } = LanguageProvider({}).props.value;
  assert.equal(t('auth', 'missingKey'), 'missingKey');
  const suffix = t('auth', 'termsFooterSuffix');
  assert.notEqual(suffix, 'termsFooterSuffix');
  assert.equal(suffix.length === 0, language === 'en');
}
console.log('Home services, distinct Profile controls, responsive layouts, bilingual labels, partial feeds and device settings passed');
