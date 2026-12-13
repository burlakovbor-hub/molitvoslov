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
  appName: 'Молитвослов',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#FAF7F2',
  },
  plugins: {
    SplashScreen: {
      backgroundColor: '#FAF7F2',
      launchAutoHide: true,
      launchShowDuration: 600,
      showSpinner: false,
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_prayer',
      iconColor: '#9A6B38',
    },
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: '#FAF7F2',
      style: 'LIGHT',
    },
  },
};

export default config;
