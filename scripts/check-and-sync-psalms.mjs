import fs from 'node:fs';
import module from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Поддержка импорта TS-модулей в Node 22.15+/24+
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
const PSALTER_JSON_PATH = path.join(ROOT, 'public', 'data', 'psalter', 'ru.json');
const PSALMS_TS_PATH = path.join(ROOT, 'src', 'data', 'psalms.ts');
const CHECK_ONLY = process.argv.includes('--check');

function splitVerseIntoBreathLines(text) {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= 72) return [trimmed];
  const parts = trimmed
    .split(/(?<=[;:.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [trimmed];
}

function normalizeForJoin(lines) {
  return lines
    .map((l) => l.trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const psalterData = JSON.parse(fs.readFileSync(PSALTER_JSON_PATH, 'utf8'));
const psalterByLxx = new Map(psalterData.psalms.map((p) => [p.numberLxx, p]));

const { PSALMS, SOUL_STATE_ORDER, SOUL_STATE_LABELS } = await import(
  pathToFileURL(PSALMS_TS_PATH).href
);

let differingPsalmsCount = 0;
let totalVersesChecked = 0;
let totalVersesDiffering = 0;
const diffReports = [];

for (const psalm of PSALMS) {
  const canonical = psalterByLxx.get(psalm.numberLxx);
  if (!canonical) {
    throw new Error(`Псалом LXX ${psalm.numberLxx} не найден в ${PSALTER_JSON_PATH}`);
  }

  const currentByVerse = new Map();
  for (const s of psalm.stanzas) {
    currentByVerse.set(s.verseNumber, normalizeForJoin(s.lines.ru));
  }

  const diffs = [];
  const canonByVerse = new Map(canonical.verses.map((v) => [v.n, v.text.trim()]));

  // Check verse count and numbering mismatches
  if (psalm.stanzas.length !== canonical.verses.length) {
    diffs.push({
      type: 'count',
      currentCount: psalm.stanzas.length,
      canonicalCount: canonical.verses.length,
      currentNums: psalm.stanzas.map((s) => s.verseNumber),
      canonicalNums: canonical.verses.map((v) => v.n),
    });
  }

  for (const v of canonical.verses) {
    totalVersesChecked += 1;
    const cur = currentByVerse.get(v.n);
    const exp = v.text.trim();
    if (cur !== exp) {
      totalVersesDiffering += 1;
      diffs.push({
        type: 'verse',
        verse: v.n,
        current: cur ?? '(отсутствует)',
        canonical: exp,
      });
    }
  }

  // Also check extra verses present only in current
  for (const s of psalm.stanzas) {
    if (!canonByVerse.has(s.verseNumber)) {
      diffs.push({
        type: 'extra',
        verse: s.verseNumber,
        current: normalizeForJoin(s.lines.ru),
      });
    }
  }

  if (diffs.length > 0) {
    differingPsalmsCount += 1;
    diffReports.push({
      id: psalm.id,
      numberLxx: psalm.numberLxx,
      verseCountBefore: psalm.stanzas.length,
      verseCountCanonical: canonical.verses.length,
      diffs,
    });
  }
}

console.log(`=== Сверка 26 избранных псалмов с public/data/psalter/ru.json (Юнгеров) ===`);
console.log(`Проверено псалмов: ${PSALMS.length}`);
console.log(`Расходятся с Юнгеровым: ${differingPsalmsCount} из ${PSALMS.length}`);
console.log(`Проверено стихов: ${totalVersesChecked}, расхождений по стихам: ${totalVersesDiffering}`);

for (const rep of diffReports) {
  const verseDiffs = rep.diffs.filter((d) => d.type === 'verse');
  console.log(
    `  - Пс. ${rep.numberLxx} (${rep.id}): стихов было ${rep.verseCountBefore}, в Юнгерове ${rep.verseCountCanonical}, расходящихся стихов: ${verseDiffs.length}`,
  );
}

console.log('\n=== Подробные примеры расхождений (Пс. 22, Пс. 50, Пс. 90) ===');
for (const sampleLxx of [22, 50, 90]) {
  const rep = diffReports.find((r) => r.numberLxx === sampleLxx);
  if (!rep) {
    console.log(`  Пс. ${sampleLxx}: без расхождений`);
    continue;
  }
  console.log(`\nПсалом ${sampleLxx} (${rep.id}):`);
  for (const d of rep.diffs.filter((x) => x.type === 'verse').slice(0, 3)) {
    console.log(`  Стих ${d.verse}:`);
    console.log(`    Было:    ${d.current}`);
    console.log(`    Юнгеров: ${d.canonical}`);
  }
}

if (CHECK_ONLY) {
  process.exit(differingPsalmsCount > 0 ? 1 : 0);
}

// Синхронизация src/data/psalms.ts строго с public/data/psalter/ru.json
const syncedEntries = PSALMS.map((psalm) => {
  const canonical = psalterByLxx.get(psalm.numberLxx);
  const entry = {
    id: psalm.id,
    numberLxx: psalm.numberLxx,
  };
  if (psalm.numberMasoretic !== undefined) {
    entry.numberMasoretic = psalm.numberMasoretic;
  }
  entry.title = psalm.title;
  entry.soulStates = psalm.soulStates;
  if (psalm.athanasiusNote !== undefined) {
    entry.athanasiusNote = psalm.athanasiusNote;
  }
  if (psalm.recommendedModes !== undefined) {
    entry.recommendedModes = psalm.recommendedModes;
  }
  if (psalm.introRemark !== undefined) {
    entry.introRemark = psalm.introRemark;
  }
  if (psalm.outroRemark !== undefined) {
    entry.outroRemark = psalm.outroRemark;
  }
  entry.translationCredit = '__PSALTER_CREDIT__';
  entry.stanzas = canonical.verses.map((v) => ({
    id: `ps${psalm.numberLxx}-${v.n}`,
    verseNumber: v.n,
    kind: 'verse',
    lines: {
      ru: splitVerseIntoBreathLines(v.text),
    },
  }));
  return entry;
});

function serializeEntry(entry) {
  const json = JSON.stringify(entry, null, 2);
  // Заменяем маркер на константу PSALTER_CREDIT
  return json.replace('"__PSALTER_CREDIT__"', 'PSALTER_CREDIT');
}

const header = `import type { PsalmEntry, SoulStateTag } from '../types';
import { PSALM_HISTORICAL_CONTEXTS } from './psalmContexts';

export const SOUL_STATE_ORDER: SoulStateTag[] = ${JSON.stringify(SOUL_STATE_ORDER, null, 2)};

export const SOUL_STATE_LABELS: Record<SoulStateTag, string> = ${JSON.stringify(SOUL_STATE_LABELS, null, 2)};

const PSALTER_CREDIT = 'Перевод П.А. Юнгерова (с Септуагинты)';

/**
 * Полные, несокращённые тексты 26 избранных псалмов по потребностям души
 * (синхронизированы строго с public/data/psalter/ru.json, перевод П.А. Юнгерова).
 */
const RAW_PSALMS: PsalmEntry[] = [
`;

const body = syncedEntries
  .map((entry) => {
    const masPart =
      entry.numberMasoretic && entry.numberMasoretic !== entry.numberLxx
        ? ` / Мас. ${entry.numberMasoretic}`
        : ` / Мас. ${entry.numberLxx}`;
    const comment = `  // ===========================================================================\n  // Псалом ${entry.numberLxx} (LXX ${entry.numberLxx}${masPart})\n  // ===========================================================================\n`;
    const indented = serializeEntry(entry)
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n');
    return `${comment}${indented},`;
  })
  .join('\n\n');

const footer = `
];

export const PSALMS: PsalmEntry[] = RAW_PSALMS.map((psalm) => ({
  ...psalm,
  historicalContext:
    psalm.historicalContext ?? PSALM_HISTORICAL_CONTEXTS[psalm.id],
}));

export const PSALMS_BY_ID: Record<string, PsalmEntry> = Object.fromEntries(
  PSALMS.map((psalm) => [psalm.id, psalm]),
);
`;

fs.writeFileSync(PSALMS_TS_PATH, header + body + footer, 'utf8');
console.log(`\nСинхронизация завершена: обновлён ${PSALMS_TS_PATH} (${syncedEntries.length} псалмов).`);
