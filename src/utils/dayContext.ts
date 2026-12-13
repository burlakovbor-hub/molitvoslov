import type { DailySlot, DayOfWeek, LiturgicalSeason } from '../types';
import { getOrthodoxDayInfo, type OrthodoxDayInfo } from './orthodoxCalendar';

export interface TimeOfDayInfo {
  greeting: string;
  defaultSlot: 'morning' | 'evening';
}

export interface DayContextInfo {
  dayOfWeek: DayOfWeek;
  weekdayLabel: string;
  formattedDate: string;
  season: LiturgicalSeason;
  seasonLabel: string;
  liturgicalTitle: string;
  fastLabel: string | null;
  feastTitle?: string;
  orthodox: OrthodoxDayInfo;
}

export interface HourDetail {
  slot: Extract<DailySlot, 'hour_3' | 'hour_6' | 'hour_9'>;
  shortLabel: string;
  label: string;
  timeHint: string;
  meaning: string;
  composition: string;
}

const JS_DAY_TO_DOW: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const WEEKDAY_LABELS: Record<DayOfWeek, string> = {
  mon: 'Понедельник',
  tue: 'Вторник',
  wed: 'Среда',
  thu: 'Четверг',
  fri: 'Пятница',
  sat: 'Суббота',
  sun: 'Воскресенье',
};

export const LITURGICAL_SEASON_LABELS: Record<LiturgicalSeason, string> = {
  ordinary: 'Обычный день',
  sunday: 'Воскресный день',
  fast: 'Постный день',
  great_lent: 'Великий пост',
  bright_week: 'Светлая седмица',
  feast: 'Праздничный день',
};

export const DAILY_SLOT_LABELS: Record<DailySlot, string> = {
  morning: 'Утро',
  hour_3: '3-й час',
  hour_6: '6-й час',
  hour_9: '9-й час',
  evening: 'Вечер',
};

export const HOUR_DETAILS: HourDetail[] = [
  {
    slot: 'hour_3',
    shortLabel: '3-й час',
    label: 'Третий час',
    timeHint: 'около 9:00',
    meaning: 'Сошествие Святого Духа: просьба о ясном уме, тепле и мирном сердце в делах дня.',
    composition: 'Псалом · Тропарь · Краткая молитва',
  },
  {
    slot: 'hour_6',
    shortLabel: '6-й час',
    label: 'Шестой час',
    timeHint: 'около 12:00',
    meaning: 'Распятие Христа: остановка в середине дня, чтобы не сгореть в суете и помнить о главном.',
    composition: 'Псалом · Тропарь · Краткая молитва',
  },
  {
    slot: 'hour_9',
    shortLabel: '9-й час',
    label: 'Девятый час',
    timeHint: 'около 15:00',
    meaning: 'Крестная смерть Спасителя: благодарное подведение дневного пути и передышка перед вечером.',
    composition: 'Псалом · Тропарь · Краткая молитва',
  },
];

export function getTimeOfDayInfo(date: Date = new Date()): TimeOfDayInfo {
  const hour = date.getHours();

  if (hour >= 4 && hour < 12) {
    return { greeting: 'Доброе утро', defaultSlot: 'morning' };
  }
  if (hour >= 12 && hour < 18) {
    return { greeting: 'Добрый день', defaultSlot: 'morning' };
  }
  if (hour >= 18 && hour <= 23) {
    return { greeting: 'Добрый вечер', defaultSlot: 'evening' };
  }
  return { greeting: 'Тихой ночи', defaultSlot: 'evening' };
}

export function getDayContext(
  liturgicalOverride: LiturgicalSeason | 'auto',
  date: Date = new Date(),
): DayContextInfo {
  const dayOfWeek = JS_DAY_TO_DOW[date.getDay()];
  const weekdayLabel = WEEKDAY_LABELS[dayOfWeek];
  const orthodox = getOrthodoxDayInfo(date);

  const season: LiturgicalSeason =
    liturgicalOverride !== 'auto' ? liturgicalOverride : orthodox.season;

  let seasonLabel: string;
  if (liturgicalOverride !== 'auto') {
    seasonLabel = LITURGICAL_SEASON_LABELS[liturgicalOverride];
  } else if (orthodox.feastTitle) {
    seasonLabel = orthodox.feastTitle;
  } else if (orthodox.fastLabel) {
    seasonLabel = orthodox.fastLabel;
  } else {
    seasonLabel = LITURGICAL_SEASON_LABELS[season];
  }

  const formattedDate = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
  }).format(date);

  return {
    dayOfWeek,
    weekdayLabel,
    formattedDate,
    season,
    seasonLabel,
    liturgicalTitle: orthodox.liturgicalTitle,
    fastLabel: orthodox.fastLabel,
    feastTitle: orthodox.feastTitle,
    orthodox,
  };
}
