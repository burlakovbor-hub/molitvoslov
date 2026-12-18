import { applyPwaUpdate, usePwaUpdates } from '../../services/pwaUpdates';
import { Button, RefreshCwIcon } from '../ui';

/**
 * Спокойная верхняя плашка для веб/PWA-пользователей, когда вышла новая версия.
 * Обновляет приложение в 1 тап без потери Помянника и настроек.
 */
export function PwaUpdateBanner() {
  const { needRefresh, isUpdating } = usePwaUpdates();

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-[var(--accent-ochre)]/45 bg-[var(--accent-ochre-soft)] px-4 py-2.5"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold leading-snug text-[var(--text-primary)]">
            Вышла новая версия Молитвенника
          </p>
          <p className="text-[0.7rem] leading-snug text-[var(--text-secondary)]">
            Помянник и настройки сохранятся
          </p>
        </div>

        <Button
          variant="ochre"
          size="md"
          onClick={() => void applyPwaUpdate()}
          disabled={isUpdating}
          className="shrink-0"
        >
          <RefreshCwIcon
            className={['h-4 w-4', isUpdating ? 'animate-spin' : ''].join(' ')}
          />
          {isUpdating ? 'Обновляем…' : 'Обновить'}
        </Button>
      </div>
    </div>
  );
}
