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
    'Церковь читает этот псалом перед Причастием, потому что Христос Сам называет Себя Добрым Пастырем, ведущим к тихим водам. Строки «Ты приготовил предо мною трапезу» и «чаша моя преисполнена» с первых веков понимались как живой образ Евхаристии. Этот псалом снимает внутреннее напряжение и напоминает: к Чаше ты идёшь не на суд, а к Тому, Кто заботится о твоей душе.',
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

/** Пул молитв святых перед Чашей (чередуется при каждой новой подготовке). */
export const COMMUNION_ROTATING_PRAYER_IDS = [
  'comm-1-basil',
  'comm-2-chrysostom',
  'comm-6-symeon',
] as const;

/** Неизменный финальный якорь перед Причастием («Верую, Господи, и исповедую…»). */
export const COMMUNION_ANCHOR_PRAYER_ID = 'comm-10-creed-confess';

const COMMUNION_ROTATION_KEY = 'molitvennik_communion_rotation_v1';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Возвращает текущий шаг автоматической ротации Причастия.
 * При наступлении нового календарного дня автоматически сдвигает индекс на +1,
 * чтобы Евангелие о Встрече и молитвы святых не приедались.
 */
export function loadOrAdvanceCommunionRotation(): number {
  const today = getTodayIsoDate();
  if (typeof window === 'undefined' || !window.localStorage) {
    return 0;
  }
  try {
    const raw = window.localStorage.getItem(COMMUNION_ROTATION_KEY);
    if (!raw) {
      window.localStorage.setItem(
        COMMUNION_ROTATION_KEY,
        JSON.stringify({ lastDateKey: today, step: 0 }),
      );
      return 0;
    }
    const parsed = JSON.parse(raw) as { lastDateKey?: string; step?: number };
    const prevStep = typeof parsed.step === 'number' ? parsed.step : 0;
    if (parsed.lastDateKey !== today) {
      const nextStep = prevStep + 1;
      window.localStorage.setItem(
        COMMUNION_ROTATION_KEY,
        JSON.stringify({ lastDateKey: today, step: nextStep }),
      );
      return nextStep;
    }
    return prevStep;
  } catch {
    return 0;
  }
}

export function saveCommunionRotationStep(step: number): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(
      COMMUNION_ROTATION_KEY,
      JSON.stringify({ lastDateKey: getTodayIsoDate(), step }),
    );
  } catch {
    // Тихо игнорируем ограничения хранилища
  }
}

export function getRotatedCommunionPrayers(
  level: CommunionPrepLevel,
  rotationStep: number,
): string[] {
  const pool = [...COMMUNION_ROTATING_PRAYER_IDS];
  const offset = ((rotationStep % pool.length) + pool.length) % pool.length;
  const rotated = [...pool.slice(offset), ...pool.slice(0, offset)];

  if (level === 'quiet_encounter') {
    return [rotated[0], COMMUNION_ANCHOR_PRAYER_ID];
  }

  return [...rotated, COMMUNION_ANCHOR_PRAYER_ID];
}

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
    ru: 'Благодарственные молитвы после Причастия',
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
