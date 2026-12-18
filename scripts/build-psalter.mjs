import fs from 'node:fs/promises';
import path from 'node:path';
import https from 'node:https';
import zlib from 'node:zlib';

const OUT_PATH = path.join(process.cwd(), 'public', 'data', 'psalter', 'ru.json');
const LOCAL_SOURCE_PATH = path.join(
  process.cwd(),
  'scripts',
  'sources',
  'psalter-yungerov.txt',
);

/**
 * Каноническое разбиение православной Псалтири (LXX) на 20 кафизм и 3 «Славы» (статии).
 * Кафизма 17 целиком состоит из Псалма 118, разделённого на 3 стати по стихам:
 * 1: 1–72, 2: 73–131, 3: 132–176.
 */
const KATHISMA_SPEC = [
  { number: 1, title: 'Кафизма 1', slavas: [[1, 2, 3], [4, 5, 6], [7, 8]] },
  { number: 2, title: 'Кафизма 2', slavas: [[9, 10], [11, 12, 13], [14, 15, 16]] },
  { number: 3, title: 'Кафизма 3', slavas: [[17], [18, 19, 20], [21, 22, 23]] },
  { number: 4, title: 'Кафизма 4', slavas: [[24, 25, 26], [27, 28, 29], [30, 31]] },
  { number: 5, title: 'Кафизма 5', slavas: [[32, 33], [34, 35], [36]] },
  { number: 6, title: 'Кафизма 6', slavas: [[37, 38, 39], [40, 41, 42], [43, 44, 45]] },
  { number: 7, title: 'Кафизма 7', slavas: [[46, 47, 48], [49, 50], [51, 52, 53, 54]] },
  { number: 8, title: 'Кафизма 8', slavas: [[55, 56, 57], [58, 59, 60], [61, 62, 63]] },
  { number: 9, title: 'Кафизма 9', slavas: [[64, 65, 66], [67], [68, 69]] },
  { number: 10, title: 'Кафизма 10', slavas: [[70, 71], [72, 73], [74, 75, 76]] },
  { number: 11, title: 'Кафизма 11', slavas: [[77], [78, 79, 80], [81, 82, 83, 84]] },
  { number: 12, title: 'Кафизма 12', slavas: [[85, 86, 87], [88], [89, 90]] },
  { number: 13, title: 'Кафизма 13', slavas: [[91, 92, 93], [94, 95, 96], [97, 98, 99, 100]] },
  { number: 14, title: 'Кафизма 14', slavas: [[101, 102], [103], [104]] },
  { number: 15, title: 'Кафизма 15', slavas: [[105], [106], [107, 108]] },
  { number: 16, title: 'Кафизма 16', slavas: [[109, 110, 111], [112, 113, 114], [115, 116, 117]] },
  {
    number: 17,
    title: 'Кафизма 17',
    slavas: [[118], [118], [118]],
    verseRanges: [
      { psalm: 118, fromVerse: 1, toVerse: 72 },
      { psalm: 118, fromVerse: 73, toVerse: 131 },
      { psalm: 118, fromVerse: 132, toVerse: 176 },
    ],
  },
  { number: 18, title: 'Кафизма 18', slavas: [[119, 120, 121, 122, 123], [124, 125, 126, 127, 128], [129, 130, 131, 132, 133]] },
  { number: 19, title: 'Кафизма 19', slavas: [[134, 135, 136], [137, 138, 139], [140, 141, 142]] },
  { number: 20, title: 'Кафизма 20', slavas: [[143, 144], [145, 146, 147], [148, 149, 150]] },
];

const PSALM_TO_KATHISMA = new Map();
for (const k of KATHISMA_SPEC) {
  k.slavas.forEach((psalms, slavaIdx) => {
    for (const pNum of psalms) {
      if (!PSALM_TO_KATHISMA.has(pNum)) {
        PSALM_TO_KATHISMA.set(pNum, { kathisma: k.number, slava: slavaIdx + 1 });
      }
    }
  });
}

function getMasoreticNumber(lxx) {
  if (lxx <= 8 || lxx >= 148) return undefined;
  if (lxx === 9) return '9–10';
  if (lxx >= 10 && lxx <= 112) return lxx + 1;
  if (lxx === 113) return '114–115';
  if (lxx === 114 || lxx === 115) return 116;
  if (lxx >= 116 && lxx <= 145) return lxx + 1;
  if (lxx === 146 || lxx === 147) return 147;
  return undefined;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&laquo;/gi, '«')
    .replace(/&raquo;/gi, '»')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function convertStraightQuotesToGuillemets(str) {
  let open = true;
  return str.replace(/"/g, () => {
    const q = open ? '«' : '»';
    open = !open;
    return q;
  });
}

function cleanVerseText(raw) {
  let text = decodeHtmlEntities(String(raw ?? ''))
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<sup>[\s\S]*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+-\s+/g, ' — ')
    .replace(/\.{3,}|…/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.includes('"')) {
    text = convertStraightQuotesToGuillemets(text);
  }

  // Нормализуем русскую типографику кавычек: .» -> ».
  text = text
    .replace(/\.»/g, '».')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  return text;
}

function extractSuperscriptionFromFirstVerse(rawHtmlFirstVerse, cleanedFirstVerse, hasSecondVerse) {
  // 1. Если в исходном тексте надписание явно выделено тегом <i>...</i> в самом начале
  const italicLead = /^\s*<i>([\s\S]*?)<\/i>\s*([\s\S]*)$/i.exec(String(rawHtmlFirstVerse ?? ''));
  if (italicLead) {
    const title = cleanVerseText(italicLead[1]).replace(/\.$/, '');
    const remainder = cleanVerseText(italicLead[2]);
    if (title.length > 0 && title.length < 180) {
      return { title, remainder };
    }
  }

  // 2. Типичные надписания П.А. Юнгерова в начале 1-го стиха
  const supKeywords =
    /^(В конец|Псалом|Песнь|Молитва|Хвала|Хвалебн|Надписание|Ненадписан|Не надписан|Аллилуи|Сынам Кореевым|Асафу|Давиду|Соломону|Неисповедимый|О тайнах|В день|Во вторник|В четверток|В среду|На день)/i;

  if (supKeywords.test(cleanedFirstVerse)) {
    const sentences = cleanedFirstVerse.split(/(?<=[.!?])\s+/);
    const titleParts = [];
    const bodyParts = [];
    let inTitle = true;

    for (const part of sentences) {
      if (
        inTitle &&
        /^(В конец|Псалом|Песнь|Молитва|Хвала|Хвалебн|Надписание|Ненадписан|Не надписан|Аллилуи|Сынам|Асафу|Давид|Соломон|Еману|Ефаму|Моисе|Для|О |Об |При |В день|В память|В научение|В разумение|О восьмой|О точилах|О изменении|О заступлении|Не погуби|Когда |По |После |Перед |На |К |Учение|Воспоминание|Благодарение|Без надписания)/i.test(
          part,
        ) &&
        part.length < 130
      ) {
        titleParts.push(part);
      } else {
        inTitle = false;
        bodyParts.push(part);
      }
    }

    if (titleParts.length > 0) {
      const title = titleParts.join(' ').replace(/\.$/, '').trim();
      const remainder = bodyParts.join(' ').trim();
      if (remainder.length > 0 || hasSecondVerse) {
        return { title, remainder };
      }
    }
  }

  return { title: undefined, remainder: cleanedFirstVerse };
}

function buildFirstLine(verses) {
  const first = verses[0]?.text ?? '';
  const words = first.split(/\s+/).filter(Boolean);
  if (words.length <= 8) return first.replace(/[,;:\s]+$/, '');
  return words.slice(0, 8).join(' ').replace(/[,;:\s]+$/, '');
}

function extractBalancedJson(str, startIdx) {
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = startIdx; i < str.length; i++) {
    const ch = str[i];
    if (inString) {
      if (escape) escape = false;
      else if (ch === '\\') escape = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return str.slice(startIdx, i + 1);
    }
  }
  return null;
}

function httpsGet(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept-Encoding': 'gzip, deflate',
          Connection: 'close',
        },
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          resolve(httpsGet(new URL(res.headers.location, url).href));
          return;
        }
        const chunks = [];
        let stream = res;
        if (res.headers['content-encoding'] === 'gzip') {
          stream = res.pipe(zlib.createGunzip());
        } else if (res.headers['content-encoding'] === 'deflate') {
          stream = res.pipe(zlib.createInflate());
        }
        stream.on('data', (c) => chunks.push(c));
        stream.on('end', () =>
          resolve({
            status: res.statusCode ?? 0,
            text: Buffer.concat(chunks).toString('utf8'),
          }),
        );
        stream.on('error', reject);
      },
    );
    req.setTimeout(30_000, () => req.destroy(new Error(`Timeout: ${url}`)));
    req.on('error', reject);
  });
}

async function fetchEkzegetPsalm(psalmNumber, maxRetries = 4) {
  const url = `https://ekzeget.ru/bible/psaltir/glava-${psalmNumber}/`;
  let lastErr;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const res = await httpsGet(url);
      if (res.status !== 200) {
        throw new Error(`HTTP ${res.status} for Psalm ${psalmNumber}`);
      }
      const marker = 'window.REDUX_INITIAL_STORE = ';
      const idx = res.text.indexOf(marker);
      if (idx < 0) {
        throw new Error(`REDUX_INITIAL_STORE not found for Psalm ${psalmNumber}`);
      }
      const rawJson = extractBalancedJson(res.text, idx + marker.length);
      if (!rawJson) {
        throw new Error(`Unbalanced JSON for Psalm ${psalmNumber}`);
      }
      const store = JSON.parse(rawJson);
      const chapter = store?.chapter?.data?.book?.chapters?.[0];
      const rawVerses = chapter?.verses;
      if (!Array.isArray(rawVerses) || rawVerses.length === 0) {
        throw new Error(`No verses found for Psalm ${psalmNumber}`);
      }

      const rawPairs = [];
      for (const v of rawVerses) {
        const ung = (v.verseTranslates || []).find(
          (t) => t.code?.code === 'ungerov',
        );
        if (!ung || !ung.text || !ung.text.trim()) {
          throw new Error(
            `Missing Yungerov ('ungerov') text at Psalm ${psalmNumber}:${v.number}`,
          );
        }
        rawPairs.push({ n: Number(v.number), raw: ung.text });
      }
      rawPairs.sort((a, b) => a.n - b.n);

      // Извлекаем надписание из 1-го стиха, если оно присутствует
      let title;
      const verses = [];
      for (let i = 0; i < rawPairs.length; i++) {
        const { n, raw } = rawPairs[i];
        const cleaned = cleanVerseText(raw);
        if (i === 0) {
          const split = extractSuperscriptionFromFirstVerse(
            raw,
            cleaned,
            rawPairs.length > 1,
          );
          if (split.title) {
            title = split.title;
          }
          if (split.remainder) {
            verses.push({ n, text: split.remainder });
          }
        } else if (cleaned) {
          verses.push({ n, text: cleaned });
        }
      }

      if (verses.length === 0) {
        throw new Error(`Parsed 0 verses for Psalm ${psalmNumber}`);
      }

      const loc = PSALM_TO_KATHISMA.get(psalmNumber);
      const masoretic = getMasoreticNumber(psalmNumber);

      return {
        numberLxx: psalmNumber,
        ...(masoretic !== undefined ? { numberMasoretic: masoretic } : {}),
        kathisma: loc.kathisma,
        slava: loc.slava,
        ...(title ? { title } : {}),
        firstLine: buildFirstLine(verses),
        verses,
      };
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 700 * attempt));
      }
    }
  }
  throw lastErr;
}

/**
 * Резервный парсер локального текстового файла `scripts/sources/psalter-yungerov.txt`,
 * если пользователь положил его вручную.
 */
async function parseLocalTxtSource(rawText) {
  const psalms = new Map();
  const lines = rawText.split(/\r?\n/);
  let currentNum = null;
  let currentVerses = [];
  let currentTitle;

  const flush = () => {
    if (currentNum && currentVerses.length > 0) {
      const loc = PSALM_TO_KATHISMA.get(currentNum);
      const masoretic = getMasoreticNumber(currentNum);
      psalms.set(currentNum, {
        numberLxx: currentNum,
        ...(masoretic !== undefined ? { numberMasoretic: masoretic } : {}),
        kathisma: loc.kathisma,
        slava: loc.slava,
        ...(currentTitle ? { title: currentTitle } : {}),
        firstLine: buildFirstLine(currentVerses),
        verses: currentVerses,
      });
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const headerMatch = /^(?:Псалом|Пс\.?)\s+(\d{1,3})\b/i.exec(line);
    if (headerMatch) {
      const num = Number(headerMatch[1]);
      if (num >= 1 && num <= 150) {
        flush();
        currentNum = num;
        currentVerses = [];
        currentTitle = undefined;
        continue;
      }
    }
    if (!currentNum) continue;
    const verseMatch = /^(\d{1,3})[.)]?\s+(.+)$/.exec(line);
    if (verseMatch) {
      const cleaned = cleanVerseText(verseMatch[2]);
      if (cleaned) {
        currentVerses.push({ n: Number(verseMatch[1]), text: cleaned });
      }
    } else if (currentVerses.length === 0 && !currentTitle) {
      currentTitle = cleanVerseText(line).replace(/\.$/, '');
    }
  }
  flush();

  const ordered = [];
  for (let i = 1; i <= 150; i++) {
    if (!psalms.has(i)) {
      throw new Error(`В локальном файле отсутствует Псалом ${i}`);
    }
    ordered.push(psalms.get(i));
  }
  return ordered;
}

async function main() {
  let psalms;
  let sourceLabel;

  let hasLocalFile = false;
  try {
    await fs.access(LOCAL_SOURCE_PATH);
    hasLocalFile = true;
  } catch {
    hasLocalFile = false;
  }

  if (hasLocalFile) {
    console.log(`Читаем локальный источник: ${LOCAL_SOURCE_PATH}...`);
    const raw = await fs.readFile(LOCAL_SOURCE_PATH, 'utf8');
    psalms = await parseLocalTxtSource(raw);
    sourceLabel = 'local:scripts/sources/psalter-yungerov.txt';
  } else {
    console.log('Загружаем полную Псалтирь в переводе П.А. Юнгерова (150 псалмов, LXX) с ekzeget.ru...');
    const results = new Array(150);
    let nextIdx = 1;
    let doneCount = 0;

    async function worker() {
      while (true) {
        const num = nextIdx++;
        if (num > 150) return;
        const psalm = await fetchEkzegetPsalm(num);
        results[num - 1] = psalm;
        doneCount++;
        if (doneCount % 15 === 0 || doneCount === 150) {
          console.log(`  Загружено: ${doneCount}/150 псалмов...`);
        }
      }
    }

    const CONCURRENCY = 4;
    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
    psalms = results;
    sourceLabel = 'ekzeget.ru (Перевод проф. П.А. Юнгерова, LXX)';
  }

  const kathismas = KATHISMA_SPEC.map((k) => {
    const allPsalms = [...new Set(k.slavas.flat())];
    return {
      number: k.number,
      title: k.title,
      psalmRange:
        allPsalms.length === 1
          ? `Псалом ${allPsalms[0]}`
          : `Псалмы ${allPsalms[0]}–${allPsalms[allPsalms.length - 1]}`,
      slavas: k.slavas.map((psalmNumbers, idx) => ({
        number: idx + 1,
        psalms: psalmNumbers,
        ...(k.verseRanges ? { verseRange: k.verseRanges[idx] } : {}),
      })),
    };
  });

  const payload = {
    translation: 'П.А. Юнгеров (с Септуагинты)',
    copyrightStatus: 'Общественное достояние (П.А. Юнгеров, 1856–1921)',
    kathismas,
    psalms,
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  const json = JSON.stringify(payload);
  await fs.writeFile(OUT_PATH, json, 'utf8');

  const totalVerses = psalms.reduce((sum, p) => sum + p.verses.length, 0);
  const kb = (Buffer.byteLength(json, 'utf8') / 1024).toFixed(1);
  console.log(`\nГотово! Источник: ${sourceLabel}`);
  console.log(`Сохранено: ${OUT_PATH}`);
  console.log(`Кафизм: ${kathismas.length}, псалмов: ${psalms.length}, стихов: ${totalVerses}, размер: ${kb} КБ`);
}

main().catch((err) => {
  console.error('\nОШИБКА сборки Псалтири:', err instanceof Error ? err.message : err);
  console.error('Если источник недоступен, положите текст П.А. Юнгерова в scripts/sources/psalter-yungerov.txt и перезапустите скрипт.');
  process.exit(1);
});
