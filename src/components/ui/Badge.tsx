import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'ochre' | 'slate' | 'crisis' | 'rubric';

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
  ochre: 'bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]',
  slate: 'bg-[var(--accent-slate-soft)] text-[var(--accent-slate-ink)]',
  crisis: 'bg-[var(--accent-crisis-soft)] text-[var(--accent-crisis)]',
  rubric: 'bg-[var(--accent-rubric-soft)] text-[var(--accent-rubric)]',
};

export function Badge({ children, tone = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium leading-5',
        TONE_CLASSES[tone],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}
