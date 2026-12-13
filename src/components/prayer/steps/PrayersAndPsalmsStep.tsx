import type { ResolvedSessionItem } from '../../../data/prayerFlowDemo';
import { Badge, Card } from '../../ui';
import {
  BreathTextRenderer,
  PastoralRemarkCallout,
} from '../BreathTextRenderer';

interface PrayersAndPsalmsStepProps {
  items: ResolvedSessionItem[];
  showBreathFormatting: boolean;
  showPastoralRemarks: boolean;
}

export function PrayersAndPsalmsStep({
  items,
  showBreathFormatting,
  showPastoralRemarks,
}: PrayersAndPsalmsStepProps) {
  return (
    <div className="space-y-4">
      {items.map((item) => {
        if (item.kind === 'prayer') {
          const { prayer } = item;
          return (
            <Card key={prayer.id} tone="default" padding="lg">
              <article className="space-y-4">
                <header className="space-y-1">
                  <h2 className="font-serif text-lg font-semibold leading-snug text-[var(--text-primary)]">
                    {prayer.title.ru}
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
                  showBreathFormatting={showBreathFormatting}
                  showPastoralRemarks={showPastoralRemarks}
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
                  {psalm.title.ru}
                </h2>
                {psalm.translationCredit && (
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
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
              />
            </article>
          </Card>
        );
      })}
    </div>
  );
}
