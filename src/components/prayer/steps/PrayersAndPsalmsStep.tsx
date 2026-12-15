import type { ResolvedSessionItem } from '../../../data/prayerFlowDemo';
import { useAppStore } from '../../../store';
import { HeartIcon, RubricLabel, StoneDivider } from '../../ui';
import {
  BreathTextRenderer,
  PastoralRemarkCallout,
} from '../BreathTextRenderer';
import { HistoricalContextBox } from '../HistoricalContextBox';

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
  const { state, dispatch } = useAppStore();

  return (
    <div className="space-y-6">
      {items.map((item, itemIndex) => {
        if (item.kind === 'prayer') {
          const { prayer } = item;
          const isFav = state.favoritePrayerIds.includes(prayer.id);
          const isBiblicalCanticle = prayer.id.startsWith('bib-');
          const isCommunionPrayer =
            prayer.category === 'communion_prep' ||
            prayer.category === 'communion_thanksgiving';
          const useDropCap = isBiblicalCanticle || isCommunionPrayer;

          return (
            <div key={prayer.id} className="space-y-6">
              {itemIndex > 0 && <StoneDivider variant="triad" />}
              <article className="space-y-4 px-1">
                <header className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    {useDropCap && (
                      <RubricLabel>
                        {isBiblicalCanticle
                          ? 'Библейская песнь'
                          : 'Молитва ко Причастию'}
                      </RubricLabel>
                    )}
                    <h2 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
                      {prayer.title.ru}
                    </h2>
                    {prayer.author && (
                      <p className="text-xs text-[var(--text-muted)]">
                        {prayer.author}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'TOGGLE_FAVORITE_PRAYER',
                        prayerId: prayer.id,
                      })
                    }
                    aria-pressed={isFav}
                    aria-label={
                      isFav
                        ? `Убрать «${prayer.title.ru}» из избранного`
                        : `Добавить «${prayer.title.ru}» в избранное`
                    }
                    className={[
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                      isFav
                        ? 'border-[var(--accent-rubric)] bg-[var(--accent-rubric-soft)] text-[var(--accent-rubric)]'
                        : 'border-[var(--border-soft)] bg-[var(--bg-card)]/80 text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                    ].join(' ')}
                  >
                    <HeartIcon
                      className="h-4 w-4"
                      fill={isFav ? 'currentColor' : 'none'}
                    />
                  </button>
                </header>

                {showPastoralRemarks && prayer.introRemark && (
                  <PastoralRemarkCallout remark={prayer.introRemark} />
                )}

                <BreathTextRenderer
                  stanzas={prayer.stanzas}
                  showBreathFormatting={showBreathFormatting}
                  showPastoralRemarks={showPastoralRemarks}
                  dropCap={useDropCap}
                />

                {prayer.historicalContext && (
                  <HistoricalContextBox text={prayer.historicalContext} />
                )}

                {showPastoralRemarks && prayer.outroRemark && (
                  <PastoralRemarkCallout remark={prayer.outroRemark} />
                )}
              </article>
            </div>
          );
        }

        const { psalm } = item;
        const isFavPsalm = state.favoritePsalmIds.includes(psalm.id);

        return (
          <div key={psalm.id} className="space-y-6">
            {itemIndex > 0 && <StoneDivider variant="triad" />}
            <article className="space-y-4 px-1">
              <header className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <RubricLabel>Псалом {psalm.numberLxx}</RubricLabel>
                    {psalm.numberMasoretic &&
                      psalm.numberMasoretic !== psalm.numberLxx && (
                        <span className="text-[11px] text-[var(--text-muted)]">
                          (в синодальном — {psalm.numberMasoretic})
                        </span>
                      )}
                  </div>
                  <h2 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
                    {psalm.title.ru}
                  </h2>
                  {psalm.translationCredit && (
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {psalm.translationCredit}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'TOGGLE_FAVORITE_PSALM',
                      psalmId: psalm.id,
                    })
                  }
                  aria-pressed={isFavPsalm}
                  aria-label={
                    isFavPsalm
                      ? `Убрать псалом ${psalm.numberLxx} из избранного`
                      : `Добавить псалом ${psalm.numberLxx} в избранное`
                  }
                  className={[
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                    isFavPsalm
                      ? 'border-[var(--accent-rubric)] bg-[var(--accent-rubric-soft)] text-[var(--accent-rubric)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)]/80 text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                  ].join(' ')}
                >
                  <HeartIcon
                    className="h-4 w-4"
                    fill={isFavPsalm ? 'currentColor' : 'none'}
                  />
                </button>
              </header>

              {showPastoralRemarks && psalm.athanasiusNote && (
                <aside className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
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
                dropCap
              />

              {psalm.historicalContext && (
                <HistoricalContextBox text={psalm.historicalContext} />
              )}
            </article>
          </div>
        );
      })}
    </div>
  );
}
