import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  /**
   * Уникальный идентификатор пакета Android (applicationId).
   * ВАЖНО: после первой публикации в RuStore или Google Play менять appId нельзя.
   * Если хотите использовать свой домен/префикс (например, `ru.vashdomen.molitvoslov`),
   * измените `appId` здесь и `applicationId` в `android/app/build.gradle`,
   * затем выполните `npm run android:sync`.
   */
  appId: 'ru.molitvoslov.guide',
  appName: 'Молитвенник',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#F7F0E1',
  },
  plugins: {
    SplashScreen: {
      backgroundColor: '#F7F0E1',
      launchAutoHide: true,
      launchShowDuration: 600,
      showSpinner: false,
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_prayer',
      iconColor: '#9A3B2E',
    },
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: '#F7F0E1',
      style: 'LIGHT',
    },
  },
};

export default config;
