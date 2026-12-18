import type {
  CommunionPrepLevel,
  CommunionPrepRule,
  CommunionThanksgiving,
  ConfessionQuestion,
  ConfessionTopicCategory,
} from '../types';
import { COMMUNION_ENCOUNTER_GOSPELS } from './communionGospels';
import { COMMUNION_PRAYERS, THANKSGIVING_PRAYERS } from './communionPrayers';

export { COMMUNION_ENCOUNTER_GOSPELS, COMMUNION_PRAYERS, THANKSGIVING_PRAYERS };

/**
 * Евхаристические пояснения к псалмам, которые читаются перед Причастием.
 * Показываются внутри правила ко Причастию под рубрикой «Почему этот псалом перед Причастием».
 */
export const COMMUNION_PSALM_NOTES: Record<string, string> = {
  'psalm-22':
    'Церковь читает этот псалом перед Причастием, потому что Христос Сам называет Себя Добрым Пастырем, ведущим к тихим водам. Строки «Ты приготовил предо мною трапезу» и «чаша моя преисполнена» с первых веков понимались как живой образ Евхаристии. Этот псалом снимает внутреннее напряжение и напоминает: к Чаше вы идёте не на суд, а к Тому, Кто заботится о вашей душе.',
  'psalm-23':
    'Псалом открывается вопросом: «Кто взойдёт на гору Господню?» — и сразу собирает сердце перед приближением к святыне. Слова о «вратах вечных», которым велено подняться навстречу Царю Славы, древние отцы относили к дверям человеческой души, открывающимся навстречу Христу. Читая его перед Чашей, мы просим Господа Самому войти туда, куда нам не дотянуться своими силами.',
  'psalm-33':
    'В древней Церкви стих «Вкусите и увидите, как благ Господь» пели прямо во время причащения верующих, как причастный стих Литургии. Это псалом не о собственных заслугах, а о живом опыте встречи с Богом, Который слышит простого, уставшего и сокрушённого человека. Он помогает подходить к Причастию не с холодной тревогой, а с тихим доверием и благодарностью.',
  'psalm-41':
    'Образ жаждущей лани, ищущей потоки воды в сухой земле, точно передаёт тоску души по живому Богу. Перед Причастием этот псалом не требует изображать духовный восторг — напротив, он честно говорит о слезах, усталости и внутреннем унынии, в которые входит надежда на Христа. Он настраивает идти к Чаше не с маской благополучия, а с настоящей жаждой живой воды.',
  'psalm-50':
    'Псалом Давида помогает честно, без самооправданий и без отчаяния назвать перед Богом то, что тяготит совесть. В его центре не страх наказания, а просьба о новом, чистом сердце и обновлении духа — именно о том, что совершает в человеке встреча со Христом. Он очищает внутреннее пространство, чтобы слова покаяния перешли в мирное принятие дара.',
  'psalm-115':
    'Строка «Чашу спасения приму и имя Господне призову» прямо звучит в православной Литургии в момент причащения у престола. Весь этот короткий псалом пронизан удивлением человека, который понимает: за дар Божией любви невозможно расплатиться делами, его можно только с благодарностью принять. Он переводит подготовку из тревожного подсчёта грехов в радостное благодарение за дар жизни.',
};

export function getCommunionPsalmNote(psalmId: string): string | undefined {
  return COMMUNION_PSALM_NOTES[psalmId];
}

/** Пул из 9 сменяемых молитв Последования (10-я «Верую, Господи» — постоянный якорь). */
export const COMMUNION_ROTATING_PRAYER_IDS = [
  'comm-1-basil',
  'comm-2-chrysostom',
  'comm-3-metaphrastes',
  'comm-4-damascene',
  'comm-5-basil',
  'comm-6-symeon',
  'comm-7-chrysostom',
  'comm-8-chrysostom',
  'comm-9-damascene',
] as const;

/** Неизменный финальный якорь перед Причастием («Верую, Господи, и исповедую»). */
export const COMMUNION_ANCHOR_PRAYER_ID = 'comm-10-creed-confess';

const COMMUNION_CIRCLE_KEY = 'communionCircleIndex';
const LEGACY_COMMUNION_ROTATION_KEY = 'molitvennik_communion_rotation_v1';

/**
 * Загружает текущий индекс круга молитв ко Причастию из localStorage.
 * При отсутствии нового ключа мягко переносит значение из прежнего хранилища ротации.
 */
export function loadCommunionCircleIndex(): number {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 0;
  }
  try {
    const raw = window.localStorage.getItem(COMMUNION_CIRCLE_KEY);
    if (raw !== null) {
      const parsed = Number.parseInt(raw, 10);
      if (Number.isFinite(parsed) && parsed >= 0) {
        return parsed;
      }
    }

    const legacyRaw = window.localStorage.getItem(LEGACY_COMMUNION_ROTATION_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as { step?: number };
      const migrated =
        typeof legacy.step === 'number' && Number.isFinite(legacy.step) && legacy.step >= 0
          ? Math.floor(legacy.step)
          : 0;
      window.localStorage.setItem(COMMUNION_CIRCLE_KEY, String(migrated));
      return migrated;
    }

    window.localStorage.setItem(COMMUNION_CIRCLE_KEY, '0');
    return 0;
  } catch {
    return 0;
  }
}

export function saveCommunionCircleIndex(index: number): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    const normalized = Math.max(0, Math.floor(index));
    window.localStorage.setItem(COMMUNION_CIRCLE_KEY, String(normalized));
  } catch {
    // Тихо игнорируем ограничения хранилища
  }
}

export function advanceCommunionCircleIndex(): number {
  const next = loadCommunionCircleIndex() + 1;
  saveCommunionCircleIndex(next);
  return next;
}

export function getRotatedCommunionPrayers(
  level: CommunionPrepLevel,
  circleIndex: number,
): string[] {
  const pool = [...COMMUNION_ROTATING_PRAYER_IDS];
  const safeIndex = ((Math.floor(circleIndex) % pool.length) + pool.length) % pool.length;

  if (level === 'quiet_encounter') {
    return [pool[safeIndex], COMMUNION_ANCHOR_PRAYER_ID];
  }

  // В глубоком ритме берём 3 разные молитвы подряд (круги 1–3 покрывают все 9 молитв без повторов)
  const start = ((Math.floor(circleIndex) * 3) % pool.length + pool.length) % pool.length;
  const trio = [
    pool[start],
    pool[(start + 1) % pool.length],
    pool[(start + 2) % pool.length],
  ];
  return [...trio, COMMUNION_ANCHOR_PRAYER_ID];
}

export function getCommunionCirclePosition(
  level: CommunionPrepLevel,
  circleIndex: number,
): { current: number; total: number } {
  const total = level === 'quiet_encounter' ? COMMUNION_ROTATING_PRAYER_IDS.length : 3;
  const current = (((Math.floor(circleIndex) % total) + total) % total) + 1;
  return { current, total };
}

/** Вопросы к сердцу перед Чашей (тихое размышление без полей ввода). */
export const BEFORE_CHALICE_QUESTIONS: string[] = [
  'Есть ли человек, на которого я держу обиду — и готов ли я хотя бы в сердце отпустить её перед Чашей?',
  'С чем я на самом деле иду сегодня ко Христу — с благодарностью, усталостью, растерянностью или просьбой о помощи?',
  'Чего я сейчас больше всего боюсь или чего стыжусь — и могу ли принести это Богу честно, без маски?',
  'Что в моей жизни сейчас нуждается в Его исцелении больше всего?',
];

export const BEFORE_CHALICE_FOOTER_NOTE =
  'Не спешите отвечать на всё сразу. Побудьте минуту с тем вопросом, который отозвался.';

/** Вопросы к сердцу после Причастия (тихое размышление без полей ввода). */
export const AFTER_CHALICE_QUESTIONS: string[] = [
  'За что мне особенно хочется поблагодарить Бога прямо сейчас?',
  'Как я хочу пронести этот тихий мир через сегодняшний день — в делах, разговорах и усталости?',
  'Кому рядом со мной сегодня особенно нужны тепло, терпение или простое доброе слово?',
  'Какую одну мысль или просьбу я хочу унести с собой из сегодняшнего Причастия?',
];

export const AFTER_CHALICE_FOOTER_NOTE =
  'Не торопитесь подбирать правильные слова — просто бережно сохраните то, что сейчас живо в сердце.';

export const COMMUNION_PREP_RULES: Record<CommunionPrepLevel, CommunionPrepRule> = {
  quiet_encounter: {
    level: 'quiet_encounter',
    title: 'Тихая встреча',
    subtitle: '1 Евангелие о Встрече · 1 светлый псалом · 2 ключевые молитвы · тихая пауза',
    estimatedMinutes: 10,
    pastoralNote: {
      id: 'comm-note-quiet',
      placement: 'before',
      tone: 'comfort',
      text: 'Спокойная, собранная подготовка к Чаше — для частых причастников и тех дней, когда важно сохранить ясность и тишину сердца без перегрузки.',
    },
    psalmHint: 'Выберите один светлый псалом (или прочтите оба — не спеша)',
    psalmRefs: [
      { psalmId: 'psalm-22', note: '«Господь — Пастырь мой»' },
      { psalmId: 'psalm-33', note: '«Вкусите и увидите, как благ Господь»' },
    ],
    prayerIds: ['comm-2-chrysostom', 'comm-10-creed-confess'],
  },

  deep_encounter: {
    level: 'deep_encounter',
    title: 'Глубокая встреча',
    subtitle: '1 Евангелие о Встрече · 2–3 светлых псалма · 4 молитвы Последования · тихая пауза',
    estimatedMinutes: 20,
    pastoralNote: {
      id: 'comm-note-deep',
      placement: 'before',
      tone: 'honesty',
      text: 'Неспешная библейско-молитвенная подготовка к Встрече: чтение Евангелия, светлые псалмы и четыре самые пронзительные молитвы Последования.',
    },
    psalmHint: 'Прочтите 2–3 псалма или все четыре — спокойно, без спешки',
    psalmRefs: [
      { psalmId: 'psalm-22', note: '«Господь — Пастырь мой»' },
      { psalmId: 'psalm-33', note: '«Вкусите и увидите, как благ Господь»' },
      { psalmId: 'psalm-41', note: '«Как лань желает к потокам воды, так желает душа моя к Тебе, Боже»' },
      { psalmId: 'psalm-115', note: '«Чашу спасения приму и имя Господне призову»' },
    ],
    prayerIds: [
      'comm-1-basil',
      'comm-2-chrysostom',
      'comm-6-symeon',
      'comm-10-creed-confess',
    ],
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
    gentleHint: 'Заметьте усталость или спешку, не обвиняя себя, а принося это Богу.',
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
    gentleHint: 'Исповедь — это и место, где можно попросить помощи в том, с чем не справляетесь сами.',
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
    ru: 'Благодарственные молитвы после Причастия',
  },
  introRemark: {
    id: 'rem-thanks-1',
    placement: 'before',
    tone: 'comfort',
    text: 'Побудьте в тишине благодарности — даже если сейчас нет ярких переживаний, Христос уже соединился с вами.',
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
