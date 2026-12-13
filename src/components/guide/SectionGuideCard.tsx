import { useCallback, useEffect, useState } from 'react';
import { HelpCircleIcon, XIcon } from '../ui';

const STORAGE_PREFIX = 'molitvennik_section_guide_v1:';
const SYNC_EVENT = 'molitvennik:section-guide-sync';

function readStoredOpen(id: string, defaultOpen: boolean): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaultOpen;
  }
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${id}`);
    if (raw === '0') return false;
    if (raw === '1') return true;
    return defaultOpen;
  } catch {
    return defaultOpen;
  }
}

function writeStoredOpen(id: string, nextOpen: boolean): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${id}`, nextOpen ? '1' : '0');
    window.dispatchEvent(
      new CustomEvent(SYNC_EVENT, { detail: { id, open: nextOpen } }),
    );
  } catch {
    // Тихо игнорируем ограничения хранилища
  }
}

export function useSectionGuide(id: string, defaultOpen = true) {
  const [isOpen, setIsOpen] = useState<boolean>(() =>
    readStoredOpen(id, defaultOpen),
  );

  useEffect(() => {
    setIsOpen(readStoredOpen(id, defaultOpen));
  }, [id, defaultOpen]);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string; open: boolean }>).detail;
      if (detail && detail.id === id) {
        setIsOpen(detail.open);
      }
    };
    window.addEventListener(SYNC_EVENT, handler);
    return () => window.removeEventListener(SYNC_EVENT, handler);
  }, [id]);

  const setOpen = useCallback(
    (next: boolean) => {
      setIsOpen(next);
      writeStoredOpen(id, next);
    },
    [id],
  );

  const toggle = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      writeStoredOpen(id, next);
      return next;
    });
  }, [id]);

  return { isOpen, setOpen, toggle };
}

interface SectionGuideTriggerProps {
  id: string;
  defaultOpen?: boolean;
  label?: string;
}

/**
 * Аккуратная кнопка «?» рядом с заголовком раздела, позволяющая в любой момент
 * снова раскрыть или свернуть обучающую карточку раздела.
 */
export function SectionGuideTrigger({
  id,
  defaultOpen = true,
  label = 'О смысле раздела',
}: SectionGuideTriggerProps) {
  const { isOpen, toggle } = useSectionGuide(id, defaultOpen);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={isOpen}
      aria-label={label}
      title={label}
      className={[
        'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
        isOpen
          ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
          : 'border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--accent-ochre)] hover:border-[var(--accent-ochre)] hover:bg-[var(--accent-ochre-soft)]/60',
      ].join(' ')}
    >
      <HelpCircleIcon className="h-3.5 w-3.5" />
    </button>
  );
}

interface SectionGuideCardProps {
  id: string;
  title: string;
  body: string;
  defaultOpen?: boolean;
}

/**
 * Сворачиваемая тёплая обучающая карточка раздела с сохранением состояния в localStorage.
 */
export function SectionGuideCard({
  id,
  title,
  body,
  defaultOpen = true,
}: SectionGuideCardProps) {
  const { isOpen, setOpen } = useSectionGuide(id, defaultOpen);

  if (!isOpen) {
    return null;
  }

  return (
    <aside
      aria-label={title}
      className="rounded-2xl border border-[var(--border-strong)]/80 bg-[var(--accent-ochre-soft)]/65 px-4 py-3.5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <h2 className="font-serif text-sm font-semibold leading-snug text-[var(--text-primary)]">
            {title}
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            {body}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Свернуть подсказку"
          title="Свернуть подсказку"
          className="-mr-1 -mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card)]/70 hover:text-[var(--text-primary)] cursor-pointer"
        >
          <XIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
