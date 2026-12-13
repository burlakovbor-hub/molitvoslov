import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const { build } = await import(
  pathToFileURL(path.join(process.cwd(), 'node_modules/esbuild/lib/main.js')).href
);

async function loadTs(relPath) {
  const result = await build({
    entryPoints: [path.join(process.cwd(), relPath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  });
  const code = result.outputFiles[0].text;
  const b64 = Buffer.from(code, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${b64}`);
}

const distDir = path.join(process.cwd(), 'dist');

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

const distFiles = walkFiles(distDir);
let distBytes = 0;
for (const f of distFiles) {
  distBytes += fs.statSync(f).size;
}

const hasSw = fs.existsSync(path.join(distDir, 'sw.js'));
const workboxFiles = fs
  .readdirSync(distDir)
  .filter((name) => /^workbox-.*\.js$/.test(name));
const hasManifest = fs.existsSync(path.join(distDir, 'manifest.webmanifest'));

const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const iconNames = ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'icon.svg'];
const iconStatus = {};
for (const name of iconNames) {
  const p = path.join(distDir, 'icons', name);
  const exists = fs.existsSync(p);
  let valid = exists;
  if (exists && name.endsWith('.png')) {
    const buf = fs.readFileSync(p);
    valid = buf.subarray(0, 8).equals(pngSig);
  }
  iconStatus[name] = { exists, valid };
}

const ruBibleDist = walkFiles(path.join(distDir, 'data', 'bible', 'ru')).filter((p) =>
  p.endsWith('.json'),
);
const cslBibleDist = walkFiles(path.join(distDir, 'data', 'bible', 'csl')).filter((p) =>
  p.endsWith('.json'),
);

const swText = hasSw ? fs.readFileSync(path.join(distDir, 'sw.js'), 'utf8') : '';
const precachedBibleCount = (swText.match(/data\/bible\/(ru|csl)\/[^"]+\.json/g) ?? []).length;

// Проверка резервного копирования и восстановления AppState
const storageMod = await loadTs('src/store/storage.ts');
const defaultsMod = await loadTs('src/store/defaults.ts');
const reducerMod = await loadTs('src/store/reducer.ts');

const sampleState = {
  ...defaultsMod.DEFAULT_APP_STATE,
  preferences: {
    ...defaultsMod.DEFAULT_APP_STATE.preferences,
    language: 'csl',
    theme: 'sepia',
    hasCompletedOnboarding: true,
  },
  commemorations: [
    {
      id: 'c-1',
      name: 'прот. Алексий',
      category: 'church',
      createdAt: '2026-12-01T10:00:00.000Z',
      lastPrayedAt: null,
      prayedCount: 2,
    },
  ],
  notes: [
    {
      id: 'n-1',
      kind: 'own_words',
      content: 'Господи, укрепи в тишине.',
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
  ],
  favoritePsalmIds: ['psalm-22', 'psalm-50'],
};

const backupJson = storageMod.serializeAppBackup(sampleState);
const parsedBackup = storageMod.parseAppBackup(backupJson);
const restoredState = parsedBackup.ok
  ? reducerMod.appReducer(defaultsMod.DEFAULT_APP_STATE, {
      type: 'RESTORE_APP_STATE',
      state: parsedBackup.state,
    })
  : null;

// Проверка старой копии без новых полей (reminders, communionCanonOffset)
const legacyPayload = JSON.stringify({
  preferences: { language: 'ru', theme: 'night' },
  commemorations: sampleState.commemorations,
});
const legacyParsed = storageMod.parseAppBackup(legacyPayload);
const invalidParsed = storageMod.parseAppBackup('{"hello":"world"}');
const brokenJsonParsed = storageMod.parseAppBackup('{broken');

const summary = {
  dist: {
    totalFiles: distFiles.length,
    totalSizeMB: Number((distBytes / (1024 * 1024)).toFixed(2)),
    hasSw,
    workboxFiles,
    hasManifest,
    iconStatus,
    bibleJsonInDist: {
      ru: ruBibleDist.length,
      csl: cslBibleDist.length,
      total: ruBibleDist.length + cslBibleDist.length,
    },
    precachedBibleCountInSw: precachedBibleCount,
  },
  backupCheck: {
    roundTripOk:
      parsedBackup.ok &&
      restoredState?.preferences.language === 'csl' &&
      restoredState?.preferences.theme === 'sepia' &&
      restoredState?.commemorations.length === 1 &&
      restoredState?.notes.length === 1 &&
      restoredState?.favoritePsalmIds.length === 2,
    legacyHydrationOk:
      legacyParsed.ok &&
      legacyParsed.state.preferences.theme === 'night' &&
      legacyParsed.state.preferences.reminders.morning.time === '07:30' &&
      legacyParsed.state.communionCanonOffset === 0,
    rejectsForeignJson: !invalidParsed.ok && !brokenJsonParsed.ok,
  },
};

console.log(JSON.stringify(summary, null, 2));

if (
  !hasSw ||
  workboxFiles.length === 0 ||
  !hasManifest ||
  !iconStatus['icon-192.png'].valid ||
  !iconStatus['icon-512.png'].valid ||
  !iconStatus['apple-touch-icon.png'].valid ||
  !iconStatus['icon.svg'].exists ||
  ruBibleDist.length !== 27 ||
  cslBibleDist.length !== 27 ||
  precachedBibleCount < 54 ||
  !summary.backupCheck.roundTripOk ||
  !summary.backupCheck.legacyHydrationOk ||
  !summary.backupCheck.rejectsForeignJson
) {
  process.exit(1);
}
