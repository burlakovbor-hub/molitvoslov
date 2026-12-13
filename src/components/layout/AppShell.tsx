import type { ReactNode } from 'react';
import { useAppStore } from '../../store';
import {
  BellIcon,
  ChaliceIcon,
  HeartIcon,
  SlidersIcon,
  SunIcon,
  UsersIcon,
} from '../ui';

export type AppTab = 'today' | 'soul' | 'communion' | 'commemoration';

interface AppShellProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onOpenSettings: () => void;
  onOpenReminders?: () => void;
  remindersActive?: boolean;
  headerTitle: string;
  children: ReactNode;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  Icon: typeof SunIcon;
}[] = [
  { id: 'today', label: 'Сегодня', Icon: SunIcon },
  { id: 'soul', label: 'Для души', Icon: HeartIcon },
  { id: 'communion', label: 'Причастие', Icon: ChaliceIcon },
  { id: 'commemoration', label: 'Помянник', Icon: UsersIcon },
];

export function AppShell({
  activeTab,
  onTabChange,
  onOpenSettings,
  onOpenReminders,
  remindersActive = false,
  headerTitle,
  children,
}: AppShellProps) {
  const { state, dispatch } = useAppStore();
  const language = state.preferences.language;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[var(--bg-canvas)] sm:border-x sm:border-[var(--border-soft)]">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-[var(--bg-canvas)]/92 px-4 py-3 backdrop-blur-md">
        <div className="min-w-0">
          <p className="truncate font-serif text-lg font-semibold text-[var(--text-primary)]">
            {headerTitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_LANGUAGE' })}
            aria-label="Переключить язык молитв: русский или церковнославянский"
            className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 text-xs font-medium transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <span
              className={
                language === 'ru'
                  ? 'font-semibold text-[var(--accent-ochre)]'
                  : 'text-[var(--text-muted)]'
              }
            >
              Рус
            </span>
            <span className="text-[var(--border-strong)]">/</span>
            <span
              className={
                language === 'csl'
                  ? 'font-semibold text-[var(--accent-ochre)]'
                  : 'text-[var(--text-muted)]'
              }
            >
              ЦСЯ
            </span>
          </button>

          {activeTab === 'today' && onOpenReminders && (
            <button
              type="button"
              onClick={onOpenReminders}
              aria-label="Напоминания-якоря о молитве"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <BellIcon className="h-4 w-4" />
              {remindersActive && (
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--accent-ochre)]"
                />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Настройки и Школа молитвы"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <SlidersIcon className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 pb-24 pt-4">{children}</main>

      <nav
        aria-label="Основная навигация"
        className="fixed bottom-0 left-1/2 z-30 w-full max-w-lg -translate-x-1/2 border-t border-[var(--border-soft)] bg-[var(--bg-card)]/95 px-2 pt-1.5 pb-safe backdrop-blur-md sm:border-x"
      >
        <div className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                aria-current={active ? 'page' : undefined}
                className={[
                  'flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 transition-colors cursor-pointer',
                  active
                    ? 'text-[var(--accent-ochre)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                ].join(' ')}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-medium leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
