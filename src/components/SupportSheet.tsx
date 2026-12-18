import { APP_META } from '../config/appMeta';
import { BottomSheet, Button } from './ui';

interface SupportSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Честная и спокойная шторка перед переходом на страницу CloudTips.
 * На базе BottomSheet (createPortal в document.body, safe-area отступ Android).
 */
export function SupportSheet({ open, onClose }: SupportSheetProps) {
  const supportUrl = APP_META.supportUrl.trim();
  if (!supportUrl) return null;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Поддержать «Молитвенник»"
      subtitle="Приложение всегда бесплатно и без рекламы"
    >
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          Перед переходом на страницу CloudTips — две короткие подсказки:
        </p>

        <ol className="space-y-3">
          <li className="flex items-start gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/65 p-3.5">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-ochre-soft)] font-serif text-xs font-semibold text-[var(--accent-ochre)]">
              1
            </span>
            <div className="space-y-0.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              <p className="font-semibold text-[var(--text-primary)]">
                Отключите VPN
              </p>
              <p>
                Если он сейчас включён, российская платёжная страница может не
                открыться.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/65 p-3.5">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-ochre-soft)] font-serif text-xs font-semibold text-[var(--accent-ochre)]">
              2
            </span>
            <div className="space-y-0.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              <p className="font-semibold text-[var(--text-primary)]">
                Галочка комиссии сервиса
              </p>
              <p>
                На странице перевода CloudTips по умолчанию предлагает оплатить
                комиссию сверху. Вы можете спокойно снять эту галочку, чтобы не
                переплачивать.
              </p>
            </div>
          </li>
        </ol>

        <div className="flex flex-col gap-2 pt-1">
          <a
            href={supportUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-ochre)] px-5 text-sm font-medium text-white transition-opacity hover:opacity-92"
          >
            <span>Перейти на страницу поддержки →</span>
          </a>

          <Button variant="ghost" size="md" fullWidth onClick={onClose}>
            Не сейчас
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
