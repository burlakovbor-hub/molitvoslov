import type {
  GlossaryDictionary,
  GlossaryEntry,
  Language,
} from '../../../types';
import type { ResolvedSessionItem } from '../../../data/prayerFlowDemo';
import { Badge, Card } from '../../ui';
import {
  BreathTextRenderer,
  PastoralRemarkCallout,
} from '../BreathTextRenderer';

interface PrayersAndPsalmsStepProps {
  items: ResolvedSessionItem[];
  language: Language;
  showBreathFormatting: boolean;
  showPastoralRemarks: boolean;
  highlightCslGlossaryWords: boolean;
  glossary: GlossaryDictionary;
  onSelectGlossaryEntry: (entry: GlossaryEntry) => void;
}

export function PrayersAndPsalmsStep({
  items,
  language,
  showBreathFormatting,
  showPastoralRemarks,
  highlightCslGlossaryWords,
  glossary,
  onSelectGlossaryEntry,
}: PrayersAndPsalmsStepProps) {
  return (
    <div className="space-y-4">
      {language === 'csl' && highlightCslGlossaryWords && (
        <p className="text-[11px] text-[var(--text-muted)]">
          Подчёркнутые слова можно нажать — откроется перевод и пояснение.
        </p>
      )}

      {items.map((item) => {
        if (item.kind === 'prayer') {
          const { prayer } = item;
          return (
            <Card key={prayer.id} tone="default" padding="lg">
              <article className="space-y-4">
                <header className="space-y-1">
                  <h2 className="font-serif text-lg font-semibold leading-snug text-[var(--text-primary)]">
                    {prayer.title[language]}
                  </h2>
                  {prayer.author && (
                    <p className="text-xs text-[var(--text-muted)]">
                      {prayer.author}
                    </p>
                  )}
                </header>

                {showPastoralRemarks && prayer.introRemark && (
                  <PastoralRemarkCallout remark={prayer.introRemark} />
                )}

                <BreathTextRenderer
                  stanzas={prayer.stanzas}
                  language={language}
                  showBreathFormatting={showBreathFormatting}
                  showPastoralRemarks={showPastoralRemarks}
                  highlightCslGlossaryWords={highlightCslGlossaryWords}
                  glossary={glossary}
                  onSelectGlossaryEntry={onSelectGlossaryEntry}
                />

                {showPastoralRemarks && prayer.outroRemark && (
                  <PastoralRemarkCallout remark={prayer.outroRemark} />
                )}
              </article>
            </Card>
          );
        }

        const { psalm } = item;
        return (
          <Card key={psalm.id} tone="default" padding="lg">
            <article className="space-y-4">
              <header className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="ochre">Псалтирь</Badge>
                  {psalm.numberMasoretic &&
                    psalm.numberMasoretic !== psalm.numberLxx && (
                      <span className="text-[11px] text-[var(--text-muted)]">
                        (в синодальном — {psalm.numberMasoretic})
                      </span>
                    )}
                </div>
                <h2 className="font-serif text-lg font-semibold leading-snug text-[var(--text-primary)]">
                  {psalm.title[language]}
                </h2>
                {psalm.translationCredit && language === 'ru' && (
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {psalm.translationCredit}
                  </p>
                )}
              </header>

              {showPastoralRemarks && psalm.athanasiusNote && (
                <aside className="rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {psalm.athanasiusNote}
                </aside>
              )}

              {showPastoralRemarks && psalm.introRemark && (
                <PastoralRemarkCallout remark={psalm.introRemark} />
              )}

              <BreathTextRenderer
                stanzas={psalm.stanzas}
                language={language}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
                highlightCslGlossaryWords={highlightCslGlossaryWords}
                glossary={glossary}
                onSelectGlossaryEntry={onSelectGlossaryEntry}
              />
            </article>
          </Card>
        );
      })}
    </div>
  );
}
