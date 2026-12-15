import fs from 'node:fs';
import module from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Поддержка импорта TypeScript-модулей с расширением по умолчанию (bundler-стиль) в Node 22.15+/24+
module.registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      context.parentURL &&
      !path.extname(specifier)
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const tsCandidate = path.resolve(parentDir, `${specifier}.ts`);
      if (fs.existsSync(tsCandidate)) {
        return nextResolve(pathToFileURL(tsCandidate).href, context);
      }
      const indexTsCandidate = path.resolve(parentDir, specifier, 'index.ts');
      if (fs.existsSync(indexTsCandidate)) {
        return nextResolve(pathToFileURL(indexTsCandidate).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const ROOT = process.cwd();
const BIBLE_RU_DIR = path.join(ROOT, 'public', 'data', 'bible', 'ru');
const PLAN_OUT_PATH = path.join(ROOT, 'docs', 'lectionary-plan.json');

const {
  formatIsoDateKey,
  getOrthodoxDayInfo,
  getOrthodoxPaschaDate,
} = await import('../src/utils/orthodoxCalendar.ts');

const {
  EARLY_EPISTLE_WEEKS,
  FIXED_FEAST_READINGS,
  getReadingsForDate,
  LATE_EPISTLE_WEEKS,
  LUKAN_GOSPEL_WEEKS,
  MATTHEW_GOSPEL_WEEKS,
  normalizeScriptureRef,
  PENTECOSTARION_READINGS,
  SEASONAL_KEY_READINGS,
} = await import('../src/data/yearReadings.ts');

const { getTriodionReadingPair } = await import('../src/data/lectionary/triodion.ts');

const {
  hasScriptureContextForRef,
  SCRIPTURE_CONTEXT_BY_REF,
} = await import('../src/data/scriptureContext/index.ts');

// ---------------------------------------------------------------------------
// 1. Проверка контрольных дат Пасхи (2026–2030)
// ---------------------------------------------------------------------------
const EXPECTED_PASCHA_DATES = {
  2026: '2026-04-12', // 12 апреля
  2027: '2027-05-02', // 2 мая
  2028: '2028-04-16', // 16 апреля
  2029: '2029-04-08', // 8 апреля
  2030: '2030-04-28', // 28 апреля
};

console.log('=== 1. Проверка вечной Пасхалии (2026–2030) ===');
const paschaErrors = [];
for (const [yearStr, expectedIso] of Object.entries(EXPECTED_PASCHA_DATES)) {
  const year = Number(yearStr);
  const actualIso = formatIsoDateKey(getOrthodoxPaschaDate(year));
  const ok = actualIso === expectedIso;
  console.log(`  ${year}: ${actualIso} (ожидалось ${expectedIso}) — ${ok ? 'OK' : 'FAIL'}`);
  if (!ok) {
    paschaErrors.push(`${year}: got ${actualIso}, expected ${expectedIso}`);
  }
}
if (paschaErrors.length > 0) {
  console.error('Ошибки расчёта Пасхи:', paschaErrors);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// 2. Загрузка всех локальных русских книг НЗ из public/data/bible/ru/*.json
// ---------------------------------------------------------------------------
const bibleBooks = new Map();
for (const fileName of fs.readdirSync(BIBLE_RU_DIR)) {
  if (!fileName.endsWith('.json')) continue;
  const fullPath = path.join(BIBLE_RU_DIR, fileName);
  const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  bibleBooks.set(parsed.bookId, parsed);
}

function validateReadingAgainstBibleJson(reading, contextLabel) {
  if (!reading) {
    return `${contextLabel}: чтение отсутствует (null/undefined)`;
  }
  if (!reading.reference || !reading.zachalo || !reading.bookId) {
    return `${contextLabel}: не заполнены поля reference/zachalo/bookId (${JSON.stringify(reading)})`;
  }
  const book = bibleBooks.get(reading.bookId);
  if (!book) {
    return `${contextLabel}: не найден JSON книги "${reading.bookId}" для "${reading.reference}"`;
  }
  if (!Array.isArray(reading.ranges) || reading.ranges.length === 0) {
    return `${contextLabel}: пустой массив ranges для "${reading.reference}"`;
  }

  let extractedCount = 0;
  for (const range of reading.ranges) {
    const chapterObj = book.chapters[String(range.chapter)];
    if (!chapterObj) {
      return `${contextLabel}: в книге ${reading.bookId} нет главы ${range.chapter} ("${reading.reference}")`;
    }
    const verseNums = Object.keys(chapterObj).map(Number).filter(Number.isFinite);
    const maxVerse = Math.max(...verseNums);
    if (range.from < 1 || range.to < range.from || range.to > maxVerse) {
      return `${contextLabel}: выход за границы главы ${reading.bookId} ${range.chapter}:${range.from}-${range.to} (макс. стих в JSON: ${maxVerse}, ref="${reading.reference}")`;
    }
    for (let v = range.from; v <= range.to; v += 1) {
      const text = chapterObj[String(v)];
      if (typeof text !== 'string' || text.trim().length === 0) {
        return `${contextLabel}: пустой или отсутствующий стих ${reading.bookId} ${range.chapter}:${v} ("${reading.reference}")`;
      }
      extractedCount += 1;
    }
  }

  if (extractedCount === 0) {
    return `${contextLabel}: извлечено 0 стихов для "${reading.reference}"`;
  }
  return null;
}

// ---------------------------------------------------------------------------
// 3. Сплошной аудит каждого дня 2026, 2027 и 2028 годов (все 1096 дней)
// ---------------------------------------------------------------------------
console.log('\n=== 2. Аудит всех дней 2026, 2027 и 2028 годов ===');
const auditYears = [2026, 2027, 2028];
let totalDaysAudited = 0;
let lentenSoulWeekdaysCount = 0;
const dayErrors = [];

const BATCH_ORDER = [
  'feasts',
  'triodion',
  'pentecostarion',
  'matthew_1',
  'matthew_2',
  'luke_1',
  'luke_2',
];

const BATCH_PRIORITY = Object.fromEntries(BATCH_ORDER.map((b, idx) => [b, idx]));

/** @type {Map<string, { normalizedRef: string, ref: string, bookId: string, testament: string, zachalo: string, title: string, batch: string, covered: boolean, occasions: Set<string> }>} */
const uniqueReadingsMap = new Map();

function recordUniqueReading(reading, batch, occasionLabel) {
  const normRef = normalizeScriptureRef(reading.reference);
  const covered = hasScriptureContextForRef(reading.reference);
  const existing = uniqueReadingsMap.get(normRef);

  if (!existing) {
    uniqueReadingsMap.set(normRef, {
      normalizedRef: normRef,
      ref: reading.reference,
      bookId: reading.bookId,
      testament: reading.testament,
      zachalo: reading.zachalo,
      title: reading.title ?? '',
      batch,
      covered,
      occasions: new Set(occasionLabel ? [occasionLabel] : []),
    });
  } else {
    if (occasionLabel && existing.occasions.size < 4) {
      existing.occasions.add(occasionLabel);
    }
    if (BATCH_PRIORITY[batch] < BATCH_PRIORITY[existing.batch]) {
      existing.batch = batch;
    }
  }
}

for (const year of auditYears) {
  const cursor = new Date(year, 0, 1);
  while (cursor.getFullYear() === year) {
    const current = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
    const dateKey = formatIsoDateKey(current);
    const dayInfo = getOrthodoxDayInfo(current);
    const lookup = getReadingsForDate(current);

    totalDaysAudited += 1;
    if (dayInfo.isAliturgicalLentenWeekday) {
      lentenSoulWeekdaysCount += 1;
      if (dayInfo.readingNote !== 'Будний день Великого поста · чтение для души') {
        dayErrors.push(`${dateKey}: отсутствует мягкая пометка буднего дня Великого поста`);
      }
    }

    const gErr = validateReadingAgainstBibleJson(lookup.gospel, `${dateKey} [Евангелие]`);
    if (gErr) dayErrors.push(gErr);

    const aErr = validateReadingAgainstBibleJson(lookup.apostle, `${dateKey} [Апостол]`);
    if (aErr) dayErrors.push(aErr);

    if (!gErr) {
      recordUniqueReading(lookup.gospel, lookup.gospelBatch, lookup.dayInfo.liturgicalTitle);
    }
    if (!aErr) {
      recordUniqueReading(lookup.apostle, lookup.apostleBatch, lookup.dayInfo.liturgicalTitle);
    }

    cursor.setDate(cursor.getDate() + 1);
  }
}

// Дополнительно проверяем 100% всех статических таблиц лекционария (включая редкие комбинации дат)
function auditStaticEntry(reading, batch, label) {
  const err = validateReadingAgainstBibleJson(reading, `STATIC ${label}`);
  if (err) {
    dayErrors.push(err);
  } else {
    recordUniqueReading(reading, batch, label);
  }
}

for (const [mmdd, pair] of Object.entries(FIXED_FEAST_READINGS)) {
  auditStaticEntry(pair.gospel, 'feasts', `Праздник ${mmdd}`);
  auditStaticEntry(pair.apostle, 'feasts', `Праздник ${mmdd}`);
}
for (const [key, pair] of Object.entries(SEASONAL_KEY_READINGS)) {
  auditStaticEntry(pair.gospel, 'feasts', `Особый день ${key}`);
  auditStaticEntry(pair.apostle, 'feasts', `Особый день ${key}`);
}
for (const [offset, pair] of Object.entries(PENTECOSTARION_READINGS)) {
  auditStaticEntry(pair.gospel, 'pentecostarion', `Пасха +${offset}`);
  auditStaticEntry(pair.apostle, 'pentecostarion', `Пасха +${offset}`);
}
for (let d = -70; d <= -1; d += 1) {
  const pair = getTriodionReadingPair(d);
  auditStaticEntry(pair?.gospel, 'triodion', `Триодь ${d}`);
  auditStaticEntry(pair?.apostle, 'triodion', `Триодь ${d}`);
}
for (const [wStr, tuple] of Object.entries(MATTHEW_GOSPEL_WEEKS)) {
  const w = Number(wStr);
  const batch = w <= 9 ? 'matthew_1' : 'matthew_2';
  for (const [dow, r] of Object.entries(tuple)) {
    auditStaticEntry(r, batch, `Матфей седм. ${w} (${dow})`);
  }
}
for (const [wStr, tuple] of Object.entries(EARLY_EPISTLE_WEEKS)) {
  const w = Number(wStr);
  const batch = w <= 9 ? 'matthew_1' : 'matthew_2';
  for (const [dow, r] of Object.entries(tuple)) {
    auditStaticEntry(r, batch, `Апостол седм. ${w} (${dow})`);
  }
}
for (const [wStr, tuple] of Object.entries(LUKAN_GOSPEL_WEEKS)) {
  const w = Number(wStr);
  const batch = w <= 8 ? 'luke_1' : 'luke_2';
  for (const [dow, r] of Object.entries(tuple)) {
    auditStaticEntry(r, batch, `Лука/Марк седм. ${w} (${dow})`);
  }
}
for (const [wStr, tuple] of Object.entries(LATE_EPISTLE_WEEKS)) {
  const w = Number(wStr);
  const batch = w <= 25 ? 'luke_1' : 'luke_2';
  for (const [dow, r] of Object.entries(tuple)) {
    auditStaticEntry(r, batch, `Апостол седм. ${w} (${dow})`);
  }
}

console.log(`  Проверено календарных дней (2026–2028): ${totalDaysAudited}`);
console.log(`  Будних дней Великого поста с мягкой пометкой: ${lentenSoulWeekdaysCount}`);
console.log(`  Битых ссылок / пустых отрывков: ${dayErrors.length}`);

if (dayErrors.length > 0) {
  console.error('\nНайдены ошибки извлечения стихов:');
  for (const err of dayErrors.slice(0, 30)) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

// ---------------------------------------------------------------------------
// 4. Формирование плана покрытия контекстов docs/lectionary-plan.json (7 партий)
// ---------------------------------------------------------------------------
const allUnique = Array.from(uniqueReadingsMap.values());
const coveredReadings = allUnique.filter((r) => r.covered);
const uncoveredReadings = allUnique.filter((r) => !r.covered);

const BATCH_DESCRIPTIONS = {
  feasts: 'Двунадесятые, великие праздники и особые дни',
  triodion: 'Постная Триодь, Великий пост, Страстная седмица',
  pentecostarion: 'Цветная Триодь: Пасха → Пятидесятница',
  matthew_1: '1–9 седмицы по Пятидесятнице',
  matthew_2: '10–17 седмицы по Пятидесятнице',
  luke_1: '18–25 седмицы по Пятидесятнице',
  luke_2: '26–36 седмицы + резервные',
};

const batchesOutput = {};
for (const batchId of BATCH_ORDER) {
  const itemsInBatch = uncoveredReadings
    .filter((r) => r.batch === batchId)
    .map((r) => ({
      ref: r.ref,
      normalizedRef: r.normalizedRef,
      testament: r.testament,
      bookId: r.bookId,
      zachalo: r.zachalo,
      title: r.title,
      sampleOccasions: Array.from(r.occasions),
    }));

  const totalInBatch = allUnique.filter((r) => r.batch === batchId).length;
  const coveredInBatch = coveredReadings.filter((r) => r.batch === batchId).length;

  batchesOutput[batchId] = {
    description: BATCH_DESCRIPTIONS[batchId],
    totalUniqueInCategory: totalInBatch,
    alreadyCoveredCount: coveredInBatch,
    uncoveredCount: itemsInBatch.length,
    readings: itemsInBatch,
  };
}

const planJson = {
  generatedAt: new Date().toISOString(),
  auditedYears: auditYears,
  auditedDaysCount: totalDaysAudited,
  brokenRefsCount: 0,
  emptyExtractionsCount: 0,
  summary: {
    totalUniqueReadingsInLectionary: allUnique.length,
    totalGospels: allUnique.filter((r) => r.testament === 'gospel').length,
    totalApostles: allUnique.filter((r) => r.testament === 'apostle').length,
    coveredInLectionaryCount: coveredReadings.length,
    totalContextEntriesInRegistry: SCRIPTURE_CONTEXT_BY_REF.size,
    uncoveredCount: uncoveredReadings.length,
  },
  batches: batchesOutput,
};

fs.mkdirSync(path.dirname(PLAN_OUT_PATH), { recursive: true });
fs.writeFileSync(PLAN_OUT_PATH, `${JSON.stringify(planJson, null, 2)}\n`, 'utf8');

console.log('\n=== 3. Сводка уникальных чтений годового круга ===');
console.log(`  Всего уникальных чтений в годовом круге: ${allUnique.length} (Евангелий: ${planJson.summary.totalGospels}, Апостолов: ${planJson.summary.totalApostles})`);
console.log(`  Уже закрыто готовыми контекстами:        ${coveredReadings.length} (всего в реестре контекстов: ${SCRIPTURE_CONTEXT_BY_REF.size})`);
console.log(`  Осталось написать (непокрытых):          ${uncoveredReadings.length}`);
console.log('\n  Разбивка непокрытых чтений по 7 партиям:');
for (const batchId of BATCH_ORDER) {
  const b = batchesOutput[batchId];
  console.log(
    `    - ${batchId.padEnd(15)} | непокрыто: ${String(b.uncoveredCount).padStart(3)} (из ${String(b.totalUniqueInCategory).padStart(3)}, уже готово: ${String(b.alreadyCoveredCount).padStart(2)}) | ${b.description}`,
  );
}
console.log(`\nПлан сохранён в: ${PLAN_OUT_PATH}`);
