import type {
  DailyScripture,
  DailySessionPlan,
  DailySlot,
  DayOfWeek,
  LiturgicalSeason,
  OfferingPrompt,
  PatristicQuote,
  PrayerFlowStepType,
  PrayerItem,
  PrayerMode,
  PsalmEntry,
  SessionTextRef,
} from '../types';
import type { SessionLaunchRequest } from '../pages/TodayPage';
import { BIBLICAL_PRAYERS } from './biblicalPrayers';
import { DAILY_PRAYERS } from './dailyPrayers';
import { PSALMS_BY_ID } from './psalms';
import { OFFERING_PROMPTS, selectQuoteForSession } from './quotes';
import { CRISIS_SCRIPTURE_IDS, SCRIPTURE_BY_ID } from './scripture';
import { resolveReadingsForDateSync } from '../services/bibleLoader';
import type { ResolvedPrayerSession, ResolvedSessionItem } from './prayerFlowDemo';

const ALL_RULE_PRAYERS: Record<string, PrayerItem> = {
  ...DAILY_PRAYERS,
  ...BIBLICAL_PRAYERS,
};

function resolvePsalmEntry(psalmId: string): PsalmEntry {
  return PSALMS_BY_ID[psalmId] ?? PSALMS_BY_ID['psalm-22'];
}

function resolveRefs(refs: SessionTextRef[]): ResolvedSessionItem[] {
  const items: ResolvedSessionItem[] = [];
  for (const ref of refs) {
    if (ref.kind === 'prayer') {
      const prayer = ALL_RULE_PRAYERS[ref.prayerId];
      if (prayer) {
        items.push({ kind: 'prayer', prayer });
      }
    } else {
      items.push({ kind: 'psalm', psalm: resolvePsalmEntry(ref.psalmId) });
    }
  }
  return items;
}

const p = (prayerId: string): SessionTextRef => ({ kind: 'prayer', prayerId });
const ps = (psalmId: string): SessionTextRef => ({ kind: 'psalm', psalmId });

const FULL_FLOW_STEPS: PrayerFlowStepType[] = [
  'opening_quote',
  'opening_silence',
  'act_of_offering',
  'prayers_and_psalms',
  'daily_scripture',
  'intercession',
  'own_words',
  'closing_silence',
];

const FIRST_STEPS_FLOW: PrayerFlowStepType[] = [
  'opening_quote',
  'opening_silence',
  'act_of_offering',
  'prayers_and_psalms',
  'daily_scripture',
  'own_words',
  'closing_silence',
];

const NO_STRENGTH_STEPS: PrayerFlowStepType[] = [
  'opening_quote',
  'opening_silence',
  'act_of_offering',
  'prayers_and_psalms',
  'intercession',
  'closing_silence',
];

const HOUR_STEPS: PrayerFlowStepType[] = [
  'opening_quote',
  'opening_silence',
  'prayers_and_psalms',
  'closing_silence',
];

const CRISIS_DAY_STEPS: PrayerFlowStepType[] = [
  'opening_quote',
  'opening_silence',
  'act_of_offering',
  'prayers_and_psalms',
  'daily_scripture',
  'closing_silence',
];

// =============================================================================
// 1. «Нет сил» (2–3 мин): короткое библейское утешение и тихий выдох
// =============================================================================
const NO_STRENGTH_CYCLE: Record<
  DayOfWeek,
  { morning: SessionTextRef[]; evening: SessionTextRef[] }
> = {
  mon: {
    morning: [p('prayer-crisis-exhaustion'), p('bib-christ-weary')],
    evening: [p('prayer-crisis-commendation'), p('bib-simeon')],
  },
  tue: {
    morning: [p('prayer-lord-have-mercy'), ps('psalm-120')],
    evening: [p('prayer-crisis-exhaustion'), ps('psalm-130')],
  },
  wed: {
    morning: [p('prayer-publican'), p('prayer-macarius-short')],
    evening: [p('prayer-lord-have-mercy'), p('prayer-crisis-commendation')],
  },
  thu: {
    morning: [p('bib-christ-weary'), ps('psalm-22')],
    evening: [p('prayer-crisis-exhaustion'), p('prayer-glory-to-god')],
  },
  fri: {
    morning: [p('prayer-lord-have-mercy'), p('bib-habakkuk')],
    evening: [p('prayer-crisis-nikon-optina'), ps('psalm-6')],
  },
  sat: {
    morning: [p('prayer-crisis-exhaustion'), p('prayer-philaret-moscow')],
    evening: [p('bib-simeon'), ps('psalm-129')],
  },
  sun: {
    morning: [p('prayer-glory-to-god'), p('bib-magnificat')],
    evening: [p('prayer-lord-have-mercy'), ps('psalm-102')],
  },
};

// =============================================================================
// 2. «Тяжело» (кризисный библейский режим, 5–10 мин)
// =============================================================================
const HARD_TIMES_CYCLE: Record<
  DayOfWeek,
  { morning: SessionTextRef[]; hour_6: SessionTextRef[]; evening: SessionTextRef[] }
> = {
  mon: {
    morning: [p('prayer-crisis-anxiety'), ps('psalm-26'), p('bib-christ-weary')],
    hour_6: [p('bib-habakkuk'), ps('psalm-120')],
    evening: [ps('psalm-87'), p('bib-jonah'), p('prayer-crisis-commendation')],
  },
  tue: {
    morning: [p('prayer-crisis-nikon-optina'), ps('psalm-41'), p('bib-christ-weary')],
    hour_6: [p('prayer-crisis-exhaustion'), ps('psalm-22')],
    evening: [ps('psalm-142'), p('prayer-philaret-moscow'), p('bib-simeon')],
  },
  wed: {
    morning: [p('prayer-publican'), ps('psalm-6'), p('bib-jonah')],
    hour_6: [p('bib-christ-weary'), ps('psalm-22')],
    evening: [ps('psalm-50'), p('prayer-crisis-commendation'), p('prayer-evening-jesus-forgive')],
  },
  thu: {
    morning: [p('prayer-crisis-exhaustion'), ps('psalm-22'), p('bib-christ-weary')],
    hour_6: [p('prayer-crisis-anxiety'), ps('psalm-90')],
    evening: [ps('psalm-138'), p('prayer-crisis-nikon-optina'), p('bib-simeon')],
  },
  fri: {
    morning: [ps('psalm-21'), p('bib-habakkuk'), p('prayer-philaret-moscow')],
    hour_6: [p('bib-jonah'), ps('psalm-85')],
    evening: [ps('psalm-85'), p('prayer-crisis-nikon-optina'), p('prayer-crisis-commendation')],
  },
  sat: {
    morning: [p('prayer-crisis-anxiety'), ps('psalm-90'), p('bib-christ-weary')],
    hour_6: [p('prayer-crisis-exhaustion'), ps('psalm-129')],
    evening: [ps('psalm-129'), p('bib-simeon'), p('prayer-evening-jesus-forgive')],
  },
  sun: {
    morning: [p('prayer-crisis-nikon-optina'), ps('psalm-22'), p('bib-habakkuk')],
    hour_6: [p('prayer-glory-to-god'), ps('psalm-26')],
    evening: [ps('psalm-102'), p('bib-christ-weary'), p('prayer-crisis-commendation')],
  },
};

// =============================================================================
// 3. «Первые шаги» (~6–8 мин): 1 короткий псалом или 1 библейская песнь +
// «Отче наш» + Писание (утром Евангелие / вечером Апостол) + тишина 1 мин / 30 с
// =============================================================================
const FIRST_STEPS_CYCLE: Record<
  DayOfWeek,
  { morning: SessionTextRef[]; evening: SessionTextRef[] }
> = {
  mon: {
    morning: [p('bib-solomon-wisdom'), p('prayer-our-father')],
    evening: [ps('psalm-120'), p('prayer-our-father')],
  },
  tue: {
    morning: [p('bib-magnificat'), p('prayer-our-father')],
    evening: [p('bib-simeon'), p('prayer-our-father')],
  },
  wed: {
    morning: [ps('psalm-50'), p('prayer-our-father')],
    evening: [ps('psalm-31'), p('prayer-our-father')],
  },
  thu: {
    morning: [p('bib-paul-ephesians'), p('prayer-our-father')],
    evening: [ps('psalm-22'), p('prayer-our-father')],
  },
  fri: {
    morning: [p('bib-habakkuk'), p('prayer-our-father')],
    evening: [p('bib-jonah'), p('prayer-our-father')],
  },
  sat: {
    morning: [ps('psalm-90'), p('prayer-our-father')],
    evening: [ps('psalm-129'), p('prayer-our-father')],
  },
  sun: {
    morning: [p('bib-benedictus'), p('prayer-our-father')],
    evening: [ps('psalm-102'), p('prayer-our-father')],
  },
};

// =============================================================================
// 4. «Живой ритм» (~12–15 мин — аналог стандартного правила):
// «Царю Небесный» (утром) / «Придите, поклонимся» (вечером) + 1 полный псалом +
// 1 библейская молитва + 2–3 живые молитвы святых + «Отче наш» +
// Писание (утром Евангелие / вечером Апостол) + Помянник + Своими словами
// =============================================================================
const LIVING_RHYTHM_CYCLE: Record<
  DayOfWeek,
  { morning: SessionTextRef[]; evening: SessionTextRef[] }
> = {
  // Понедельник: доверие и опора перед новой неделей
  mon: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-26'),
      p('bib-solomon-wisdom'),
      p('prayer-optina'),
      p('prayer-macarius-short'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-120'),
      p('bib-simeon'),
      p('prayer-chrysostom-short'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  // Вторник: свет и благодарность
  tue: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-18'),
      p('bib-magnificat'),
      p('prayer-john-kronstadt'),
      p('prayer-optina'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-102'),
      p('bib-beatitudes'),
      p('prayer-chrysostom-short'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  // Среда: честное, тихое покаяние
  wed: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-50'),
      p('bib-beatitudes'),
      p('prayer-publican'),
      p('prayer-macarius-short'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-31'),
      p('bib-manasseh'),
      p('prayer-chrysostom-short'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  // Четверг: любовь и молитва за близких
  thu: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-22'),
      p('bib-paul-ephesians'),
      p('prayer-john-kronstadt'),
      p('prayer-optina'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-138'),
      p('bib-paul-loved-ones'),
      p('prayer-chrysostom-short'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  // Пятница: сострадание, терпение и опора в скорби
  fri: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-21'),
      p('bib-habakkuk'),
      p('prayer-philaret-moscow'),
      p('prayer-macarius-short'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-85'),
      p('bib-jonah'),
      p('prayer-crisis-nikon-optina'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  // Суббота: тишина, память об ушедших и покой
  sat: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-90'),
      p('bib-beatitudes'),
      p('prayer-optina'),
      p('prayer-philaret-moscow'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-129'),
      p('bib-simeon'),
      p('prayer-chrysostom-short'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  // Воскресенье: чистая радость и славословие
  sun: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-102'),
      p('bib-benedictus'),
      p('prayer-sunday-doxology'),
      p('prayer-john-kronstadt'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-103'),
      p('bib-magnificat'),
      p('prayer-glory-to-god'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
};

// =============================================================================
// 5. «Глубокий ритм» (~20–25 мин): углублённый библейский ритм
// 2 полных псалма + библейская молитва + Символ веры (утром) /
// Первосвященническая молитва Ин. 17 или Манассии (вечером) +
// 3–4 молитвы святых + «Отче наш» + Евангелие и Апостол + Помянник
// =============================================================================
const DEEP_RHYTHM_CYCLE: Record<
  DayOfWeek,
  { morning: SessionTextRef[]; evening: SessionTextRef[] }
> = {
  mon: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-26'),
      ps('psalm-120'),
      p('bib-solomon-wisdom'),
      p('prayer-creed'),
      p('prayer-optina'),
      p('prayer-macarius-short'),
      p('prayer-john-kronstadt'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-120'),
      ps('psalm-4'),
      p('bib-high-priestly-1'),
      p('prayer-chrysostom-short'),
      p('prayer-philaret-moscow'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  tue: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-18'),
      ps('psalm-102'),
      p('bib-magnificat'),
      p('prayer-creed'),
      p('prayer-john-kronstadt'),
      p('prayer-optina'),
      p('prayer-macarius-short'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-102'),
      ps('psalm-62'),
      p('bib-high-priestly-2'),
      p('prayer-chrysostom-short'),
      p('prayer-john-kronstadt'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  wed: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-50'),
      ps('psalm-31'),
      p('bib-beatitudes'),
      p('prayer-creed'),
      p('prayer-publican'),
      p('prayer-macarius-short'),
      p('prayer-philaret-moscow'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-50'),
      ps('psalm-6'),
      p('bib-manasseh'),
      p('prayer-philaret-moscow'),
      p('prayer-chrysostom-short'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  thu: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-22'),
      ps('psalm-138'),
      p('bib-paul-ephesians'),
      p('prayer-creed'),
      p('prayer-john-kronstadt'),
      p('prayer-optina'),
      p('prayer-macarius-short'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-138'),
      ps('psalm-33'),
      p('bib-paul-loved-ones'),
      p('bib-high-priestly-2'),
      p('prayer-chrysostom-short'),
      p('prayer-optina'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  fri: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-21'),
      ps('psalm-85'),
      p('bib-habakkuk'),
      p('prayer-creed'),
      p('prayer-philaret-moscow'),
      p('prayer-macarius-short'),
      p('prayer-crisis-nikon-optina'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-85'),
      ps('psalm-142'),
      p('bib-jonah'),
      p('bib-high-priestly-1'),
      p('prayer-philaret-moscow'),
      p('prayer-crisis-nikon-optina'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  sat: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-90'),
      ps('psalm-129'),
      p('bib-beatitudes'),
      p('prayer-creed'),
      p('prayer-optina'),
      p('prayer-macarius-short'),
      p('prayer-philaret-moscow'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-129'),
      ps('psalm-90'),
      p('bib-simeon'),
      p('bib-high-priestly-2'),
      p('prayer-chrysostom-short'),
      p('prayer-john-kronstadt'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
  sun: {
    morning: [
      p('prayer-heavenly-king'),
      ps('psalm-102'),
      ps('psalm-103'),
      p('bib-benedictus'),
      p('prayer-creed'),
      p('prayer-sunday-doxology'),
      p('prayer-john-kronstadt'),
      p('prayer-optina'),
      p('prayer-our-father'),
    ],
    evening: [
      p('prayer-come-worship'),
      ps('psalm-103'),
      ps('psalm-22'),
      p('bib-magnificat'),
      p('bib-high-priestly-2'),
      p('prayer-glory-to-god'),
      p('prayer-chrysostom-short'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-our-father'),
    ],
  },
};

const GREAT_LENT_WEEKDAYS = new Set<DayOfWeek>([
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
]);

/**
 * Молитва прп. Ефрема Сирина добавляется в суточное правило строго только
 * в будние дни (пн–пт) Великого поста (season === 'great_lent').
 */
function withLentenEphraimPrayer(
  refs: SessionTextRef[],
  dayOfWeek: DayOfWeek,
  season: LiturgicalSeason,
): SessionTextRef[] {
  if (season !== 'great_lent' || !GREAT_LENT_WEEKDAYS.has(dayOfWeek)) {
    return refs;
  }
  const alreadyHas = refs.some(
    (ref) => ref.kind === 'prayer' && ref.prayerId === 'prayer-ephraim-syrian',
  );
  if (alreadyHas) return refs;

  const ourFatherIdx = refs.findIndex(
    (ref) => ref.kind === 'prayer' && ref.prayerId === 'prayer-our-father',
  );
  if (ourFatherIdx >= 0) {
    return [
      ...refs.slice(0, ourFatherIdx),
      p('prayer-ephraim-syrian'),
      ...refs.slice(ourFatherIdx),
    ];
  }
  return [...refs, p('prayer-ephraim-syrian')];
}

function getSessionRefs(
  mode: PrayerMode,
  slot: DailySlot,
  dayOfWeek: DayOfWeek,
  season: LiturgicalSeason,
): SessionTextRef[] {
  let baseRefs: SessionTextRef[];

  if (mode === 'no_strength') {
    const dayPlan = NO_STRENGTH_CYCLE[dayOfWeek];
    baseRefs = slot === 'evening' ? dayPlan.evening : dayPlan.morning;
  } else if (slot === 'hour_3') {
    baseRefs =
      mode === 'deep_rhythm'
        ? [p('prayer-our-father'), ps('psalm-26'), p('prayer-hour-3')]
        : [p('prayer-hour-3'), p('prayer-our-father')];
  } else if (slot === 'hour_6') {
    if (mode === 'hard_times') {
      baseRefs = HARD_TIMES_CYCLE[dayOfWeek].hour_6;
    } else {
      baseRefs =
        mode === 'deep_rhythm'
          ? [p('prayer-our-father'), ps('psalm-90'), p('prayer-hour-6')]
          : [p('prayer-hour-6'), p('prayer-our-father')];
    }
  } else if (slot === 'hour_9') {
    baseRefs =
      mode === 'deep_rhythm'
        ? [p('prayer-our-father'), ps('psalm-142'), p('prayer-hour-9')]
        : [p('prayer-hour-9'), p('prayer-glory-to-god')];
  } else {
    const normalizedSlot = slot === 'evening' ? 'evening' : 'morning';

    switch (mode) {
      case 'hard_times':
        baseRefs = HARD_TIMES_CYCLE[dayOfWeek][normalizedSlot];
        break;
      case 'first_steps':
        baseRefs = FIRST_STEPS_CYCLE[dayOfWeek][normalizedSlot];
        break;
      case 'living_rhythm':
        baseRefs = LIVING_RHYTHM_CYCLE[dayOfWeek][normalizedSlot];
        break;
      case 'deep_rhythm':
        baseRefs = DEEP_RHYTHM_CYCLE[dayOfWeek][normalizedSlot];
        break;
    }
  }

  return withLentenEphraimPrayer(baseRefs, dayOfWeek, season);
}

const DAY_ORDER: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

function getScripturesForSession(
  mode: PrayerMode,
  slot: DailySlot,
  dayOfWeek: DayOfWeek,
  date?: Date,
): { scripture?: DailyScripture; secondaryScripture?: DailyScripture } {
  if (mode === 'no_strength') return {};
  if ((slot === 'hour_3' || slot === 'hour_9') && mode !== 'hard_times') {
    return {};
  }
  if (slot === 'hour_6' && mode !== 'hard_times') {
    return {};
  }

  if (mode === 'hard_times') {
    const dayIdx = DAY_ORDER.indexOf(dayOfWeek);
    const slotOffset = slot === 'evening' ? 1 : slot === 'hour_6' ? 2 : 0;
    const crisisId =
      CRISIS_SCRIPTURE_IDS[(dayIdx + slotOffset) % CRISIS_SCRIPTURE_IDS.length];
    return {
      scripture: SCRIPTURE_BY_ID[crisisId] ?? SCRIPTURE_BY_ID[CRISIS_SCRIPTURE_IDS[0]],
    };
  }

  const { gospel, apostle } = resolveReadingsForDateSync(date ?? new Date());

  // Утром по умолчанию открывается Евангелие дня, вечером — Апостол дня
  // (второе чтение доступно по аккуратному переключателю).
  if (slot === 'evening') {
    return {
      scripture: apostle,
      secondaryScripture: gospel,
    };
  }

  return {
    scripture: gospel,
    secondaryScripture: apostle,
  };
}

function selectOfferingPrompt(mode: PrayerMode, slot: DailySlot): OfferingPrompt {
  if (mode === 'no_strength') return OFFERING_PROMPTS['offering-no-strength'];
  if (mode === 'hard_times') return OFFERING_PROMPTS['offering-hard-times'];
  if (slot === 'evening') return OFFERING_PROMPTS['offering-evening-examen'];
  return OFFERING_PROMPTS['offering-morning'];
}

export function resolveWeeklySession(
  request: SessionLaunchRequest,
): ResolvedPrayerSession {
  const { mode, slot, dayOfWeek, season } = request;
  const isHourSlot = slot === 'hour_3' || slot === 'hour_6' || slot === 'hour_9';

  let steps: PrayerFlowStepType[];
  if (mode === 'no_strength') {
    steps = NO_STRENGTH_STEPS;
  } else if (isHourSlot) {
    steps = mode === 'hard_times' ? CRISIS_DAY_STEPS : HOUR_STEPS;
  } else if (mode === 'first_steps') {
    steps = FIRST_STEPS_FLOW;
  } else {
    steps = FULL_FLOW_STEPS;
  }

  const quote: PatristicQuote = selectQuoteForSession(mode, slot, dayOfWeek);
  const offeringPrompt = selectOfferingPrompt(mode, slot);
  const refs = getSessionRefs(mode, slot, dayOfWeek, season);
  const resolvedItems = resolveRefs(refs);
  const { scripture, secondaryScripture } = getScripturesForSession(
    mode,
    slot,
    dayOfWeek,
    request.date,
  );

  const plan: DailySessionPlan = {
    id: `cycle-${mode}-${slot}-${dayOfWeek}`,
    mode,
    slot,
    dayOfWeek,
    seasonOverride: season as LiturgicalSeason,
    openingQuoteId: quote.id,
    offeringPromptId: offeringPrompt.id,
    items: refs,
    scriptureReadingId: scripture?.id,
    steps,
  };

  return {
    plan,
    quote,
    offeringPrompt,
    resolvedItems,
    scripture,
    secondaryScripture,
    steps,
  };
}
