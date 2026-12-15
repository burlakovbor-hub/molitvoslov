import type { DayOfWeek, LiturgicalSeason } from '../types';

export type OrthodoxLiturgicalPeriod =
  | 'pentecostarion'
  | 'after_pentecost'
  | 'svyatki'
  | 'triodion_prep'
  | 'great_lent'
  | 'holy_week';

export type OrthodoxFastKind =
  | 'none'
  | 'holy_week'
  | 'great_lent'
  | 'peter_fast'
  | 'dormition_fast'
  | 'nativity_fast'
  | 'one_day_strict'
  | 'cheesefare'
  | 'wed_fri';

export interface OrthodoxDayInfo {
  dateKey: string;
  monthDayKey: string;
  dayOfWeek: DayOfWeek;
  paschaDate: Date;
  upcomingPaschaDate: Date;
  daysFromPascha: number;
  daysUntilNextPascha: number;
  period: OrthodoxLiturgicalPeriod;
  periodLabel: string;
  /** Номер седмицы по Пятидесятнице (1..38), если день относится к периоду по Пятидесятнице. */
  pentecostWeek: number | null;
  /** Номер седмицы Луки (1..22) после «лукиной переступки» (с понедельника после Недели по Воздвижении). */
  lukanWeek: number | null;
  /** Дата понедельника начала чтения Луки («лукина переступка») для текущего пасхального круга. */
  lukanJumpMondayKey: string;
  /** Точное описание седмицы/недели относительно Пасхи или Пятидесятницы. */
  relativeWeekLabel: string;
  liturgicalTitle: string;
  season: LiturgicalSeason;
  fastKind: OrthodoxFastKind;
  fastLabel: string | null;
  feastTitle?: string;
  lectionaryKey: string;
  isFastFreeWeek: boolean;
  /** Будний день Великого поста (Пн–Пт 1–6 седмиц, без великого праздника), когда полная Литургия не служится. */
  isAliturgicalLentenWeekday: boolean;
  /** Мягкая пометка о характере чтения дня (например, в будни Великого поста). */
  readingNote?: string;
}

interface FixedFeastMeta {
  title: string;
  shortTitle: string;
  lectionaryKey: string;
  strictFast?: boolean;
  abolishesWedFriFast?: boolean;
  isGreatFeast?: boolean;
}

/**
 * Неподвижные двунадесятые, великие и особо чтимые праздники (по новому стилю, `MM-DD`).
 */
export const FIXED_FEASTS: Record<string, FixedFeastMeta> = {
  '01-06': {
    title: 'Навечерие Рождества Христова (Рождественский сочельник)',
    shortTitle: 'Рождественский сочельник',
    lectionaryKey: 'feast:01-06',
    strictFast: true,
  },
  '01-07': {
    title: 'Рождество Господа Бога и Спаса нашего Иисуса Христа',
    shortTitle: 'Рождество Христово',
    lectionaryKey: 'feast:01-07',
    abolishesWedFriFast: true,
    isGreatFeast: true,
  },
  '01-08': {
    title: 'Собор Пресвятой Богородицы',
    shortTitle: 'Собор Пресвятой Богородицы',
    lectionaryKey: 'feast:01-08',
  },
  '01-14': {
    title: 'Обрезание Господне и память свт. Василия Великого',
    shortTitle: 'Обрезание Господне и свт. Василий Великий',
    lectionaryKey: 'feast:01-14',
    isGreatFeast: true,
  },
  '01-18': {
    title: 'Навечерие Богоявления (Крещенский сочельник)',
    shortTitle: 'Крещенский сочельник',
    lectionaryKey: 'feast:01-18',
    strictFast: true,
  },
  '01-19': {
    title: 'Святое Богоявление. Крещение Господне',
    shortTitle: 'Богоявление (Крещение)',
    lectionaryKey: 'feast:01-19',
    abolishesWedFriFast: true,
    isGreatFeast: true,
  },
  '01-20': {
    title: 'Собор Предтечи и Крестителя Господня Иоанна',
    shortTitle: 'Собор Иоанна Предтечи',
    lectionaryKey: 'feast:01-20',
  },
  '02-12': {
    title:
      'Собор Вселенских учителей и святителей Василия Великого, Григория Богослова и Иоанна Златоуста',
    shortTitle: 'Собор Трёх святителей',
    lectionaryKey: 'feast:02-12',
  },
  '02-15': {
    title: 'Сретение Господа Бога и Спаса нашего Иисуса Христа',
    shortTitle: 'Сретение Господне',
    lectionaryKey: 'feast:02-15',
    isGreatFeast: true,
  },
  '04-07': {
    title: 'Благовещение Пресвятой Богородицы',
    shortTitle: 'Благовещение',
    lectionaryKey: 'feast:04-07',
    isGreatFeast: true,
  },
  '05-22': {
    title:
      'Перенесение мощей святителя и чудотворца Николая из Мир Ликийских в Бар',
    shortTitle: 'Свт. Николай Чудотворец (вешний)',
    lectionaryKey: 'feast:05-22',
  },
  '07-07': {
    title: 'Рождество честного славного Пророка, Предтечи и Крестителя Господня Иоанна',
    shortTitle: 'Рождество Иоанна Предтечи',
    lectionaryKey: 'feast:07-07',
    isGreatFeast: true,
  },
  '07-12': {
    title: 'Славных и всехвальных первоверховных апостолов Петра и Павла',
    shortTitle: 'Апостолов Петра и Павла',
    lectionaryKey: 'feast:07-12',
    isGreatFeast: true,
  },
  '07-21': {
    title: 'Явление иконы Пресвятой Богородицы во граде Казани',
    shortTitle: 'Казанская икона Божией Матери',
    lectionaryKey: 'feast:07-21',
  },
  '08-19': {
    title: 'Преображение Господа Бога и Спаса нашего Иисуса Христа',
    shortTitle: 'Преображение Господне',
    lectionaryKey: 'feast:08-19',
    isGreatFeast: true,
  },
  '08-28': {
    title: 'Успение Пресвятой Владычицы нашей Богородицы',
    shortTitle: 'Успение Богородицы',
    lectionaryKey: 'feast:08-28',
    isGreatFeast: true,
  },
  '09-11': {
    title: 'Усекновение главы Пророка, Предтечи и Крестителя Господня Иоанна',
    shortTitle: 'Усекновение главы Иоанна Предтечи',
    lectionaryKey: 'feast:09-11',
    strictFast: true,
    isGreatFeast: true,
  },
  '09-21': {
    title: 'Рождество Пресвятой Владычицы нашей Богородицы',
    shortTitle: 'Рождество Богородицы',
    lectionaryKey: 'feast:09-21',
    isGreatFeast: true,
  },
  '09-27': {
    title: 'Воздвижение Честного и Животворящего Креста Господня',
    shortTitle: 'Воздвижение Креста',
    lectionaryKey: 'feast:09-27',
    strictFast: true,
    isGreatFeast: true,
  },
  '10-14': {
    title: 'Покров Пресвятой Владычицы нашей Богородицы',
    shortTitle: 'Покров Богородицы',
    lectionaryKey: 'feast:10-14',
    isGreatFeast: true,
  },
  '11-04': {
    title: 'Празднование Казанской иконе Божией Матери',
    shortTitle: 'Казанская икона Божией Матери',
    lectionaryKey: 'feast:11-04',
  },
  '12-04': {
    title: 'Введение во храм Пресвятой Владычицы нашей Богородицы',
    shortTitle: 'Введение во храм Богородицы',
    lectionaryKey: 'feast:12-04',
    isGreatFeast: true,
  },
  '12-19': {
    title: 'Святитель Николай, архиепископ Мир Ликийских, чудотворец',
    shortTitle: 'Свт. Николай Чудотворец',
    lectionaryKey: 'feast:12-19',
  },
};

/**
 * Особые субботы и воскресенья перед и после Воздвижения, Рождества Христова и Богоявления.
 */
function getSpecialSeasonalDay(
  month: number,
  day: number,
  dow: DayOfWeek,
  daysFromPascha: number,
): FixedFeastMeta | null {
  if (dow !== 'sat' && dow !== 'sun') return null;
  // Не перекрываем дни Постной и Цветной Триоди (-70 .. +56)
  if (daysFromPascha >= -70 && daysFromPascha <= 56) return null;

  // Перед Воздвижением (20–26 сентября н.ст.)
  if (month === 9 && day >= 20 && day <= 26) {
    if (dow === 'sat') {
      return {
        title: 'Суббота перед Воздвижением',
        shortTitle: 'Суббота перед Воздвижением',
        lectionaryKey: 'special:pre-exaltation-sat',
      };
    }
    return {
      title: 'Неделя перед Воздвижением',
      shortTitle: 'Неделя перед Воздвижением',
      lectionaryKey: 'special:pre-exaltation-sun',
    };
  }

  // По Воздвижении (28 сентября — 4 октября н.ст.)
  if ((month === 9 && day >= 28) || (month === 10 && day >= 1 && day <= 4)) {
    if (dow === 'sat') {
      return {
        title: 'Суббота по Воздвижении',
        shortTitle: 'Суббота по Воздвижении',
        lectionaryKey: 'special:post-exaltation-sat',
      };
    }
    return {
      title: 'Неделя по Воздвижении',
      shortTitle: 'Неделя по Воздвижении',
      lectionaryKey: 'special:post-exaltation-sun',
    };
  }

  // Неделя святых праотец: воскресенье 24–30 декабря
  if (dow === 'sun' && month === 12 && day >= 24 && day <= 30) {
    return {
      title: 'Неделя святых праотец',
      shortTitle: 'Неделя святых праотец',
      lectionaryKey: 'winter:forefathers',
    };
  }

  // Суббота и Неделя перед Рождеством Христовым (31 декабря — 6 января)
  if ((month === 12 && day === 31) || (month === 1 && day >= 1 && day <= 6)) {
    if (dow === 'sat') {
      return {
        title: 'Суббота перед Рождеством Христовым',
        shortTitle: 'Суббота перед Рождеством',
        lectionaryKey: 'winter:pre-nativity-sat',
      };
    }
    return {
      title: 'Неделя перед Рождеством Христовым, святых отец',
      shortTitle: 'Неделя святых отец',
      lectionaryKey: 'winter:fathers',
    };
  }

  // Суббота и Неделя по Рождестве Христовом (8–14 января)
  if (month === 1 && day >= 8 && day <= 14) {
    if (dow === 'sat') {
      return {
        title: 'Суббота по Рождестве Христовом',
        shortTitle: 'Суббота по Рождестве',
        lectionaryKey: 'winter:post-nativity-sat',
      };
    }
    return {
      title: 'Неделя по Рождестве Христовом (прав. Иосифа, Давида царя и Иакова)',
      shortTitle: 'Неделя по Рождестве',
      lectionaryKey: 'winter:post-nativity',
    };
  }

  // Суббота и Неделя перед Богоявлением (15–18 января)
  if (month === 1 && day >= 15 && day <= 18) {
    if (dow === 'sat') {
      return {
        title: 'Суббота перед Богоявлением',
        shortTitle: 'Суббота перед Богоявлением',
        lectionaryKey: 'winter:pre-theophany-sat',
      };
    }
    return {
      title: 'Неделя перед Богоявлением',
      shortTitle: 'Неделя перед Богоявлением',
      lectionaryKey: 'winter:pre-theophany',
    };
  }

  // Суббота и Неделя по Богоявлении (20–26 января)
  if (month === 1 && day >= 20 && day <= 26) {
    if (dow === 'sat') {
      return {
        title: 'Суббота по Богоявлении',
        shortTitle: 'Суббота по Богоявлении',
        lectionaryKey: 'winter:post-theophany-sat',
      };
    }
    return {
      title: 'Неделя по Богоявлении',
      shortTitle: 'Неделя по Богоявлении',
      lectionaryKey: 'winter:post-theophany',
    };
  }

  return null;
}

const JS_DAY_TO_DOW: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const WEEKDAY_GENITIVE_OR_NOM: Record<DayOfWeek, string> = {
  mon: 'понедельник',
  tue: 'вторник',
  wed: 'среда',
  thu: 'четверг',
  fri: 'пятница',
  sat: 'суббота',
  sun: 'воскресенье',
};

const BRIGHT_WEEK_TITLES: Record<number, string> = {
  0: 'Светлое Христово Воскресение. Пасха',
  1: 'Светлый понедельник',
  2: 'Светлый вторник',
  3: 'Светлая среда',
  4: 'Светлый четверг',
  5: 'Светлая пятница',
  6: 'Светлая суббота',
};

const HOLY_WEEK_TITLES: Record<number, string> = {
  [-6]: 'Страстная седмица, Великий понедельник',
  [-5]: 'Страстная седмица, Великий вторник',
  [-4]: 'Страстная седмица, Великая среда',
  [-3]: 'Страстная седмица, Великий четверг',
  [-2]: 'Страстная седмица, Великая пятница',
  [-1]: 'Страстная седмица, Великая суббота',
};

const PASCHA_SUNDAY_TITLES: Record<number, string> = {
  7: 'Неделя 2-я по Пасхе, апостола Фомы (Антипасха)',
  14: 'Неделя 3-я по Пасхе, святых жён-мироносиц',
  21: 'Неделя 4-я по Пасхе, о расслабленном',
  28: 'Неделя 5-я по Пасхе, о самаряныне',
  35: 'Неделя 6-я по Пасхе, о слепом',
  42: 'Неделя 7-я по Пасхе, святых отцов I Вселенского Собора',
};

const GREAT_LENT_SPECIAL_DAYS: Record<number, string> = {
  [-43]: 'Суббота 1-й седмицы Великого поста, вмч. Феодора Тирона',
  [-42]: 'Неделя 1-я Великого поста, Торжество Православия',
  [-36]: 'Суббота 2-й седмицы Великого поста (родительская)',
  [-35]: 'Неделя 2-я Великого поста, свт. Григория Паламы',
  [-29]: 'Суббота 3-й седмицы Великого поста (родительская)',
  [-28]: 'Неделя 3-я Великого поста, Крестопоклонная',
  [-22]: 'Суббота 4-й седмицы Великого поста (родительская)',
  [-21]: 'Неделя 4-я Великого поста, прп. Иоанна Лествичника',
  [-15]: 'Суббота 5-й седмицы Великого поста, Похвала Пресвятой Богородицы (Суббота Акафиста)',
  [-14]: 'Неделя 5-я Великого поста, прп. Марии Египетской',
  [-8]: 'Суббота 6-й седмицы Великого поста, Лазарева суббота',
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function diffDaysUtc(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcA - utcB) / 86_400_000);
}

/**
 * Вычисляет точную дату Православной Пасхи для любого года
 * по алгоритму Гаусса для юлианского календаря с переводом на григорианский стиль.
 */
export function getOrthodoxPaschaDate(year: number): Date {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const julianMonth = Math.floor((d + e + 114) / 31); // 3 = март, 4 = апрель
  const julianDay = ((d + e + 114) % 31) + 1;

  const century = Math.floor(year / 100);
  const gregorianOffset = century - Math.floor(century / 4) - 2;

  return new Date(year, julianMonth - 1, julianDay + gregorianOffset);
}

/**
 * Вычисляет дату понедельника после Недели по Воздвижении (28 сентября — 4 октября)
 * для заданного года Пасхи — день начала чтения Евангелия от Луки («лукина переступка»).
 */
export function getLukanJumpMonday(paschaYear: number): Date {
  const sept28 = new Date(paschaYear, 8, 28);
  const dow28 = sept28.getDay(); // 0 = воскресенье, 1 = понедельник ... 6 = суббота
  const daysToPostExaltationSunday = (7 - dow28) % 7;
  return new Date(paschaYear, 8, 28 + daysToPostExaltationSunday + 1);
}

export function formatIsoDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function describeMovableDay(
  daysFromPascha: number,
  daysUntilNextPascha: number,
  dow: DayOfWeek,
): {
  title: string;
  relativeWeekLabel: string;
  movableFeast?: string;
} {
  if (daysFromPascha in BRIGHT_WEEK_TITLES) {
    return {
      title: BRIGHT_WEEK_TITLES[daysFromPascha],
      relativeWeekLabel:
        daysFromPascha === 0
          ? 'Светлое Христово Воскресение'
          : 'Светлая седмица (1-я по Пасхе)',
      movableFeast:
        daysFromPascha === 0
          ? 'Светлое Христово Воскресение. Пасха'
          : undefined,
    };
  }

  if (daysFromPascha in HOLY_WEEK_TITLES) {
    return {
      title: HOLY_WEEK_TITLES[daysFromPascha],
      relativeWeekLabel: 'Страстная седмица',
    };
  }

  if (daysFromPascha === -70) {
    return {
      title: 'Неделя о мытаре и фарисее',
      relativeWeekLabel: '1-я подготовительная неделя к Великому посту',
    };
  }
  if (daysFromPascha >= -69 && daysFromPascha <= -64) {
    return {
      title: `Седмица о мытаре и фарисее (сплошная), ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
      relativeWeekLabel: 'Седмица о мытаре и фарисее',
    };
  }
  if (daysFromPascha === -63) {
    return {
      title: 'Неделя о блудном сыне',
      relativeWeekLabel: '2-я подготовительная неделя к Великому посту',
    };
  }
  if (daysFromPascha === -57) {
    return {
      title: 'Вселенская родительская (мясопустная) суббота',
      relativeWeekLabel: 'Седмица мясопустная',
    };
  }
  if (daysFromPascha >= -62 && daysFromPascha <= -58) {
    return {
      title: `Седмица мясопустная, ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
      relativeWeekLabel: 'Седмица мясопустная',
    };
  }
  if (daysFromPascha === -56) {
    return {
      title: 'Неделя мясопустная, о Страшном суде',
      relativeWeekLabel: '3-я подготовительная неделя к Великому посту',
    };
  }
  if (daysFromPascha >= -55 && daysFromPascha <= -50) {
    return {
      title:
        daysFromPascha === -50
          ? 'Суббота сырная, всех преподобных отцов, в подвиге просиявших'
          : `Сырная седмица (сплошная), ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
      relativeWeekLabel: 'Сырная седмица (Масленица)',
    };
  }
  if (daysFromPascha === -49) {
    return {
      title: 'Неделя сыропустная. Воспоминание Адамова изгнания (Прощёное воскресенье)',
      relativeWeekLabel: '4-я подготовительная неделя к Великому посту',
    };
  }

  if (daysFromPascha === -7) {
    return {
      title: 'Вход Господень в Иерусалим (Вербное воскресенье)',
      relativeWeekLabel: 'Неделя 6-я Великого поста, ваий',
      movableFeast: 'Вход Господень в Иерусалим',
    };
  }
  if (daysFromPascha in GREAT_LENT_SPECIAL_DAYS) {
    const lentWeek = Math.floor((daysFromPascha + 48) / 7) + 1;
    return {
      title: GREAT_LENT_SPECIAL_DAYS[daysFromPascha],
      relativeWeekLabel:
        dow === 'sun'
          ? `Неделя ${lentWeek}-я Великого поста`
          : `Седмица ${lentWeek}-я Великого поста`,
    };
  }
  if (daysFromPascha >= -48 && daysFromPascha <= -9) {
    const lentWeek = Math.floor((daysFromPascha + 48) / 7) + 1;
    return {
      title: `Седмица ${lentWeek}-я Великого поста, ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
      relativeWeekLabel: `Седмица ${lentWeek}-я Великого поста`,
    };
  }

  if (daysFromPascha === 24) {
    return {
      title: 'Преполовение Пятидесятницы (среда 4-й седмицы по Пасхе)',
      relativeWeekLabel: 'Седмица 4-я по Пасхе',
      movableFeast: 'Преполовение Пятидесятницы',
    };
  }
  if (daysFromPascha === 38) {
    return {
      title: 'Отдание праздника Пасхи (среда 6-й седмицы по Пасхе)',
      relativeWeekLabel: 'Седмица 6-я по Пасхе',
    };
  }
  if (daysFromPascha === 39) {
    return {
      title: 'Вознесение Господне',
      relativeWeekLabel: 'Седмица 6-я по Пасхе',
      movableFeast: 'Вознесение Господне',
    };
  }
  if (daysFromPascha === 48) {
    return {
      title: 'Троицкая вселенская родительская суббота',
      relativeWeekLabel: 'Седмица 7-я по Пасхе',
    };
  }
  if (daysFromPascha === 49) {
    return {
      title: 'День Святой Троицы. Пятидесятница',
      relativeWeekLabel: '8-я неделя по Пасхе (Пятидесятница)',
      movableFeast: 'День Святой Троицы. Пятидесятница',
    };
  }
  if (daysFromPascha in PASCHA_SUNDAY_TITLES) {
    const paschaWeek = Math.floor(daysFromPascha / 7) + 1;
    return {
      title: PASCHA_SUNDAY_TITLES[daysFromPascha],
      relativeWeekLabel: `Неделя ${paschaWeek}-я по Пасхе`,
    };
  }
  if (daysFromPascha >= 8 && daysFromPascha <= 47) {
    const paschaWeek = Math.floor((daysFromPascha - 7) / 7) + 2;
    return {
      title: `Седмица ${paschaWeek}-я по Пасхе, ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
      relativeWeekLabel: `Седмица ${paschaWeek}-я по Пасхе`,
    };
  }

  if (daysFromPascha === 50) {
    return {
      title: 'Седмица 1-я по Пятидесятнице, понедельник (День Святого Духа)',
      relativeWeekLabel: 'Седмица 1-я по Пятидесятнице (Троицкая)',
      movableFeast: 'День Святого Духа',
    };
  }
  if (daysFromPascha === 56) {
    return {
      title: 'Неделя 1-я по Пятидесятнице, Всех святых',
      relativeWeekLabel: 'Неделя 1-я по Пятидесятнице',
    };
  }
  if (daysFromPascha === 63) {
    return {
      title: 'Неделя 2-я по Пятидесятнице, Всех святых, в земле Русской просиявших',
      relativeWeekLabel: 'Неделя 2-я по Пятидесятнице',
    };
  }

  if (daysFromPascha >= 51) {
    const weekNum = Math.floor((daysFromPascha - 50) / 7) + 1;
    if (dow === 'sun') {
      if (daysUntilNextPascha === 77) {
        return {
          title: `Неделя ${weekNum}-я по Пятидесятнице (о Закхее)`,
          relativeWeekLabel: `Неделя ${weekNum}-я по Пятидесятнице`,
        };
      }
      return {
        title: `Неделя ${weekNum}-я по Пятидесятнице`,
        relativeWeekLabel: `Неделя ${weekNum}-я по Пятидесятнице`,
      };
    }
    return {
      title: `Седмица ${weekNum}-я по Пятидесятнице, ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
      relativeWeekLabel: `Седмица ${weekNum}-я по Пятидесятнице`,
    };
  }

  return {
    title: `Церковный день, ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
    relativeWeekLabel: 'Рядовой день церковного года',
  };
}

const PERIOD_LABELS: Record<OrthodoxLiturgicalPeriod, string> = {
  pentecostarion: 'Цветная Триодь',
  after_pentecost: 'Седмицы по Пятидесятнице',
  svyatki: 'Святки',
  triodion_prep: 'Постная Триодь (подготовительные недели)',
  great_lent: 'Великий пост',
  holy_week: 'Страстная седмица',
};

/**
 * Рассчитывает полный православный церковный контекст для любой даты любого года (офлайн).
 */
export function getOrthodoxDayInfo(date: Date = new Date()): OrthodoxDayInfo {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dow = JS_DAY_TO_DOW[date.getDay()];
  const monthDayKey = `${pad2(month)}-${pad2(day)}`;
  const dateKey = formatIsoDateKey(date);

  const paschaThisYear = getOrthodoxPaschaDate(year);
  const diffFromThisYear = diffDaysUtc(date, paschaThisYear);
  const effectivePascha =
    diffFromThisYear < -70 ? getOrthodoxPaschaDate(year - 1) : paschaThisYear;
  const upcomingPascha =
    diffFromThisYear <= 0 ? paschaThisYear : getOrthodoxPaschaDate(year + 1);

  const daysFromPascha = diffDaysUtc(date, effectivePascha);
  const daysUntilNextPascha = diffDaysUtc(upcomingPascha, date);

  // «Лукина переступка»: понедельник после Недели по Воздвижении в году действующей Пасхи
  const lukanJumpMonday = getLukanJumpMonday(effectivePascha.getFullYear());
  const lukanJumpMondayKey = formatIsoDateKey(lukanJumpMonday);
  const diffFromLukanJump = diffDaysUtc(date, lukanJumpMonday);

  const pentecostWeek =
    daysFromPascha >= 50 ? Math.floor((daysFromPascha - 50) / 7) + 1 : null;
  const lukanWeek =
    daysFromPascha >= 50 && diffFromLukanJump >= 0
      ? Math.floor(diffFromLukanJump / 7) + 1
      : null;

  const isSvyatki = month === 1 && day >= 7 && day <= 17;

  let period: OrthodoxLiturgicalPeriod;
  if (daysFromPascha >= -6 && daysFromPascha <= -1) {
    period = 'holy_week';
  } else if (daysFromPascha >= -48 && daysFromPascha <= -7) {
    period = 'great_lent';
  } else if (daysFromPascha >= -70 && daysFromPascha <= -49) {
    period = 'triodion_prep';
  } else if (daysFromPascha >= 0 && daysFromPascha <= 49) {
    period = 'pentecostarion';
  } else if (isSvyatki) {
    period = 'svyatki';
  } else {
    period = 'after_pentecost';
  }

  // На саму Пасху (0) и Пятидесятницу (49) подвижный праздник имеет высший приоритет
  const isSupremeMovableFeast = daysFromPascha === 0 || daysFromPascha === 49;
  const rawFixedFeast = FIXED_FEASTS[monthDayKey];
  const fixedFeast =
    isSupremeMovableFeast && rawFixedFeast && monthDayKey !== '04-07'
      ? undefined
      : rawFixedFeast;

  const specialSeasonalDay = !fixedFeast
    ? getSpecialSeasonalDay(month, day, dow, daysFromPascha)
    : null;
  const movable = describeMovableDay(daysFromPascha, daysUntilNextPascha, dow);

  // Определение сплошных седмиц (нет поста в среду и пятницу)
  const isPublicanWeek = daysFromPascha >= -69 && daysFromPascha <= -64;
  const isCheesefareWeek = daysFromPascha >= -55 && daysFromPascha <= -49;
  const isBrightWeek = daysFromPascha >= 0 && daysFromPascha <= 6;
  const isTrinityWeek = daysFromPascha >= 50 && daysFromPascha <= 55;
  const isFastFreeWeek =
    isSvyatki ||
    isPublicanWeek ||
    isCheesefareWeek ||
    isBrightWeek ||
    isTrinityWeek;

  // Определение постов
  const isHolyWeek = daysFromPascha >= -6 && daysFromPascha <= -1;
  const isGreatLent = daysFromPascha >= -48 && daysFromPascha <= -1;
  // Петров пост: с понедельника после Недели Всех святых (+57 от Пасхи текущего года) по 11 июля включительно
  const isPeterFast =
    diffFromThisYear >= 57 && (month < 7 || (month === 7 && day <= 11));
  const isDormitionFast = month === 8 && day >= 14 && day <= 27;
  const isNativityFast =
    (month === 11 && day >= 28) ||
    month === 12 ||
    (month === 1 && day <= 6);
  const isStrictOneDayFast =
    monthDayKey === '01-18' ||
    monthDayKey === '09-11' ||
    monthDayKey === '09-27';
  const isWedOrFri = dow === 'wed' || dow === 'fri';
  const abolishesWedFriFast = Boolean(rawFixedFeast?.abolishesWedFriFast);

  let fastKind: OrthodoxFastKind = 'none';
  let fastLabel: string | null = null;

  if (isHolyWeek) {
    fastKind = 'holy_week';
    fastLabel = 'Страстная седмица (строгий пост)';
  } else if (isGreatLent) {
    fastKind = 'great_lent';
    fastLabel =
      daysFromPascha === -7
        ? 'Великий пост (Вербное воскресенье)'
        : monthDayKey === '04-07'
          ? 'Великий пост (Благовещение)'
          : 'Великий пост';
  } else if (isStrictOneDayFast) {
    fastKind = 'one_day_strict';
    fastLabel =
      monthDayKey === '01-18'
        ? 'Крещенский сочельник (строгий пост)'
        : 'Строгий постный день';
  } else if (isNativityFast) {
    fastKind = 'nativity_fast';
    fastLabel =
      monthDayKey === '01-06'
        ? 'Рождественский сочельник (строгий пост)'
        : 'Рождественский пост';
  } else if (isDormitionFast) {
    fastKind = 'dormition_fast';
    fastLabel = 'Успенский пост';
  } else if (isPeterFast) {
    fastKind = 'peter_fast';
    fastLabel = 'Петров пост';
  } else if (isCheesefareWeek) {
    fastKind = 'cheesefare';
    fastLabel = 'Сырная седмица (без мяса, пост в ср/пт отменяется)';
  } else if (isFastFreeWeek) {
    fastKind = 'none';
    fastLabel = isSvyatki
      ? 'Святки (сплошная седмица, поста нет)'
      : 'Сплошная седмица (поста нет)';
  } else if (isWedOrFri && !abolishesWedFriFast) {
    fastKind = 'wed_fri';
    fastLabel = 'Постный день (среда/пятница)';
  }

  // Будни Великого поста (Пн–Пт 1–6 седмиц, кроме Благовещения 7 апреля)
  const isWeekdayMonToFri =
    dow === 'mon' || dow === 'tue' || dow === 'wed' || dow === 'thu' || dow === 'fri';
  const isAliturgicalLentenWeekday =
    daysFromPascha >= -48 &&
    daysFromPascha <= -9 &&
    isWeekdayMonToFri &&
    !fixedFeast?.isGreatFeast;
  const readingNote = isAliturgicalLentenWeekday
    ? 'Будний день Великого поста · чтение для души'
    : undefined;

  const feastTitle = isSupremeMovableFeast
    ? movable.movableFeast
    : (fixedFeast?.title ?? specialSeasonalDay?.title ?? movable.movableFeast);

  const liturgicalTitle =
    fixedFeast && !isSupremeMovableFeast
      ? `${fixedFeast.shortTitle} · ${movable.title}`
      : isSupremeMovableFeast && fixedFeast
        ? `${movable.title} · ${fixedFeast.shortTitle}`
        : specialSeasonalDay
          ? `${specialSeasonalDay.shortTitle} · ${movable.title}`
          : movable.title;

  let season: LiturgicalSeason;
  if (isBrightWeek) {
    season = 'bright_week';
  } else if (isGreatLent && daysFromPascha !== -7 && !fixedFeast?.isGreatFeast) {
    season = 'great_lent';
  } else if (fixedFeast || movable.movableFeast) {
    season = 'feast';
  } else if (
    isNativityFast ||
    isDormitionFast ||
    isPeterFast ||
    isStrictOneDayFast ||
    (!isFastFreeWeek && isWedOrFri && !abolishesWedFriFast)
  ) {
    season = 'fast';
  } else if (dow === 'sun') {
    season = 'sunday';
  } else {
    season = 'ordinary';
  }

  const lectionaryKey = isSupremeMovableFeast
    ? `pascha:${daysFromPascha}`
    : fixedFeast
      ? fixedFeast.lectionaryKey
      : specialSeasonalDay
        ? specialSeasonalDay.lectionaryKey
        : `pascha:${daysFromPascha}`;

  return {
    dateKey,
    monthDayKey,
    dayOfWeek: dow,
    paschaDate: effectivePascha,
    upcomingPaschaDate: upcomingPascha,
    daysFromPascha,
    daysUntilNextPascha,
    period,
    periodLabel: PERIOD_LABELS[period],
    pentecostWeek,
    lukanWeek,
    lukanJumpMondayKey,
    relativeWeekLabel: movable.relativeWeekLabel,
    liturgicalTitle,
    season,
    fastKind,
    fastLabel,
    feastTitle,
    lectionaryKey,
    isFastFreeWeek,
    isAliturgicalLentenWeekday,
    readingNote,
  };
}
