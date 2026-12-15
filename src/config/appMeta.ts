/**
 * Централизованные контакты и метаданные приложения для релиза (RuStore / PWA).
 * Перед финальной сборкой достаточно подставить боевые значения здесь.
 */
export const APP_META = {
  // TODO: подставить реальную почту перед релизом в RuStore
  developerEmail: 'feedback@molitvennik.app',

  // TODO: вставить ссылку на ЮMoney / CloudTips / страницу поддержки
  supportUrl: '',

  showSupportSection: true,
  appVersion: '1.3.0',
} as const;
