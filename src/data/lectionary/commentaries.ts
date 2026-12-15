import type { LectionaryCommentaryEntry } from '../../types';
import {
  getScriptureContextByRef,
  SCRIPTURE_CONTEXT_BY_REF,
} from '../scriptureContext';

export const LECTIONARY_COMMENTARIES: Record<string, LectionaryCommentaryEntry> =
  Object.fromEntries(
    Array.from(SCRIPTURE_CONTEXT_BY_REF.entries()).map(([normRef, entry]) => [
      normRef,
      {
        zachaloId: normRef,
        historicalContext: entry.historicalContext,
        patristicCommentaries: entry.patristicCommentaries,
        silenceQuestion: entry.silenceQuestion,
      },
    ]),
  );

export function getCommentaryForRef(
  ref: string,
): LectionaryCommentaryEntry | undefined {
  const ctx = getScriptureContextByRef(ref);
  if (!ctx) return undefined;
  return {
    zachaloId: ctx.normalizedRef,
    historicalContext: ctx.historicalContext,
    patristicCommentaries: ctx.patristicCommentaries,
    silenceQuestion: ctx.silenceQuestion,
  };
}
