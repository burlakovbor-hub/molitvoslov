import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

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

// 1. Проверка synced Bible JSON файлов в Android assets
const androidAssetsPublic = path.join(
  root,
  'android',
  'app',
  'src',
  'main',
  'assets',
  'public',
);
const ruBibleAndroid = walkFiles(
  path.join(androidAssetsPublic, 'data', 'bible', 'ru'),
).filter((f) => f.endsWith('.json'));
const cslBibleAndroid = walkFiles(
  path.join(androidAssetsPublic, 'data', 'bible', 'csl'),
).filter((f) => f.endsWith('.json'));

// 2. Проверка capacitor.config.json в Android assets
const capConfigJsonPath = path.join(
  root,
  'android',
  'app',
  'src',
  'main',
  'assets',
  'capacitor.config.json',
);
const capConfigJson = fs.existsSync(capConfigJsonPath)
  ? JSON.parse(fs.readFileSync(capConfigJsonPath, 'utf8'))
  : null;

// 3. Проверка разрешений в AndroidManifest.xml
const manifestPath = path.join(
  root,
  'android',
  'app',
  'src',
  'main',
  'AndroidManifest.xml',
);
const manifestXml = fs.readFileSync(manifestPath, 'utf8');
const permissionMatches = [
  ...manifestXml.matchAll(/<uses-permission\s+android:name="([^"]+)"\s*\/>/g),
].map((m) => m[1]);

const allowedPermissions = new Set([
  'android.permission.INTERNET',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.SCHEDULE_EXACT_ALARM',
]);
const forbiddenPresent = permissionMatches.filter(
  (p) => !allowedPermissions.has(p),
);

// 4. Проверка ресурсов Android (иконки, splash, уведомления)
const resDir = path.join(root, 'android', 'app', 'src', 'main', 'res');
const hasNotifIcon = fs.existsSync(
  path.join(resDir, 'drawable', 'ic_stat_prayer.xml'),
);
const hasSplash = fs.existsSync(path.join(resDir, 'drawable', 'splash.png'));
const hasDarkSplash = fs.existsSync(
  path.join(resDir, 'drawable-night', 'splash.png'),
);
const hasAdaptiveLauncher = fs.existsSync(
  path.join(resDir, 'mipmap-anydpi-v26', 'ic_launcher.xml'),
);

// 5. Проверка синтаксиса .github/workflows/android-build.yml
const workflowPath = path.join(
  root,
  '.github',
  'workflows',
  'android-build.yml',
);
const workflowText = fs.readFileSync(workflowPath, 'utf8');
const workflowLines = workflowText.split(/\r?\n/);
const hasTabsInYaml = workflowLines.some((line) => line.includes('\t'));
const workflowChecks = {
  exists: fs.existsSync(workflowPath),
  noTabs: !hasTabsInYaml,
  hasWorkflowDispatch: /^\s*workflow_dispatch:\s*$/m.test(workflowText),
  hasPushMain: /push:\s*\r?\n\s*branches:\s*\r?\n\s*-\s*main/m.test(workflowText),
  hasNodeSetup: /actions\/setup-node@v4/.test(workflowText),
  hasJavaSetup: /actions\/setup-java@v4/.test(workflowText),
  hasTemurin: /distribution:\s*'temurin'/.test(workflowText),
  hasNpmCi: /run:\s*npm ci/.test(workflowText),
  hasAndroidSync: /run:\s*npm run android:sync/.test(workflowText),
  hasGradleAssembleDebug: /\.\/gradlew assembleDebug/.test(workflowText),
  hasArtifactUpload: /actions\/upload-artifact@v4/.test(workflowText),
};

// Проверка через yaml-парсер, если есть в node_modules (например, js-yaml / yaml)
let yamlParseStatus = 'structural-only';
for (const pkg of ['yaml', 'js-yaml']) {
  try {
    const mod = await import(pkg);
    const parsed = mod.parse ? mod.parse(workflowText) : mod.load(workflowText);
    if (parsed && typeof parsed === 'object' && parsed.jobs?.['build-android-debug']) {
      yamlParseStatus = `parsed-ok (${pkg})`;
      break;
    }
  } catch {
    // Пакет не установлен — используем структурную проверку выше
  }
}

const summary = {
  androidAssets: {
    hasIndexHtml: fs.existsSync(path.join(androidAssetsPublic, 'index.html')),
    bibleJson: {
      ru: ruBibleAndroid.length,
      csl: cslBibleAndroid.length,
      total: ruBibleAndroid.length + cslBibleAndroid.length,
    },
  },
  capacitorConfig: capConfigJson
    ? {
        appId: capConfigJson.appId,
        appName: capConfigJson.appName,
        webDir: capConfigJson.webDir,
        splashBg: capConfigJson.plugins?.SplashScreen?.backgroundColor,
        notifIcon: capConfigJson.plugins?.LocalNotifications?.smallIcon,
        notifColor: capConfigJson.plugins?.LocalNotifications?.iconColor,
      }
    : null,
  manifestPermissions: {
    declared: permissionMatches,
    hasPostNotifications: permissionMatches.includes(
      'android.permission.POST_NOTIFICATIONS',
    ),
    forbiddenPresent,
  },
  resources: {
    hasNotifIcon,
    hasSplash,
    hasDarkSplash,
    hasAdaptiveLauncher,
  },
  workflow: {
    ...workflowChecks,
    yamlParseStatus,
  },
  docs: {
    hasAndroidBuildMd: fs.existsSync(path.join(root, 'ANDROID_BUILD.md')),
  },
};

console.log(JSON.stringify(summary, null, 2));

const allOk =
  summary.androidAssets.hasIndexHtml &&
  ruBibleAndroid.length === 27 &&
  cslBibleAndroid.length === 27 &&
  capConfigJson?.appId === 'ru.molitvoslov.guide' &&
  capConfigJson?.appName === 'Молитвослов' &&
  summary.manifestPermissions.hasPostNotifications &&
  forbiddenPresent.length === 0 &&
  hasNotifIcon &&
  hasSplash &&
  hasDarkSplash &&
  hasAdaptiveLauncher &&
  Object.values(workflowChecks).every(Boolean) &&
  summary.docs.hasAndroidBuildMd;

if (!allOk) {
  process.exit(1);
}
