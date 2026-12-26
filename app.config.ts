import { ConfigContext, ExpoConfig } from 'expo/config';

// Dynamic Expo config layering environment-specific settings on top of app.json.
// Usage:
//   - APP_VARIANT=uat eas build --profile uat
//   - APP_VARIANT=production eas build --profile production
//
// NOTE on Android package ID for UAT:
// Gradle's google-services plugin requires `android.package` to match a client
// entry inside `google-services.json`. By default UAT keeps the existing
// package ID so builds succeed out of the box. Once you register
// `in.nikhilaodishapandarasamaja.app.uat` in Firebase Console and download the
// updated `google-services.json`, set `UAT_SIDE_BY_SIDE=true` to install UAT
// and Prod side-by-side on the same device.
export default ({ config }: ConfigContext): ExpoConfig => {
  const variant = (process.env.APP_VARIANT || process.env.EAS_BUILD_PROFILE || 'production').toLowerCase();
  const isUat = variant === 'uat';
  const sideBySide = isUat && process.env.UAT_SIDE_BY_SIDE === 'true';

  return {
    ...config,
    name: isUat ? 'Pandara Samaja (UAT)' : config.name || 'Pandara Samaja',
    slug: config.slug || 'pandara-samaja',
    scheme: sideBySide ? 'pandarasamajauat' : config.scheme || 'pandarasamaja',
    android: {
      ...config.android,
      package: sideBySide
        ? 'in.nikhilaodishapandarasamaja.app.uat'
        : config.android?.package || 'in.nikhilaodishapandarasamaja.app',
    },
    ios: {
      ...config.ios,
      bundleIdentifier: sideBySide
        ? 'in.nikhilaodishapandarasamaja.app.uat'
        : config.ios?.bundleIdentifier || 'in.nikhilaodishapandarasamaja.app',
    },
    extra: {
      ...config.extra,
      appEnv: isUat ? 'uat' : variant === 'preview' ? 'preview' : variant === 'development' ? 'development' : 'production',
    },
  };
};
