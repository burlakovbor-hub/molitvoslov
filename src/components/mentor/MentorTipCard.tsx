import { useState } from 'react';
import type { MentorTipAction } from '../../types';
import {
  getDailyMentorTipIndex,
  MENTOR_TIPS,
  MENTOR_TIP_CATEGORY_LABELS,
} from '../../data/mentorTips';
import { formatRussianQuote } from '../../utils/typography';
import {
  Badge,
  Button,
  Card,
  ChevronDownIcon,
  ChevronRightIcon,
  FeatherIcon,
  RotateCcwIcon,
  RubricLabel,
} from '../ui';

interface MentorTipCardProps {
  onAction: (action: MentorTipAction) => void;
  onOpenAllTips: () => void;
}

const COLLAPSED_STORAGE_KEY = 'molitvoslov_mentor_collapsed';

function readCollapsedState(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    return window.localStorage.getItem(COLLAPSED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function MentorTipCard({
  onAction,
  onOpenAllTips,
}: MentorTipCardProps) {
  const [tipIndex, setTipIndex] = useState<number>(() =>
    getDailyMentorTipIndex(),
  );
  const [isCollapsed, setIsCollapsed] = useState<boolean>(readCollapsedState);

  const tip = MENTOR_TIPS[tipIndex] ?? MENTOR_TIPS[0];

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(COLLAPSED_STORAGE_KEY, String(next));
      } catch {
        // Тихо игнорируем недоступность localStorage
      }
    }
  };

  const handleNextTip = () => {
    setTipIndex((prev) => (prev + 1) % MENTOR_TIPS.length);
  };

  return (
    <Card tone="default" variant="stone" padding="md">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5">
                <FeatherIcon className="h-3.5 w-3.5 text-[var(--accent-rubric)]" />
                <RubricLabel>Совет наставника</RubricLabel>
              </span>
              <Badge tone="neutral">
                {MENTOR_TIP_CATEGORY_LABELS[tip.category]}
              </Badge>
            </div>
            <h2 className="font-serif text-base font-semibold leading-snug text-[var(--text-primary)]">
              {tip.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={toggleCollapsed}
            aria-expanded={!isCollapsed}
            aria-label={
              isCollapsed
                ? 'Развернуть совет наставника'
                : 'Свернуть совет наставника'
            }
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <span>{isCollapsed ? 'Развернуть' : 'Свернуть'}</span>
            <ChevronDownIcon
              className={[
                'h-3.5 w-3.5 transition-transform',
                isCollapsed ? '' : 'rotate-180',
              ].join(' ')}
            />
          </button>
        </div>

        {!isCollapsed && (
          <div className="space-y-3">
            {tip.quote.author ? (
              <blockquote className="rounded-xl bg-[var(--accent-ochre-soft)] px-3.5 py-2.5">
                <p className="font-serif text-[13px] italic leading-relaxed text-[var(--text-primary)]">
                  {formatRussianQuote(tip.quote.text)}
                </p>
                <footer className="mt-1 text-[11px] font-medium text-[var(--text-secondary)]">
                  — {tip.quote.author}
                </footer>
              </blockquote>
            ) : (
              <div className="rounded-xl bg-[var(--accent-ochre-soft)] px-3.5 py-2.5">
                <p className="font-serif text-[13px] leading-relaxed text-[var(--text-primary)]">
                  {tip.quote.text}
                </p>
              </div>
            )}

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {tip.advice}
            </p>

            {tip.action && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onAction(tip.action!)}
                className="w-full justify-between"
              >
                <span>{tip.action.label}</span>
                <ChevronRightIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
              </Button>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-2.5">
              <button
                type="button"
                onClick={handleNextTip}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcwIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                <span>Ещё совет</span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  ({tipIndex + 1}/{MENTOR_TIPS.length})
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenAllTips}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-ochre)]/40 bg-[var(--accent-ochre-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-ochre)] transition-opacity hover:opacity-85 cursor-pointer"
              >
                <span>Все советы ({MENTOR_TIPS.length}) →</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
