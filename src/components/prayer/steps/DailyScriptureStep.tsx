import { useState } from 'react';
import type {
  CommentaryFocus,
  DailyScripture,
  GlossaryDictionary,
  GlossaryEntry,
  Language,
} from '../../../types';
import { useAppStore } from '../../../store';
import {
  Badge,
  BookOpenIcon,
  Button,
  Card,
  CheckIcon,
  ChevronDownIcon,
  SegmentedControl,
} from '../../ui';
import { BreathTextRenderer } from '../BreathTextRenderer';

interface DailyScriptureStepProps {
  scripture: DailyScripture;
  secondaryScripture?: DailyScripture;
  language: Language;
  showBreathFormatting: boolean;
  showPastoralRemarks: boolean;
  highlightCslGlossaryWords: boolean;
  glossary: GlossaryDictionary;
  onSelectGlossaryEntry: (entry: GlossaryEntry) => void;
}

const FOCUS_LABELS: Record<CommentaryFocus, string> = {
  moral: 'Нравственное',
  historical: 'Историческое',
  both: 'Историческое и нравственное',
};

export function DailyScriptureStep({
  scripture,
  secondaryScripture,
  language,
  showBreathFormatting,
  showPastoralRemarks,
  highlightCslGlossaryWords,
  glossary,
  onSelectGlossaryEntry,
}: DailyScriptureStepProps) {
  const { dispatch } = useAppStore();
  const [selectedReading, setSelectedReading] = useState<'primary' | 'secondary'>(
    'primary',
  );
  const [reflection, setReflection] = useState('');
  const [saved, setSaved] = useState(false);
  const [isContextOpen, setIsContextOpen] = useState(false);
  const [isCommentariesOpen, setIsCommentariesOpen] = useState(false);

  const activeScripture =
    selectedReading === 'secondary' && secondaryScripture
      ? secondaryScripture
      : scripture;

  const handleSwitchReading = (next: 'primary' | 'secondary') => {
    setSelectedReading(next);
    setIsContextOpen(false);
    setIsCommentariesOpen(false);
    setSaved(false);
    setReflection('');
  };

  const handleSave = () => {
    const trimmed = reflection.trim();
    if (!trimmed) return;
    dispatch({
      type: 'ADD_PERSONAL_NOTE',
      note: {
        id: `scripture-${Date.now()}`,
        kind: 'scripture_reflection',
        content: trimmed,
        scriptureRef: `${activeScripture.reference} (${activeScripture.zachalo})`,
      },
    });
    setSaved(true);
  };

  return (
    <Card tone="default" padding="lg">
      <div className="space-y-4">
        {secondaryScripture && (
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
              language={language}
              showBreathFormatting={showBreathFormatting}
              showPastoralRemarks={showPastoralRemarks}
              highlightCslGlossaryWords={highlightCslGlossaryWords}
              glossary={glossary}
              onSelectGlossaryEntry={onSelectGlossaryEntry}
            />
          </div>
        ) : (
          <BreathTextRenderer
            stanzas={activeScripture.stanzas}
            language={language}
            showBreathFormatting={showBreathFormatting}
            showPastoralRemarks={showPastoralRemarks}
            highlightCslGlossaryWords={highlightCslGlossaryWords}
            glossary={glossary}
            onSelectGlossaryEntry={onSelectGlossaryEntry}
          />
        )}

        <p className="border-l-2 border-[var(--accent-slate)]/50 pl-3 text-xs italic leading-relaxed text-[var(--text-secondary)]">
          Если один стих задел сердце — можно остановиться на нём и не
          дочитывать до конца.
        </p>

        {!(activeScripture.historicalContext && activeScripture.historicalContext.trim()) &&
        activeScripture.patristicCommentaries.length === 0 ? (
          <p className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/55 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Исторический контекст и толкования для этого зачала готовятся —
            прочти отрывок неспешно, в тишине.
          </p>
        ) : (
          <div className="space-y-2 pt-1">
            {activeScripture.historicalContext &&
              activeScripture.historicalContext.trim().length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/55">
                  <button
                    type="button"
                    onClick={() => setIsContextOpen((prev) => !prev)}
                    aria-expanded={isContextOpen}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                  >
                    <span>Исторический контекст</span>
                    <ChevronDownIcon
                      className={[
                        'h-4 w-4 text-[var(--text-muted)] transition-transform duration-150',
                        isContextOpen ? 'rotate-180' : '',
                      ].join(' ')}
                    />
                  </button>
                  {isContextOpen && (
                    <div className="border-t border-[var(--border-soft)] px-3.5 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {activeScripture.historicalContext}
                    </div>
                  )}
                </div>
              )}

            {activeScripture.patristicCommentaries.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/55">
                <button
                  type="button"
                  onClick={() => setIsCommentariesOpen((prev) => !prev)}
                  aria-expanded={isCommentariesOpen}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                >
                  <span>
                    Толкование святых отцов ({activeScripture.patristicCommentaries.length})
                  </span>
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
                        <div key={index} className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-xs font-semibold text-[var(--text-primary)]">
                              {commentary.author}
                            </span>
                            <Badge tone="neutral">
                              {FOCUS_LABELS[commentary.focus]}
                            </Badge>
                          </div>
                          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                            {commentary.text}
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

        <div className="space-y-3 rounded-2xl bg-[var(--bg-subtle)] p-3.5">
          {activeScripture.silenceQuestion && (
            <>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Вопрос для тишины
              </p>
              <p className="font-serif text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                {activeScripture.silenceQuestion}
              </p>
            </>
          )}

          <textarea
            rows={2}
            value={reflection}
            onChange={(e) => {
              setSaved(false);
              setReflection(e.target.value);
            }}
            placeholder="Короткий личный отклик после чтения (необязательно)..."
            className="w-full resize-none rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-ochre)]"
          />

          <div className="flex items-center justify-between gap-2">
            {saved ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-ochre)]">
                <CheckIcon className="h-3.5 w-3.5" />
                Отклик сохранён
              </span>
            ) : (
              <span className="text-[11px] text-[var(--text-muted)]">
                Сохраняется локально
              </span>
            )}
            {reflection.trim().length > 0 && (
              <Button variant="secondary" size="sm" onClick={handleSave}>
                Сохранить отклик
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
