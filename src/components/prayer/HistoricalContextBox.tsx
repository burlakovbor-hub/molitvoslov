import { useState } from 'react';
import { Card, ChevronDownIcon, RubricLabel } from '../ui';

interface HistoricalContextBoxProps {
  text?: string;
  label?: string;
  defaultOpen?: boolean;
}

export function HistoricalContextBox({
  text,
  label = 'Что здесь происходит',
  defaultOpen = true,
}: HistoricalContextBoxProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const trimmed = text?.trim();
  if (!trimmed) return null;

  return (
    <Card tone="default" variant="stone" padding="none" className="overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
      >
        <RubricLabel>{label}</RubricLabel>
        <ChevronDownIcon
          className={[
            'h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150',
            isOpen ? 'rotate-180' : '',
          ].join(' ')}
        />
      </button>
      {isOpen && (
        <div className="border-t border-[var(--border-soft)] px-4 py-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {trimmed}
        </div>
      )}
    </Card>
  );
}
