import type {
  DailyScripture,
  DailySessionPlan,
  DailySlot,
  DayOfWeek,
  LiturgicalSeason,
  OfferingPrompt,
  PatristicQuote,
  PrayerFlowStepType,
  PrayerMode,
  PsalmEntry,
  SessionTextRef,
} from '../types';
import type { SessionLaunchRequest } from '../pages/TodayPage';
import { DAILY_PRAYERS } from './dailyPrayers';
import { GLOSSARY } from './glossary';
import { PSALMS_BY_ID } from './psalms';
import { OFFERING_PROMPTS, selectQuoteForSession } from './quotes';
import {
  CRISIS_SCRIPTURE_IDS,
  SCRIPTURE_BY_ID,
} from './scripture';
import { resolveReadingsForDateSync } from '../services/bibleLoader';
import type { ResolvedPrayerSession, ResolvedSessionItem } from './prayerFlowDemo';

function resolvePsalmEntry(psalmId: string): PsalmEntry {
  return PSALMS_BY_ID[psalmId] ?? PSALMS_BY_ID['psalm-22'];
}

function resolveRefs(refs: SessionTextRef[]): ResolvedSessionItem[] {
  const items: ResolvedSessionItem[] = [];
  for (const ref of refs) {
    if (ref.kind === 'prayer') {
      const prayer = DAILY_PRAYERS[ref.prayerId];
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
// 1. «Нет сил» (2–3 мин)
// =============================================================================
const NO_STRENGTH_CYCLE: Record<DayOfWeek, { morning: SessionTextRef[]; evening: SessionTextRef[] }> = {
  mon: {
    morning: [p('prayer-crisis-exhaustion'), ps('psalm-22')],
    evening: [p('prayer-crisis-commendation'), p('prayer-glory-to-god')],
  },
  tue: {
    morning: [p('prayer-lord-have-mercy'), p('prayer-crisis-commendation')],
    evening: [p('prayer-crisis-exhaustion'), ps('psalm-130')],
  },
  wed: {
    morning: [p('prayer-crisis-exhaustion'), p('prayer-theotokos-rejoice')],
    evening: [p('prayer-lord-have-mercy'), p('prayer-crisis-commendation')],
  },
  thu: {
    morning: [p('prayer-crisis-commendation'), ps('psalm-22')],
    evening: [p('prayer-crisis-exhaustion'), p('prayer-glory-to-god')],
  },
  fri: {
    morning: [p('prayer-lord-have-mercy'), p('prayer-crisis-nikon-optina')],
    evening: [p('prayer-crisis-exhaustion'), ps('psalm-6')],
  },
  sat: {
    morning: [p('prayer-crisis-exhaustion'), p('prayer-glory-to-god')],
    evening: [p('prayer-crisis-commendation'), ps('psalm-120')],
  },
  sun: {
    morning: [p('prayer-glory-to-god'), p('prayer-crisis-commendation')],
    evening: [p('prayer-lord-have-mercy'), ps('psalm-102')],
  },
};

// =============================================================================
// 2. «Тяжело» (кризисный режим, 7–12 мин)
// =============================================================================
const HARD_TIMES_CYCLE: Record<
  DayOfWeek,
  { morning: SessionTextRef[]; hour_6: SessionTextRef[]; evening: SessionTextRef[] }
> = {
  mon: {
    morning: [p('prayer-publican'), p('prayer-crisis-anxiety'), ps('psalm-6'), p('prayer-crisis-commendation')],
    hour_6: [p('prayer-crisis-anxiety'), ps('psalm-22')],
    evening: [ps('psalm-87'), p('prayer-crisis-nikon-optina'), p('prayer-evening-jesus-forgive')],
  },
  tue: {
    morning: [p('prayer-publican'), p('prayer-crisis-nikon-optina'), ps('psalm-41'), p('prayer-our-father')],
    hour_6: [p('prayer-crisis-exhaustion'), ps('psalm-26')],
    evening: [ps('psalm-142'), p('prayer-crisis-anxiety'), p('prayer-evening-angel')],
  },
  wed: {
    morning: [p('prayer-publican'), p('prayer-crisis-anxiety'), ps('psalm-87'), p('prayer-theotokos-rejoice')],
    hour_6: [p('prayer-crisis-nikon-optina'), ps('psalm-22')],
    evening: [ps('psalm-6'), p('prayer-crisis-commendation'), p('prayer-evening-theotokos')],
  },
  thu: {
    morning: [p('prayer-publican'), p('prayer-crisis-exhaustion'), ps('psalm-142'), p('prayer-crisis-commendation')],
    hour_6: [p('prayer-crisis-anxiety'), ps('psalm-90')],
    evening: [ps('psalm-26'), p('prayer-crisis-nikon-optina'), p('prayer-evening-jesus-forgive')],
  },
  fri: {
    morning: [p('prayer-publican'), p('prayer-crisis-nikon-optina'), ps('psalm-6'), ps('psalm-87')],
    hour_6: [p('prayer-crisis-commendation'), ps('psalm-22')],
    evening: [ps('psalm-41'), p('prayer-crisis-anxiety'), p('prayer-evening-cross')],
  },
  sat: {
    morning: [p('prayer-publican'), p('prayer-crisis-anxiety'), ps('psalm-26'), p('prayer-our-father')],
    hour_6: [p('prayer-crisis-exhaustion'), ps('psalm-142')],
    evening: [ps('psalm-22'), p('prayer-crisis-commendation'), p('prayer-evening-theotokos')],
  },
  sun: {
    morning: [p('prayer-crisis-nikon-optina'), ps('psalm-22'), p('prayer-sunday-doxology')],
    hour_6: [p('prayer-glory-to-god'), ps('psalm-26')],
    evening: [ps('psalm-102'), p('prayer-crisis-commendation'), p('prayer-evening-jesus-forgive')],
  },
};

// =============================================================================
// 3. «Первые шаги» (5–7 мин, без Часов)
// =============================================================================
const FIRST_STEPS_CYCLE: Record<DayOfWeek, { morning: SessionTextRef[]; evening: SessionTextRef[] }> = {
  mon: {
    morning: [p('prayer-publican'), p('prayer-our-father'), p('prayer-theotokos-rejoice'), p('prayer-optina')],
    evening: [p('prayer-our-father'), p('prayer-evening-1-macarius'), p('prayer-evening-jesus-forgive')],
  },
  tue: {
    morning: [p('prayer-heavenly-king'), p('prayer-our-father'), p('prayer-theotokos-rejoice'), p('prayer-optina')],
    evening: [p('prayer-our-father'), p('prayer-evening-2-antiochus'), p('prayer-evening-angel')],
  },
  wed: {
    morning: [p('prayer-publican'), p('prayer-our-father'), p('prayer-theotokos-rejoice'), p('prayer-optina')],
    evening: [p('prayer-our-father'), p('prayer-evening-5-basil'), p('prayer-evening-cross')],
  },
  thu: {
    morning: [p('prayer-heavenly-king'), p('prayer-our-father'), p('prayer-theotokos-rejoice'), p('prayer-optina')],
    evening: [p('prayer-our-father'), p('prayer-evening-angel'), p('prayer-evening-theotokos')],
  },
  fri: {
    morning: [p('prayer-publican'), p('prayer-our-father'), p('prayer-theotokos-rejoice'), p('prayer-optina')],
    evening: [p('prayer-our-father'), p('prayer-evening-4-macarius')],
  },
  sat: {
    morning: [p('prayer-heavenly-king'), p('prayer-our-father'), p('prayer-theotokos-rejoice'), p('prayer-optina')],
    evening: [p('prayer-our-father'), p('prayer-evening-1-macarius'), p('prayer-evening-theotokos')],
  },
  sun: {
    morning: [p('prayer-our-father'), p('prayer-sunday-doxology'), p('prayer-optina')],
    evening: [p('prayer-glory-to-god'), p('prayer-our-father'), p('prayer-evening-jesus-forgive')],
  },
};

// =============================================================================
// 4. «Живой ритм» (10–15 мин, 7-дневная ротация утра, часов и вечера)
// =============================================================================
const LIVING_RHYTHM_CYCLE: Record<DayOfWeek, { morning: SessionTextRef[]; evening: SessionTextRef[] }> = {
  mon: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      ps('psalm-22'),
      p('prayer-morning-1-macarius'),
      p('prayer-morning-angel'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-evening-1-macarius'),
      ps('psalm-50'),
      p('prayer-evening-angel'),
      p('prayer-evening-jesus-forgive'),
    ],
  },
  tue: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      ps('psalm-90'),
      p('prayer-morning-3-basil'),
      p('prayer-morning-theotokos'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-evening-2-antiochus'),
      ps('psalm-142'),
      p('prayer-evening-theotokos'),
      p('prayer-evening-cross'),
    ],
  },
  wed: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      ps('psalm-50'),
      p('prayer-morning-2-macarius'),
      p('prayer-morning-5-trinity'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-evening-3-holy-spirit'),
      ps('psalm-6'),
      p('prayer-evening-angel'),
      p('prayer-evening-jesus-forgive'),
    ],
  },
  thu: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      ps('psalm-26'),
      p('prayer-morning-4-basil'),
      p('prayer-morning-angel'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-evening-4-macarius'),
      ps('psalm-22'),
      p('prayer-evening-5-basil'),
      p('prayer-evening-theotokos'),
    ],
  },
  fri: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      ps('psalm-142'),
      p('prayer-morning-3-basil'),
      p('prayer-morning-1-macarius'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-evening-5-basil'),
      ps('psalm-50'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-evening-cross'),
    ],
  },
  sat: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      ps('psalm-90'),
      p('prayer-morning-5-trinity'),
      p('prayer-morning-theotokos'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-evening-1-macarius'),
      ps('psalm-26'),
      p('prayer-evening-2-antiochus'),
      p('prayer-evening-angel'),
    ],
  },
  sun: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      ps('psalm-102'),
      p('prayer-sunday-doxology'),
      p('prayer-morning-5-trinity'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-sunday-doxology'),
      ps('psalm-102'),
      p('prayer-evening-5-basil'),
      p('prayer-evening-theotokos'),
      p('prayer-evening-jesus-forgive'),
    ],
  },
};

// =============================================================================
// 5. «Глубокий ритм» (20–30 мин, полное правило с ротацией и Символом веры)
// =============================================================================
const DEEP_RHYTHM_CYCLE: Record<DayOfWeek, { morning: SessionTextRef[]; evening: SessionTextRef[] }> = {
  mon: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      p('prayer-morning-troparia-trinity'),
      ps('psalm-50'),
      ps('psalm-22'),
      p('prayer-creed'),
      p('prayer-morning-1-macarius'),
      p('prayer-morning-3-basil'),
      p('prayer-morning-4-basil'),
      p('prayer-morning-angel'),
      p('prayer-morning-theotokos'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-trisagion-to-our-father'),
      ps('psalm-50'),
      ps('psalm-142'),
      p('prayer-evening-1-macarius'),
      p('prayer-evening-2-antiochus'),
      p('prayer-evening-6-chrysostom-24'),
      p('prayer-evening-angel'),
      p('prayer-evening-theotokos'),
      p('prayer-evening-jesus-forgive'),
    ],
  },
  tue: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      p('prayer-morning-troparia-trinity'),
      ps('psalm-50'),
      ps('psalm-90'),
      p('prayer-creed'),
      p('prayer-morning-2-macarius'),
      p('prayer-morning-4-basil'),
      p('prayer-morning-5-trinity'),
      p('prayer-morning-angel'),
      p('prayer-morning-theotokos'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-trisagion-to-our-father'),
      ps('psalm-6'),
      ps('psalm-26'),
      p('prayer-evening-1-macarius'),
      p('prayer-evening-3-holy-spirit'),
      p('prayer-evening-4-macarius'),
      p('prayer-evening-5-basil'),
      p('prayer-evening-angel'),
      p('prayer-evening-cross'),
    ],
  },
  wed: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      p('prayer-morning-troparia-trinity'),
      ps('psalm-50'),
      ps('psalm-26'),
      p('prayer-creed'),
      p('prayer-morning-1-macarius'),
      p('prayer-morning-2-macarius'),
      p('prayer-morning-5-trinity'),
      p('prayer-morning-angel'),
      p('prayer-morning-theotokos'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-trisagion-to-our-father'),
      ps('psalm-50'),
      ps('psalm-87'),
      p('prayer-evening-2-antiochus'),
      p('prayer-evening-3-holy-spirit'),
      p('prayer-evening-5-basil'),
      p('prayer-evening-angel'),
      p('prayer-evening-theotokos'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-evening-cross'),
    ],
  },
  thu: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      p('prayer-morning-troparia-trinity'),
      ps('psalm-50'),
      ps('psalm-102'),
      p('prayer-creed'),
      p('prayer-morning-3-basil'),
      p('prayer-morning-4-basil'),
      p('prayer-morning-5-trinity'),
      p('prayer-morning-angel'),
      p('prayer-morning-theotokos'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-trisagion-to-our-father'),
      ps('psalm-22'),
      ps('psalm-142'),
      p('prayer-evening-1-macarius'),
      p('prayer-evening-4-macarius'),
      p('prayer-evening-6-chrysostom-24'),
      p('prayer-evening-angel'),
      p('prayer-evening-theotokos'),
      p('prayer-evening-jesus-forgive'),
    ],
  },
  fri: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      p('prayer-morning-troparia-trinity'),
      ps('psalm-50'),
      ps('psalm-142'),
      p('prayer-creed'),
      p('prayer-morning-1-macarius'),
      p('prayer-morning-3-basil'),
      p('prayer-morning-4-basil'),
      p('prayer-morning-angel'),
      p('prayer-morning-theotokos'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-trisagion-to-our-father'),
      ps('psalm-6'),
      ps('psalm-50'),
      p('prayer-evening-2-antiochus'),
      p('prayer-evening-3-holy-spirit'),
      p('prayer-evening-4-macarius'),
      p('prayer-evening-5-basil'),
      p('prayer-evening-jesus-forgive'),
      p('prayer-evening-cross'),
    ],
  },
  sat: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      p('prayer-morning-troparia-trinity'),
      ps('psalm-50'),
      ps('psalm-90'),
      p('prayer-creed'),
      p('prayer-morning-1-macarius'),
      p('prayer-morning-2-macarius'),
      p('prayer-morning-4-basil'),
      p('prayer-morning-5-trinity'),
      p('prayer-morning-angel'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-trisagion-to-our-father'),
      ps('psalm-22'),
      ps('psalm-90'),
      p('prayer-evening-1-macarius'),
      p('prayer-evening-3-holy-spirit'),
      p('prayer-evening-5-basil'),
      p('prayer-evening-angel'),
      p('prayer-evening-theotokos'),
      p('prayer-evening-jesus-forgive'),
    ],
  },
  sun: {
    morning: [
      p('prayer-publican'),
      p('prayer-heavenly-king'),
      p('prayer-trisagion-to-our-father'),
      p('prayer-sunday-doxology'),
      ps('psalm-102'),
      ps('psalm-50'),
      p('prayer-creed'),
      p('prayer-morning-4-basil'),
      p('prayer-morning-5-trinity'),
      p('prayer-morning-angel'),
      p('prayer-morning-theotokos'),
      p('prayer-optina'),
    ],
    evening: [
      p('prayer-trisagion-to-our-father'),
      p('prayer-sunday-doxology'),
      ps('psalm-102'),
      ps('psalm-22'),
      p('prayer-evening-1-macarius'),
      p('prayer-evening-5-basil'),
      p('prayer-evening-6-chrysostom-24'),
      p('prayer-evening-theotokos'),
      p('prayer-evening-jesus-forgive'),
    ],
  },
};

function getSessionRefs(
  mode: PrayerMode,
  slot: DailySlot,
  dayOfWeek: DayOfWeek,
): SessionTextRef[] {
  if (mode === 'no_strength') {
    const dayPlan = NO_STRENGTH_CYCLE[dayOfWeek];
    return slot === 'evening' ? dayPlan.evening : dayPlan.morning;
  }

  if (slot === 'hour_3') {
    return mode === 'deep_rhythm'
      ? [p('prayer-trisagion-to-our-father'), ps('psalm-26'), p('prayer-hour-3')]
      : [p('prayer-hour-3'), p('prayer-our-father')];
  }

  if (slot === 'hour_6') {
    if (mode === 'hard_times') {
      return HARD_TIMES_CYCLE[dayOfWeek].hour_6;
    }
    return mode === 'deep_rhythm'
      ? [p('prayer-trisagion-to-our-father'), ps('psalm-90'), p('prayer-hour-6')]
      : [p('prayer-hour-6'), p('prayer-our-father')];
  }

  if (slot === 'hour_9') {
    return mode === 'deep_rhythm'
      ? [p('prayer-trisagion-to-our-father'), ps('psalm-142'), p('prayer-hour-9')]
      : [p('prayer-hour-9'), p('prayer-glory-to-god')];
  }

  const normalizedSlot = slot === 'evening' ? 'evening' : 'morning';

  switch (mode) {
    case 'hard_times':
      return HARD_TIMES_CYCLE[dayOfWeek][normalizedSlot];
    case 'first_steps':
      return FIRST_STEPS_CYCLE[dayOfWeek][normalizedSlot];
    case 'living_rhythm':
      return LIVING_RHYTHM_CYCLE[dayOfWeek][normalizedSlot];
    case 'deep_rhythm':
      return DEEP_RHYTHM_CYCLE[dayOfWeek][normalizedSlot];
  }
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

  if (mode === 'first_steps') {
    return { scripture: gospel };
  }

  // Для «Живого» и «Глубокого ритма» доступны оба чтения дня: Евангелие и Апостол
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
  } else {
    steps = FULL_FLOW_STEPS;
  }

  const quote: PatristicQuote = selectQuoteForSession(mode, slot, dayOfWeek);
  const offeringPrompt = selectOfferingPrompt(mode, slot);
  const refs = getSessionRefs(mode, slot, dayOfWeek);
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
    glossary: GLOSSARY,
  };
}
