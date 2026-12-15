import { useState } from 'react';
import { ChevronDownIcon } from '../ui';

interface HistoricalContextBoxProps {
  text?: string;
  defaultOpen?: boolean;
}

export function HistoricalContextBox({
  text,
  defaultOpen = true,
}: HistoricalContextBoxProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const trimmed = text?.trim();
  if (!trimmed) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/55">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
      >
        <span>Что здесь происходит</span>
        <ChevronDownIcon
          className={[
            'h-4 w-4 text-[var(--text-muted)] transition-transform duration-150',
            isOpen ? 'rotate-180' : '',
          ].join(' ')}
        />
      </button>
      {isOpen && (
        <div className="border-t border-[var(--border-soft)] px-3.5 py-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {trimmed}
        </div>
      )}
    </div>
  );
}
