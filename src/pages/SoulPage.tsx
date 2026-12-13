import { useEffect, useState } from 'react';
import type { Akathist, PsalmEntry, SoulStateTag } from '../types';
import { AKATHISTS } from '../data/akathists';
import {
  AMVROSY_SAYINGS,
  AMVROSY_TOPIC_LABELS,
  AMVROSY_TOPIC_ORDER,
  type AmvrosyTopic,
} from '../data/amvrosySayings';
import { BIBLICAL_PRAYER_LIST } from '../data/biblicalPrayers';
import { EVERYDAY_PRAYERS } from '../data/everyday';
import { PSALMS, SOUL_STATE_LABELS, SOUL_STATE_ORDER } from '../data/psalms';
import { useAppStore } from '../store';
import { useBackButtonHandler } from '../services/nativeBridge';
import {
  Badge,
  BookmarkIcon,
  Button,
  Card,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
} from '../components/ui';
import {
  BreathTextRenderer,
  PastoralRemarkCallout,
} from '../components/prayer/BreathTextRenderer';
import {
  SectionGuideCard,
  SectionGuideTrigger,
} from '../components/guide/SectionGuideCard';

type SoulTab = 'psalms' | 'akathists' | 'everyday' | 'amvrosy';
type PsalmFilter = 'all' | 'favorites' | SoulStateTag;
type AmvrosyFilter = 'all' | AmvrosyTopic;

interface SoulPageProps {
  entryHint?: 'help_now' | 'everyday' | 'amvrosy' | null;
}

const SOUL_TABS: { value: SoulTab; label: string }[] = [
  { value: 'psalms', label: 'Псалтирь' },
  { value: 'akathists', label: 'Акафисты' },
  { value: 'everyday', label: 'Избранные молитвы' },
  { value: 'amvrosy', label: 'Амвросий Оптинский' },
];

export function SoulPage({ entryHint }: SoulPageProps) {
  const { state, dispatch } = useAppStore();
  const { showBreathFormatting, showPastoralRemarks } = state.preferences;

  const [activeTab, setActiveTab] = useState<SoulTab>(() => {
    if (entryHint === 'everyday') return 'everyday';
    if (entryHint === 'amvrosy') return 'amvrosy';
    return 'psalms';
  });
  const [psalmFilter, setPsalmFilter] = useState<PsalmFilter>('when_hard');
  const [amvrosyFilter, setAmvrosyFilter] = useState<AmvrosyFilter>('all');
  const [selectedPsalm, setSelectedPsalm] = useState<PsalmEntry | null>(null);
  const [selectedAkathist, setSelectedAkathist] = useState<Akathist | null>(null);
  const [everydayFilter, setEverydayFilter] = useState<'all' | 'favorites'>('all');
  const [expandedEverydayId, setExpandedEverydayId] = useState<string | null>(null);

  useBackButtonHandler(Boolean(selectedPsalm), () => setSelectedPsalm(null));
  useBackButtonHandler(Boolean(selectedAkathist), () =>
    setSelectedAkathist(null),
  );

  useEffect(() => {
    if (entryHint === 'help_now') {
      setActiveTab('psalms');
      setPsalmFilter('when_hard');
      setSelectedPsalm(null);
      setSelectedAkathist(null);
    } else if (entryHint === 'everyday') {
      setActiveTab('everyday');
      setSelectedPsalm(null);
      setSelectedAkathist(null);
    } else if (entryHint === 'amvrosy') {
      setActiveTab('amvrosy');
      setSelectedPsalm(null);
      setSelectedAkathist(null);
    }
  }, [entryHint]);

  const filteredPsalms = PSALMS.filter((psalm) => {
    if (psalmFilter === 'all') return true;
    if (psalmFilter === 'favorites') {
      return state.favoritePsalmIds.includes(psalm.id);
    }
    return psalm.soulStates.includes(psalmFilter);
  });

  const filteredEveryday = EVERYDAY_PRAYERS.filter((item) =>
    everydayFilter === 'favorites'
      ? state.favoriteEverydayPrayerIds.includes(item.id)
      : true,
  );
  const crisisArrows = filteredEveryday.filter((i) => i.group === 'crisis_arrows');
  const dailySanctification = filteredEveryday.filter(
    (i) => i.group === 'daily_sanctification',
  );

  const filteredAmvrosy =
    amvrosyFilter === 'all'
      ? AMVROSY_SAYINGS
      : AMVROSY_SAYINGS.filter((item) => item.topic === amvrosyFilter);

  // Режим чтения выбранного псалма
  if (selectedPsalm) {
    const isFav = state.favoritePsalmIds.includes(selectedPsalm.id);
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedPsalm(null)}
            className="-ml-2"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            К списку псалмов
          </Button>
          <button
            type="button"
            onClick={() =>
              dispatch({ type: 'TOGGLE_FAVORITE_PSALM', psalmId: selectedPsalm.id })
            }
            aria-label={isFav ? 'Убрать из избранного' : 'В избранное'}
            className={[
              'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer',
              isFav
                ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
            ].join(' ')}
          >
            <HeartIcon className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
            <span>{isFav ? 'В избранном' : 'В избранное'}</span>
          </button>
        </div>

        <Card tone="default" padding="lg">
          <div className="space-y-4">
            <header className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="ochre">Псалом {selectedPsalm.numberLxx}</Badge>
                {selectedPsalm.numberMasoretic &&
                  selectedPsalm.numberMasoretic !== selectedPsalm.numberLxx && (
                    <span className="text-xs text-[var(--text-muted)]">
                      (синодальный {selectedPsalm.numberMasoretic})
                    </span>
                  )}
              </div>
              <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                {selectedPsalm.title.ru}
              </h1>
              {selectedPsalm.translationCredit && (
                <p className="text-[11px] text-[var(--text-muted)]">
                  {selectedPsalm.translationCredit}
                </p>
              )}
            </header>

            {selectedPsalm.athanasiusNote && (
              <aside className="rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedPsalm.athanasiusNote}
              </aside>
            )}

            {showPastoralRemarks && selectedPsalm.introRemark && (
              <PastoralRemarkCallout remark={selectedPsalm.introRemark} />
            )}

            <BreathTextRenderer
              stanzas={selectedPsalm.stanzas}
              showBreathFormatting={showBreathFormatting}
              showPastoralRemarks={showPastoralRemarks}
            />
          </div>
        </Card>
      </div>
    );
  }

  // Режим чтения акафиста с оглавлением и сохранением позиции
  if (selectedAkathist) {
    const savedIndex = state.akathistPositions[selectedAkathist.id] ?? 0;
    const sectionIndex = Math.min(
      Math.max(0, savedIndex),
      selectedAkathist.sections.length - 1,
    );
    const activeSection = selectedAkathist.sections[sectionIndex];

    const setSection = (nextIndex: number) => {
      dispatch({
        type: 'SET_AKATHIST_POSITION',
        akathistId: selectedAkathist.id,
        sectionIndex: nextIndex,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedAkathist(null)}
            className="-ml-2"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            К акафистам
          </Button>
          <Badge tone="ochre">
            Часть {sectionIndex + 1} из {selectedAkathist.sections.length}
          </Badge>
        </div>

        <div className="space-y-1">
          <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
            {selectedAkathist.title.ru}
          </h1>
          {selectedAkathist.authorOrOrigin && (
            <p className="text-xs text-[var(--text-secondary)]">
              {selectedAkathist.authorOrOrigin}
            </p>
          )}
        </div>

        <div
          aria-label="Оглавление акафиста"
          className="flex gap-1.5 overflow-x-auto pb-1"
        >
          {selectedAkathist.sections.map((section, idx) => {
            const active = idx === sectionIndex;
            return (
              <button
                key={`${section.kind}-${section.number}-${idx}`}
                type="button"
                onClick={() => setSection(idx)}
                className={[
                  'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                ].join(' ')}
              >
                {section.heading.ru}
              </button>
            );
          })}
        </div>

        {showPastoralRemarks &&
          selectedAkathist.introRemark &&
          sectionIndex === 0 && (
            <PastoralRemarkCallout remark={selectedAkathist.introRemark} />
          )}

        <Card tone="default" padding="lg">
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-semibold text-[var(--accent-ochre)]">
              {activeSection.heading.ru}
            </h2>

            <BreathTextRenderer
              stanzas={activeSection.stanzas}
              showBreathFormatting={showBreathFormatting}
              showPastoralRemarks={showPastoralRemarks}
            />

            {activeSection.refrain && (
              <p className="rounded-xl bg-[var(--accent-ochre-soft)] px-3.5 py-2.5 font-serif text-sm font-medium italic text-[var(--text-primary)]">
                {activeSection.refrain.ru}
              </p>
            )}
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="md"
            disabled={sectionIndex === 0}
            onClick={() => setSection(sectionIndex - 1)}
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Назад
          </Button>
          <Button
            variant="primary"
            size="md"
            fullWidth
            disabled={sectionIndex >= selectedAkathist.sections.length - 1}
            onClick={() => setSection(sectionIndex + 1)}
          >
            Следующая часть
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
          Псалтирь, молитвы и слова старца
        </h1>
        <SectionGuideTrigger
          id="soul"
          label="Как читать псалмы по состоянию души"
        />
      </div>

      <SectionGuideCard
        id="soul"
        title="Псалтирь как зеркало души"
        body="Псалмы лучше читать не «для галочки» подряд, а откликаясь на то, чем сердце живёт прямо сейчас — тревогу, усталость, покаяние или благодарность. Святитель Афанасий Великий называл Псалтирь зеркалом души: в ней человек узнаёт собственные движения сердца и приносит их Богу. Выберите близкое состояние и не бойтесь остановиться на одной строке, которая отозвалась внутри."
      />

      <div
        role="tablist"
        aria-label="Разделы для души"
        className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--bg-subtle)] p-1"
      >
        {SOUL_TABS.map((tab) => {
          const active = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.value)}
              className={[
                'rounded-xl px-2.5 py-2 text-xs font-medium transition-all cursor-pointer',
                active
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              ].join(' ')}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'psalms' && (
        <div className="space-y-4">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {SOUL_STATE_ORDER.map((tag) => {
              const active = psalmFilter === tag;
              const isHard = tag === 'when_hard';
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setPsalmFilter(tag)}
                  className={[
                    'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? isHard
                        ? 'border-[var(--accent-crisis)] bg-[var(--accent-crisis)] text-white'
                        : 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                  ].join(' ')}
                >
                  {SOUL_STATE_LABELS[tag]}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setPsalmFilter('all')}
              className={[
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                psalmFilter === 'all'
                  ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                  : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
              ].join(' ')}
            >
              Все псалмы ({PSALMS.length})
            </button>
            <button
              type="button"
              onClick={() => setPsalmFilter('favorites')}
              className={[
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                psalmFilter === 'favorites'
                  ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                  : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
              ].join(' ')}
            >
              Избранное ({state.favoritePsalmIds.length})
            </button>
          </div>

          {filteredPsalms.length === 0 ? (
            <Card tone="subtle" padding="md">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                В этом фильтре пока нет псалмов. Выбери другой тег состояния или
                открой «Все псалмы».
              </p>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {filteredPsalms.map((psalm) => {
                const isFav = state.favoritePsalmIds.includes(psalm.id);
                return (
                  <Card key={psalm.id} tone="default" padding="md">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedPsalm(psalm)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone="neutral">Пс. {psalm.numberLxx}</Badge>
                          {psalm.numberMasoretic &&
                            psalm.numberMasoretic !== psalm.numberLxx && (
                              <span className="text-[11px] text-[var(--text-muted)]">
                                (синод. {psalm.numberMasoretic})
                              </span>
                            )}
                        </div>
                        <h2 className="mt-1.5 font-serif text-base font-semibold text-[var(--text-primary)]">
                          {psalm.title.ru}
                        </h2>
                        {psalm.athanasiusNote && (
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {psalm.athanasiusNote}
                          </p>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'TOGGLE_FAVORITE_PSALM',
                            psalmId: psalm.id,
                          })
                        }
                        aria-label={isFav ? 'Убрать из избранного' : 'В избранное'}
                        className={[
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                          isFav
                            ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                            : 'border-[var(--border-soft)] text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                        ].join(' ')}
                      >
                        <HeartIcon
                          className="h-4 w-4"
                          fill={isFav ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'akathists' && (
        <div className="space-y-3">
          {AKATHISTS.map((akathist) => {
            const savedIdx = state.akathistPositions[akathist.id] ?? 0;
            const hasSavedPos =
              savedIdx > 0 && savedIdx < akathist.sections.length;
            const savedHeading = hasSavedPos
              ? akathist.sections[savedIdx]?.heading.ru
              : null;

            return (
              <Card
                key={akathist.id}
                tone="default"
                padding="lg"
                interactive
                onClick={() => setSelectedAkathist(akathist)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="ochre">~{akathist.estimatedMinutes} мин</Badge>
                      {savedHeading && (
                        <Badge tone="slate">
                          <BookmarkIcon className="h-3 w-3" />
                          {savedHeading}
                        </Badge>
                      )}
                    </div>
                    <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                      {akathist.title.ru}
                    </h2>
                    {akathist.authorOrOrigin && (
                      <p className="text-xs font-medium text-[var(--accent-ochre)]">
                        {akathist.authorOrOrigin}
                      </p>
                    )}
                    {akathist.subtitle && (
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {akathist.subtitle}
                      </p>
                    )}
                  </div>
                  <ChevronRightIcon className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {activeTab === 'everyday' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEverydayFilter('all')}
              className={[
                'rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
                everydayFilter === 'all'
                  ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                  : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
              ].join(' ')}
            >
              Все молитвы
            </button>
            <button
              type="button"
              onClick={() => setEverydayFilter('favorites')}
              className={[
                'rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
                everydayFilter === 'favorites'
                  ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                  : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
              ].join(' ')}
            >
              Избранное ({state.favoriteEverydayPrayerIds.length})
            </button>
          </div>

          {everydayFilter === 'all' && (
            <section className="space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Библейские молитвы ({BIBLICAL_PRAYER_LIST.length})
              </p>
              <div className="space-y-2">
                {BIBLICAL_PRAYER_LIST.map((prayer) => {
                  const expanded = expandedEverydayId === prayer.id;
                  return (
                    <Card key={prayer.id} tone="default" padding="md">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedEverydayId(expanded ? null : prayer.id)
                          }
                          aria-expanded={expanded}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          {prayer.author && (
                            <p className="text-[11px] font-medium text-[var(--accent-ochre)]">
                              {prayer.author}
                            </p>
                          )}
                          <h3 className="mt-0.5 font-serif text-base font-semibold text-[var(--text-primary)]">
                            {prayer.title.ru}
                          </h3>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedEverydayId(expanded ? null : prayer.id)
                          }
                          aria-label={expanded ? 'Свернуть' : 'Открыть текст'}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] cursor-pointer"
                        >
                          <ChevronDownIcon
                            className={[
                              'h-4 w-4 transition-transform',
                              expanded ? 'rotate-180' : '',
                            ].join(' ')}
                          />
                        </button>
                      </div>

                      {expanded && (
                        <div className="mt-3 space-y-3 border-t border-[var(--border-soft)] pt-3">
                          {showPastoralRemarks && prayer.introRemark && (
                            <PastoralRemarkCallout remark={prayer.introRemark} />
                          )}
                          <BreathTextRenderer
                            stanzas={prayer.stanzas}
                            showBreathFormatting={showBreathFormatting}
                            showPastoralRemarks={showPastoralRemarks}
                          />
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </section>
          )}

          {[
            {
              title: 'Краткие «стрелы» в искушениях',
              items: crisisArrows,
              tone: 'crisis' as const,
            },
            {
              title: 'Освящение обыденных моментов',
              items: dailySanctification,
              tone: 'default' as const,
            },
          ].map((group) => (
            <section key={group.title} className="space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                {group.title}
              </p>
              {group.items.length === 0 ? (
                <Card tone="subtle" padding="sm">
                  <p className="text-xs text-[var(--text-secondary)]">
                    В избранном в этой группе пока пусто.
                  </p>
                </Card>
              ) : (
                <div className="space-y-2">
                  {group.items.map((prayer) => {
                    const expanded = expandedEverydayId === prayer.id;
                    const isFav = state.favoriteEverydayPrayerIds.includes(
                      prayer.id,
                    );
                    return (
                      <Card key={prayer.id} tone={group.tone} padding="md">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedEverydayId(expanded ? null : prayer.id)
                            }
                            aria-expanded={expanded}
                            className="min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <p className="text-[11px] font-medium text-[var(--accent-ochre)]">
                              {prayer.situation}
                            </p>
                            <h3 className="mt-0.5 font-serif text-base font-semibold text-[var(--text-primary)]">
                              {prayer.title.ru}
                            </h3>
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                dispatch({
                                  type: 'TOGGLE_FAVORITE_EVERYDAY_PRAYER',
                                  prayerId: prayer.id,
                                })
                              }
                              aria-label={
                                isFav ? 'Убрать из избранного' : 'В избранное'
                              }
                              className={[
                                'flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer',
                                isFav
                                  ? 'text-[var(--accent-ochre)]'
                                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                              ].join(' ')}
                            >
                              <HeartIcon
                                className="h-4 w-4"
                                fill={isFav ? 'currentColor' : 'none'}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedEverydayId(expanded ? null : prayer.id)
                              }
                              aria-label={expanded ? 'Свернуть' : 'Открыть текст'}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] cursor-pointer"
                            >
                              <ChevronDownIcon
                                className={[
                                  'h-4 w-4 transition-transform',
                                  expanded ? 'rotate-180' : '',
                                ].join(' ')}
                              />
                            </button>
                          </div>
                        </div>

                        {expanded && (
                          <div className="mt-3 border-t border-[var(--border-soft)] pt-3">
                            <BreathTextRenderer
                              stanzas={prayer.stanzas}
                              showBreathFormatting={showBreathFormatting}
                              showPastoralRemarks={showPastoralRemarks}
                            />
                            {showPastoralRemarks && prayer.remark && (
                              <PastoralRemarkCallout remark={prayer.remark} />
                            )}
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {activeTab === 'amvrosy' && (
        <div className="space-y-4">
          <Card tone="subtle" padding="md">
            <div className="space-y-1">
              <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
                Преподобный Амвросий Оптинский (1812–1891)
              </p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Подлинные изречения и краткие присловия старца из его писем и
                воспоминаний современников — простые, трезвые и полные мира.
              </p>
            </div>
          </Card>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setAmvrosyFilter('all')}
              className={[
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                amvrosyFilter === 'all'
                  ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                  : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
              ].join(' ')}
            >
              Все ({AMVROSY_SAYINGS.length})
            </button>
            {AMVROSY_TOPIC_ORDER.map((topic) => {
              const active = amvrosyFilter === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setAmvrosyFilter(topic)}
                  className={[
                    'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                  ].join(' ')}
                >
                  {AMVROSY_TOPIC_LABELS[topic]}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {filteredAmvrosy.map((saying) => (
              <Card key={saying.id} tone="default" padding="md">
                <div className="space-y-2">
                  <Badge tone="ochre">
                    {AMVROSY_TOPIC_LABELS[saying.topic]}
                  </Badge>
                  <p className="font-serif text-[0.98rem] leading-relaxed text-[var(--text-primary)]">
                    «{saying.text}»
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
