import type { LiturgyGlossaryEntry } from '../types';
import { LITURGY_GLOSSARY } from '../data/liturgy';

export interface GlossaryTextSegment {
  text: string;
  entry?: LiturgyGlossaryEntry;
}

interface PatternSpec {
  pattern: string;
  entry: LiturgyGlossaryEntry;
}

const COMBINING_ACUTE = '\u0301';
const CYRILLIC_LETTER_RE = /[а-яё]/i;

const SORTED_PATTERNS: PatternSpec[] = LITURGY_GLOSSARY.flatMap((entry) =>
  entry.matchPatterns.map((raw) => ({
    pattern: raw.toLowerCase().replaceAll(COMBINING_ACUTE, '').replaceAll('ё', 'е'),
    entry,
  })),
).sort((a, b) => b.pattern.length - a.pattern.length);

/**
 * Разбивает строку (с ударениями U+0301 или без) на сегменты с привязкой к статьям словаря.
 * Одно и то же понятие подсвечивается в строке не более одного раза, чтобы текст оставался спокойным.
 */
export function tokenizeTextWithGlossary(text: string): GlossaryTextSegment[] {
  if (!text) return [];

  const strippedChars: string[] = [];
  const origStartMap: number[] = [];
  const origEndMap: number[] = [];

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === COMBINING_ACUTE) {
      if (origEndMap.length > 0) {
        origEndMap[origEndMap.length - 1] = i + 1;
      }
      continue;
    }
    const normalized = ch.toLowerCase() === 'ё' ? 'е' : ch.toLowerCase();
    strippedChars.push(normalized);
    origStartMap.push(i);
    origEndMap.push(i + 1);
  }

  const stripped = strippedChars.join('');
  const matches: Array<{
    start: number;
    end: number;
    entry: LiturgyGlossaryEntry;
  }> = [];
  const occupied = new Uint8Array(stripped.length);
  const usedEntryIds = new Set<string>();

  for (const { pattern, entry } of SORTED_PATTERNS) {
    if (!pattern || usedEntryIds.has(entry.id)) continue;

    let searchFrom = 0;
    while (searchFrom <= stripped.length - pattern.length) {
      const idx = stripped.indexOf(pattern, searchFrom);
      if (idx === -1) break;

      const endIdx = idx + pattern.length;
      const beforeChar = idx > 0 ? stripped[idx - 1] : '';
      const afterChar = endIdx < stripped.length ? stripped[endIdx] : '';

      const leftOk = !beforeChar || !CYRILLIC_LETTER_RE.test(beforeChar);
      const rightOk = !afterChar || !CYRILLIC_LETTER_RE.test(afterChar);

      if (leftOk && rightOk) {
        let overlaps = false;
        for (let pos = idx; pos < endIdx; pos += 1) {
          if (occupied[pos]) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          for (let pos = idx; pos < endIdx; pos += 1) {
            occupied[pos] = 1;
          }
          usedEntryIds.add(entry.id);
          matches.push({
            start: origStartMap[idx],
            end: origEndMap[endIdx - 1],
            entry,
          });
          break;
        }
      }

      searchFrom = idx + 1;
    }
  }

  if (matches.length === 0) {
    return [{ text }];
  }

  matches.sort((a, b) => a.start - b.start);

  const segments: GlossaryTextSegment[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start > cursor) {
      segments.push({ text: text.slice(cursor, match.start) });
    }
    segments.push({
      text: text.slice(match.start, match.end),
      entry: match.entry,
    });
    cursor = match.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }

  return segments;
}
