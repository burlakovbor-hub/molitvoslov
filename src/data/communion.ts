import type {
  CanonId,
  CommunionCanon,
  CommunionPrayerCircle,
  CommunionPrepLevel,
  CommunionPrepRule,
  CommunionThanksgiving,
  ConfessionQuestion,
  ConfessionTopicCategory,
  PrayerItem,
} from '../types';
import {
  COMMUNION_PRAYERS as BASE_COMMUNION_PRAYERS,
  THANKSGIVING_PRAYERS,
} from './communionPrayers';
import { COMMUNION_PRAYERS_EXTRA } from './communionPrayersExtra';
import { canonCommunion } from './canonCommunion';
import { canonCommunionAlt } from './canonCommunionAlt';

export const COMMUNION_PRAYERS: Record<string, PrayerItem> = {
  ...BASE_COMMUNION_PRAYERS,
  ...COMMUNION_PRAYERS_EXTRA,
};

export { THANKSGIVING_PRAYERS, canonCommunion, canonCommunionAlt };

export const COMMUNION_CANONS: Record<CanonId, CommunionCanon> = {
  communion_main: canonCommunion,
  communion_alt: canonCommunionAlt,
};

export const COMMUNION_CANON_ORDER: CanonId[] = [
  'communion_main',
  'communion_alt',
];

export function getActiveCommunionCanonId(
  circleIndex: number,
  canonOffset = 0,
): CanonId {
  const total = COMMUNION_CANON_ORDER.length;
  const idx = (((Math.trunc(circleIndex) + Math.trunc(canonOffset)) % total) + total) % total;
  return COMMUNION_CANON_ORDER[idx];
}

export const COMMUNION_ANCHOR_PRAYER_ID = 'comm-10-creed-confess';

export const COMMUNION_PRAYER_ORDER: string[] = [
  'comm-1-basil',
  'comm-2-chrysostom',
  'comm-3-metaphrastes',
  'comm-4-damascene',
  'comm-5-basil',
  'comm-6-symeon',
  'comm-7-chrysostom',
  'comm-8-chrysostom',
  'comm-9-damascene',
  'comm-11-chrysostom-extra',
  'comm-12-basil-extra',
  'comm-13-symeon-extra',
  'comm-14-ephraim',
  'comm-15-palamas',
  'comm-16-mark-ephesus',
  'comm-17-ambrose',
  'comm-18-damascene-extra',
  'comm-19-chrysostom-short',
  COMMUNION_ANCHOR_PRAYER_ID,
];

/**
 * Три сбалансированных круга молитв из общего пула (19 молитв),
 * чтобы правило оставалось живым и не приедалось, а объём оставался посильным.
 * Молитва «Верую, Господи, и исповедую» неизменно завершает любой набор.
 */
export const COMMUNION_PRAYER_CIRCLES: CommunionPrayerCircle[] = [
  {
    index: 0,
    title: 'Набор 1 · Классический круг',
    theme: 'Основа Последования: святители Василий, Иоанн Златоуст и прп. Симеон',
    shortPrayerIds: [
      'comm-1-basil',
      'comm-2-chrysostom',
      'comm-6-symeon',
      COMMUNION_ANCHOR_PRAYER_ID,
    ],
    fullPrayerIds: [
      'comm-1-basil',
      'comm-2-chrysostom',
      'comm-3-metaphrastes',
      'comm-4-damascene',
      'comm-5-basil',
      'comm-6-symeon',
      'comm-7-chrysostom',
      'comm-8-chrysostom',
      COMMUNION_ANCHOR_PRAYER_ID,
    ],
  },
  {
    index: 1,
    title: 'Набор 2 · Покаяние и врачевание',
    theme: 'Молитвы о прощении, надежде и исцелении сердца перед Чашей',
    shortPrayerIds: [
      'comm-3-metaphrastes',
      'comm-11-chrysostom-extra',
      'comm-14-ephraim',
      COMMUNION_ANCHOR_PRAYER_ID,
    ],
    fullPrayerIds: [
      'comm-9-damascene',
      'comm-11-chrysostom-extra',
      'comm-12-basil-extra',
      'comm-14-ephraim',
      'comm-17-ambrose',
      'comm-18-damascene-extra',
      'comm-1-basil',
      'comm-19-chrysostom-short',
      COMMUNION_ANCHOR_PRAYER_ID,
    ],
  },
  {
    index: 2,
    title: 'Набор 3 · Свет, мир и любовь',
    theme: 'Прп. Симеон Новый Богослов, свт. Григорий Палама и свт. Марк Эфесский',
    shortPrayerIds: [
      'comm-4-damascene',
      'comm-13-symeon-extra',
      'comm-15-palamas',
      COMMUNION_ANCHOR_PRAYER_ID,
    ],
    fullPrayerIds: [
      'comm-13-symeon-extra',
      'comm-15-palamas',
      'comm-16-mark-ephesus',
      'comm-2-chrysostom',
      'comm-5-basil',
      'comm-6-symeon',
      'comm-12-basil-extra',
      'comm-17-ambrose',
      COMMUNION_ANCHOR_PRAYER_ID,
    ],
  },
];

export function normalizeCommunionCircleIndex(circleIndex: number): number {
  const total = COMMUNION_PRAYER_CIRCLES.length;
  return ((Math.trunc(circleIndex) % total) + total) % total;
}

export function getCommunionCircle(circleIndex: number): CommunionPrayerCircle {
  return COMMUNION_PRAYER_CIRCLES[normalizeCommunionCircleIndex(circleIndex)];
}

export function getCommunionPrayerIdsForCircle(
  level: CommunionPrepLevel,
  circleIndex: number,
): string[] {
  const circle = getCommunionCircle(circleIndex);
  return level === 'short_frequent'
    ? circle.shortPrayerIds
    : circle.fullPrayerIds;
}

export const COMMUNION_PREP_RULES: Record<CommunionPrepLevel, CommunionPrepRule> = {
  short_frequent: {
    level: 'short_frequent',
    title: 'Краткий (частый причастник)',
    subtitle: 'Псалом 22 + 4 молитвы подвижного круга (без канонов)',
    whoIsItFor:
      'Для регулярного причащения и будней: живая, собранная молитва без перегрузки.',
    estimatedMinutes: { min: 15, max: 20 },
    pastoralNote: {
      id: 'comm-note-short',
      placement: 'before',
      tone: 'honesty',
      text: 'Без канонов — Псалом 22 и 4 молитвы текущего круга (включая «Верую, Господи, и исповедую»). Объём остаётся компактным, а состав можно обновлять перед каждой подготовкой.',
    },
    openingQuoteId: 'quote-communion-prep',
    canonIds: [],
    psalmRefs: [
      { psalmId: 'psalm-22', note: 'О Пастыре, Который Сам питает душу' },
    ],
    prayerIds: COMMUNION_PRAYER_CIRCLES[0].shortPrayerIds,
  },
  full_meaningful: {
    level: 'full_meaningful',
    title: 'Полный осмысленный',
    subtitle: 'Псалмы 22, 23, 115 + 9 молитв подвижного круга (без канонов)',
    whoIsItFor:
      'Когда есть время спокойно подготовиться за 1–2 дня и прочитать каждую молитву без спешки.',
    estimatedMinutes: { min: 30, max: 40 },
    pastoralNote: {
      id: 'comm-note-full',
      placement: 'before',
      tone: 'honesty',
      text: 'Без канонов — Псалтирь (22, 23, 115) и 9 молитв текущего круга с отметкой прочитанного.',
    },
    openingQuoteId: 'quote-communion-prep',
    canonIds: [],
    psalmRefs: [
      { psalmId: 'psalm-22', note: '«Господь — Пастырь мой»' },
      { psalmId: 'psalm-23', note: '«Поднимите, врата, верхи ваши — войдёт Царь славы»' },
      { psalmId: 'psalm-115', note: '«Чашу спасения приму»' },
    ],
    prayerIds: COMMUNION_PRAYER_CIRCLES[0].fullPrayerIds,
  },
  extended_with_canons: {
    level: 'extended_with_canons',
    title: 'Основательный с каноном',
    subtitle: '1 Канон ко Причащению (чередуются 2) + Псалмы 22, 23, 115 + 9 молитв круга',
    whoIsItFor:
      'Для тех, кто любит длинную подготовку с одним из двух Канонов ко Святому Причащению.',
    estimatedMinutes: { min: 40, max: 50 },
    pastoralNote: {
      id: 'comm-note-extended',
      placement: 'before',
      tone: 'comfort',
      text: 'В подготовку входит один Канон ко Святому Причащению — два канона чередуются автоматически при смене набора молитв (при желании канон можно переключить вручную). Правило удобно разделить на 1–2 дня с отметками.',
    },
    openingQuoteId: 'quote-communion-prep',
    canonIds: ['communion_main', 'communion_alt'],
    psalmRefs: [
      { psalmId: 'psalm-22', note: '«Господь — Пастырь мой»' },
      { psalmId: 'psalm-23', note: '«Поднимите, врата, верхи ваши — войдёт Царь славы»' },
      { psalmId: 'psalm-115', note: '«Чашу спасения приму»' },
    ],
    prayerIds: COMMUNION_PRAYER_CIRCLES[0].fullPrayerIds,
  },
};

export const CONFESSION_CATEGORY_LABELS: Record<ConfessionTopicCategory, string> = {
  god_and_prayer: 'Отношения с Богом',
  neighbors_and_love: 'Ближние и любовь',
  self_and_honesty: 'Честность с собой',
  work_and_world: 'Труд и мир',
  wounds_and_struggles: 'Раны и трудности',
};

export const CONFESSION_QUESTIONS: ConfessionQuestion[] = [
  {
    id: 'cq-god-1',
    category: 'god_and_prayer',
    question: 'Превращалась ли моя молитва в формальную обязанность, которую хочется поскорее «отбыть»?',
    gentleHint: 'Заметь усталость или спешку, не обвиняя себя, а принося это Богу.',
  },
  {
    id: 'cq-god-2',
    category: 'god_and_prayer',
    question: 'Пытался ли я скрывать от Бога своё настоящее состояние (злость, сомнения, пустоту)?',
  },
  {
    id: 'cq-god-3',
    category: 'god_and_prayer',
    question: 'Не искал ли я в духовной жизни контроля или «сделки с Богом» вместо доверия?',
  },
  {
    id: 'cq-neigh-1',
    category: 'neighbors_and_love',
    question: 'Кого из близких я ранил резким словом, раздражением или холодным молчанием?',
  },
  {
    id: 'cq-neigh-2',
    category: 'neighbors_and_love',
    question: 'Ношу ли я в сердце застарелую обиду или желание доказать свою правоту любой ценой?',
  },
  {
    id: 'cq-neigh-3',
    category: 'neighbors_and_love',
    question: 'Проходил ли я мимо человека, которому нужна была простая забота или внимание?',
  },
  {
    id: 'cq-self-1',
    category: 'self_and_honesty',
    question: 'Где я жил(а) «на автопилоте», убегая от тишины в суету, ленты или пустые разговоры?',
  },
  {
    id: 'cq-self-2',
    category: 'self_and_honesty',
    question: 'Говорил ли я неправду, преувеличивал или приукрашивал себя ради одобрения людей?',
  },
  {
    id: 'cq-self-3',
    category: 'self_and_honesty',
    question: 'Сравнивал ли я себя с другими с завистью или, наоборот, с тайным превозношением?',
  },
  {
    id: 'cq-work-1',
    category: 'work_and_world',
    question: 'Делал ли я свою работу небрежно или, напротив, делал из работы идола, забывая о людях?',
  },
  {
    id: 'cq-work-2',
    category: 'work_and_world',
    question: 'Отзывался ли я с осуждением о коллегах, начальниках или тех, кто со мной не согласен?',
  },
  {
    id: 'cq-work-3',
    category: 'work_and_world',
    question: 'Умел ли я останавливаться для отдыха и благодарения за то, что уже имею?',
  },
  {
    id: 'cq-wound-1',
    category: 'wounds_and_struggles',
    question: 'Где я поддался унынию, страху или зависимости, которые забирают внутреннюю свободу?',
    gentleHint: 'Исповедь — это и место, где можно попросить помощи в том, с чем не справляешься сам.',
  },
  {
    id: 'cq-wound-2',
    category: 'wounds_and_struggles',
    question: 'Есть ли старая боль или непрощённая ситуация, которая до сих пор мешает дышать?',
  },
];

export const COMMUNION_THANKSGIVING: CommunionThanksgiving = {
  id: 'communion-thanksgiving-main',
  title: {
    ru: 'Благодарственные молитвы по Святом Причащении',
    csl: 'Моли́твы по Святе́м Причаще́нии',
  },
  introRemark: {
    id: 'rem-thanks-1',
    placement: 'before',
    tone: 'comfort',
    text: 'Побудь в тишине благодарности — даже если сейчас нет ярких переживаний, Христос уже соединился с тобой.',
  },
  prayerIds: [
    'thanks-0-intro',
    'thanks-1-main',
    'thanks-2-basil',
    'thanks-3-metaphrastes',
    'thanks-4-body',
    'thanks-5-theotokos',
    'thanks-6-closing',
  ],
  estimatedMinutes: { min: 10, max: 14 },
};
