import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const OUT_DIR = path.resolve('rustore_screenshots');
const PREVIEW_PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}/`;

function findChromiumExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Preview server did not start at ${url}`);
}

function startVitePreview() {
  const viteCli = path.resolve('node_modules', 'vite', 'bin', 'vite.js');
  return spawn(
    process.execPath,
    [viteCli, 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT), '--strictPort'],
    { stdio: 'pipe' },
  );
}

function stopProcess(proc) {
  if (!proc || proc.killed) return;
  try {
    if (process.platform === 'win32' && proc.pid) {
      execSync(`taskkill /PID ${proc.pid} /T /F`, { stdio: 'ignore' });
    } else {
      proc.kill('SIGTERM');
    }
  } catch {
    // ignore
  }
}

function buildSeedState({
  theme = 'warm_light',
  prayerViewMode = 'steps',
  showBreathFormatting = true,
} = {}) {
  const nowIso = '2026-06-14T06:30:00.000Z';
  return {
    version: 5,
    preferences: {
      prayerMode: 'living_rhythm',
      readingStyle: 'by_rule',
      prayerViewMode,
      timerConfig: {
        targetMinutes: 10,
        gentleBellOnEnd: true,
        showRemainingTime: true,
        allowFinishCurrentPrayer: true,
      },
      openingSilenceSec: 60,
      closingSilenceSec: 30,
      silenceBellEnabled: true,
      dndDuringPrayer: false,
      showPastoralRemarks: true,
      showBreathFormatting,
      fontSize: 'md',
      theme,
      liturgicalContextOverride: 'auto',
      communionPrepLevel: 'quiet_encounter',
      hasCompletedOnboarding: true,
      guideSeen: true,
      reminders: {
        enabled: true,
        morning: { enabled: true, time: '07:30' },
        hour3: { enabled: false, time: '09:00' },
        hour6: { enabled: true, time: '12:00' },
        hour9: { enabled: false, time: '15:00' },
        evening: { enabled: true, time: '22:00' },
      },
    },
    commemorations: [
      {
        id: 'comm-ru-1',
        name: 'Ольга',
        category: 'loved_ones',
        note: 'о здравии и мире в семье',
        pinned: true,
        isArchived: false,
        createdAt: nowIso,
        lastPrayedAt: null,
        prayedCount: 3,
      },
      {
        id: 'comm-ru-2',
        name: 'Сергей',
        category: 'loved_ones',
        pinned: false,
        isArchived: false,
        createdAt: nowIso,
        lastPrayedAt: null,
        prayedCount: 2,
      },
      {
        id: 'comm-ru-3',
        name: 'Мария',
        category: 'sick',
        note: 'о скорейшем выздоровлении',
        pinned: true,
        isArchived: false,
        createdAt: nowIso,
        lastPrayedAt: null,
        prayedCount: 4,
      },
      {
        id: 'comm-ru-4',
        name: 'прот. Михаил',
        category: 'church',
        pinned: false,
        isArchived: false,
        createdAt: nowIso,
        lastPrayedAt: null,
        prayedCount: 2,
      },
      {
        id: 'comm-ru-5',
        name: 'мл. Анна',
        category: 'loved_ones',
        pinned: false,
        isArchived: false,
        createdAt: nowIso,
        lastPrayedAt: null,
        prayedCount: 1,
      },
      {
        id: 'comm-ru-6',
        name: 'Николай',
        category: 'departed',
        pinned: true,
        isArchived: false,
        createdAt: nowIso,
        lastPrayedAt: null,
        prayedCount: 5,
      },
      {
        id: 'comm-ru-7',
        name: 'Екатерина',
        category: 'departed',
        pinned: false,
        isArchived: false,
        createdAt: nowIso,
        lastPrayedAt: null,
        prayedCount: 3,
      },
      {
        id: 'comm-ru-8',
        name: 'Александр',
        category: 'departed',
        pinned: false,
        isArchived: false,
        createdAt: nowIso,
        lastPrayedAt: null,
        prayedCount: 2,
      },
    ],
    commemorationSettings: {
      commemorationMode: 'focused',
      cardsPerSession: 4,
      includePinnedFirst: true,
      enabledCategories: ['loved_ones', 'sick', 'departed', 'offenders', 'church'],
    },
    confessionDraft: { items: [], freeNotes: '', updatedAt: null },
    favoritePsalmIds: ['psalm-22', 'psalm-50'],
    favoritePrayerIds: [],
    favoriteEverydayPrayerIds: [],
    akathistPositions: {},
    completedLadderStepIds: [],
  };
}

async function seedAndReload(page, options = {}) {
  const state = buildSeedState(options);
  await page.evaluate((payload) => {
    window.localStorage.clear();
    window.localStorage.setItem('molitvoslov_app_state_v1', JSON.stringify(payload));
    for (const id of ['today', 'soul', 'communion', 'commemoration']) {
      window.localStorage.setItem(`molitvennik_section_guide_v1:${id}`, '0');
    }
    window.localStorage.setItem('molitvennik.dnd.webHintSeen', '1');
  }, state);
  await page.reload({ waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);
}

async function saveShot(page, filename) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  const fullPath = path.join(OUT_DIR, filename);
  await page.screenshot({ path: fullPath, type: 'png' });
  const meta = await sharp(fullPath).metadata();
  console.log(`SAVED ${filename} (${meta.width}x${meta.height})`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const executablePath = findChromiumExecutable();
  if (!executablePath) {
    throw new Error('Chrome/Edge executable not found');
  }

  const previewProc = startVitePreview();
  let browser;
  try {
    await waitForServer(BASE_URL);

    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    const context = await browser.newContext({
      viewport: { width: 360, height: 640 },
      deviceScaleFactor: 3,
      isMobile: false,
      hasTouch: true,
      locale: 'ru-RU',
      timezoneId: 'Europe/Moscow',
    });

    // Фиксируем утреннее время: воскресенье, 14 июня 2026, 09:30 (Мф. 4:18–23 — компактное и знакомое Евангелие)
    await context.addInitScript(() => {
      const FIXED_NOW = new Date('2026-06-14T09:30:00+03:00').valueOf();
      const RealDate = Date;
      class MockDate extends RealDate {
        constructor(...args) {
          if (args.length === 0) {
            super(FIXED_NOW);
          } else {
            super(...args);
          }
        }
        static now() {
          return FIXED_NOW;
        }
      }
      window.Date = MockDate;
    });

    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    // -----------------------------------------------------------------------
    // 1. 01_today_light.png — Главный экран «Сегодня» (светлая тема)
    // -----------------------------------------------------------------------
    await seedAndReload(page, { theme: 'warm_light', prayerViewMode: 'steps' });
    await page.evaluate(() => window.scrollTo(0, 0));
    await saveShot(page, '01_today_light.png');

    // -----------------------------------------------------------------------
    // 2. 02_scripture_context.png — Евангелие дня + «Что здесь происходит» и «Отклик в жизнь»
    //    (на 2026-06-14: сдвигаем аккуратно на начало стиха 21 без обрезанных строк,
    //     чтобы видны были и стихи Писания с номерами, и раскрытые «Что здесь происходит» + «Отклик в жизнь»)
    // -----------------------------------------------------------------------
    await seedAndReload(page, {
      theme: 'warm_light',
      prayerViewMode: 'steps',
      showBreathFormatting: false,
    });
    await page.getByRole('heading', { name: 'Утро', exact: true }).click();
    await page.waitForTimeout(450);
    for (let i = 0; i < 8; i++) {
      const visible = await page.locator('text=Евангелие дня').isVisible().catch(() => false);
      if (visible) break;
      const nextBtn = page.locator('footer button', { hasText: 'Дальше' }).first();
      if (await nextBtn.isVisible().catch(() => false)) {
        await nextBtn.click();
        await page.waitForTimeout(300);
      } else {
        break;
      }
    }
    await page.waitForTimeout(600);
    // При высоте 640px выравниваем на последний стих (ст. 23), чтобы в кадре был стих + раскрытый «Что здесь происходит»
    await page.evaluate(() => {
      const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 92;
      const versePs = Array.from(document.querySelectorAll('main p')).filter((p) =>
        p.querySelector('sup'),
      );
      const targetP = versePs[Math.max(0, versePs.length - 1)];
      if (targetP) {
        const y = targetP.getBoundingClientRect().top + window.scrollY - headerH - 10;
        window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' });
      }
    });
    await saveShot(page, '02_scripture_context.png');

    // -----------------------------------------------------------------------
    // 3. 03_liturgy_parallel_light.png — Литургия · Столбиками (светлая тема, Малый вход + пояснение)
    // -----------------------------------------------------------------------
    await seedAndReload(page, { theme: 'warm_light' });
    await page.getByRole('button', { name: /В храме · Литургия/ }).click();
    await page.waitForTimeout(450);
    await page.locator('button', { hasText: 'Столбиками' }).first().click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: /Где сейчас служба/ }).click();
    await page.waitForTimeout(300);
    await page.locator('[role="dialog"] button', { hasText: /Малый вход/ }).first().click();
    await page.waitForTimeout(900);
    await page.evaluate(() => {
      const heading = Array.from(document.querySelectorAll('section h2')).find((el) =>
        el.textContent?.includes('Малый вход'),
      );
      const sec = heading?.closest('section');
      if (sec) {
        const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 112;
        const y = sec.getBoundingClientRect().top + window.scrollY - headerH - 10;
        window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' });
      }
    });
    await page.waitForTimeout(200);
    await saveShot(page, '03_liturgy_parallel_light.png');

    // -----------------------------------------------------------------------
    // 4. 04_liturgy_night.png — Ночная тема «Камень при лампаде» + словарь сложного слова
    // -----------------------------------------------------------------------
    await seedAndReload(page, { theme: 'night' });
    await page.getByRole('button', { name: /В храме · Литургия/ }).click();
    await page.waitForTimeout(450);
    await page.locator('button', { hasText: 'Столбиками' }).first().click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: /Где сейчас служба/ }).click();
    await page.waitForTimeout(300);
    await page.locator('[role="dialog"] button', { hasText: /Анафора|Евхаристический/ }).first().click();
    await page.waitForTimeout(450);
    // Выравниваем заголовок Анафоры под шапку и кликаем по первому термину словаря (например, «Анафора» или подчёркнутому слову)
    await page.evaluate(() => {
      const sec = Array.from(document.querySelectorAll('section')).find((s) =>
        s.textContent?.includes('Евхаристический канон') || s.textContent?.includes('Анафора'),
      );
      if (sec) {
        const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 112;
        const y = sec.getBoundingClientRect().top + window.scrollY - headerH - 12;
        window.scrollTo(0, Math.max(0, Math.round(y)));
      }
    });
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      const candidates = Array.from(document.querySelectorAll('main [role="button"]'));
      const visibleTerm = candidates.find((el) => {
        const r = el.getBoundingClientRect();
        return r.top >= 115 && r.top <= 420;
      });
      if (visibleTerm) {
        visibleTerm.click();
      } else if (candidates[0]) {
        candidates[0].click();
      }
    });
    await page.waitForTimeout(400);
    await saveShot(page, '04_liturgy_night.png');

    // -----------------------------------------------------------------------
    // 5. 05_communion.png — Раздел «Причастие»: карточка «Тихая встреча» с кнопкой «Начать правило»
    // -----------------------------------------------------------------------
    await seedAndReload(page, { theme: 'warm_light' });
    await page.locator('nav button', { hasText: 'Причастие' }).click();
    await page.waitForTimeout(450);
    await page.evaluate(() => {
      const rubric = Array.from(document.querySelectorAll('p, span')).find((el) =>
        el.textContent?.includes('Сквозное правило'),
      );
      const card = rubric?.closest('div[class*="rounded-"]') || rubric?.parentElement;
      const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 56;
      if (card) {
        const y = card.getBoundingClientRect().top + window.scrollY - headerH - 12;
        window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' });
      }
    });
    await saveShot(page, '05_communion.png');

    // -----------------------------------------------------------------------
    // 6. 06_psalter.png — Полная Псалтирь (П.А. Юнгеров): Псалом 22 + контекст
    // -----------------------------------------------------------------------
    await seedAndReload(page, { theme: 'warm_light' });
    await page.locator('nav button', { hasText: 'Для души' }).click();
    await page.waitForTimeout(400);
    await page.locator('button', { hasText: /Вся Псалтирь/ }).first().click();
    await page.waitForTimeout(550);
    await page.locator('input[type="search"]').first().fill('22');
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const candidates = Array.from(document.querySelectorAll('div, button')).filter(
        (el) => el.textContent?.includes('Псалом 22') && el.getBoundingClientRect().height < 140,
      );
      if (candidates.length > 0) candidates[candidates.length - 1].click();
    });
    await page.waitForTimeout(450);
    const psContextBtn = page.locator('button', { hasText: 'Что здесь происходит' }).first();
    if (await psContextBtn.isVisible().catch(() => false)) {
      await psContextBtn.click();
      await page.waitForTimeout(300);
    }
    await page.evaluate(() => {
      const card = document.querySelector('.papyrus-surface');
      const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 56;
      if (card) {
        const y = card.getBoundingClientRect().top + window.scrollY - headerH - 12;
        window.scrollTo(0, Math.max(0, Math.round(y)));
      } else {
        window.scrollTo(0, 0);
      }
    });
    await saveShot(page, '06_psalter.png');

    // -----------------------------------------------------------------------
    // 7. 07_commemoration.png — Помянник: вкладки «О здравии (5) / О упокоении (3)» + живые имена
    // -----------------------------------------------------------------------
    await seedAndReload(page, { theme: 'warm_light' });
    await page.locator('nav button', { hasText: 'Помянник' }).click();
    await page.waitForTimeout(450);
    await page.evaluate(() => {
      const groupTab = Array.from(document.querySelectorAll('button')).find((el) =>
        el.textContent?.includes('Живые · 5'),
      );
      const bar = groupTab?.parentElement;
      const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 56;
      if (bar) {
        const y = bar.getBoundingClientRect().top + window.scrollY - headerH - 14;
        window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' });
      }
    });
    await saveShot(page, '07_commemoration.png');

    // -----------------------------------------------------------------------
    // 8. 08_guide_or_timer.png — Режим «По таймеру»
    // -----------------------------------------------------------------------
    await seedAndReload(page, { theme: 'warm_light' });
    await page.getByRole('button', { name: /По таймеру/ }).click();
    await page.waitForTimeout(450);
    await page.evaluate(() => window.scrollTo(0, 0));
    await saveShot(page, '08_guide_or_timer.png');

    console.log('ALL_RUSTORE_SCREENSHOTS_CAPTURED');
  } finally {
    if (browser) await browser.close();
    stopProcess(previewProc);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
