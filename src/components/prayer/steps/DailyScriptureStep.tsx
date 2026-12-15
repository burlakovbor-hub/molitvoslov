import { useState } from 'react';
import type { DailyScripture } from '../../../types';
import {
  Badge,
  BookOpenIcon,
  Card,
  ChevronDownIcon,
  SegmentedControl,
} from '../../ui';
import { BreathTextRenderer } from '../BreathTextRenderer';

interface DailyScriptureStepProps {
  scripture: DailyScripture;
  secondaryScripture?: DailyScripture;
  /** Компактная ненавязчивая ссылка на второе чтение (для «Первых шагов» и «Живого ритма»). */
  compactSecondaryToggle?: boolean;
  showBreathFormatting: boolean;
  showPastoralRemarks: boolean;
}

export function DailyScriptureStep({
  scripture,
  secondaryScripture,
  compactSecondaryToggle = false,
  showBreathFormatting,
  showPastoralRemarks,
}: DailyScriptureStepProps) {
  const [selectedReading, setSelectedReading] = useState<'primary' | 'secondary'>(
    'primary',
  );
  const [isContextOpen, setIsContextOpen] = useState(true);
  const [isCommentariesOpen, setIsCommentariesOpen] = useState(true);

  const activeScripture =
    selectedReading === 'secondary' && secondaryScripture
      ? secondaryScripture
      : scripture;

  const otherScripture =
    selectedReading === 'secondary' ? scripture : secondaryScripture;

  const handleSwitchReading = (next: 'primary' | 'secondary') => {
    setSelectedReading(next);
  };

  return (
    <Card tone="default" padding="lg">
      <div className="space-y-4">
        {secondaryScripture && !compactSecondaryToggle && (
          <SegmentedControl
            ariaLabel="Выбор чтения Писания"
            size="sm"
            options={[
              {
                value: 'primary',
                label:
                  scripture.testament === 'gospel' ? 'Евангелие' : 'Апостол',
              },
              {
                value: 'secondary',
                label:
                  secondaryScripture.testament === 'apostle'
                    ? 'Апостол'
                    : 'Евангелие',
              },
            ]}
            value={selectedReading}
            onChange={handleSwitchReading}
          />
        )}

        <header className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--accent-slate)]">
              <BookOpenIcon className="h-4 w-4" />
              <span>
                {activeScripture.testament === 'gospel'
                  ? 'Евангелие'
                  : 'Апостол'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="ochre">{activeScripture.zachalo}</Badge>
              <Badge tone="slate">{activeScripture.reference}</Badge>
            </div>
          </div>

          <div className="space-y-0.5">
            {activeScripture.book && (
              <p className="text-xs font-medium text-[var(--text-primary)]">
                {activeScripture.book}
              </p>
            )}
            <p className="text-[11px] text-[var(--text-muted)]">
              {activeScripture.calendarLabel}
            </p>
          </div>

          {activeScripture.title && (
            <h2 className="font-serif text-lg font-semibold leading-snug text-[var(--text-primary)]">
              {activeScripture.title}
            </h2>
          )}
        </header>

        {activeScripture.isTextPending ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/70 p-4">
            <BreathTextRenderer
              stanzas={activeScripture.stanzas}
              showBreathFormatting={showBreathFormatting}
              showPastoralRemarks={showPastoralRemarks}
            />
          </div>
        ) : (
          <BreathTextRenderer
            stanzas={activeScripture.stanzas}
            showBreathFormatting={showBreathFormatting}
            showPastoralRemarks={showPastoralRemarks}
          />
        )}

        <p className="border-l-2 border-[var(--accent-slate)]/50 pl-3 text-xs italic leading-relaxed text-[var(--text-secondary)]">
          Если один стих задел сердце — можно остановиться на нём и не
          дочитывать до конца.
        </p>

        {!(activeScripture.historicalContext && activeScripture.historicalContext.trim()) &&
        activeScripture.patristicCommentaries.length === 0 ? (
          <p className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/55 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Контекст для этого зачала готовится — прочти отрывок неспешно, в тишине.
          </p>
        ) : (
          <div className="space-y-2.5 pt-1">
            {activeScripture.historicalContext &&
              activeScripture.historicalContext.trim().length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/55">
                  <button
                    type="button"
                    onClick={() => setIsContextOpen((prev) => !prev)}
                    aria-expanded={isContextOpen}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    <span>Что здесь происходит</span>
                    <ChevronDownIcon
                      className={[
                        'h-4 w-4 text-[var(--text-muted)] transition-transform duration-150',
                        isContextOpen ? 'rotate-180' : '',
                      ].join(' ')}
                    />
                  </button>
                  {isContextOpen && (
                    <div className="border-t border-[var(--border-soft)] px-3.5 py-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                      {activeScripture.historicalContext}
                    </div>
                  )}
                </div>
              )}

            {activeScripture.patristicCommentaries.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--accent-ochre-soft)]/35">
                <button
                  type="button"
                  onClick={() => setIsCommentariesOpen((prev) => !prev)}
                  aria-expanded={isCommentariesOpen}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  <span>Отклик в жизнь</span>
                  <ChevronDownIcon
                    className={[
                      'h-4 w-4 text-[var(--text-muted)] transition-transform duration-150',
                      isCommentariesOpen ? 'rotate-180' : '',
                    ].join(' ')}
                  />
                </button>
                {isCommentariesOpen && (
                  <div className="space-y-3 border-t border-[var(--border-soft)] px-3.5 py-3">
                    {activeScripture.patristicCommentaries.map(
                      (commentary, index) => (
                        <div key={index} className="space-y-1.5">
                          <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                            {commentary.text}
                          </p>
                          <p className="text-right font-serif text-xs italic text-[var(--accent-ochre)]">
                            — {commentary.author}
                          </p>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeScripture.silenceQuestion && (
          <div className="space-y-1 rounded-2xl bg-[var(--bg-subtle)] p-3.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Вопрос для тишины
            </p>
            <p className="font-serif text-sm font-medium leading-relaxed text-[var(--text-primary)]">
              {activeScripture.silenceQuestion}
            </p>
          </div>
        )}

        {compactSecondaryToggle && otherScripture && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() =>
                handleSwitchReading(
                  selectedReading === 'primary' ? 'secondary' : 'primary',
                )
              }
              className="text-xs font-medium text-[var(--text-muted)] underline-offset-4 hover:text-[var(--accent-ochre)] hover:underline cursor-pointer"
            >
              {selectedReading === 'primary'
                ? `Также сегодня: ${otherScripture.testament === 'gospel' ? 'Евангелие' : 'Апостол'} (${otherScripture.reference}) →`
                : `← Вернуться к чтению: ${otherScripture.testament === 'gospel' ? 'Евангелие' : 'Апостол'}`}
            </button>
          </div>
        )}
      </div>
    </Card>
  );
}
