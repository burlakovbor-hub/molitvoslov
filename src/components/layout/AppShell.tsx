import type { ReactNode } from 'react';
import {
  BellIcon,
  ChaliceIcon,
  EmblemMedallion,
  HeartIcon,
  MosaicBorder,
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
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[var(--bg-canvas)] sm:border-x sm:border-[var(--border-soft)]">
      <header className="sticky top-0 z-30 pt-safe border-b border-[var(--border-soft)] bg-[var(--bg-canvas)]/94 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2.5 px-[16px] py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {activeTab === 'today' && <EmblemMedallion size="sm" />}
            <div className="min-w-0">
              <p className="truncate font-serif text-[clamp(17px,1.125rem,19.5px)] font-semibold leading-tight text-[var(--text-primary)]">
                {headerTitle}
              </p>
              {activeTab === 'today' && (
                <p className="mt-0.5 truncate text-[clamp(10px,0.65rem,11px)] font-medium uppercase tracking-[0.12em] text-[var(--accent-rubric)]">
                  Тихий ритм молитвы
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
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
                    className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--accent-rubric)]"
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
        </div>
        {activeTab === 'today' && <MosaicBorder />}
      </header>

      <main className="flex-1 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-4">{children}</main>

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
                <span className="text-[0.6875rem] font-medium leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
