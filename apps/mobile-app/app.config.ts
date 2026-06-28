import 'dotenv/config';
import { config as loadEnv } from 'dotenv';
import path from 'path';
import type { ExpoConfig, ConfigContext } from 'expo/config';

// ── Environment selection ────────────────────────────────────────────────
// APP_ENV is set by the npm scripts (cross-env). Defaults to "development".
type AppEnv = 'development' | 'production';
const APP_ENV = (process.env.APP_ENV as AppEnv) || 'development';

// Load the matching .env file (.env.development / .env.production).
loadEnv({ path: path.resolve(__dirname, `.env.${APP_ENV}`), override: true });

const IS_DEV = APP_ENV === 'development';

// Per-environment identity so dev and prod can be installed side by side.
const BASE_BUNDLE_ID = 'com.labresults.explainer';
const bundleId = IS_DEV ? `${BASE_BUNDLE_ID}.dev` : BASE_BUNDLE_ID;
const appName = IS_DEV ? 'Lab Results (Dev)' : 'Lab Results Explainer';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: appName,
  slug: 'lab-results-explainer',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  scheme: 'labresults',
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: true,
    bundleIdentifier: bundleId,
  },
  android: {
    package: bundleId,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
  },
  // Anything under `extra` is readable at runtime via expo-constants.
  extra: {
    appEnv: APP_ENV,
    apiUrl: process.env.API_URL ?? '',
  },
});
