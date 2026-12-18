import { useState } from 'react';
import { useAppStore } from '../../store';
import {
  checkAndroidDndAccess,
  disableAndroidPrayerDnd,
  enableAndroidPrayerDnd,
  isAndroidDndSupported,
  openAndroidDndSettings,
  usePrayerDndSession,
} from '../../services/prayerDnd';
import { BellIcon, BellOffIcon, BottomSheet, Button } from '../ui';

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

/**
 * Компактная кнопка колокольчика в шапке экранов чтения:
 * включает режим «Не отвлекать во время молитвы».
 * - На Android (Capacitor): управляет системным «Не беспокоить» и возвращает
 *   прежний режим автоматически после выхода.
 * - В PWA / на iPhone: приглушает внутренние звуки Молитвенника и
 *   показывает короткую честную подсказку о системном «Не беспокоить».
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

      <BottomSheet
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
            прежний режим звука вернётся автоматически. Будильники при этом
            продолжат работать.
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
      </BottomSheet>

      <BottomSheet
        open={isWebHintOpen}
        onClose={() => setIsWebHintOpen(false)}
        title="Тишина во время молитвы"
        subtitle="Внутренние звуки Молитвенника приглушены"
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-[var(--text-primary)]">
            Чтобы на iPhone или в браузере не приходили чужие сообщения,
            смахните шторку сверху и включите «Не беспокоить».
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Браузер не имеет доступа к системным уведомлениям других приложений,
            поэтому внутри Молитвенника мы приглушили собственный звон, а
            системную тишину можно включить одним свайпом.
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
      </BottomSheet>
    </>
  );
}
