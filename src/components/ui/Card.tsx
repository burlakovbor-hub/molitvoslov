import type { HTMLAttributes, ReactNode } from 'react';
import { StoneCornerAccents } from './AncientDecor';

type CardTone = 'default' | 'subtle' | 'ochre' | 'crisis';
type CardVariant = 'default' | 'stone';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  tone?: CardTone;
  variant?: CardVariant;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const TONE_CLASSES: Record<CardTone, string> = {
  default: 'bg-[var(--bg-card)] border-[var(--border-soft)]',
  subtle: 'bg-[var(--bg-subtle)] border-transparent',
  ochre: 'bg-[var(--accent-ochre-soft)] border-[var(--border-soft)]',
  crisis: 'bg-[var(--accent-crisis-soft)] border-[var(--border-soft)]',
};

const PADDING_CLASSES = {
  none: '',
  sm: 'p-3.5',
  md: 'p-4',
  lg: 'p-5',
};

export function Card({
  children,
  tone = 'default',
  variant = 'default',
  interactive = false,
  padding = 'md',
  className = '',
  ...rest
}: CardProps) {
  return (
    <div
      className={[
        'rounded-2xl border transition-colors duration-150',
        TONE_CLASSES[tone],
        variant === 'stone' ? 'stone-card' : '',
        PADDING_CLASSES[padding],
        interactive
          ? 'cursor-pointer hover:border-[var(--border-strong)] active:scale-[0.99]'
          : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {variant === 'stone' && <StoneCornerAccents />}
      {children}
    </div>
  );
}
