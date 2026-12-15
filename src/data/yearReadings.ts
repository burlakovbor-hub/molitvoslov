import type { LectionaryReadingRef } from '../types';
import { getOrthodoxDayInfo, type OrthodoxDayInfo } from '../utils/orthodoxCalendar';
import {
  FIXED_FEAST_READINGS,
  SEASONAL_KEY_READINGS,
  type DayLectionaryPair,
} from './lectionary/feasts';
import {
  getLateEpistleForWeek,
  getLukanGospelForWeek,
  LATE_EPISTLE_WEEKS,
  LUKAN_GOSPEL_WEEKS,
  ZACCHAEUS_SUNDAY_APOSTLE,
  ZACCHAEUS_SUNDAY_GOSPEL,
} from './lectionary/lukeAndLateCycle';
import {
  EARLY_EPISTLE_WEEKS,
  MATTHEW_GOSPEL_WEEKS,
  type WeekReadingTuple,
} from './lectionary/matthewCycle';
import { PENTECOSTARION_READINGS } from './lectionary/pentecostarion';
import {
  normalizeScriptureRef,
  parseRussianScriptureRef,
  SYNODAL_CHAPTER_MAX_VERSES,
} from './lectionary/refParser';
import {
  getTriodionReadingPair,
  TRIODION_FIXED_OFFSET_READINGS,
} from './lectionary/triodion';

export type { DayLectionaryPair, WeekReadingTuple };

export {
  FIXED_FEAST_READINGS,
  SEASONAL_KEY_READINGS,
  PENTECOSTARION_READINGS,
  MATTHEW_GOSPEL_WEEKS,
  EARLY_EPISTLE_WEEKS,
  LUKAN_GOSPEL_WEEKS,
  LATE_EPISTLE_WEEKS,
  ZACCHAEUS_SUNDAY_GOSPEL,
  ZACCHAEUS_SUNDAY_APOSTLE,
  TRIODION_FIXED_OFFSET_READINGS,
  normalizeScriptureRef,
  parseRussianScriptureRef,
  SYNODAL_CHAPTER_MAX_VERSES,
};

export type LectionaryBatchId =
  | 'feasts'
  | 'triodion'
  | 'pentecostarion'
  | 'matthew_1'
  | 'matthew_2'
  | 'luke_1'
  | 'luke_2';

export interface DateReadingsLookup {
  dayInfo: OrthodoxDayInfo;
  gospel: LectionaryReadingRef;
  apostle: LectionaryReadingRef;
  gospelBatch: LectionaryBatchId;
  apostleBatch: LectionaryBatchId;
}

/**
 * Возвращает каноническую пару чтений дня (Евангелие + Апостол) для любой даты любого года
 * с учётом приоритета двунадесятых и великих праздников, особых суббот/недель,
 * Цветной и Постной Триоди, «лукиной переступки» и резервных седмиц при поздней Пасхе.
 */
export function getReadingsForDate(date: Date = new Date()): DateReadingsLookup {
  const dayInfo = getOrthodoxDayInfo(date);
  const d = dayInfo.daysFromPascha;
  const dow = dayInfo.dayOfWeek;

  // 1. Пасха (0) и Пятидесятница (49) имеют высший приоритет
  if (d === 0 || d === 49) {
    const supreme = PENTECOSTARION_READINGS[d];
    return {
      dayInfo,
      gospel: supreme.gospel,
      apostle: supreme.apostle,
      gospelBatch: 'pentecostarion',
      apostleBatch: 'pentecostarion',
    };
  }

  // 2. Неподвижные праздники Минеи (с приоритетом над рядовым чтением)
  if (dayInfo.lectionaryKey.startsWith('feast:')) {
    const fixed = FIXED_FEAST_READINGS[dayInfo.monthDayKey];
    if (fixed) {
      return {
        dayInfo,
        gospel: fixed.gospel,
        apostle: fixed.apostle,
        gospelBatch: 'feasts',
        apostleBatch: 'feasts',
      };
    }
  }

  // 3. Особые субботы и недели перед/по Воздвижении, Рождестве и Богоявлении
  const seasonal = SEASONAL_KEY_READINGS[dayInfo.lectionaryKey];
  if (seasonal) {
    return {
      dayInfo,
      gospel: seasonal.gospel,
      apostle: seasonal.apostle,
      gospelBatch: 'feasts',
      apostleBatch: 'feasts',
    };
  }

  // 4. Цветная Триодь (Пасха → Пятидесятница, 0..49)
  if (d >= 0 && d <= 49) {
    const pent = PENTECOSTARION_READINGS[d];
    return {
      dayInfo,
      gospel: pent.gospel,
      apostle: pent.apostle,
      gospelBatch: 'pentecostarion',
      apostleBatch: 'pentecostarion',
    };
  }

  // 5. Постная Триодь (подготовительные недели, Великий пост, Страстная седмица: -70..-1)
  if (d >= -70 && d <= -1) {
    const triodion = getTriodionReadingPair(d);
    if (triodion) {
      return {
        dayInfo,
        gospel: triodion.gospel,
        apostle: triodion.apostle,
        gospelBatch: 'triodion',
        apostleBatch: 'triodion',
      };
    }
  }

  // 6. Седмицы по Пятидесятнице (1..36+) с учётом «лукиной переступки»
  const pentecostWeek = dayInfo.pentecostWeek ?? 1;
  const isZacchaeusSunday = dow === 'sun' && dayInfo.daysUntilNextPascha === 77;

  let gospel: LectionaryReadingRef;
  let gospelBatch: LectionaryBatchId;

  if (dayInfo.lukanWeek !== null) {
    gospel = getLukanGospelForWeek(dayInfo.lukanWeek, dow, isZacchaeusSunday);
    gospelBatch = dayInfo.lukanWeek <= 8 ? 'luke_1' : 'luke_2';
  } else {
    const clampedMtWeek = Math.min(18, Math.max(1, pentecostWeek));
    const mtWeekTuple = MATTHEW_GOSPEL_WEEKS[clampedMtWeek] ?? MATTHEW_GOSPEL_WEEKS[17];
    gospel = mtWeekTuple[dow];
    gospelBatch = clampedMtWeek <= 9 ? 'matthew_1' : 'matthew_2';
  }

  let apostle: LectionaryReadingRef;
  let apostleBatch: LectionaryBatchId;

  if (pentecostWeek <= 17) {
    const clampedEarlyWeek = Math.max(1, pentecostWeek);
    apostle = EARLY_EPISTLE_WEEKS[clampedEarlyWeek][dow];
    apostleBatch = clampedEarlyWeek <= 9 ? 'matthew_1' : 'matthew_2';
  } else {
    apostle = getLateEpistleForWeek(pentecostWeek, dow, isZacchaeusSunday);
    apostleBatch = pentecostWeek <= 25 ? 'luke_1' : 'luke_2';
  }

  return {
    dayInfo,
    gospel,
    apostle,
    gospelBatch,
    apostleBatch,
  };
}
