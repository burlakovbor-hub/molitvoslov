import fs from 'node:fs';
import path from 'node:path';

const SOURCES = [
  'https://azbyka.ru/molitvoslov/akafist-slava-bogu-za-vsyo.html',
  'https://akafistnik.ru/god/akafist-blagodarstvennyj-slava-bogu-za-vse',
  'https://www.pravmir.ru/akafist-slava-bogu-za-vsyo/',
];

const OUT_PATH = path.join(process.cwd(), 'src', 'data', 'akathistGlory.ts');

function decodeHtmlEntities(str) {
  const named = {
    nbsp: ' ',
    laquo: '«',
    raquo: '»',
    mdash: '—',
    ndash: '–',
    hellip: '…',
    quot: '"',
    apos: "'",
    amp: '&',
    lt: '<',
    gt: '>',
    shy: '',
  };
  return str
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-zA-Z]+);/g, (m, name) => (name in named ? named[name] : m));
}

function stripAccentsAndClean(str) {
  return decodeHtmlEntities(str)
    .replace(/[\u0301\u0300\u0302\u00AD]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function htmlToLines(html) {
  // Remove scripts, styles, nav, header, footer, aside
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, '\n')
    .replace(/<style[\s\S]*?<\/style>/gi, '\n')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|h1|h2|h3|h4|h5|h6|li|blockquote|tr|section|article)>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  return cleaned
    .split(/\r?\n/)
    .map(stripAccentsAndClean)
    .filter(Boolean);
}

function parseAkathistFromLines(lines) {
  const headerRe = /^(Кондак|Икос)\s+(\d{1,2})\.?$/i;

  const rawSections = [];
  let current = null;

  for (const line of lines) {
    const m = headerRe.exec(line);
    if (m) {
      const kindWord = m[1].toLowerCase();
      const num = Number(m[2]);
      if (num >= 1 && num <= 13) {
        const kind = kindWord === 'кондак' ? 'kontakion' : 'ikos';
        // Stop if we've already captured Кондак 13 and now encounter repeated Икос 1 / Кондак 1 rubric
        const alreadyHas13 = rawSections.some((s) => s.kind === 'kontakion' && s.number === 13);
        if (alreadyHas13 && num === 1) {
          break;
        }
        // Avoid duplicate header before actual start (e.g. table of contents)
        if (current && current.lines.length === 0) {
          // Previous header had no body — replace it (likely TOC)
          rawSections.pop();
        }
        current = { kind, number: num, lines: [] };
        rawSections.push(current);
        continue;
      }
    }

    if (!current) continue;

    // Stop after Кондак 13 ends (before footnote / comments / rubric about repeating Икос 1)
    if (current.kind === 'kontakion' && current.number === 13) {
      if (
        /^(?:Этот кондак читается трижды|Сей кондак|Затем снова|Примечан|Источник|Поделиться|Комментари|Также читайте|Читайте также)/i.test(
          line,
        )
      ) {
        break;
      }
    }

    current.lines.push(line);
  }

  // Keep only sections with actual body lines
  const valid = rawSections.filter((s) => s.lines.length > 0);

  // Deduplicate if page had e.g. Slavonic + Russian or repeated sections — keep the Russian set
  // Build map by key `${kind}-${number}` keeping the first valid Russian one
  const expectedOrder = [];
  for (let i = 1; i <= 12; i += 1) {
    expectedOrder.push({ kind: 'kontakion', number: i });
    expectedOrder.push({ kind: 'ikos', number: i });
  }
  expectedOrder.push({ kind: 'kontakion', number: 13 });

  const sections = [];
  for (const exp of expectedOrder) {
    const found = valid.find((s) => s.kind === exp.kind && s.number === exp.number);
    if (!found) {
      return { ok: false, reason: `Не найден раздел ${exp.kind} ${exp.number}`, sections: valid };
    }

    // Separate refrain if present as final line or inline suffix
    const bodyLines = [...found.lines];
    let refrain = null;

    // Remove inline rubric remarks at the end of Кондак 13 like "(Трижды)" or "(Читается трижды...)"
    while (
      bodyLines.length > 0 &&
      /^\((?:трижды|читается трижды|сей кондак)[^)]*\)\.?$/i.test(bodyLines[bodyLines.length - 1])
    ) {
      bodyLines.pop();
    }

    if (bodyLines.length > 0) {
      const last = bodyLines[bodyLines.length - 1];
      if (
        /^(?:Слава Тебе,\s*Боже,\s*во\s*веки[!.]?|Аллилуи[яа][!.]?(?:\s*\(трижды\))?)$/i.test(
          last,
        )
      ) {
        refrain = last.replace(/\s*\(трижды\)/i, '').trim();
        bodyLines.pop();
      } else if (
        /(?:Аллилуи[яа][!.]?|Слава Тебе,\s*Боже,\s*во\s*веки[!.]?)\s*$/i.test(last)
      ) {
        const rMatch = last.match(
          /((?:Слава Тебе,\s*Боже,\s*во\s*веки[!.]?|Аллилуи[яа][!.]?))\s*$/i,
        );
        if (rMatch) {
          const before = last.slice(0, rMatch.index).trim();
          if (before.length > 0) {
            bodyLines[bodyLines.length - 1] = before;
            refrain = rMatch[1].trim();
          }
        }
      }
    }

    // For ikos, make sure each "Слава Тебе" clause starts on its own breath line if they were concatenated in one paragraph
    const expandedLines = [];
    for (const ln of bodyLines) {
      if (exp.kind === 'ikos' && (ln.match(/Слава Тебе/g) || []).length > 1) {
        const parts = ln
          .split(/(?<=[;:.!?])\s+(?=Слава Тебе)/g)
          .map((p) => p.trim())
          .filter(Boolean);
        expandedLines.push(...parts);
      } else {
        expandedLines.push(ln);
      }
    }

    const prefix = exp.kind === 'kontakion' ? 'ag-k' : 'ag-i';
    const headingRu =
      exp.kind === 'kontakion' ? `Кондак ${exp.number}` : `Икос ${exp.number}`;

    const stanza = {
      id: `${prefix}${exp.number}`,
      kind: exp.kind,
      lines: { ru: expandedLines },
    };

    if (exp.kind === 'kontakion' && exp.number === 13) {
      stanza.remark = {
        id: 'ag-k13-rubric',
        placement: 'after',
        tone: 'meaning',
        text: 'По уставу Кондак 13 читается трижды, затем снова читаются Икос 1 и Кондак 1.',
      };
      if (!refrain) {
        refrain = 'Аллилуиа! (трижды)';
      } else if (!/трижды/i.test(refrain)) {
        refrain = `${refrain} (трижды)`;
      }
    }

    sections.push({
      number: exp.number,
      kind: exp.kind,
      heading: { ru: headingRu },
      stanzas: [stanza],
      ...(refrain ? { refrain: { ru: refrain } } : {}),
    });
  }

  return { ok: true, sections };
}

function runAuthenticityChecks(sections) {
  const byKey = new Map(sections.map((s) => [`${s.kind}-${s.number}`, s]));
  const getText = (k) => {
    const s = byKey.get(k);
    if (!s) return '';
    return [...s.stanzas.flatMap((st) => st.lines.ru), s.refrain?.ru ?? ''].join('\n');
  };
  const getBodyLines = (k) => byKey.get(k)?.stanzas.flatMap((st) => st.lines.ru) ?? [];

  const ikos2 = getText('ikos-2');
  const ikos6 = getText('ikos-6');
  const ikos6Lines = getBodyLines('ikos-6');
  const ikos6SlavaCount = ikos6Lines.filter((l) => /^Слава Тебе/i.test(l)).length;
  const ikos8 = getText('ikos-8');
  const ikos8Lines = getBodyLines('ikos-8');
  const ikos8SlavaCount = ikos8Lines.filter((l) => /^Слава Тебе/i.test(l)).length;
  const kondak12 = getText('kontakion-12');
  const ikos12 = getText('ikos-12');

  const checks = [
    {
      name: '1. Икос 2: «за земную жизнь, предвестницу небесной»',
      ok: /за земную жизнь,\s*предвестницу небесной/i.test(ikos2),
      sample: ikos2.split('\n').find((l) => /предвестницу/i.test(l)) ?? ikos2.slice(0, 180),
    },
    {
      name: '2. Икос 6: «так Ты внезапно блистал в душе моей во время самых сильных радостей жизни» + 7 строк «Слава Тебе…»',
      ok:
        /так Ты внезапно блистал в душе моей во время самых сильных радостей жизни/i.test(ikos6) &&
        ikos6SlavaCount === 7,
      sample: `${ikos6.split('\n').find((l) => /блистал/i.test(l)) ?? ikos6.slice(0, 180)} [строк «Слава Тебе»: ${ikos6SlavaCount}]`,
    },
    {
      name: '3. Икос 8: 7 строк «Слава Тебе…» + «прежде прошения посылающему обилие благ»',
      ok:
        ikos8SlavaCount === 7 &&
        /прежде прошения посылающему обилие благ/i.test(ikos8),
      sample: `${ikos8.split('\n').find((l) => /прежде прошения/i.test(l)) ?? ikos8.slice(0, 180)} [строк «Слава Тебе»: ${ikos8SlavaCount}]`,
    },
    {
      name: '4. Кондак 12 начинается с «Я видел много раз отражение славы Твоей на лицах умерших»',
      ok: /^Я видел много раз отражение славы Твоей на лицах умерших/i.test(kondak12.trim()),
      sample: kondak12.split('\n')[0] ?? '',
    },
    {
      name: '5. Икос 12 начинается с «Что моя хвала пред Тобою/Тобой»',
      ok: /^Что моя хвала пред Тобо(?:ю|й)/i.test(ikos12.trim()),
      sample: ikos12.split('\n')[0] ?? '',
    },
  ];

  return checks;
}

async function fetchWithTimeout(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'ru-RU,ru;q=0.9',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

let chosenSource = null;
let parsedSections = null;
let lastChecks = null;
const errors = [];

for (const url of SOURCES) {
  console.log(`Загрузка: ${url}`);
  try {
    const html = await fetchWithTimeout(url);
    const lines = htmlToLines(html);
    const parsed = parseAkathistFromLines(lines);
    if (!parsed.ok) {
      errors.push(`${url}: ${parsed.reason}`);
      console.log(`  Парсинг неполный: ${parsed.reason}`);
      continue;
    }
    const checks = runAuthenticityChecks(parsed.sections);
    console.log(`  Найдено разделов: ${parsed.sections.length}`);
    for (const c of checks) {
      console.log(`    [${c.ok ? 'OK' : 'FAIL'}] ${c.name}`);
      console.log(`      -> ${c.sample}`);
    }
    if (checks.every((c) => c.ok)) {
      chosenSource = url;
      parsedSections = parsed.sections;
      lastChecks = checks;
      break;
    } else {
      errors.push(`${url}: не прошли проверки подлинности`);
    }
  } catch (err) {
    errors.push(`${url}: ${err.message}`);
    console.log(`  Ошибка загрузки: ${err.message}`);
  }
}

if (!parsedSections) {
  console.error('\nНе удалось скачать и верифицировать подлинный текст акафиста:');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}

const akathistObj = {
  id: 'glory_to_god_for_all',
  title: {
    ru: 'Акафист «Слава Богу за всё»',
  },
  subtitle: 'Гимн благодарения посреди любых обстоятельств жизни',
  authorOrOrigin: 'митр. Трифон (Туркестанов)',
  introRemark: {
    id: 'akathist-glory-intro',
    placement: 'before',
    tone: 'comfort',
    text: 'Этот акафист можно читать частями — по одному кондаку и икосу, сохраняя позицию чтения.',
  },
  estimatedMinutes: 25,
  sections: parsedSections,
};

const tsContent = `import type { Akathist } from '../types';

/**
 * Полный подлинный Акафист благодарственный «Слава Богу за всё» (митр. Трифон Туркестанов):
 * все 13 кондаков и 12 икосов (25 разделов).
 * Источник: ${chosenSource}
 */
export const akathistGlory: Akathist = ${JSON.stringify(akathistObj, null, 2)};
`;

fs.writeFileSync(OUT_PATH, tsContent, 'utf8');
console.log(`\nУспешно записан подлинный акафист в ${OUT_PATH} (${parsedSections.length} разделов).`);
console.log('\n=== 5 контрольных строк из итогового akathistGlory.ts ===');
for (const c of lastChecks) {
  console.log(`- ${c.name}:\n  ${c.sample}`);
}
