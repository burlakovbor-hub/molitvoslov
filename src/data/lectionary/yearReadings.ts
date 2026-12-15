import type { LectionaryReadingRef, NewTestamentBookId, VerseRange } from '../../types';
import { getOrthodoxDayInfo, type OrthodoxDayInfo } from '../../utils/orthodoxCalendar';

export interface DayLectionaryPair {
  gospel: LectionaryReadingRef;
  apostle: LectionaryReadingRef;
}

export interface DateReadingsLookup {
  dayInfo: OrthodoxDayInfo;
  gospel: LectionaryReadingRef;
  apostle: LectionaryReadingRef;
}

function ref(
  zachaloId: string,
  testament: 'gospel' | 'apostle',
  bookId: NewTestamentBookId,
  zachalo: string,
  reference: string,
  ranges: VerseRange[],
  title?: string,
  builtinScriptureId?: string,
): LectionaryReadingRef {
  return {
    zachaloId,
    testament,
    bookId,
    zachalo,
    reference,
    title,
    ranges,
    builtinScriptureId,
  };
}

/**
 * Неподвижные великие и двунадесятые праздники (по новому стилю, ключ `MM-DD`).
 */
export const FIXED_FEAST_READINGS: Record<string, DayLectionaryPair> = {
  '01-06': {
    gospel: ref(
      'feast-01-06-gospel',
      'gospel',
      'lk',
      'Зач. 5',
      'Лк. 2:1–20',
      [{ chapter: 2, from: 1, to: 20 }],
      'Рождество в Вифлееме и благовестие пастухам',
    ),
    apostle: ref(
      'feast-01-06-apostle',
      'apostle',
      'heb',
      'Зач. 303',
      'Евр. 1:1–12',
      [{ chapter: 1, from: 1, to: 12 }],
      'Бог в последние дни говорил нам в Сыне',
    ),
  },
  '01-07': {
    gospel: ref(
      'feast-01-07-gospel',
      'gospel',
      'mt',
      'Зач. 3',
      'Мф. 2:1–12',
      [{ chapter: 2, from: 1, to: 12 }],
      'Поклонение волхвов Родившемуся Христу',
    ),
    apostle: ref(
      'feast-01-07-apostle',
      'apostle',
      'gal',
      'Зач. 209',
      'Гал. 4:4–7',
      [{ chapter: 4, from: 4, to: 7 }],
      'Послал Бог Сына Своего, рождённого от Жены',
    ),
  },
  '01-14': {
    gospel: ref(
      'feast-01-14-gospel',
      'gospel',
      'lk',
      'Зач. 6',
      'Лк. 2:20–21, 40–52',
      [
        { chapter: 2, from: 20, to: 21 },
        { chapter: 2, from: 40, to: 52 },
      ],
      'Отрок Иисус в храме и возрастание в премудрости',
    ),
    apostle: ref(
      'feast-01-14-apostle',
      'apostle',
      'col',
      'Зач. 254',
      'Кол. 2:8–12',
      [{ chapter: 2, from: 8, to: 12 }],
      'Обрезание сердца во Христе',
    ),
  },
  '01-18': {
    gospel: ref(
      'feast-01-18-gospel',
      'gospel',
      'lk',
      'Зач. 9',
      'Лк. 3:1–18',
      [{ chapter: 3, from: 1, to: 18 }],
      'Проповедь Иоанна Предтечи на Иордане',
    ),
    apostle: ref(
      'feast-01-18-apostle',
      'apostle',
      '1cor',
      'Зач. 143',
      '1 Кор. 9:19–27',
      [{ chapter: 9, from: 19, to: 27 }],
      'Для всех я сделался всем, чтобы спасти хотя бы некоторых',
    ),
  },
  '01-19': {
    gospel: ref(
      'feast-01-19-gospel',
      'gospel',
      'mt',
      'Зач. 6',
      'Мф. 3:13–17',
      [{ chapter: 3, from: 13, to: 17 }],
      'Крещение Господне на Иордане',
    ),
    apostle: ref(
      'feast-01-19-apostle',
      'apostle',
      'titus',
      'Зач. 302',
      'Тит. 2:11–14; 3:4–7',
      [
        { chapter: 2, from: 11, to: 14 },
        { chapter: 3, from: 4, to: 7 },
      ],
      'Явилась благодать Божия, спасительная для всех человеков',
    ),
  },
  '01-20': {
    gospel: ref(
      'feast-01-20-gospel',
      'gospel',
      'jn',
      'Зач. 3',
      'Ин. 1:29–34',
      [{ chapter: 1, from: 29, to: 34 }],
      '«Вот Агнец Божий, Который берёт на Себя грех мира»',
    ),
    apostle: ref(
      'feast-01-20-apostle',
      'apostle',
      'acts',
      'Зач. 42',
      'Деян. 19:1–8',
      [{ chapter: 19, from: 1, to: 8 }],
      'Крещение Иоанново и дар Святого Духа в Ефесе',
    ),
  },
  '02-12': {
    gospel: ref(
      'feast-02-12-gospel',
      'gospel',
      'mt',
      'Зач. 11',
      'Мф. 5:14–19',
      [{ chapter: 5, from: 14, to: 19 }],
      '«Вы — свет мира» (Собор Трёх святителей)',
    ),
    apostle: ref(
      'feast-02-12-apostle',
      'apostle',
      'heb',
      'Зач. 334',
      'Евр. 13:7–16',
      [{ chapter: 13, from: 7, to: 16 }],
      'Иисус Христос вчера и сегодня и вовеки Тот же',
    ),
  },
  '02-15': {
    gospel: ref(
      'feast-02-15-gospel',
      'gospel',
      'lk',
      'Зач. 7',
      'Лк. 2:22–40',
      [{ chapter: 2, from: 22, to: 40 }],
      'Встреча Младенца Христа праведным Симеоном и Анной',
    ),
    apostle: ref(
      'feast-02-15-apostle',
      'apostle',
      'heb',
      'Зач. 316',
      'Евр. 7:7–17',
      [{ chapter: 7, from: 7, to: 17 }],
      'Первосвященник по чину Мелхиседека',
    ),
  },
  '04-07': {
    gospel: ref(
      'feast-04-07-gospel',
      'gospel',
      'lk',
      'Зач. 3',
      'Лк. 1:24–38',
      [{ chapter: 1, from: 24, to: 38 }],
      'Благовестие Архангела Гавриила Деве Марии',
    ),
    apostle: ref(
      'feast-04-07-apostle',
      'apostle',
      'heb',
      'Зач. 306',
      'Евр. 2:11–18',
      [{ chapter: 2, from: 11, to: 18 }],
      'Причастник нашей плоти и крови, чтобы помочь искушаемым',
    ),
  },
  '07-12': {
    gospel: ref(
      'feast-07-12-gospel',
      'gospel',
      'mt',
      'Зач. 67',
      'Мф. 16:13–19',
      [{ chapter: 16, from: 13, to: 19 }],
      'Исповедание апостола Петра: «Ты — Христос, Сын Бога Живого»',
    ),
    apostle: ref(
      'feast-07-12-apostle',
      'apostle',
      '2cor',
      'Зач. 193',
      '2 Кор. 11:21–12:9',
      [
        { chapter: 11, from: 21, to: 33 },
        { chapter: 12, from: 1, to: 9 },
      ],
      'Сила Божия совершается в немощи',
    ),
  },
  '08-19': {
    gospel: ref(
      'feast-08-19-gospel',
      'gospel',
      'mt',
      'Зач. 70',
      'Мф. 17:1–9',
      [{ chapter: 17, from: 1, to: 9 }],
      'Преображение Господне на горе Фавор',
    ),
    apostle: ref(
      'feast-08-19-apostle',
      'apostle',
      '2pet',
      'Зач. 65',
      '2 Пет. 1:10–19',
      [{ chapter: 1, from: 10, to: 19 }],
      'Свидетельство очевидцев величия Его на святой горе',
    ),
  },
  '08-28': {
    gospel: ref(
      'feast-08-28-gospel',
      'gospel',
      'lk',
      'Зач. 54',
      'Лк. 10:38–42; 11:27–28',
      [
        { chapter: 10, from: 38, to: 42 },
        { chapter: 11, from: 27, to: 28 },
      ],
      'Единое на потребу и хранение слова Божия',
    ),
    apostle: ref(
      'feast-08-28-apostle',
      'apostle',
      'phil',
      'Зач. 240',
      'Флп. 2:5–11',
      [{ chapter: 2, from: 5, to: 11 }],
      'Христос смирил Себя до смерти крестной',
    ),
  },
  '09-21': {
    gospel: ref(
      'feast-09-21-gospel',
      'gospel',
      'lk',
      'Зач. 54',
      'Лк. 10:38–42; 11:27–28',
      [
        { chapter: 10, from: 38, to: 42 },
        { chapter: 11, from: 27, to: 28 },
      ],
      'Марфа, Мария и блаженство верных Богу',
    ),
    apostle: ref(
      'feast-09-21-apostle',
      'apostle',
      'phil',
      'Зач. 240',
      'Флп. 2:5–11',
      [{ chapter: 2, from: 5, to: 11 }],
      'Имейте те же чувствования, какие во Христе Иисусе',
    ),
  },
  '09-27': {
    gospel: ref(
      'feast-09-27-gospel',
      'gospel',
      'jn',
      'Зач. 60',
      'Ин. 19:6–11, 13–20, 25–28, 30–35',
      [
        { chapter: 19, from: 6, to: 11 },
        { chapter: 19, from: 13, to: 20 },
        { chapter: 19, from: 25, to: 28 },
        { chapter: 19, from: 30, to: 35 },
      ],
      'Распятие Господне и свидетельство о Кресте',
    ),
    apostle: ref(
      'feast-09-27-apostle',
      'apostle',
      '1cor',
      'Зач. 125',
      '1 Кор. 1:18–24',
      [{ chapter: 1, from: 18, to: 24 }],
      'Слово о кресте — сила Божия',
    ),
  },
  '10-14': {
    gospel: ref(
      'feast-10-14-gospel',
      'gospel',
      'lk',
      'Зач. 54',
      'Лк. 10:38–42; 11:27–28',
      [
        { chapter: 10, from: 38, to: 42 },
        { chapter: 11, from: 27, to: 28 },
      ],
      'О слушании слова Божия',
    ),
    apostle: ref(
      'feast-10-14-apostle',
      'apostle',
      'heb',
      'Зач. 320',
      'Евр. 9:1–7',
      [{ chapter: 9, from: 1, to: 7 }],
      'Скиния, Святое Святых и заступничество',
    ),
  },
  '12-04': {
    gospel: ref(
      'feast-12-04-gospel',
      'gospel',
      'lk',
      'Зач. 54',
      'Лк. 10:38–42; 11:27–28',
      [
        { chapter: 10, from: 38, to: 42 },
        { chapter: 11, from: 27, to: 28 },
      ],
      'Мария избрала благую часть',
    ),
    apostle: ref(
      'feast-12-04-apostle',
      'apostle',
      'heb',
      'Зач. 320',
      'Евр. 9:1–7',
      [{ chapter: 9, from: 1, to: 7 }],
      'Вход во Святое Святых',
    ),
  },
  '12-19': {
    gospel: ref(
      'feast-12-19-gospel',
      'gospel',
      'lk',
      'Зач. 24',
      'Лк. 6:17–23',
      [{ chapter: 6, from: 17, to: 23 }],
      'Заповеди блаженства и исцеление народа (свт. Николай Чудотворец)',
    ),
    apostle: ref(
      'feast-12-19-apostle',
      'apostle',
      'heb',
      'Зач. 335',
      'Евр. 13:17–21',
      [{ chapter: 13, from: 17, to: 21 }],
      'Поминайте наставников ваших и мир Божий',
    ),
  },
};

/**
 * Особые воскресные дни Рождественского и Богоявленского круга
 * (ключ совпадает с `dayInfo.lectionaryKey`).
 */
export const SEASONAL_KEY_READINGS: Record<string, DayLectionaryPair> = {
  'winter:forefathers': {
    gospel: ref(
      'winter-forefathers-gospel',
      'gospel',
      'lk',
      'Зач. 76',
      'Лк. 14:16–24',
      [{ chapter: 14, from: 16, to: 24 }],
      'Притча о званых на великий ужин (Неделя святых праотец)',
    ),
    apostle: ref(
      'winter-forefathers-apostle',
      'apostle',
      'col',
      'Зач. 257',
      'Кол. 3:4–11',
      [{ chapter: 3, from: 4, to: 11 }],
      'Жизнь ваша сокрыта со Христом в Боге',
    ),
  },
  'winter:fathers': {
    gospel: ref(
      'winter-fathers-gospel',
      'gospel',
      'mt',
      'Зач. 1',
      'Мф. 1:1–25',
      [{ chapter: 1, from: 1, to: 25 }],
      'Родословие Иисуса Христа и весть Ангела праведному Иосифу',
    ),
    apostle: ref(
      'winter-fathers-apostle',
      'apostle',
      'heb',
      'Зач. 328',
      'Евр. 11:9–10, 17–23, 32–40',
      [
        { chapter: 11, from: 9, to: 10 },
        { chapter: 11, from: 17, to: 23 },
        { chapter: 11, from: 32, to: 40 },
      ],
      'Вера праотцев и пророков Ветхого Завета',
    ),
  },
  'winter:post-nativity': {
    gospel: ref(
      'winter-post-nativity-gospel',
      'gospel',
      'mt',
      'Зач. 4',
      'Мф. 2:13–23',
      [{ chapter: 2, from: 13, to: 23 }],
      'Бегство Святого Семейства в Египет и возвращение в Назарет',
    ),
    apostle: ref(
      'winter-post-nativity-apostle',
      'apostle',
      'gal',
      'Зач. 200',
      'Гал. 1:11–19',
      [{ chapter: 1, from: 11, to: 19 }],
      'Благовестие апостола Павла и встреча с Иаковом, братом Господним',
    ),
  },
  'winter:pre-theophany': {
    gospel: ref(
      'winter-pre-theophany-gospel',
      'gospel',
      'mk',
      'Зач. 1',
      'Мк. 1:1–8',
      [{ chapter: 1, from: 1, to: 8 }],
      'Начало Евангелия: голос в пустыне перед приходом Христа',
    ),
    apostle: ref(
      'winter-pre-theophany-apostle',
      'apostle',
      '2tim',
      'Зач. 298',
      '2 Тим. 4:5–8',
      [{ chapter: 4, from: 5, to: 8 }],
      'Будь бдителен во всём, совершай служение твоё',
    ),
  },
  'winter:post-theophany': {
    gospel: ref(
      'winter-post-theophany-gospel',
      'gospel',
      'mt',
      'Зач. 8',
      'Мф. 4:12–17',
      [{ chapter: 4, from: 12, to: 17 }],
      'Народ, сидящий во тьме, увидел свет великий',
    ),
    apostle: ref(
      'winter-post-theophany-apostle',
      'apostle',
      'eph',
      'Зач. 224 от полу',
      'Еф. 4:7–13',
      [{ chapter: 4, from: 7, to: 13 }],
      'Каждому дана благодать по мере дара Христова',
    ),
  },
};

/**
 * Ключевые дни подвижного круга (по смещению `daysFromPascha`),
 * включая все 7 дней Седмицы 1-й по Пятидесятнице (50..56),
 * которые уже полностью встроены в `src/data/scripture.ts`.
 */
export const MOVABLE_READINGS: Record<number, DayLectionaryPair> = {
  [-70]: {
    gospel: ref(
      'pascha-m70-gospel',
      'gospel',
      'lk',
      'Зач. 89',
      'Лк. 18:10–14',
      [{ chapter: 18, from: 10, to: 14 }],
      'Притча о мытаре и фарисее',
    ),
    apostle: ref(
      'pascha-m70-apostle',
      'apostle',
      '2tim',
      'Зач. 296',
      '2 Тим. 3:10–15',
      [{ chapter: 3, from: 10, to: 15 }],
      'Пребывай в том, чему научен',
    ),
  },
  [-63]: {
    gospel: ref(
      'pascha-m63-gospel',
      'gospel',
      'lk',
      'Зач. 79',
      'Лк. 15:11–32',
      [{ chapter: 15, from: 11, to: 32 }],
      'Притча о блудном сыне',
    ),
    apostle: ref(
      'pascha-m63-apostle',
      'apostle',
      '1cor',
      'Зач. 135',
      '1 Кор. 6:12–20',
      [{ chapter: 6, from: 12, to: 20 }],
      'Прославляйте Бога в телах ваших и душах',
    ),
  },
  [-56]: {
    gospel: ref(
      'pascha-m56-gospel',
      'gospel',
      'mt',
      'Зач. 106',
      'Мф. 25:31–46',
      [{ chapter: 25, from: 31, to: 46 }],
      'Притча о Страшном суде и делах милосердия',
    ),
    apostle: ref(
      'pascha-m56-apostle',
      'apostle',
      '1cor',
      'Зач. 140',
      '1 Кор. 8:8–9:2',
      [
        { chapter: 8, from: 8, to: 13 },
        { chapter: 9, from: 1, to: 2 },
      ],
      'Свобода не должна стать соблазном для немощных',
    ),
  },
  [-49]: {
    gospel: ref(
      'pascha-m49-gospel',
      'gospel',
      'mt',
      'Зач. 17',
      'Мф. 6:14–21',
      [{ chapter: 6, from: 14, to: 21 }],
      'О прощении согрешений, посте и небесном сокровище',
    ),
    apostle: ref(
      'pascha-m49-apostle',
      'apostle',
      'rom',
      'Зач. 112',
      'Рим. 13:11–14:4',
      [
        { chapter: 13, from: 11, to: 14 },
        { chapter: 14, from: 1, to: 4 },
      ],
      'Отвергнем дела тьмы и не будем судить брата',
    ),
  },
  [-42]: {
    gospel: ref(
      'pascha-m42-gospel',
      'gospel',
      'jn',
      'Зач. 5',
      'Ин. 1:43–51',
      [{ chapter: 1, from: 43, to: 51 }],
      'Призвание Филиппа и Нафанаила',
    ),
    apostle: ref(
      'pascha-m42-apostle',
      'apostle',
      'heb',
      'Зач. 329',
      'Евр. 11:24–26, 32–12:2',
      [
        { chapter: 11, from: 24, to: 26 },
        { chapter: 11, from: 32, to: 40 },
        { chapter: 12, from: 1, to: 2 },
      ],
      'Стойкость веры пророков и праведников',
    ),
  },
  [-35]: {
    gospel: ref(
      'pascha-m35-gospel',
      'gospel',
      'mk',
      'Зач. 7',
      'Мк. 2:1–12',
      [{ chapter: 2, from: 1, to: 12 }],
      'Исцеление расслабленного в Капернауме',
    ),
    apostle: ref(
      'pascha-m35-apostle',
      'apostle',
      'heb',
      'Зач. 304',
      'Евр. 1:10–2:3',
      [
        { chapter: 1, from: 10, to: 14 },
        { chapter: 2, from: 1, to: 3 },
      ],
      'Внимательность к слышанному слову спасения',
    ),
  },
  [-28]: {
    gospel: ref(
      'pascha-m28-gospel',
      'gospel',
      'mk',
      'Зач. 37',
      'Мк. 8:34–9:1',
      [
        { chapter: 8, from: 34, to: 38 },
        { chapter: 9, from: 1, to: 1 },
      ],
      'Кто хочет идти за Мною, отвергнись себя и возьми крест свой',
    ),
    apostle: ref(
      'pascha-m28-apostle',
      'apostle',
      'heb',
      'Зач. 311',
      'Евр. 4:14–5:6',
      [
        { chapter: 4, from: 14, to: 16 },
        { chapter: 5, from: 1, to: 6 },
      ],
      'Великий Первосвященник, сострадающий нашим немощам',
    ),
  },
  [-21]: {
    gospel: ref(
      'pascha-m21-gospel',
      'gospel',
      'mk',
      'Зач. 40',
      'Мк. 9:17–31',
      [{ chapter: 9, from: 17, to: 31 }],
      '«Верую, Господи! Помоги моему неверию»',
    ),
    apostle: ref(
      'pascha-m21-apostle',
      'apostle',
      'heb',
      'Зач. 314',
      'Евр. 6:13–20',
      [{ chapter: 6, from: 13, to: 20 }],
      'Надежда — безопасный и крепкий якорь для души',
    ),
  },
  [-14]: {
    gospel: ref(
      'pascha-m14-gospel',
      'gospel',
      'mk',
      'Зач. 47',
      'Мк. 10:32–45',
      [{ chapter: 10, from: 32, to: 45 }],
      'Кто хочет быть большим, да будет всем слугою',
    ),
    apostle: ref(
      'pascha-m14-apostle',
      'apostle',
      'heb',
      'Зач. 321',
      'Евр. 9:11–14',
      [{ chapter: 9, from: 11, to: 14 }],
      'Кровь Христа очищает совесть нашу для служения Богу живому',
    ),
  },
  [-8]: {
    gospel: ref(
      'pascha-m8-gospel',
      'gospel',
      'jn',
      'Зач. 39',
      'Ин. 11:1–45',
      [{ chapter: 11, from: 1, to: 45 }],
      'Воскрешение праведного Лазаря Четверодневного',
    ),
    apostle: ref(
      'pascha-m8-apostle',
      'apostle',
      'heb',
      'Зач. 333',
      'Евр. 12:28–13:8',
      [
        { chapter: 12, from: 28, to: 29 },
        { chapter: 13, from: 1, to: 8 },
      ],
      'Иисус Христос вчера и сегодня и вовеки Тот же',
    ),
  },
  [-7]: {
    gospel: ref(
      'pascha-m7-gospel',
      'gospel',
      'jn',
      'Зач. 41',
      'Ин. 12:1–18',
      [{ chapter: 12, from: 1, to: 18 }],
      'Вечеря в Вифании и Вход Господень в Иерусалим',
    ),
    apostle: ref(
      'pascha-m7-apostle',
      'apostle',
      'phil',
      'Зач. 247',
      'Флп. 4:4–9',
      [{ chapter: 4, from: 4, to: 9 }],
      'Радуйтесь всегда в Господе, и мир Божий соблюдёт сердца ваши',
    ),
  },
  [-6]: {
    gospel: ref(
      'pascha-m6-gospel',
      'gospel',
      'mt',
      'Зач. 98',
      'Мф. 24:3–35',
      [{ chapter: 24, from: 3, to: 35 }],
      'О бодрствовании и верности в испытаниях',
    ),
    apostle: ref(
      'pascha-m6-apostle',
      'apostle',
      '1cor',
      'Зач. 125',
      '1 Кор. 1:18–25',
      [{ chapter: 1, from: 18, to: 25 }],
      'Проповедуем Христа распятого',
    ),
  },
  [-5]: {
    gospel: ref(
      'pascha-m5-gospel',
      'gospel',
      'mt',
      'Зач. 102',
      'Мф. 24:36–26:2',
      [
        { chapter: 24, from: 36, to: 51 },
        { chapter: 25, from: 1, to: 46 },
        { chapter: 26, from: 1, to: 2 },
      ],
      'Притча о десяти девах и талантах',
    ),
    apostle: ref(
      'pascha-m5-apostle',
      'apostle',
      '2cor',
      'Зач. 176',
      '2 Кор. 4:6–15',
      [{ chapter: 4, from: 6, to: 15 }],
      'Сокровище в глиняных сосудах',
    ),
  },
  [-4]: {
    gospel: ref(
      'pascha-m4-gospel',
      'gospel',
      'mt',
      'Зач. 108',
      'Мф. 26:6–16',
      [{ chapter: 26, from: 6, to: 16 }],
      'Помазание миром в Вифании',
    ),
    apostle: ref(
      'pascha-m4-apostle',
      'apostle',
      'heb',
      'Зач. 324',
      'Евр. 10:19–31',
      [{ chapter: 10, from: 19, to: 31 }],
      'Будем приступать с искренним сердцем и полною верою',
    ),
  },
  [-3]: {
    gospel: ref(
      'pascha-m3-gospel',
      'gospel',
      'jn',
      'Зач. 44',
      'Ин. 13:1–17',
      [{ chapter: 13, from: 1, to: 17 }],
      'Тайная Вечеря и омовение ног ученикам',
    ),
    apostle: ref(
      'pascha-m3-apostle',
      'apostle',
      '1cor',
      'Зач. 149',
      '1 Кор. 11:23–32',
      [{ chapter: 11, from: 23, to: 32 }],
      'Установление Таинства Евхаристии',
    ),
  },
  [-2]: {
    gospel: ref(
      'pascha-m2-gospel',
      'gospel',
      'jn',
      'Зач. 59',
      'Ин. 18:1–19:37',
      [
        { chapter: 18, from: 1, to: 40 },
        { chapter: 19, from: 1, to: 37 },
      ],
      'Крестные страдания Господа Иисуса Христа',
    ),
    apostle: ref(
      'pascha-m2-apostle',
      'apostle',
      '1cor',
      'Зач. 125',
      '1 Кор. 1:18–2:2',
      [
        { chapter: 1, from: 18, to: 31 },
        { chapter: 2, from: 1, to: 2 },
      ],
      'Не знать ничего, кроме Иисуса Христа, и притом распятого',
    ),
  },
  [-1]: {
    gospel: ref(
      'pascha-m1-gospel',
      'gospel',
      'mt',
      'Зач. 115',
      'Мф. 28:1–20',
      [{ chapter: 28, from: 1, to: 20 }],
      'Преблагословенная суббота покоя и весть о Воскресении',
    ),
    apostle: ref(
      'pascha-m1-apostle',
      'apostle',
      'rom',
      'Зач. 91',
      'Рим. 6:3–11',
      [{ chapter: 6, from: 3, to: 11 }],
      'Погребённые со Христом в смерть, да ходим в обновлённой жизни',
    ),
  },
  [0]: {
    gospel: ref(
      'pascha-0-gospel',
      'gospel',
      'jn',
      'Зач. 1',
      'Ин. 1:1–17',
      [{ chapter: 1, from: 1, to: 17 }],
      '«В начале было Слово» — Пасхальное Евангелие',
    ),
    apostle: ref(
      'pascha-0-apostle',
      'apostle',
      'acts',
      'Зач. 1',
      'Деян. 1:1–8',
      [{ chapter: 1, from: 1, to: 8 }],
      'Начало книги Деяний: свидетельство о Воскресшем Господе',
    ),
  },
  [1]: {
    gospel: ref(
      'pascha-1-gospel',
      'gospel',
      'jn',
      'Зач. 2',
      'Ин. 1:18–28',
      [{ chapter: 1, from: 18, to: 28 }],
      'Свидетельство Иоанна Крестителя',
    ),
    apostle: ref(
      'pascha-1-apostle',
      'apostle',
      'acts',
      'Зач. 2',
      'Деян. 1:12–17, 21–26',
      [
        { chapter: 1, from: 12, to: 17 },
        { chapter: 1, from: 21, to: 26 },
      ],
      'Единодушная молитва апостолов',
    ),
  },
  [2]: {
    gospel: ref(
      'pascha-2-gospel',
      'gospel',
      'lk',
      'Зач. 113',
      'Лк. 24:12–35',
      [{ chapter: 24, from: 12, to: 35 }],
      'Путь в Эммаус и узнавание Христа в преломлении хлеба',
    ),
    apostle: ref(
      'pascha-2-apostle',
      'apostle',
      'acts',
      'Зач. 4',
      'Деян. 2:14–21',
      [{ chapter: 2, from: 14, to: 21 }],
      'Проповедь апостола Петра в день Пятидесятницы',
    ),
  },
  [3]: {
    gospel: ref(
      'pascha-3-gospel',
      'gospel',
      'jn',
      'Зач. 3',
      'Ин. 1:29–34',
      [{ chapter: 1, from: 29, to: 34 }],
      '«Вот Агнец Божий, Который берёт на Себя грех мира»',
    ),
    apostle: ref(
      'pascha-3-apostle',
      'apostle',
      'acts',
      'Зач. 5',
      'Деян. 2:22–36',
      [{ chapter: 2, from: 22, to: 36 }],
      'Бог воскресил Иисуса, расторгнув узы смерти',
    ),
  },
  [4]: {
    gospel: ref(
      'pascha-4-gospel',
      'gospel',
      'jn',
      'Зач. 4',
      'Ин. 1:35–51',
      [{ chapter: 1, from: 35, to: 51 }],
      'Призвание первых учеников',
    ),
    apostle: ref(
      'pascha-4-apostle',
      'apostle',
      'acts',
      'Зач. 6',
      'Деян. 2:38–43',
      [{ chapter: 2, from: 38, to: 43 }],
      'Общение первой Церкви в преломлении хлеба и молитвах',
    ),
  },
  [5]: {
    gospel: ref(
      'pascha-5-gospel',
      'gospel',
      'jn',
      'Зач. 7',
      'Ин. 2:12–22',
      [{ chapter: 2, from: 12, to: 22 }],
      'О храме Тела Его',
    ),
    apostle: ref(
      'pascha-5-apostle',
      'apostle',
      'acts',
      'Зач. 7',
      'Деян. 3:1–8',
      [{ chapter: 3, from: 1, to: 8 }],
      'Исцеление хромого у Красных ворот',
    ),
  },
  [6]: {
    gospel: ref(
      'pascha-6-gospel',
      'gospel',
      'jn',
      'Зач. 10',
      'Ин. 3:22–33',
      [{ chapter: 3, from: 22, to: 33 }],
      'Радость друга Жениха',
    ),
    apostle: ref(
      'pascha-6-apostle',
      'apostle',
      'acts',
      'Зач. 8',
      'Деян. 3:11–16',
      [{ chapter: 3, from: 11, to: 16 }],
      'Вера, подавшая совершенное исцеление',
    ),
  },
  [7]: {
    gospel: ref(
      'pascha-7-gospel',
      'gospel',
      'jn',
      'Зач. 65',
      'Ин. 20:19–31',
      [{ chapter: 20, from: 19, to: 31 }],
      'Уверение апостола Фомы: «Господь мой и Бог мой!»',
    ),
    apostle: ref(
      'pascha-7-apostle',
      'apostle',
      'acts',
      'Зач. 14',
      'Деян. 5:12–20',
      [{ chapter: 5, from: 12, to: 20 }],
      'Свидетельство апостолов о новой жизни',
    ),
  },
  [14]: {
    gospel: ref(
      'pascha-14-gospel',
      'gospel',
      'mk',
      'Зач. 69',
      'Мк. 15:43–16:8',
      [
        { chapter: 15, from: 43, to: 47 },
        { chapter: 16, from: 1, to: 8 },
      ],
      'Святые жены-мироносицы у гроба Господня',
    ),
    apostle: ref(
      'pascha-14-apostle',
      'apostle',
      'acts',
      'Зач. 16',
      'Деян. 6:1–7',
      [{ chapter: 6, from: 1, to: 7 }],
      'Избрание семи диаконов для служения ближним',
    ),
  },
  [21]: {
    gospel: ref(
      'pascha-21-gospel',
      'gospel',
      'jn',
      'Зач. 14',
      'Ин. 5:1–15',
      [{ chapter: 5, from: 1, to: 15 }],
      'Исцеление расслабленного при Овчей купели',
    ),
    apostle: ref(
      'pascha-21-apostle',
      'apostle',
      'acts',
      'Зач. 23',
      'Деян. 9:32–42',
      [{ chapter: 9, from: 32, to: 42 }],
      'Исцеление Энея и воскрешение Тавифы',
    ),
  },
  [28]: {
    gospel: ref(
      'pascha-28-gospel',
      'gospel',
      'jn',
      'Зач. 12',
      'Ин. 4:5–42',
      [{ chapter: 4, from: 5, to: 42 }],
      'Беседа Христа с самарянкою о живой воде и поклонении в духе и истине',
    ),
    apostle: ref(
      'pascha-28-apostle',
      'apostle',
      'acts',
      'Зач. 28',
      'Деян. 11:19–26, 29–30',
      [
        { chapter: 11, from: 19, to: 26 },
        { chapter: 11, from: 29, to: 30 },
      ],
      'Ученики впервые названы христианами в Антиохии',
    ),
  },
  [35]: {
    gospel: ref(
      'pascha-35-gospel',
      'gospel',
      'jn',
      'Зач. 34',
      'Ин. 9:1–38',
      [{ chapter: 9, from: 1, to: 38 }],
      'Исцеление слепорождённого',
    ),
    apostle: ref(
      'pascha-35-apostle',
      'apostle',
      'acts',
      'Зач. 38',
      'Деян. 16:16–34',
      [{ chapter: 16, from: 16, to: 34 }],
      'Молитва Павла и Силы в темнице',
    ),
  },
  [39]: {
    gospel: ref(
      'pascha-39-gospel',
      'gospel',
      'lk',
      'Зач. 114',
      'Лк. 24:36–53',
      [{ chapter: 24, from: 36, to: 53 }],
      'Вознесение Господне и благословение учеников',
    ),
    apostle: ref(
      'pascha-39-apostle',
      'apostle',
      'acts',
      'Зач. 1',
      'Деян. 1:1–12',
      [{ chapter: 1, from: 1, to: 12 }],
      'Вознесение от горы Елеонской и обетование Духа',
    ),
  },
  [42]: {
    gospel: ref(
      'pascha-42-gospel',
      'gospel',
      'jn',
      'Зач. 56',
      'Ин. 17:1–13',
      [{ chapter: 17, from: 1, to: 13 }],
      'Первосвященническая молитва Христа о единстве учеников',
    ),
    apostle: ref(
      'pascha-42-apostle',
      'apostle',
      'acts',
      'Зач. 44',
      'Деян. 20:16–18, 28–36',
      [
        { chapter: 20, from: 16, to: 18 },
        { chapter: 20, from: 28, to: 36 },
      ],
      'Пастырское напутствие апостола Павла',
    ),
  },
  [49]: {
    gospel: ref(
      'pascha-49-gospel',
      'gospel',
      'jn',
      'Зач. 27',
      'Ин. 7:37–52; 8:12',
      [
        { chapter: 7, from: 37, to: 52 },
        { chapter: 8, from: 12, to: 12 },
      ],
      'О реках воды живой — даре Святого Духа',
    ),
    apostle: ref(
      'pascha-49-apostle',
      'apostle',
      'acts',
      'Зач. 3',
      'Деян. 2:1–11',
      [{ chapter: 2, from: 1, to: 11 }],
      'Сошествие Святого Духа в день Пятидесятницы',
    ),
  },
  // Седмица 1-я по Пятидесятнице (все 14 чтений полностью встроены в scripture.ts)
  [50]: {
    gospel: ref(
      'scripture-w1-mon-gospel',
      'gospel',
      'mt',
      'Зач. 75',
      'Мф. 18:1–11',
      [{ chapter: 18, from: 1, to: 11 }],
      'О детской простоте и о потерянной овце',
      'scripture-w1-mon-gospel',
    ),
    apostle: ref(
      'scripture-w1-mon-apostle',
      'apostle',
      'eph',
      'Зач. 229',
      'Еф. 5:8–19',
      [{ chapter: 5, from: 8, to: 19 }],
      'Поступайте как чада света',
      'scripture-w1-mon-apostle',
    ),
  },
  [51]: {
    gospel: ref(
      'scripture-w1-tue-gospel',
      'gospel',
      'mt',
      'Зач. 10',
      'Мф. 4:25–5:12',
      [
        { chapter: 4, from: 25, to: 25 },
        { chapter: 5, from: 1, to: 12 },
      ],
      'Заповеди блаженства (начало Нагорной проповеди)',
      'scripture-w1-tue-gospel',
    ),
    apostle: ref(
      'scripture-w1-tue-apostle',
      'apostle',
      'rom',
      'Зач. 79',
      'Рим. 1:1–7, 13–17',
      [
        { chapter: 1, from: 1, to: 7 },
        { chapter: 1, from: 13, to: 17 },
      ],
      'Праведный верою жив будет',
      'scripture-w1-tue-apostle',
    ),
  },
  [52]: {
    gospel: ref(
      'scripture-w1-wed-gospel',
      'gospel',
      'mt',
      'Зач. 12',
      'Мф. 5:20–26',
      [{ chapter: 5, from: 20, to: 26 }],
      'О гневе и примирении раньше жертвы',
      'scripture-w1-wed-gospel',
    ),
    apostle: ref(
      'scripture-w1-wed-apostle',
      'apostle',
      'rom',
      'Зач. 80',
      'Рим. 1:18–27',
      [{ chapter: 1, from: 18, to: 27 }],
      'Свидетельство творения о Творце и благодарность сердца',
      'scripture-w1-wed-apostle',
    ),
  },
  [53]: {
    gospel: ref(
      'scripture-w1-thu-gospel',
      'gospel',
      'mt',
      'Зач. 13',
      'Мф. 5:27–32',
      [{ chapter: 5, from: 27, to: 32 }],
      'О чистоте сердца и верности в семье',
      'scripture-w1-thu-gospel',
    ),
    apostle: ref(
      'scripture-w1-thu-apostle',
      'apostle',
      'rom',
      'Зач. 81',
      'Рим. 1:28–2:9',
      [
        { chapter: 1, from: 28, to: 32 },
        { chapter: 2, from: 1, to: 9 },
      ],
      'Неизвинительность осуждения других и долготерпение Божие',
      'scripture-w1-thu-apostle',
    ),
  },
  [54]: {
    gospel: ref(
      'scripture-w1-fri-gospel',
      'gospel',
      'mt',
      'Зач. 14',
      'Мф. 5:33–41',
      [{ chapter: 5, from: 33, to: 41 }],
      'О правдивом слове и великодушном незлобии',
      'scripture-w1-fri-gospel',
    ),
    apostle: ref(
      'scripture-w1-fri-apostle',
      'apostle',
      'rom',
      'Зач. 82',
      'Рим. 2:14–29',
      [{ chapter: 2, from: 14, to: 29 }],
      'Совесть, закон и обрезание сердца',
      'scripture-w1-fri-apostle',
    ),
  },
  [55]: {
    gospel: ref(
      'scripture-w1-sat-gospel',
      'gospel',
      'mt',
      'Зач. 20',
      'Мф. 7:1–8',
      [{ chapter: 7, from: 1, to: 8 }],
      'Не судите и просите с доверием',
      'scripture-w1-sat-gospel',
    ),
    apostle: ref(
      'scripture-w1-sat-apostle',
      'apostle',
      'rom',
      'Зач. 79 от полу',
      'Рим. 1:7–12',
      [{ chapter: 1, from: 7, to: 12 }],
      'Взаимное утешение общей верою',
      'scripture-w1-sat-apostle',
    ),
  },
  [56]: {
    gospel: ref(
      'scripture-w1-sun-gospel',
      'gospel',
      'mt',
      'Зач. 38',
      'Мф. 10:32–33, 37–38; 19:27–30',
      [
        { chapter: 10, from: 32, to: 33 },
        { chapter: 10, from: 37, to: 38 },
        { chapter: 19, from: 27, to: 30 },
      ],
      'О верности Христу и наследии жизни вечной',
      'scripture-w1-sun-gospel',
    ),
    apostle: ref(
      'scripture-w1-sun-apostle',
      'apostle',
      'heb',
      'Зач. 330',
      'Евр. 11:33–12:2',
      [
        { chapter: 11, from: 33, to: 40 },
        { chapter: 12, from: 1, to: 2 },
      ],
      'Облако свидетелей и взор на Начальника веры Иисуса',
      'scripture-w1-sun-apostle',
    ),
  },
};

const MATTHEW_ORDINARY_POOL: LectionaryReadingRef[] = [
  ref('ord-mt-1', 'gospel', 'mt', 'Зач. 16', 'Мф. 6:1–13', [{ chapter: 6, from: 1, to: 13 }], 'О тайной милостыне, молитве и Отче наш'),
  ref('ord-mt-2', 'gospel', 'mt', 'Зач. 18', 'Мф. 6:22–33', [{ chapter: 6, from: 22, to: 33 }], 'Не заботьтесь о завтрашнем дне — ищите прежде Царства Божия'),
  ref('ord-mt-3', 'gospel', 'mt', 'Зач. 24', 'Мф. 7:24–8:4', [{ chapter: 7, from: 24, to: 29 }, { chapter: 8, from: 1, to: 4 }], 'Дом на камне и исцеление прокажённого'),
  ref('ord-mt-4', 'gospel', 'mt', 'Зач. 25', 'Мф. 8:5–13', [{ chapter: 8, from: 5, to: 13 }], 'Вера капернаумского сотника'),
  ref('ord-mt-5', 'gospel', 'mt', 'Зач. 29', 'Мф. 9:9–13', [{ chapter: 9, from: 9, to: 13 }], 'Призвание Матфея: «Милости хочу, а не жертвы»'),
  ref('ord-mt-6', 'gospel', 'mt', 'Зач. 43', 'Мф. 11:27–30', [{ chapter: 11, from: 27, to: 30 }], '«Придите ко Мне, все труждающиеся и обременённые»', 'scripture-crisis-matt-11-27'),
  ref('ord-mt-7', 'gospel', 'mt', 'Зач. 59', 'Мф. 14:22–34', [{ chapter: 14, from: 22, to: 34 }], 'Иисус идёт по водам и поддерживает сомневающегося Петра'),
  ref('ord-mt-8', 'gospel', 'mt', 'Зач. 76', 'Мф. 18:12–20', [{ chapter: 18, from: 12, to: 20 }], '«Где двое или трое собраны во имя Моё, там Я посреди них»'),
  ref('ord-mt-9', 'gospel', 'mt', 'Зач. 77', 'Мф. 18:23–35', [{ chapter: 18, from: 23, to: 35 }], 'Притча о немилосердном должнике и прощении от сердца'),
  ref('ord-mt-10', 'gospel', 'mt', 'Зач. 92', 'Мф. 22:35–46', [{ chapter: 22, from: 35, to: 46 }], 'Наибольшая заповедь о любви к Богу и ближнему'),
].map((item) => ({ ...item, testament: 'gospel' as const }));

const LUKE_ORDINARY_POOL: LectionaryReadingRef[] = [
  ref('ord-lk-1', 'gospel', 'lk', 'Зач. 17', 'Лк. 5:1–11', [{ chapter: 5, from: 1, to: 11 }], 'Чудесный лов рыбы и призвание Петра'),
  ref('ord-lk-2', 'gospel', 'lk', 'Зач. 26', 'Лк. 6:31–36', [{ chapter: 6, from: 31, to: 36 }], '«Будьте милосердны, как и Отец ваш милосерд»'),
  ref('ord-lk-3', 'gospel', 'lk', 'Зач. 35', 'Лк. 8:5–15', [{ chapter: 8, from: 5, to: 15 }], 'Притча о сеятеле и доброй почве сердца'),
  ref('ord-lk-4', 'gospel', 'lk', 'Зач. 53', 'Лк. 10:25–37', [{ chapter: 10, from: 25, to: 37 }], 'Притча о милосердном самарянине'),
  ref('ord-lk-5', 'gospel', 'lk', 'Зач. 66', 'Лк. 12:16–21', [{ chapter: 12, from: 16, to: 21 }], 'Богатеть в Бога'),
  ref('ord-lk-6', 'gospel', 'lk', 'Зач. 76', 'Лк. 14:16–24', [{ chapter: 14, from: 16, to: 24 }], 'Званые на великий ужин'),
  ref('ord-lk-7', 'gospel', 'lk', 'Зач. 85', 'Лк. 17:12–19', [{ chapter: 17, from: 12, to: 19 }], 'Исцеление десяти прокажённых и благодарность'),
  ref('ord-lk-8', 'gospel', 'lk', 'Зач. 91', 'Лк. 18:18–27', [{ chapter: 18, from: 18, to: 27 }], 'Невозможное человекам возможно Богу'),
  ref('ord-lk-9', 'gospel', 'lk', 'Зач. 93', 'Лк. 18:35–43', [{ chapter: 18, from: 35, to: 43 }], 'Исцеление иерихонского слепца'),
  ref('ord-lk-10', 'gospel', 'lk', 'Зач. 94', 'Лк. 19:1–10', [{ chapter: 19, from: 1, to: 10 }], 'Встреча Христа с Закхеем'),
];

const MARK_LENT_POOL: LectionaryReadingRef[] = [
  ref('ord-mk-1', 'gospel', 'mk', 'Зач. 18', 'Мк. 4:35–41', [{ chapter: 4, from: 35, to: 41 }], 'Укрощение бури на море', 'scripture-crisis-mark-4-35'),
  ref('ord-mk-2', 'gospel', 'mk', 'Зач. 21', 'Мк. 5:24–34', [{ chapter: 5, from: 24, to: 34 }], 'Вера кровоточивой женщины'),
  ref('ord-mk-3', 'gospel', 'mk', 'Зач. 35', 'Мк. 8:22–26', [{ chapter: 8, from: 22, to: 26 }], 'Исцеление слепого в Вифсаиде'),
  ref('ord-mk-4', 'gospel', 'mk', 'Зач. 45', 'Мк. 10:17–27', [{ chapter: 10, from: 17, to: 27 }], 'Вопрошание богатого юноши'),
  ref('ord-mk-5', 'gospel', 'mk', 'Зач. 50', 'Мк. 11:22–26', [{ chapter: 11, from: 22, to: 26 }], 'О вере и прощении на молитве'),
  ref('ord-mk-6', 'gospel', 'mk', 'Зач. 57', 'Мк. 12:38–44', [{ chapter: 12, from: 38, to: 44 }], 'Две лепты бедной вдовы'),
];

const JOHN_PASCHA_POOL: LectionaryReadingRef[] = [
  ref('ord-jn-1', 'gospel', 'jn', 'Зач. 15', 'Ин. 5:17–24', [{ chapter: 5, from: 17, to: 24 }], 'Перешедший от смерти в жизнь'),
  ref('ord-jn-2', 'gospel', 'jn', 'Зач. 21', 'Ин. 6:35–39', [{ chapter: 6, from: 35, to: 39 }], 'Хлеб жизни, сходящий с небес'),
  ref('ord-jn-3', 'gospel', 'jn', 'Зач. 36', 'Ин. 10:9–16', [{ chapter: 10, from: 9, to: 16 }], 'Пастырь Добрый полагает душу за овец'),
  ref('ord-jn-4', 'gospel', 'jn', 'Зач. 48', 'Ин. 14:1–11', [{ chapter: 14, from: 1, to: 11 }], '«Да не смущается сердце ваше»'),
  ref('ord-jn-5', 'gospel', 'jn', 'Зач. 50', 'Ин. 15:1–8', [{ chapter: 15, from: 1, to: 8 }], 'Лоза истинная и ветви'),
  ref('ord-jn-6', 'gospel', 'jn', 'Зач. 55', 'Ин. 16:23–33', [{ chapter: 16, from: 23, to: 33 }], '«В мире будете иметь скорбь, но мужайтесь: Я победил мир»', 'scripture-crisis-john-16-23'),
];

const ACTS_PASCHA_POOL: LectionaryReadingRef[] = [
  ref('ord-acts-1', 'apostle', 'acts', 'Зач. 12', 'Деян. 4:23–31', [{ chapter: 4, from: 23, to: 31 }], 'Соборная молитва Церкви о смелости говорить слово'),
  ref('ord-acts-2', 'apostle', 'acts', 'Зач. 19', 'Деян. 8:26–39', [{ chapter: 8, from: 26, to: 39 }], 'Апостол Филипп объясняет Писание эфиопскому вельможе'),
  ref('ord-acts-3', 'apostle', 'acts', 'Зач. 25', 'Деян. 10:34–43', [{ chapter: 10, from: 34, to: 43 }], 'Бог нелицеприятен, но во всяком народе боящийся Его приятен Ему'),
  ref('ord-acts-4', 'apostle', 'acts', 'Зач. 36', 'Деян. 15:5–12', [{ chapter: 15, from: 5, to: 12 }], 'Апостольский собор в Иерусалиме'),
  ref('ord-acts-5', 'apostle', 'acts', 'Зач. 40', 'Деян. 17:22–31', [{ chapter: 17, from: 22, to: 31 }], 'Проповедь Павла в Афинах: «Мы Им живём и движемся и существуем»'),
  ref('ord-acts-6', 'apostle', 'acts', 'Зач. 43', 'Деян. 20:17–27', [{ chapter: 20, from: 17, to: 27 }], 'Завет служения и верности'),
];

const PAUL_EARLY_POOL: LectionaryReadingRef[] = [
  ref('ord-rom-1', 'apostle', 'rom', 'Зач. 88', 'Рим. 5:1–11', [{ chapter: 5, from: 1, to: 11 }], 'Мир с Богом через Господа нашего Иисуса Христа'),
  ref('ord-rom-2', 'apostle', 'rom', 'Зач. 97', 'Рим. 8:14–21', [{ chapter: 8, from: 14, to: 21 }], 'Дух усыновления, которым взываем: «Авва, Отче!»'),
  ref('ord-rom-3', 'apostle', 'rom', 'Зач. 99', 'Рим. 8:28–39', [{ chapter: 8, from: 28, to: 39 }], 'Ничто не может отлучить нас от любви Божией во Христе'),
  ref('ord-rom-4', 'apostle', 'rom', 'Зач. 110', 'Рим. 12:6–14', [{ chapter: 12, from: 6, to: 14 }], 'Служите Господу, утешайтесь надеждою, в скорби будьте терпеливы'),
  ref('ord-1cor-1', 'apostle', '1cor', 'Зач. 154', '1 Кор. 13:4–14:5', [{ chapter: 13, from: 4, to: 13 }, { chapter: 14, from: 1, to: 5 }], 'Гимн христианской любви'),
  ref('ord-2cor-1', 'apostle', '2cor', 'Зач. 179', '2 Кор. 5:14–21', [{ chapter: 5, from: 14, to: 21 }], 'Во Христе — новое творение'),
  ref('ord-2cor-2', 'apostle', '2cor', 'Зач. 181', '2 Кор. 6:1–10', [{ chapter: 6, from: 1, to: 10 }], 'Как огорчаемые, но всегда радующиеся'),
  ref('ord-gal-1', 'apostle', 'gal', 'Зач. 213', 'Гал. 5:22–6:2', [{ chapter: 5, from: 22, to: 26 }, { chapter: 6, from: 1, to: 2 }], 'Плод Духа и ношение тягот друг друга'),
];

const PAUL_LATE_POOL: LectionaryReadingRef[] = [
  ref('ord-eph-1', 'apostle', 'eph', 'Зач. 224', 'Еф. 4:1–7', [{ chapter: 4, from: 1, to: 7 }], 'Поступать достойно призвания со всяким смиренномудрием и кротостью'),
  ref('ord-eph-2', 'apostle', 'eph', 'Зач. 233', 'Еф. 6:10–17', [{ chapter: 6, from: 10, to: 17 }], 'Всеоружие Божие и меч духовный'),
  ref('ord-phil-1', 'apostle', 'phil', 'Зач. 243', 'Флп. 3:8–14', [{ chapter: 3, from: 8, to: 14 }], 'Забывая заднее и простираясь вперёд ко Христу'),
  ref('ord-col-1', 'apostle', 'col', 'Зач. 257', 'Кол. 3:12–16', [{ chapter: 3, from: 12, to: 16 }], 'Облекитесь в милосердие, благость, кротость и любовь'),
  ref('ord-1th-1', 'apostle', '1thess', 'Зач. 273', '1 Фес. 5:14–23', [{ chapter: 5, from: 14, to: 23 }], 'Всегда радуйтесь, непрестанно молитесь, за всё благодарите'),
  ref('ord-1tim-1', 'apostle', '1tim', 'Зач. 280', '1 Тим. 1:15–17', [{ chapter: 1, from: 15, to: 17 }], 'Христос Иисус пришёл в мир спасти грешников'),
  ref('ord-2tim-1', 'apostle', '2tim', 'Зач. 292', '2 Тим. 2:1–10', [{ chapter: 2, from: 1, to: 10 }], 'Укрепляйся в благодати во Христе Иисусе'),
  ref('ord-heb-1', 'apostle', 'heb', 'Зач. 327', 'Евр. 11:1–10', [{ chapter: 11, from: 1, to: 10 }], 'Вера есть осуществление ожидаемого и уверенность в невидимом'),
];

const CATHOLIC_EPISTLES_POOL: LectionaryReadingRef[] = [
  ref('ord-jas-1', 'apostle', 'jas', 'Зач. 50', 'Иак. 1:1–18', [{ chapter: 1, from: 1, to: 18 }], 'Просить мудрости у Бога с верою и без сомнения'),
  ref('ord-1pet-1', 'apostle', '1pet', 'Зач. 59', '1 Пет. 2:21–3:9', [{ chapter: 2, from: 21, to: 25 }, { chapter: 3, from: 1, to: 9 }], 'Быть единомысленными, сострадательными, братолюбивыми'),
  ref('ord-1jn-1', 'apostle', '1jn', 'Зач. 73', '1 Ин. 4:7–16', [{ chapter: 4, from: 7, to: 16 }], 'Бог есть любовь, и пребывающий в любви пребывает в Боге'),
];

function pickCyclic<T>(items: T[], seed: number): T {
  const idx = ((Math.trunc(seed) % items.length) + items.length) % items.length;
  return items[idx];
}

/**
 * Возвращает пару чтений дня (Евангелие + Апостол) для любой даты года.
 */
export function getReadingsForDate(date: Date = new Date()): DateReadingsLookup {
  const dayInfo = getOrthodoxDayInfo(date);
  const d = dayInfo.daysFromPascha;

  const fixed = FIXED_FEAST_READINGS[dayInfo.monthDayKey];
  if (fixed) {
    return {
      dayInfo,
      gospel: fixed.gospel,
      apostle: fixed.apostle,
    };
  }

  const seasonal = SEASONAL_KEY_READINGS[dayInfo.lectionaryKey];
  if (seasonal) {
    return {
      dayInfo,
      gospel: seasonal.gospel,
      apostle: seasonal.apostle,
    };
  }

  const movable = MOVABLE_READINGS[d];
  if (movable) {
    return {
      dayInfo,
      gospel: movable.gospel,
      apostle: movable.apostle,
    };
  }

  // Пасхальный период (седмицы 2–7 по Пасхе): Ин. и Деяния
  if (d >= 7 && d <= 48) {
    return {
      dayInfo,
      gospel: pickCyclic(JOHN_PASCHA_POOL, d),
      apostle: pickCyclic(ACTS_PASCHA_POOL, d),
    };
  }

  // Великий пост: будни (Мк. + Евр.)
  if (d >= -48 && d <= -7) {
    return {
      dayInfo,
      gospel: pickCyclic(MARK_LENT_POOL, d + 48),
      apostle: pickCyclic(PAUL_LATE_POOL, d + 48),
    };
  }

  // Подготовительные седмицы (-70 .. -49): Лк. + Соборные послания
  if (d >= -70 && d <= -49) {
    return {
      dayInfo,
      gospel: pickCyclic(LUKE_ORDINARY_POOL, d + 70),
      apostle: pickCyclic(CATHOLIC_EPISTLES_POOL, d + 70),
    };
  }

  // Рядовые седмицы по Пятидесятнице: 1–17 (Матфей + Рим./Кор./Гал.), 18+ (Лука + Еф./Флп./Евр.)
  const pentecostWeek = d >= 50 ? Math.floor((d - 50) / 7) + 1 : 20;
  if (pentecostWeek <= 17) {
    return {
      dayInfo,
      gospel: pickCyclic(MATTHEW_ORDINARY_POOL, d),
      apostle: pickCyclic(PAUL_EARLY_POOL, d),
    };
  }

  return {
    dayInfo,
    gospel: pickCyclic(LUKE_ORDINARY_POOL, d),
    apostle: pickCyclic(PAUL_LATE_POOL, d),
  };
}
