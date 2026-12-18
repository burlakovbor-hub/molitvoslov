export interface AppMeta {
  developerEmail: string;
  supportUrl: string;
  showSupportSection: boolean;
  appVersion: string;
}

/**
 * Централизованные контакты и метаданные приложения для релиза (RuStore / PWA).
 */
export const APP_META: AppMeta = {
  developerEmail: 'burlakovbor@gmail.com',
  supportUrl: 'https://pay.cloudtips.ru/p/b34dd57f',
  showSupportSection: true,
  appVersion: '1.4.7',
};
