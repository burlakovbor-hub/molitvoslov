import type { GlossaryDictionary, GlossaryEntry } from '../types';

export interface GlossaryToken {
  text: string;
  entry?: GlossaryEntry;
}

const COMBINING_MARKS_RE = /[\u0300-\u036f]/g;
const CYRILLIC_WORD_RE = /([\u0400-\u04FF\u0300-\u036f]+)/g;

/**
 * Убирает знаки ударения (combining diacritics) и приводит слово к нижнему регистру,
 * сохраняя разницу между русскими и церковнославянскими буквами (напр. ѣ/е).
 */
export function normalizeCslWord(word: string): string {
  return word.normalize('NFD').replace(COMBINING_MARKS_RE, '').toLowerCase();
}

export function buildGlossaryLookup(
  glossary: GlossaryDictionary,
): Map<string, GlossaryEntry> {
  const map = new Map<string, GlossaryEntry>();

  for (const entry of Object.values(glossary)) {
    map.set(normalizeCslWord(entry.cslWord), entry);
    if (entry.forms) {
      for (const form of entry.forms) {
        map.set(normalizeCslWord(form), entry);
      }
    }
  }

  return map;
}

export function tokenizeLineWithGlossary(
  line: string,
  lookup: Map<string, GlossaryEntry>,
): GlossaryToken[] {
  if (!line || lookup.size === 0) {
    return [{ text: line }];
  }

  const parts = line.split(CYRILLIC_WORD_RE);
  const tokens: GlossaryToken[] = [];

  for (const part of parts) {
    if (!part) continue;
    const entry = lookup.get(normalizeCslWord(part));
    tokens.push(entry ? { text: part, entry } : { text: part });
  }

  return tokens;
}
