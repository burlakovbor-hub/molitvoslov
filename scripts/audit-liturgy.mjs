import fs from 'node:fs';
import module from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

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
const LITURGY_DIR = path.join(ROOT, 'src', 'data', 'liturgy');

const {
  ALL_LITURGY_SECTIONS,
  LITURGY_GLOSSARY,
  LITURGY_GLOSSARY_BY_ID,
} = await import('../src/data/liturgy/index.ts');

const errors = [];

// 1. Проверка сырых файлов на запрещённую типографику, штампы и поздний аллегоризм
const FORBIDDEN_SUBSTRINGS = [
  '...',
  '…',
  '.»',
  '."',
  'в современном мире',
  'данный отрывок учит нас',
  'глубокий духовный смысл',
  'подчёркивает значимость',
  'подчеркивает значимость',
  'выход христа на проповедь',
  'шествие на голгофу',
  'камень у гроба',
  'благоухание мироварения',
];

const files = fs
  .readdirSync(LITURGY_DIR)
  .filter((name) => name.endsWith('.ts'));

for (const fileName of files) {
  const raw = fs.readFileSync(path.join(LITURGY_DIR, fileName), 'utf8');
  const lower = raw.toLowerCase();
  for (const forbidden of FORBIDDEN_SUBSTRINGS) {
    if (lower.includes(forbidden.toLowerCase())) {
      errors.push(`Файл ${fileName} содержит запрещённый фрагмент: "${forbidden}"`);
    }
  }
}

// 2. Проверка словаря
if (LITURGY_GLOSSARY.length < 30) {
  errors.push(`Слишком мало статей в словаре: ${LITURGY_GLOSSARY.length} (нужно >= 30)`);
}

// 3. Проверка полноты разделов, двуязычности и ссылок на словарь
const allCsl = [];
const allRu = [];

for (const section of ALL_LITURGY_SECTIONS) {
  if (!section.contextNote || section.contextNote.trim().length < 80) {
    errors.push(`Раздел ${section.id}: слишком короткое пояснение contextNote`);
  }
  if (!section.lines.length) {
    errors.push(`Раздел ${section.id}: нет строк`);
  }
  for (const gid of section.glossaryIds ?? []) {
    if (!LITURGY_GLOSSARY_BY_ID[gid]) {
      errors.push(`Раздел ${section.id}: неизвестный glossaryId "${gid}"`);
    }
  }
  for (const line of section.lines) {
    if (!line.csl || !line.csl.trim()) {
      errors.push(`Строка ${line.id}: пустой csl`);
    }
    if (!line.ru || !line.ru.trim()) {
      errors.push(`Строка ${line.id}: пустой ru`);
    }
    // Проверяем, что ударение U+0301 стоит только после кириллических гласных
    const badAccent = /[^аеёиоуыэюяАЕЁИОУЫЭЮЯ]\u0301/.exec(line.csl);
    if (badAccent) {
      errors.push(
        `Строка ${line.id}: ударение U+0301 не на гласной: "${badAccent[0]}"`,
      );
    }
    allCsl.push(line.csl.replaceAll('\u0301', '').toLowerCase());
    allRu.push(line.ru.toLowerCase());
  }
}

const fullCsl = allCsl.join('\n');
const fullRu = allRu.join('\n');

const REQUIRED_CSL_MARKERS = [
  'благословено царство отца и сына и святаго духа',
  'о свышнем мире и спасении душ наших',
  'о благорастворении воздухов',
  'благослови, душе моя, господа',
  'единородный сыне и слове божий',
  'блажени нищии духом',
  'премудрость, прости',
  'святый боже, святый крепкий, святый безсмертный',
  'рцем вси от всея души',
  'елицы оглашеннии, изыдите',
  'иже херувимы тайно образующе',
  'никтоже достоин от связавшихся',
  'яко да царя всех подымем',
  'возлюбим друг друга',
  'двери, двери',
  'верую во единаго бога отца',
  'и в духа святаго, господа, животворящаго',
  'чаю воскресения мертвых',
  'станем добре, станем со страхом',
  'милость мира, жертву хваления',
  'горе имеим сердца',
  'свят, свят, свят господь саваоф',
  'приимите, ядите, сие есть тело мое',
  'пийте от нея вси',
  'твоя от твоих тебе приносяще',
  'низпосли духа твоего святаго на ны и на предлежащия дары сия',
  'тебе поем, тебе благословим',
  'достойно есть яко воистинну',
  'отче наш, иже еси на небесех',
  'святая святым',
  'верую, господи, и исповедую',
  'тело христово приимите',
  'видехом свет истинный',
  'да исполнятся уста наша',
  'благословляяй благословящия тя',
  'буди имя господне благословено',
  'воскресый из мертвых христос',
];

const REQUIRED_RU_MARKERS = [
  'благословенно царство отца и сына и святого духа',
  'благоприятной погоде',
  'единородный сын и слово божие',
  'блаженны нищие духом',
  'святой боже, святой крепкий, святой бессмертный',
  'оставим теперь всякую житейскую заботу',
  'никто из тех, кто связан плотскими страстями',
  'верую во единого бога отца',
  'ожидаю воскресения мёртвых',
  'устремим сердца ввысь',
  'полны небо и земля славы твоей',
  'ниспошли духа твоего святого на нас и на эти предложенные дары',
  'поистине достойно прославлять тебя, богородица',
  'отче наш, сущий на небесах',
  'святыня — святым',
  'верую, господи, и исповедую',
  'мы увидели свет истинный',
  'да наполнятся уста наши хвалою тебе',
  'благословляющий тех, кто благословляет тебя',
  'воскресший из мёртвых христос',
];

for (const marker of REQUIRED_CSL_MARKERS) {
  if (!fullCsl.includes(marker)) {
    errors.push(`Не найден обязательный ЦСЯ фрагмент: "${marker}"`);
  }
}

for (const marker of REQUIRED_RU_MARKERS) {
  if (!fullRu.includes(marker)) {
    errors.push(`Не найден обязательный русский фрагмент: "${marker}"`);
  }
}

if (errors.length > 0) {
  console.error('ОШИБКИ АУДИТА ЛИТУРГИИ:');
  for (const err of errors) {
    console.error(' -', err);
  }
  process.exit(1);
}

const totalLines = ALL_LITURGY_SECTIONS.reduce((acc, s) => acc + s.lines.length, 0);
console.log(
  `OK: ${ALL_LITURGY_SECTIONS.length} разделов, ${totalLines} синхронных реплик, ${LITURGY_GLOSSARY.length} статей словаря. 0 многоточий, 0 ошибок типографики, 0 штампов, все обязательные части ЦСЯ и Рус на месте.`,
);
