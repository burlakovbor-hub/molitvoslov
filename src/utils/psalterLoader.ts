import type {
  FullPsalterData,
  FullPsalterKathisma,
  FullPsalterPsalm,
  PsalterBookmark,
} from '../types';

const BOOKMARK_STORAGE_KEY = 'molitvennik.psalter.bookmark.v1';

let cachedPsalter: FullPsalterData | null = null;
let inflightPromise: Promise<FullPsalterData> | null = null;

/**
 * Ленивая загрузка полной Псалтири в переводе П.А. Юнгерова (150 псалмов, 20 кафизм)
 * из локального офлайн-ассета `public/data/psalter/ru.json` с кешированием в памяти.
 */
export async function loadFullPsalter(): Promise<FullPsalterData> {
  if (cachedPsalter) {
    return cachedPsalter;
  }
  if (inflightPromise) {
    return inflightPromise;
  }

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const url = `${normalizedBase}data/psalter/ru.json`;

  inflightPromise = fetch(url)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Не удалось загрузить Псалтирь (HTTP ${res.status})`);
      }
      const data = (await res.json()) as FullPsalterData;
      if (!Array.isArray(data?.psalms) || data.psalms.length !== 150) {
        throw new Error('Некорректный формат файла Псалтири');
      }
      cachedPsalter = data;
      return data;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export function getCachedFullPsalter(): FullPsalterData | null {
  return cachedPsalter;
}

export function findPsalmByLxx(
  data: FullPsalterData,
  numberLxx: number,
): FullPsalterPsalm | undefined {
  return data.psalms[numberLxx - 1]?.numberLxx === numberLxx
    ? data.psalms[numberLxx - 1]
    : data.psalms.find((p) => p.numberLxx === numberLxx);
}

export function findKathismaByNumber(
  data: FullPsalterData,
  kathismaNumber: number,
): FullPsalterKathisma | undefined {
  return data.kathismas.find((k) => k.number === kathismaNumber);
}

export function loadPsalterBookmark(): PsalterBookmark | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PsalterBookmark>;
    if (
      (parsed.mode === 'psalm' || parsed.mode === 'kathisma') &&
      typeof parsed.kathisma === 'number' &&
      parsed.kathisma >= 1 &&
      parsed.kathisma <= 20 &&
      typeof parsed.psalmNumber === 'number' &&
      parsed.psalmNumber >= 1 &&
      parsed.psalmNumber <= 150
    ) {
      return {
        mode: parsed.mode,
        kathisma: parsed.kathisma,
        psalmNumber: parsed.psalmNumber,
        updatedAt:
          typeof parsed.updatedAt === 'string'
            ? parsed.updatedAt
            : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function savePsalterBookmark(bookmark: Omit<PsalterBookmark, 'updatedAt'>): PsalterBookmark {
  const next: PsalterBookmark = {
    ...bookmark,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Тихо игнорируем ограничения хранилища
    }
  }
  return next;
}
