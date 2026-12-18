import fs from 'node:fs';
import path from 'node:path';

const PSALTER_PATH = path.join(process.cwd(), 'public', 'data', 'psalter', 'ru.json');

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}

if (!fs.existsSync(PSALTER_PATH)) {
  fail(`Файл не найден: ${PSALTER_PATH}`);
}

const raw = fs.readFileSync(PSALTER_PATH, 'utf8');
const sizeKb = (Buffer.byteLength(raw, 'utf8') / 1024).toFixed(1);
const data = JSON.parse(raw);

// 1. Проверка структуры 20 кафизм и 3 «Слав» в каждой
if (!Array.isArray(data.kathismas) || data.kathismas.length !== 20) {
  fail(`Ожидалось 20 кафизм, получено: ${data.kathismas?.length}`);
}

const seenFromKathismas = new Set();
for (let i = 0; i < 20; i++) {
  const k = data.kathismas[i];
  if (k.number !== i + 1) {
    fail(`Нарушен порядок кафизмы: позиция ${i + 1}, number=${k.number}`);
  }
  if (!Array.isArray(k.slavas) || k.slavas.length !== 3) {
    fail(`В кафизме ${k.number} должно быть ровно 3 «Славы», найдено: ${k.slavas?.length}`);
  }
  for (let s = 0; s < 3; s++) {
    const slava = k.slavas[s];
    if (slava.number !== s + 1 || !Array.isArray(slava.psalms) || slava.psalms.length === 0) {
      fail(`Некорректная Слава ${s + 1} в кафизме ${k.number}`);
    }
    for (const pNum of slava.psalms) {
      seenFromKathismas.add(pNum);
    }
  }
}

if (seenFromKathismas.size !== 150) {
  fail(`Кафизмы покрывают ${seenFromKathismas.size} уникальных псалмов вместо 150`);
}

// 2. Проверка ровно 150 псалмов, 0 пустых псалмов/стихов, 0 многоточий и .»
if (!Array.isArray(data.psalms) || data.psalms.length !== 150) {
  fail(`Ожидалось ровно 150 псалмов, получено: ${data.psalms?.length}`);
}

let totalVerses = 0;
let ellipsisIssues = 0;
let typoIssues = 0;

for (let i = 0; i < 150; i++) {
  const p = data.psalms[i];
  const expected = i + 1;
  if (p.numberLxx !== expected) {
    fail(`Нарушен порядок псалма: индекс ${i}, numberLxx=${p.numberLxx}`);
  }
  if (!Array.isArray(p.verses) || p.verses.length === 0) {
    fail(`Пустой псалом: Пс. ${expected}`);
  }
  if (!p.firstLine || !p.firstLine.trim()) {
    fail(`Пустой firstLine в Пс. ${expected}`);
  }

  for (const v of p.verses) {
    if (!v || typeof v.n !== 'number' || typeof v.text !== 'string' || v.text.trim().length === 0) {
      fail(`Пустой или битый стих в Пс. ${expected}`);
    }
    if (/…|\.\.\./.test(v.text)) {
      ellipsisIssues++;
      console.error(`Многоточие в Пс. ${expected}:${v.n}: ${v.text}`);
    }
    if (/\.»|\."/.test(v.text)) {
      typoIssues++;
      console.error(`Ошибка типографики в Пс. ${expected}:${v.n}: ${v.text}`);
    }
    totalVerses++;
  }
}

if (ellipsisIssues > 0) fail(`Найдено многоточий: ${ellipsisIssues}`);
if (typoIssues > 0) fail(`Найдено ошибок типографики: ${typoIssues}`);

// 3. Проверка «отпечатков П.А. Юнгерова» (гарантия, что это НЕ Синодальный перевод)
function fullPsalmText(num) {
  const p = data.psalms[num - 1];
  return [p.title ?? '', ...p.verses.map((v) => v.text)].join(' ');
}

const fingerprints = [
  {
    psalm: 1,
    mustMatch: /собрание нечестивых[\s\S]*обществе губителей/i,
    mustNotMatch: /собрании развратителей/i,
    desc: 'Пс. 1 (Юнгеров: «собрание нечестивых … обществе губителей», не Синодальный)',
  },
  {
    psalm: 22,
    mustMatch: /Господь пасет меня и ничего не лишит меня/i,
    mustNotMatch: /я ни в чем не буду нуждаться/i,
    desc: 'Пс. 22 (Юнгеров: «Господь пасет меня и ничего не лишит меня»)',
  },
  {
    psalm: 50,
    mustMatch: /великой милости Твоей[\s\S]*множеству щедрот Твоих/i,
    mustNotMatch: /по великой милости Твоей, и по множеству щедрот Твоих изгладь беззакония мои/i,
    desc: 'Пс. 50 (Юнгеров с Септуагинты)',
  },
  {
    psalm: 90,
    mustMatch: /Живущий помощью Вышнего под кровом Бога небесного водворится/i,
    mustNotMatch: /Живущий под кровом Всевышнего под сенью Всемогущего покоится/i,
    desc: 'Пс. 90 (Юнгеров: «Живущий помощью Вышнего под кровом Бога небесного водворится»)',
  },
];

for (const fp of fingerprints) {
  const text = fullPsalmText(fp.psalm);
  if (!fp.mustMatch.test(text)) {
    fail(`Не найден отпечаток Юнгерова: ${fp.desc}\nФактический текст: ${text.slice(0, 220)}`);
  }
  if (fp.mustNotMatch && fp.mustNotMatch.test(text)) {
    fail(`Обнаружена синодальная формулировка в ${fp.desc}`);
  }
}

console.log(
  `OK: Полная Псалтирь (${data.translation}) проверена.\n` +
    `  Кафизм: ${data.kathismas.length} (по 3 «Славы» в каждой)\n` +
    `  Псалмов: ${data.psalms.length} (LXX 1–150)\n` +
    `  Стихов всего: ${totalVerses}\n` +
    `  Размер файла: ${sizeKb} КБ\n` +
    `  Отпечатки П.А. Юнгерова (Пс. 1, 22, 50, 90): подтверждены (0 синодальных подмен)\n` +
    `  Ошибок типографики и многоточий: 0`,
);
