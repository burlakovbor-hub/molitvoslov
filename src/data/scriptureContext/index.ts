import type { CommentaryFocus, LectionaryCommentaryEntry, PatristicCommentary } from '../../types';
import { normalizeScriptureRef } from '../lectionary/refParser';
import { DAILY_SCRIPTURES } from '../scripture';
import { FEASTS_SCRIPTURE_CONTEXTS } from './contextFeasts';
import { LUKE1_SCRIPTURE_CONTEXTS } from './contextLuke1';
import { LUKE2_SCRIPTURE_CONTEXTS } from './contextLuke2';
import { MATTHEW1_SCRIPTURE_CONTEXTS } from './contextMatthew1';
import { MATTHEW2_SCRIPTURE_CONTEXTS } from './contextMatthew2';
import { PENTECOSTARION_SCRIPTURE_CONTEXTS } from './contextPentecostarion';
import { TRIODION_SCRIPTURE_CONTEXTS } from './contextTriodion';
import { CORE_FEAST_SCRIPTURE_CONTEXTS, type RawScriptureContextSeed } from './coreFeasts';
import { LATE_WINTER_SCRIPTURE_CONTEXTS } from './scriptureContextLateWinter';
import { WINTER_SCRIPTURE_CONTEXTS } from './scriptureContextWinter';

export { normalizeScriptureRef };

export interface PatristicReflectionItem {
  author: string;
  focus?: CommentaryFocus;
  text: string;
}

export interface ScriptureContextEntry {
  ref: string;
  historicalContext: string;
  patristicReflection?: PatristicReflectionItem | PatristicReflectionItem[];
  patristicCommentaries?: PatristicCommentary[];
  silenceQuestion?: string;
}

export interface ResolvedScriptureContext {
  ref: string;
  normalizedRef: string;
  historicalContext: string;
  patristicReflection: PatristicCommentary[];
  patristicCommentaries: PatristicCommentary[];
  silenceQuestion?: string;
}

function toPatristicCommentaries(
  seed: RawScriptureContextSeed | LectionaryCommentaryEntry,
): PatristicCommentary[] {
  const list: PatristicCommentary[] = [];

  if ('patristicCommentaries' in seed && Array.isArray(seed.patristicCommentaries)) {
    for (const item of seed.patristicCommentaries) {
      if (item && item.text.trim()) {
        list.push({
          author: item.author,
          focus: item.focus ?? 'moral',
          text: item.text.trim(),
        });
      }
    }
  }

  if ('patristicReflection' in seed && seed.patristicReflection) {
    const rawItems = Array.isArray(seed.patristicReflection)
      ? seed.patristicReflection
      : [seed.patristicReflection];
    for (const item of rawItems) {
      if (item && item.text.trim()) {
        const exists = list.some(
          (existing) =>
            existing.author === item.author && existing.text === item.text.trim(),
        );
        if (!exists) {
          list.push({
            author: item.author,
            focus: item.focus ?? 'moral',
            text: item.text.trim(),
          });
        }
      }
    }
  }

  return list;
}

function registerBatch(
  registry: Map<string, ResolvedScriptureContext>,
  batch: Record<string, RawScriptureContextSeed | LectionaryCommentaryEntry>,
): void {
  for (const [rawKey, entry] of Object.entries(batch)) {
    const cleanRef = (('ref' in entry && entry.ref) ? entry.ref : rawKey).split('#')[0].trim();
    const normalizedRef = normalizeScriptureRef(cleanRef);
    const historicalContext = (entry.historicalContext ?? '').trim();
    const commentaries = toPatristicCommentaries(entry);
    const silenceQuestion = entry.silenceQuestion?.trim() || undefined;

    if (!historicalContext && commentaries.length === 0) {
      continue;
    }

    const existing = registry.get(normalizedRef);
    if (existing) {
      const mergedCommentaries = [...existing.patristicCommentaries];
      for (const c of commentaries) {
        if (!mergedCommentaries.some((m) => m.author === c.author && m.text === c.text)) {
          mergedCommentaries.push(c);
        }
      }
      registry.set(normalizedRef, {
        ref: cleanRef,
        normalizedRef,
        historicalContext: historicalContext || existing.historicalContext,
        patristicReflection: mergedCommentaries,
        patristicCommentaries: mergedCommentaries,
        silenceQuestion: silenceQuestion ?? existing.silenceQuestion,
      });
    } else {
      registry.set(normalizedRef, {
        ref: cleanRef,
        normalizedRef,
        historicalContext,
        patristicReflection: commentaries,
        patristicCommentaries: commentaries,
        silenceQuestion,
      });
    }
  }
}

function buildContextRegistry(): Map<string, ResolvedScriptureContext> {
  const registry = new Map<string, ResolvedScriptureContext>();

  // 1. Встроенные чтения 1-й седмицы по Пятидесятнице и кризисные Евангелия
  const builtinBatch: Record<string, RawScriptureContextSeed> = {};
  for (const item of DAILY_SCRIPTURES) {
    builtinBatch[item.reference] = {
      ref: item.reference,
      historicalContext: item.historicalContext ?? '',
      patristicCommentaries: item.patristicCommentaries,
      silenceQuestion: item.silenceQuestion,
    };
  }
  registerBatch(registry, builtinBatch);

  // 2. Базовые двунадесятые и пасхальные контексты
  registerBatch(registry, CORE_FEAST_SCRIPTURE_CONTEXTS);

  // 3. Зимний цикл (Рождественский пост, Святки, Богоявление, чтения Луки и Павла)
  registerBatch(registry, WINTER_SCRIPTURE_CONTEXTS);

  // 4. Позднезимний цикл (после Богоявления, Сретение, начало Постной Триоди и Соборные послания)
  registerBatch(registry, LATE_WINTER_SCRIPTURE_CONTEXTS);

  // 5. Партия feasts (Этап 11.2): оставшиеся чтения праздников и особых дней
  registerBatch(registry, FEASTS_SCRIPTURE_CONTEXTS);

  // 6. Партия triodion (Этап 11.3): Постная Триодь, Великий пост и Страстная седмица
  registerBatch(registry, TRIODION_SCRIPTURE_CONTEXTS);

  // 7. Партия pentecostarion (Этап 11.4): Цветная Триодь от Пасхи до Пятидесятницы
  registerBatch(registry, PENTECOSTARION_SCRIPTURE_CONTEXTS);

  // 8. Партия matthew_1 (Этап 11.5): 1–9 седмицы по Пятидесятнице (Матфей, Римлянам, 1 Коринфянам)
  registerBatch(registry, MATTHEW1_SCRIPTURE_CONTEXTS);

  // 9. Партия matthew_2 (Шаг 2): 10–17 седмицы по Пятидесятнице (Матфей, 1–2 Коринфянам, Галатам)
  registerBatch(registry, MATTHEW2_SCRIPTURE_CONTEXTS);

  // 10. Партия luke_1 (Шаг 3): 18–25 седмицы по Пятидесятнице (Лука, Ефесянам, Филиппийцам, Колоссянам, 1 Фес.)
  registerBatch(registry, LUKE1_SCRIPTURE_CONTEXTS);

  // 11. Партия luke_2 (Шаг 4): 26–36 седмицы + резервные (Лука, Марк, пастырские, Евреям и Соборные послания)
  registerBatch(registry, LUKE2_SCRIPTURE_CONTEXTS);

  return registry;
}

export const SCRIPTURE_CONTEXT_BY_REF: ReadonlyMap<string, ResolvedScriptureContext> =
  buildContextRegistry();

/**
 * Ищет исторический контекст и отклик святых отцов строго по нормализованному ключу ссылки (`ref`).
 * Возвращает `undefined`, если контекст для этого отрывка ещё не добавлен.
 */
export function getScriptureContextByRef(
  ref: string,
): ResolvedScriptureContext | undefined {
  if (!ref || !ref.trim()) return undefined;
  return SCRIPTURE_CONTEXT_BY_REF.get(normalizeScriptureRef(ref));
}

export function hasScriptureContextForRef(ref: string): boolean {
  const ctx = getScriptureContextByRef(ref);
  return Boolean(
    ctx &&
      (ctx.historicalContext.trim().length > 0 ||
        ctx.patristicCommentaries.length > 0),
  );
}
