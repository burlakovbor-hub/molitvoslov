import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_ROOT = path.join(process.cwd(), 'public', 'data', 'bible');

const NT_BOOKS = [
  { id: 'mt', ruTitle: 'Евангелие от Матфея', cslTitle: 'От Матфе́я свято́е Благовествова́ние' },
  { id: 'mk', ruTitle: 'Евангелие от Марка', cslTitle: 'От Ма́рка свято́е Благовествова́ние' },
  { id: 'lk', ruTitle: 'Евангелие от Луки', cslTitle: 'От Луки́ свято́е Благовествова́ние' },
  { id: 'jn', ruTitle: 'Евангелие от Иоанна', cslTitle: 'От Иоа́нна свято́е Благовествова́ние' },
  { id: 'acts', ruTitle: 'Деяния святых апостолов', cslTitle: 'Дея́ния святы́х апо́стол' },
  { id: 'jas', ruTitle: 'Послание Иакова', cslTitle: 'Собо́рное посла́ние свята́го апо́стола Иа́кова' },
  { id: '1pet', ruTitle: '1-е послание Петра', cslTitle: 'Пе́рвое собо́рное посла́ние свята́го апо́стола Петра́' },
  { id: '2pet', ruTitle: '2-е послание Петра', cslTitle: 'Второ́е собо́рное посла́ние свята́го апо́стола Петра́' },
  { id: '1jn', ruTitle: '1-е послание Иоанна', cslTitle: 'Пе́рвое собо́рное посла́ние свята́го апо́стола Иоа́нна' },
  { id: '2jn', ruTitle: '2-е послание Иоанна', cslTitle: 'Второ́е собо́рное посла́ние свята́го апо́стола Иоа́нна' },
  { id: '3jn', ruTitle: '3-е послание Иоанна', cslTitle: 'Тре́тие собо́рное посла́ние свята́го апо́стола Иоа́нна' },
  { id: 'jude', ruTitle: 'Послание Иуды', cslTitle: 'Собо́рное посла́ние свята́го апо́стола Иу́ды' },
  { id: 'rom', ruTitle: 'Послание к Римлянам', cslTitle: 'К Ри́мляном посла́ние свята́го апо́стола Па́вла' },
  { id: '1cor', ruTitle: '1-е послание к Коринфянам', cslTitle: 'К Кори́нфяном пе́рвое посла́ние свята́го апо́стола Па́вла' },
  { id: '2cor', ruTitle: '2-е послание к Коринфянам', cslTitle: 'К Кори́нфяном второ́е посла́ние свята́го апо́стола Па́вла' },
  { id: 'gal', ruTitle: 'Послание к Галатам', cslTitle: 'К Гала́том посла́ние свята́го апо́стола Па́вла' },
  { id: 'eph', ruTitle: 'Послание к Ефесянам', cslTitle: 'К Ефе́сеом посла́ние свята́го апо́стола Па́вла' },
  { id: 'phil', ruTitle: 'Послание к Филиппийцам', cslTitle: 'К Филиппи́сием посла́ние свята́го апо́стола Па́вла' },
  { id: 'col', ruTitle: 'Послание к Колоссянам', cslTitle: 'К Коласса́ем посла́ние свята́го апо́стола Па́вла' },
  { id: '1thess', ruTitle: '1-е послание к Фессалоникийцам', cslTitle: 'К Солу́няном пе́рвое посла́ние свята́го апо́стола Па́вла' },
  { id: '2thess', ruTitle: '2-е послание к Фессалоникийцам', cslTitle: 'К Солу́няном второ́е посла́ние свята́го апо́стола Па́вла' },
  { id: '1tim', ruTitle: '1-е послание к Тимофею', cslTitle: 'К Тимофе́ю пе́рвое посла́ние свята́го апо́стола Па́вла' },
  { id: '2tim', ruTitle: '2-е послание к Тимофею', cslTitle: 'К Тимофе́ю второ́е посла́ние свята́го апо́стола Па́вла' },
  { id: 'titus', ruTitle: 'Послание к Титу', cslTitle: 'К Ти́ту посла́ние свята́го апо́стола Па́вла' },
  { id: 'phlm', ruTitle: 'Послание к Филимону', cslTitle: 'К Филимо́ну посла́ние свята́го апо́стола Па́вла' },
  { id: 'heb', ruTitle: 'Послание к Евреям', cslTitle: 'Ко Евре́ем посла́ние свята́го апо́стола Па́вла' },
  { id: 'rev', ruTitle: 'Откровение Иоанна Богослова (Апокалипсис)', cslTitle: 'Апока́липсис свята́го Иоа́нна Богосло́ва' },
];

const BOOK_META_BY_ID = Object.fromEntries(NT_BOOKS.map((b) => [b.id, b]));

/**
 * Синонимы названий и сокращений книг НЗ (англ., рус., цся, bolls/scrollmapper),
 * чтобы маппинг не зависел от западного или православного порядка посланий.
 */
const BOOK_NAME_ALIASES = new Map([
  // Matthew
  ['matthew', 'mt'], ['matt', 'mt'], ['mat', 'mt'], ['mt', 'mt'],
  ['от матфея', 'mt'], ['матфея', 'mt'], ['матфей', 'mt'], ['мф', 'mt'],
  // Mark
  ['mark', 'mk'], ['mar', 'mk'], ['mk', 'mk'], ['mrk', 'mk'],
  ['от марка', 'mk'], ['марка', 'mk'], ['марк', 'mk'], ['мк', 'mk'],
  // Luke
  ['luke', 'lk'], ['luk', 'lk'], ['lk', 'lk'],
  ['от луки', 'lk'], ['луки', 'lk'], ['лука', 'lk'], ['лк', 'lk'],
  // John
  ['john', 'jn'], ['jhn', 'jn'], ['joh', 'jn'], ['jn', 'jn'],
  ['от иоанна', 'jn'], ['иоанна', 'jn'], ['иоанн', 'jn'], ['ин', 'jn'],
  // Acts
  ['acts', 'acts'], ['act', 'acts'], ['acts of the apostles', 'acts'],
  ['деяния', 'acts'], ['деяния святых апостолов', 'acts'], ['деян', 'acts'],
  // James
  ['james', 'jas'], ['jas', 'jas'], ['jam', 'jas'],
  ['иакова', 'jas'], ['послание иакова', 'jas'], ['иак', 'jas'],
  // 1 Peter
  ['1 peter', '1pet'], ['1peter', '1pet'], ['1 pet', '1pet'], ['1pet', '1pet'], ['1 pe', '1pet'], ['i peter', '1pet'],
  ['1 петра', '1pet'], ['1-е петра', '1pet'], ['1е петра', '1pet'], ['1 пет', '1pet'],
  // 2 Peter
  ['2 peter', '2pet'], ['2peter', '2pet'], ['2 pet', '2pet'], ['2pet', '2pet'], ['2 pe', '2pet'], ['ii peter', '2pet'],
  ['2 петра', '2pet'], ['2-е петра', '2pet'], ['2е петра', '2pet'], ['2 пет', '2pet'],
  // 1 John
  ['1 john', '1jn'], ['1john', '1jn'], ['1 jn', '1jn'], ['1jn', '1jn'], ['1 jhn', '1jn'], ['i john', '1jn'],
  ['1 иоанна', '1jn'], ['1-е иоанна', '1jn'], ['1е иоанна', '1jn'], ['1 ин', '1jn'],
  // 2 John
  ['2 john', '2jn'], ['2john', '2jn'], ['2 jn', '2jn'], ['2jn', '2jn'], ['2 jhn', '2jn'], ['ii john', '2jn'],
  ['2 иоанна', '2jn'], ['2-е иоанна', '2jn'], ['2е иоанна', '2jn'], ['2 ин', '2jn'],
  // 3 John
  ['3 john', '3jn'], ['3john', '3jn'], ['3 jn', '3jn'], ['3jn', '3jn'], ['3 jhn', '3jn'], ['iii john', '3jn'],
  ['3 иоанна', '3jn'], ['3-е иоанна', '3jn'], ['3е иоанна', '3jn'], ['3 ин', '3jn'],
  // Jude
  ['jude', 'jude'], ['jud', 'jude'],
  ['иуды', 'jude'], ['послание иуды', 'jude'], ['иуд', 'jude'],
  // Romans
  ['romans', 'rom'], ['rom', 'rom'], ['ro', 'rom'],
  ['римлянам', 'rom'], ['к римлянам', 'rom'], ['рим', 'rom'],
  // 1 Corinthians
  ['1 corinthians', '1cor'], ['1corinthians', '1cor'], ['1 cor', '1cor'], ['1cor', '1cor'], ['i corinthians', '1cor'],
  ['1 коринфянам', '1cor'], ['1-е коринфянам', '1cor'], ['1 к коринфянам', '1cor'], ['1 кор', '1cor'],
  // 2 Corinthians
  ['2 corinthians', '2cor'], ['2corinthians', '2cor'], ['2 cor', '2cor'], ['2cor', '2cor'], ['ii corinthians', '2cor'],
  ['2 коринфянам', '2cor'], ['2-е коринфянам', '2cor'], ['2 к коринфянам', '2cor'], ['2 кор', '2cor'],
  // Galatians
  ['galatians', 'gal'], ['gal', 'gal'],
  ['галатам', 'gal'], ['к галатам', 'gal'], ['гал', 'gal'],
  // Ephesians
  ['ephesians', 'eph'], ['eph', 'eph'],
  ['ефесянам', 'eph'], ['к ефесянам', 'eph'], ['еф', 'eph'],
  // Philippians
  ['philippians', 'phil'], ['phil', 'phil'], ['php', 'phil'],
  ['филиппийцам', 'phil'], ['к филиппийцам', 'phil'], ['флп', 'phil'],
  // Colossians
  ['colossians', 'col'], ['col', 'col'],
  ['колоссянам', 'col'], ['к колоссянам', 'col'], ['кол', 'col'],
  // 1 Thessalonians
  ['1 thessalonians', '1thess'], ['1thessalonians', '1thess'], ['1 thess', '1thess'], ['1thess', '1thess'], ['1 th', '1thess'], ['i thessalonians', '1thess'],
  ['1 фессалоникийцам', '1thess'], ['1-е фессалоникийцам', '1thess'], ['1 фес', '1thess'], ['1 солунянам', '1thess'],
  // 2 Thessalonians
  ['2 thessalonians', '2thess'], ['2thessalonians', '2thess'], ['2 thess', '2thess'], ['2thess', '2thess'], ['2 th', '2thess'], ['ii thessalonians', '2thess'],
  ['2 фессалоникийцам', '2thess'], ['2-е фессалоникийцам', '2thess'], ['2 фес', '2thess'], ['2 солунянам', '2thess'],
  // 1 Timothy
  ['1 timothy', '1tim'], ['1timothy', '1tim'], ['1 tim', '1tim'], ['1tim', '1tim'], ['1 ti', '1tim'], ['i timothy', '1tim'],
  ['1 тимофею', '1tim'], ['1-е тимофею', '1tim'], ['1 тим', '1tim'],
  // 2 Timothy
  ['2 timothy', '2tim'], ['2timothy', '2tim'], ['2 tim', '2tim'], ['2tim', '2tim'], ['2 ti', '2tim'], ['ii timothy', '2tim'],
  ['2 тимофею', '2tim'], ['2-е тимофею', '2tim'], ['2 тим', '2tim'],
  // Titus
  ['titus', 'titus'], ['tit', 'titus'],
  ['титу', 'titus'], ['к титу', 'titus'], ['тит', 'titus'],
  // Philemon
  ['philemon', 'phlm'], ['phlm', 'phlm'], ['phm', 'phlm'],
  ['филимону', 'phlm'], ['к филимону', 'phlm'], ['флм', 'phlm'],
  // Hebrews
  ['hebrews', 'heb'], ['heb', 'heb'],
  ['евреям', 'heb'], ['к евреям', 'heb'], ['евр', 'heb'],
  // Revelation
  ['revelation', 'rev'], ['revelation of john', 'rev'], ['rev', 'rev'], ['re', 'rev'], ['apocalypse', 'rev'],
  ['откровение', 'rev'], ['откровение иоанна богослова', 'rev'], ['апокалипсис', 'rev'], ['откр', 'rev'],
]);

/** Стандартная протестантская/западная нумерация 40..66 в Bolls/RST. */
const PROTESTANT_NT_NUMBERS = {
  40: 'mt', 41: 'mk', 42: 'lk', 43: 'jn', 44: 'acts',
  45: 'rom', 46: '1cor', 47: '2cor', 48: 'gal', 49: 'eph',
  50: 'phil', 51: 'col', 52: '1thess', 53: '2thess', 54: '1tim',
  55: '2tim', 56: 'titus', 57: 'phlm', 58: 'heb', 59: 'jas',
  60: '1pet', 61: '2pet', 62: '1jn', 63: '2jn', 64: '3jn',
  65: 'jude', 66: 'rev',
};

const CSL_CHAR_MAP = {
  'ѣ': 'е', 'Ѣ': 'Е',
  'і': 'и', 'І': 'И',
  'ї': 'и', 'Ї': 'И',
  'ѵ': 'и', 'Ѵ': 'И',
  'ѳ': 'ф', 'Ѳ': 'Ф',
  'ѡ': 'о', 'Ѡ': 'О',
  'ѻ': 'о', 'Ѻ': 'О',
  'ꙍ': 'о', 'Ꙍ': 'О',
  'ѿ': 'от', 'Ѿ': 'От',
  'ѕ': 'з', 'Ѕ': 'З',
  'ꙃ': 'з', 'Ꙃ': 'З',
  'ꙁ': 'з', 'Ꙁ': 'З',
  'ꙇ': 'и', 'Ꙇ': 'И',
  'ѯ': 'кс', 'Ѯ': 'Кс',
  'ѱ': 'пс', 'Ѱ': 'Пс',
  'ѧ': 'я', 'Ѧ': 'Я',
  'ѩ': 'я', 'Ѩ': 'Я',
  'ꙗ': 'я', 'Ꙗ': 'Я',
  'ѫ': 'у', 'Ѫ': 'У',
  'ѭ': 'ю', 'Ѭ': 'Ю',
  'ꙋ': 'у', 'Ꙋ': 'У',
  'ѹ': 'у', 'Ѹ': 'У',
  'є': 'е', 'Є': 'Е',
  'ꙑ': 'ы', 'Ꙑ': 'Ы',
  'ґ': 'г', 'Ґ': 'Г',
  'ј': 'й', 'Ј': 'Й',
};

function cleanBasicText(raw) {
  return String(raw ?? '')
    .replace(/<S>[\s\S]*?<\/S>/gi, '')
    .replace(/<sup>[\s\S]*?<\/sup>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\[[\d\w\s,.;:-]{1,12}\]/g, (m) => (/^\[?\d+\]?$/.test(m) ? '' : m))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Приводит церковнославянскую орфографию (включая старославянские глифы Юникода)
 * к аккуратному гражданскому шрифту с сохранением острых ударений.
 */
function normalizeCslToCivil(raw) {
  let text = cleanBasicText(raw)
    .normalize('NFD')
    // Заменяем варию (`) и паерок/придыхания на акут или убираем
    .replace(/\u0300/g, '\u0301')
    .replace(/[\u0483-\u0489\u0302\u0306-\u036F\u2DE0-\u2DFF\uA66F-\uA67F]/g, '')
    // Убираем повторяющиеся диакритики ударения на одной букве
    .replace(/\u0301+/g, '\u0301');

  let mapped = '';
  for (const ch of text) {
    mapped += CSL_CHAR_MAP[ch] ?? ch;
  }

  // Снимаем дореволюционный / ЦСЯ конечный «ъ» на конце слов (внутри слов ъ сохраняется)
  mapped = mapped.replace(/ъ(?=$|[\s.,;:!?»"')\]—–-])/giu, '');

  return mapped
    .normalize('NFC')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeBookKey(raw) {
  return normalizeCslToCivil(String(raw ?? ''))
    .replace(/[\u0301]/g, '')
    .toLowerCase()
    .replace(/[.\-–—_,:;!?()[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveBookIdFromName(rawName) {
  const key = normalizeBookKey(rawName);
  if (!key) return null;
  if (BOOK_NAME_ALIASES.has(key)) return BOOK_NAME_ALIASES.get(key);

  // Попытка нормализации римских цифр I/II/III в начале
  const withArabic = key
    .replace(/^iii\s+/, '3 ')
    .replace(/^ii\s+/, '2 ')
    .replace(/^i\s+/, '1 ');
  if (BOOK_NAME_ALIASES.has(withArabic)) return BOOK_NAME_ALIASES.get(withArabic);

  for (const [alias, id] of BOOK_NAME_ALIASES.entries()) {
    if (alias.length >= 4 && key.includes(alias)) {
      return id;
    }
  }
  return null;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'MolitvoslovNastavnik/1.0' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

function createEmptyStore() {
  const map = new Map();
  for (const book of NT_BOOKS) {
    map.set(book.id, {});
  }
  return map;
}

function setVerse(store, bookId, chapter, verse, text) {
  if (!store.has(bookId) || !text) return;
  const chKey = String(chapter);
  const vKey = String(verse);
  const chapters = store.get(bookId);
  if (!chapters[chKey]) chapters[chKey] = {};
  chapters[chKey][vKey] = text;
}

/**
 * Парсит любой из известных JSON-форматов библейских баз:
 * 1) scrollmapper object: { books: [{ name, chapters: [{ chapter, verses: [{ verse, text }] }] }] }
 * 2) scrollmapper/bibleapi array of books: [{ abbrev/name/book, chapters: [[...]] | [{...}] }]
 * 3) bolls.life flat array: [{ book, chapter, verse, text }]
 */
function parseBiblePayload(payload, lang, bollsBookMap) {
  const store = createEmptyStore();
  const formatText = lang === 'csl' ? normalizeCslToCivil : cleanBasicText;

  // Формат 1: { books: [...] } (scrollmapper modern JSON)
  const booksArray = Array.isArray(payload?.books)
    ? payload.books
    : Array.isArray(payload) && payload.length > 0 && Array.isArray(payload[0]?.chapters)
      ? payload
      : null;

  if (booksArray) {
    for (const bookEntry of booksArray) {
      const candidateName =
        bookEntry.name ?? bookEntry.book ?? bookEntry.title ?? bookEntry.abbrev ?? '';
      const bookId = resolveBookIdFromName(candidateName);
      if (!bookId) continue;

      const chapters = bookEntry.chapters ?? [];
      if (Array.isArray(chapters)) {
        chapters.forEach((chEntry, chIdx) => {
          if (Array.isArray(chEntry)) {
            chEntry.forEach((verseText, vIdx) => {
              const cleaned = formatText(verseText);
              if (cleaned) setVerse(store, bookId, chIdx + 1, vIdx + 1, cleaned);
            });
          } else if (chEntry && typeof chEntry === 'object') {
            const chNum = Number(chEntry.chapter ?? chIdx + 1);
            const verses = chEntry.verses ?? [];
            if (Array.isArray(verses)) {
              verses.forEach((vEntry, vIdx) => {
                if (typeof vEntry === 'string') {
                  const cleaned = formatText(vEntry);
                  if (cleaned) setVerse(store, bookId, chNum, vIdx + 1, cleaned);
                } else if (vEntry && typeof vEntry === 'object') {
                  const vNum = Number(vEntry.verse ?? vIdx + 1);
                  const cleaned = formatText(vEntry.text);
                  if (cleaned) setVerse(store, bookId, chNum, vNum, cleaned);
                }
              });
            }
          }
        });
      }
    }
    return store;
  }

  // Формат 3: плоский массив стихов (bolls.life)
  if (Array.isArray(payload) && payload.length > 0 && 'chapter' in payload[0] && 'verse' in payload[0]) {
    for (const row of payload) {
      let bookId = null;
      if (typeof row.book === 'string') {
        bookId = resolveBookIdFromName(row.book);
      } else if (typeof row.book === 'number') {
        if (bollsBookMap?.has(row.book)) {
          bookId = bollsBookMap.get(row.book);
        } else if (PROTESTANT_NT_NUMBERS[row.book]) {
          bookId = PROTESTANT_NT_NUMBERS[row.book];
        }
      }
      if (!bookId) continue;

      const cleaned = formatText(row.text);
      if (cleaned) {
        setVerse(store, bookId, Number(row.chapter), Number(row.verse), cleaned);
      }
    }
    return store;
  }

  throw new Error('Неизвестная структура JSON-источника');
}

function validateStore(store) {
  const missing = [];
  let totalVerses = 0;
  for (const book of NT_BOOKS) {
    const chapters = store.get(book.id) ?? {};
    const chapterCount = Object.keys(chapters).length;
    let verseCount = 0;
    for (const ch of Object.values(chapters)) {
      verseCount += Object.keys(ch).length;
    }
    totalVerses += verseCount;
    if (chapterCount === 0 || verseCount === 0) {
      missing.push(book.id);
    }
  }
  return { missing, totalVerses };
}

async function fetchBollsBookMap(translationCode) {
  try {
    const allTranslations = await fetchJson(
      'https://bolls.life/static/bolls/app/views/translations_books.json',
    );
    const list = allTranslations?.[translationCode];
    if (!Array.isArray(list)) return null;
    const map = new Map();
    for (const item of list) {
      const id = resolveBookIdFromName(item.name);
      if (id && typeof item.bookid === 'number') {
        map.set(item.bookid, id);
      }
    }
    return map.size > 0 ? map : null;
  } catch {
    return null;
  }
}

async function loadFromCandidates(lang, candidates) {
  const errors = [];
  for (const candidate of candidates) {
    try {
      console.log(`[${lang}] Пробуем источник: ${candidate.label} (${candidate.url})...`);
      const payload = await fetchJson(candidate.url);
      const bollsMap = candidate.bollsCode
        ? await fetchBollsBookMap(candidate.bollsCode)
        : null;
      const store = parseBiblePayload(payload, lang, bollsMap);
      const { missing, totalVerses } = validateStore(store);
      if (missing.length > 0) {
        throw new Error(`Не найдены книги: ${missing.join(', ')}`);
      }
      console.log(
        `[${lang}] Успешно: ${candidate.label} — 27 книг, ${totalVerses} стихов.`,
      );
      return { source: candidate.label, url: candidate.url, store, totalVerses };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${candidate.label}: ${msg}`);
      console.warn(`[${lang}] Источник не подошёл (${candidate.label}): ${msg}`);
    }
  }
  throw new Error(`Не удалось загрузить ${lang}:\n${errors.join('\n')}`);
}

async function writeBibleFiles(lang, store) {
  const dir = path.join(OUT_ROOT, lang);
  await fs.mkdir(dir, { recursive: true });

  for (const book of NT_BOOKS) {
    const meta = BOOK_META_BY_ID[book.id];
    const chapters = store.get(book.id);
    const payload = {
      bookId: book.id,
      lang,
      title: lang === 'csl' ? meta.cslTitle : meta.ruTitle,
      chapters,
    };
    const filePath = path.join(dir, `${book.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(payload), 'utf8');
  }
}

async function main() {
  const ruArg = process.argv.find((arg) => arg.startsWith('--ru='));
  const ruTranslation = ruArg ? ruArg.split('=')[1].toUpperCase() : 'SYNOD';

  const ruCandidates =
    ruTranslation === 'SYNOD'
      ? [
          {
            label: 'scrollmapper/bible_databases (master · RusSynodal)',
            url: 'https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/RusSynodal.json',
          },
          {
            label: 'scrollmapper/bible_databases (2025 · RusSynodal)',
            url: 'https://raw.githubusercontent.com/scrollmapper/bible_databases/2025/formats/json/RusSynodal.json',
          },
          {
            label: 'bolls.life (SYNOD)',
            url: 'https://bolls.life/static/translations/SYNOD.json',
            bollsCode: 'SYNOD',
          },
          {
            label: 'bibleapi-bibles-json (rst.json)',
            url: 'https://raw.githubusercontent.com/bibleapi/bibleapi-bibles-json/master/rst.json',
          },
        ]
      : [
          {
            label: `bolls.life (${ruTranslation})`,
            url: `https://bolls.life/static/translations/${ruTranslation}.json`,
            bollsCode: ruTranslation,
          },
        ];

  const cslCandidates = [
    {
      label: 'scrollmapper/bible_databases (master · CSlElizabeth)',
      url: 'https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/CSlElizabeth.json',
    },
    {
      label: 'scrollmapper/bible_databases (2025 · CSlElizabeth)',
      url: 'https://raw.githubusercontent.com/scrollmapper/bible_databases/2025/formats/json/CSlElizabeth.json',
    },
    {
      label: 'bolls.life (CSL)',
      url: 'https://bolls.life/static/translations/CSL.json',
      bollsCode: 'CSL',
    },
  ];

  const [ruResult, cslResult] = await Promise.all([
    loadFromCandidates('ru', ruCandidates),
    loadFromCandidates('csl', cslCandidates),
  ]);

  await Promise.all([
    writeBibleFiles('ru', ruResult.store),
    writeBibleFiles('csl', cslResult.store),
  ]);

  console.log('\nГотово! Создано 54 файла (27 ru + 27 csl).');
  console.log(`Источник ru:  ${ruResult.source} (${ruResult.totalVerses} стихов)`);
  console.log(`Источник csl: ${cslResult.source} (${cslResult.totalVerses} стихов)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
