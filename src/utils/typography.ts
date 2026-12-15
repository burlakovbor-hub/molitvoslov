/**
 * Оформляет цитату по правилам русской типографики:
 * точка выносится за закрывающую кавычку («…».),
 * а вопросительный, восклицательный знаки и многоточие остаются внутри («…?»).
 */
export function formatRussianQuote(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';

  // Если текст уже обрамлён кавычками-ёлочками, нормализуем положение точки
  if (trimmed.startsWith('«') && (trimmed.endsWith('»') || trimmed.endsWith('».'))) {
    const inner = trimmed
      .replace(/^«/, '')
      .replace(/»\.?$/, '')
      .trim();
    return formatRussianQuote(inner);
  }

  if (
    trimmed.endsWith('...') ||
    trimmed.endsWith('…') ||
    trimmed.endsWith('!') ||
    trimmed.endsWith('?')
  ) {
    return `«${trimmed}»`;
  }

  if (trimmed.endsWith('.')) {
    return `«${trimmed.slice(0, -1)}».`;
  }

  return `«${trimmed}»`;
}
