import type { DayOfWeek, LiturgicalSeason } from '../types';

export interface OrthodoxDayInfo {
  dateKey: string;
  monthDayKey: string;
  paschaDate: Date;
  daysFromPascha: number;
  liturgicalTitle: string;
  season: LiturgicalSeason;
  fastLabel: string | null;
  feastTitle?: string;
  lectionaryKey: string;
  isFastFreeWeek: boolean;
}

interface FixedFeastMeta {
  title: string;
  shortTitle: string;
  lectionaryKey: string;
  strictFast?: boolean;
}

const FIXED_FEASTS: Record<string, FixedFeastMeta> = {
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
  },
  '01-14': {
    title: 'Обрезание Господне и память свт. Василия Великого',
    shortTitle: 'Обрезание Господне и свт. Василий Великий',
    lectionaryKey: 'feast:01-14',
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
  },
  '04-07': {
    title: 'Благовещение Пресвятой Богородицы',
    shortTitle: 'Благовещение',
    lectionaryKey: 'feast:04-07',
  },
  '07-12': {
    title: 'Славных и всехвальных первоверховных апостолов Петра и Павла',
    shortTitle: 'Апостолов Петра и Павла',
    lectionaryKey: 'feast:07-12',
  },
  '08-19': {
    title: 'Преображение Господа Бога и Спаса нашего Иисуса Христа',
    shortTitle: 'Преображение Господне',
    lectionaryKey: 'feast:08-19',
  },
  '08-28': {
    title: 'Успение Пресвятой Владычицы нашей Богородицы',
    shortTitle: 'Успение Богородицы',
    lectionaryKey: 'feast:08-28',
  },
  '09-21': {
    title: 'Рождество Пресвятой Владычицы нашей Богородицы',
    shortTitle: 'Рождество Богородицы',
    lectionaryKey: 'feast:09-21',
  },
  '09-27': {
    title: 'Воздвижение Честного и Животворящего Креста Господня',
    shortTitle: 'Воздвижение Креста',
    lectionaryKey: 'feast:09-27',
    strictFast: true,
  },
  '10-14': {
    title: 'Покров Пресвятой Владычицы нашей Богородицы',
    shortTitle: 'Покров Богородицы',
    lectionaryKey: 'feast:10-14',
  },
  '12-04': {
    title: 'Введение во храм Пресвятой Владычицы нашей Богородицы',
    shortTitle: 'Введение во храм Богородицы',
    lectionaryKey: 'feast:12-04',
  },
  '12-19': {
    title: 'Святитель Николай, архиепископ Мир Ликийских, чудотворец',
    shortTitle: 'Свт. Николай Чудотворец',
    lectionaryKey: 'feast:12-19',
  },
};

function getSeasonalWinterSunday(
  month: number,
  day: number,
  dow: DayOfWeek,
): FixedFeastMeta | null {
  if (dow !== 'sun') return null;

  // Неделя святых праотец: воскресенье между 24 и 30 декабря (н.ст.)
  if (month === 12 && day >= 24 && day <= 30) {
    return {
      title: 'Неделя святых праотец',
      shortTitle: 'Неделя святых праотец',
      lectionaryKey: 'winter:forefathers',
    };
  }

  // Неделя перед Рождеством Христовым, святых отец: воскресенье между 31 декабря и 6 января (н.ст.)
  if ((month === 12 && day === 31) || (month === 1 && day >= 1 && day <= 6)) {
    return {
      title: 'Неделя перед Рождеством Христовым, святых отец',
      shortTitle: 'Неделя святых отец',
      lectionaryKey: 'winter:fathers',
    };
  }

  // Неделя по Рождестве Христовом: воскресенье между 8 и 13 января (н.ст.)
  if (month === 1 && day >= 8 && day <= 13) {
    return {
      title: 'Неделя по Рождестве Христовом (прав. Иосифа, Давида царя и Иакова)',
      shortTitle: 'Неделя по Рождестве',
      lectionaryKey: 'winter:post-nativity',
    };
  }

  // Неделя перед Богоявлением: воскресенье между 15 и 17 января (н.ст.)
  if (month === 1 && day >= 15 && day <= 17) {
    return {
      title: 'Неделя перед Богоявлением',
      shortTitle: 'Неделя перед Богоявлением',
      lectionaryKey: 'winter:pre-theophany',
    };
  }

  // Неделя по Богоявлении: воскресенье между 20 и 26 января (н.ст.)
  if (month === 1 && day >= 20 && day <= 26) {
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
  7: 'Неделя 2-я по Пасхе, Фомина (Антипасха)',
  14: 'Неделя 3-я по Пасхе, святых жен-мироносиц',
  21: 'Неделя 4-я по Пасхе, о расслабленном',
  28: 'Неделя 5-я по Пасхе, о самаряныне',
  35: 'Неделя 6-я по Пасхе, о слепом',
  42: 'Неделя 7-я по Пасхе, святых отцов I Вселенского Собора',
};

const GREAT_LENT_SUNDAY_TITLES: Record<number, string> = {
  [-42]: 'Неделя 1-я Великого поста, Торжество Православия',
  [-35]: 'Неделя 2-я Великого поста, свт. Григория Паламы',
  [-28]: 'Неделя 3-я Великого поста, Крестопоклонная',
  [-21]: 'Неделя 4-я Великого поста, прп. Иоанна Лествичника',
  [-14]: 'Неделя 5-я Великого поста, прп. Марии Египетской',
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function diffDaysUtc(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcA - utcB) / 86_400_000);
}

/**
 * Вычисляет дату Православной Пасхи для заданного года
 * по алгоритму Гаусса для юлианского календаря с переводом в григорианский.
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

export function formatIsoDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function describeMovableDay(daysFromPascha: number, dow: DayOfWeek): {
  title: string;
  movableFeast?: string;
} {
  if (daysFromPascha in BRIGHT_WEEK_TITLES) {
    return {
      title: BRIGHT_WEEK_TITLES[daysFromPascha],
      movableFeast:
        daysFromPascha === 0
          ? 'Светлое Христово Воскресение. Пасха'
          : undefined,
    };
  }

  if (daysFromPascha in HOLY_WEEK_TITLES) {
    return { title: HOLY_WEEK_TITLES[daysFromPascha] };
  }

  if (daysFromPascha === -70) {
    return { title: 'Неделя о мытаре и фарисее' };
  }
  if (daysFromPascha >= -69 && daysFromPascha <= -64) {
    return {
      title: `Седмица о мытаре и фарисее (сплошная), ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
    };
  }
  if (daysFromPascha === -63) {
    return { title: 'Неделя о блудном сыне' };
  }
  if (daysFromPascha >= -62 && daysFromPascha <= -57) {
    return { title: `Седмица мясопустная, ${WEEKDAY_GENITIVE_OR_NOM[dow]}` };
  }
  if (daysFromPascha === -56) {
    return { title: 'Неделя мясопустная, о Страшном суде' };
  }
  if (daysFromPascha >= -55 && daysFromPascha <= -50) {
    return {
      title: `Сырная седмица (сплошная), ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
    };
  }
  if (daysFromPascha === -49) {
    return { title: 'Неделя сыропустная. Прощёное воскресенье' };
  }

  if (daysFromPascha === -8) {
    return { title: 'Суббота 6-й седмицы Великого поста. Лазарева суббота' };
  }
  if (daysFromPascha === -7) {
    return {
      title: 'Вход Господень в Иерусалим (Вербное воскресенье)',
      movableFeast: 'Вход Господень в Иерусалим',
    };
  }
  if (daysFromPascha in GREAT_LENT_SUNDAY_TITLES) {
    return { title: GREAT_LENT_SUNDAY_TITLES[daysFromPascha] };
  }
  if (daysFromPascha >= -48 && daysFromPascha <= -9) {
    const lentWeek = Math.floor((daysFromPascha + 48) / 7) + 1;
    return {
      title: `Седмица ${lentWeek}-я Великого поста, ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
    };
  }

  if (daysFromPascha === 39) {
    return {
      title: 'Вознесение Господне',
      movableFeast: 'Вознесение Господне',
    };
  }
  if (daysFromPascha === 49) {
    return {
      title: 'День Святой Троицы. Пятидесятница',
      movableFeast: 'День Святой Троицы. Пятидесятница',
    };
  }
  if (daysFromPascha in PASCHA_SUNDAY_TITLES) {
    return { title: PASCHA_SUNDAY_TITLES[daysFromPascha] };
  }
  if (daysFromPascha >= 8 && daysFromPascha <= 48) {
    const paschaWeek = Math.floor((daysFromPascha - 7) / 7) + 2;
    return {
      title: `Седмица ${paschaWeek}-я по Пасхе, ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
    };
  }

  if (daysFromPascha === 50) {
    return {
      title: 'Седмица 1-я по Пятидесятнице, понедельник (День Святого Духа)',
      movableFeast: 'День Святого Духа',
    };
  }
  if (daysFromPascha === 56) {
    return {
      title: 'Неделя 1-я по Пятидесятнице, Всех святых',
    };
  }

  if (daysFromPascha >= 51) {
    const weekNum = Math.floor((daysFromPascha - 50) / 7) + 1;
    if (dow === 'sun') {
      return { title: `Неделя ${weekNum}-я по Пятидесятнице` };
    }
    return {
      title: `Седмица ${weekNum}-я по Пятидесятнице, ${WEEKDAY_GENITIVE_OR_NOM[dow]}`,
    };
  }

  return { title: `Церковный день, ${WEEKDAY_GENITIVE_OR_NOM[dow]}` };
}

/**
 * Рассчитывает полный православный церковный контекст для любой даты (офлайн).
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
  const daysFromPascha = diffDaysUtc(date, effectivePascha);

  const fixedFeast = FIXED_FEASTS[monthDayKey];
  const seasonalWinterSunday = !fixedFeast
    ? getSeasonalWinterSunday(month, day, dow)
    : null;
  const movable = describeMovableDay(daysFromPascha, dow);

  // Определение сплошных седмиц (нет поста в среду и пятницу)
  const isSvyatki = month === 1 && day >= 7 && day <= 17;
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
  const isGreatLent = daysFromPascha >= -48 && daysFromPascha <= -1;
  const isPeterFast =
    diffFromThisYear >= 57 &&
    (month === 6 || (month === 7 && day <= 11));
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

  let fastLabel: string | null = null;
  if (daysFromPascha >= -6 && daysFromPascha <= -1) {
    fastLabel = 'Страстная седмица (строгий пост)';
  } else if (isGreatLent) {
    fastLabel =
      daysFromPascha === -7
        ? 'Великий пост (Вербное воскресенье)'
        : 'Великий пост';
  } else if (isStrictOneDayFast) {
    fastLabel =
      monthDayKey === '01-18'
        ? 'Крещенский сочельник (строгий пост)'
        : 'Строгий постный день';
  } else if (isNativityFast) {
    fastLabel =
      monthDayKey === '01-06'
        ? 'Рождественский сочельник (строгий пост)'
        : 'Рождественский пост';
  } else if (isDormitionFast) {
    fastLabel = 'Успенский пост';
  } else if (isPeterFast) {
    fastLabel = 'Петров пост';
  } else if (isFastFreeWeek) {
    fastLabel = isCheesefareWeek
      ? 'Сырная седмица (без мяса, пост в ср/пт отменяется)'
      : 'Сплошная седмица (поста нет)';
  } else if (isWedOrFri) {
    fastLabel = 'Постный день';
  }

  const feastTitle =
    fixedFeast?.title ?? seasonalWinterSunday?.title ?? movable.movableFeast;
  const liturgicalTitle = fixedFeast
    ? `${fixedFeast.shortTitle} · ${movable.title}`
    : seasonalWinterSunday
      ? `${seasonalWinterSunday.shortTitle} · ${movable.title}`
      : movable.title;

  let season: LiturgicalSeason;
  if (isBrightWeek) {
    season = 'bright_week';
  } else if (isGreatLent && daysFromPascha !== -7) {
    season = 'great_lent';
  } else if (fixedFeast || movable.movableFeast) {
    season = 'feast';
  } else if (
    isNativityFast ||
    isDormitionFast ||
    isPeterFast ||
    isStrictOneDayFast ||
    (!isFastFreeWeek && isWedOrFri)
  ) {
    season = 'fast';
  } else if (dow === 'sun') {
    season = 'sunday';
  } else {
    season = 'ordinary';
  }

  const lectionaryKey = fixedFeast
    ? fixedFeast.lectionaryKey
    : seasonalWinterSunday
      ? seasonalWinterSunday.lectionaryKey
      : `pascha:${daysFromPascha}`;

  return {
    dateKey,
    monthDayKey,
    paschaDate: effectivePascha,
    daysFromPascha,
    liturgicalTitle,
    season,
    fastLabel,
    feastTitle,
    lectionaryKey,
    isFastFreeWeek,
  };
}
