import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAppStore } from '../../store';
import { useBackButtonHandler } from '../../services/nativeBridge';
import {
  checkAndroidDndAccess,
  disableAndroidPrayerDnd,
  enableAndroidPrayerDnd,
  isAndroidDndSupported,
  openAndroidDndSettings,
  usePrayerDndSession,
} from '../../services/prayerDnd';
import { BellIcon, BellOffIcon, Button, XIcon } from '../ui';

const WEB_DND_HINT_SEEN_KEY = 'molitvennik.dnd.webHintSeen';

function hasSeenWebDndHint(): boolean {
  try {
    return window.localStorage.getItem(WEB_DND_HINT_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markWebDndHintSeen(): void {
  try {
    window.localStorage.setItem(WEB_DND_HINT_SEEN_KEY, '1');
  } catch {
    // ignore storage error
  }
}

interface CenteredDndModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

function CenteredDndModal({
  open,
  onClose,
  title,
  subtitle,
  children,
}: CenteredDndModalProps) {
  useBackButtonHandler(open, onClose);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
    >
      <div
        className="fixed inset-0 backdrop-blur-[2px]"
        style={{ backgroundColor: 'var(--overlay-backdrop)' }}
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[82dvh] w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-soft)] px-5 pb-3.5 pt-4">
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-semibold leading-snug text-[var(--text-primary)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Компактная кнопка колокольчика в шапке экранов чтения:
 * включает режим «Не отвлекать во время молитвы».
 * - На Android (Capacitor): управляет системным «Не беспокоить» и возвращает
 *   прежний режим автоматически после выхода.
 * - В PWA / на iPhone: показывает короткую честную подсказку о системном «Не беспокоить».
 */
export function PrayerDndButton() {
  const { state, dispatch } = useAppStore();
  const enabled = state.preferences.dndDuringPrayer;
  const androidNative = isAndroidDndSupported();

  const [isAndroidPermissionModalOpen, setIsAndroidPermissionModalOpen] =
    useState(false);
  const [isWebHintOpen, setIsWebHintOpen] = useState(false);

  usePrayerDndSession(enabled);

  const handleToggle = async () => {
    if (enabled) {
      dispatch({ type: 'UPDATE_PREFERENCES', patch: { dndDuringPrayer: false } });
      await disableAndroidPrayerDnd();
      return;
    }

    if (androidNative) {
      const granted = await checkAndroidDndAccess();
      if (!granted) {
        setIsAndroidPermissionModalOpen(true);
        return;
      }
      dispatch({ type: 'UPDATE_PREFERENCES', patch: { dndDuringPrayer: true } });
      await enableAndroidPrayerDnd();
      return;
    }

    // PWA / iPhone / браузер
    dispatch({ type: 'UPDATE_PREFERENCES', patch: { dndDuringPrayer: true } });
    if (!hasSeenWebDndHint()) {
      markWebDndHintSeen();
      setIsWebHintOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleToggle()}
        aria-pressed={enabled}
        aria-label={
          enabled
            ? 'Режим «Не отвлекать» включён — нажмите, чтобы выключить'
            : 'Включить режим «Не отвлекать во время молитвы»'
        }
        title={
          enabled
            ? 'Не отвлекать: включено'
            : 'Не отвлекать во время молитвы'
        }
        className={[
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
          enabled
            ? 'border-[var(--accent-rubric)]/60 bg-[var(--accent-rubric-soft)] text-[var(--accent-rubric)]'
            : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
        ].join(' ')}
      >
        {enabled ? (
          <BellOffIcon className="h-3.5 w-3.5" />
        ) : (
          <BellIcon className="h-3.5 w-3.5" />
        )}
      </button>

      <CenteredDndModal
        open={isAndroidPermissionModalOpen}
        onClose={() => setIsAndroidPermissionModalOpen(false)}
        title="Не отвлекать во время молитвы"
        subtitle="Одноразовое разрешение Android"
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-[var(--text-primary)]">
            Чтобы на время молитвы не приходили сообщения и звонки, Android
            просит один раз разрешить Молитвеннику управлять режимом «Не
            беспокоить».
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Как только вы выйдете из молитвы или свернёте приложение, ваш
            прежний режим звука вернётся автоматически. Будильники и мягкий
            звон тишины при этом продолжат работать.
          </p>
          <div className="flex flex-col gap-2 pt-1">
            <Button
              variant="ochre"
              size="lg"
              fullWidth
              onClick={() => {
                setIsAndroidPermissionModalOpen(false);
                dispatch({
                  type: 'UPDATE_PREFERENCES',
                  patch: { dndDuringPrayer: true },
                });
                void openAndroidDndSettings();
              }}
            >
              Открыть настройки Android
            </Button>
            <Button
              variant="ghost"
              size="md"
              fullWidth
              onClick={() => setIsAndroidPermissionModalOpen(false)}
            >
              Не сейчас
            </Button>
          </div>
        </div>
      </CenteredDndModal>

      <CenteredDndModal
        open={isWebHintOpen}
        onClose={() => setIsWebHintOpen(false)}
        title="Тишина во время молитвы"
        subtitle="Подсказка для iPhone и браузера"
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-[var(--text-primary)]">
            Чтобы на iPhone или в браузере не приходили чужие сообщения,
            смахните шторку сверху и включите «Не беспокоить».
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Браузер не имеет доступа к системным уведомлениям других приложений,
            поэтому системную тишину удобно включать одним свайпом. Мягкий звон
            в конце паузы тишины можно отдельно включать и выключать иконкой
            динамика.
          </p>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => setIsWebHintOpen(false)}
          >
            Понятно
          </Button>
        </div>
      </CenteredDndModal>
    </>
  );
}
