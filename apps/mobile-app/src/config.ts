import Constants from 'expo-constants';

type AppEnv = 'development' | 'production';

interface AppConfig {
  appEnv: AppEnv;
  apiUrl: string;
  isDev: boolean;
}

const extra = (Constants.expoConfig?.extra ?? {}) as Partial<AppConfig>;

export const config: AppConfig = {
  appEnv: (extra.appEnv as AppEnv) ?? 'development',
  apiUrl: extra.apiUrl ?? '',
  isDev: (extra.appEnv as AppEnv) !== 'production',
};
