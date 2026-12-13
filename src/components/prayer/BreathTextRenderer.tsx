import { useMemo } from 'react';
import type {
  GlossaryDictionary,
  GlossaryEntry,
  Language,
  PastoralRemark,
  PrayerStanza,
} from '../../types';
import {
  buildGlossaryLookup,
  tokenizeLineWithGlossary,
} from '../../utils/glossaryHighlight';

interface BreathTextRendererProps {
  stanzas: PrayerStanza[];
  language: Language;
  showBreathFormatting: boolean;
  showPastoralRemarks: boolean;
  highlightCslGlossaryWords: boolean;
  glossary: GlossaryDictionary;
  onSelectGlossaryEntry: (entry: GlossaryEntry) => void;
}

export function PastoralRemarkCallout({ remark }: { remark: PastoralRemark }) {
  return (
    <aside className="my-2.5 border-l-2 border-[var(--accent-ochre)]/55 pl-3 text-xs italic leading-relaxed text-[var(--text-secondary)]">
      {remark.text}
      {remark.author && (
        <span className="ml-1.5 not-italic text-[var(--text-muted)]">
          — {remark.author}
        </span>
      )}
    </aside>
  );
}

export function BreathTextRenderer({
  stanzas,
  language,
  showBreathFormatting,
  showPastoralRemarks,
  highlightCslGlossaryWords,
  glossary,
  onSelectGlossaryEntry,
}: BreathTextRendererProps) {
  const glossaryLookup = useMemo(
    () => buildGlossaryLookup(glossary),
    [glossary],
  );

  const shouldHighlight = language === 'csl' && highlightCslGlossaryWords;

  const renderLine = (line: string) => {
    if (!shouldHighlight) {
      return line;
    }

    const tokens = tokenizeLineWithGlossary(line, glossaryLookup);
    return tokens.map((token, index) => {
      if (!token.entry) {
        return <span key={index}>{token.text}</span>;
      }
      const entry = token.entry;
      return (
        <button
          key={index}
          type="button"
          onClick={() => onSelectGlossaryEntry(entry)}
          className="inline border-b border-dotted border-[var(--accent-ochre)] text-inherit transition-colors hover:bg-[var(--accent-ochre-soft)] rounded-xs cursor-pointer"
        >
          {token.text}
        </button>
      );
    });
  };

  return (
    <div className="space-y-4">
      {stanzas.map((stanza, stanzaIndex) => {
        const lines = stanza.lines[language];
        const remarkBefore =
          showPastoralRemarks && stanza.remark?.placement === 'before'
            ? stanza.remark
            : null;
        const remarkAfter =
          showPastoralRemarks &&
          (stanza.remark?.placement === 'after' ||
            stanza.remark?.placement === 'inline')
            ? stanza.remark
            : null;

        return (
          <div key={stanza.id ?? stanzaIndex} className="space-y-2">
            {remarkBefore && <PastoralRemarkCallout remark={remarkBefore} />}

            <div className="font-serif text-[1.0625rem] leading-[1.82] text-[var(--text-primary)]">
              {stanza.verseNumber !== undefined && (
                <span className="mr-2 select-none font-sans text-[11px] font-medium text-[var(--text-muted)] align-baseline">
                  {stanza.verseNumber}
                </span>
              )}

              {showBreathFormatting ? (
                <div className="inline-block w-full space-y-1">
                  {lines.map((line, lineIndex) => (
                    <span
                      key={lineIndex}
                      className={[
                        'block',
                        stanza.verseNumber !== undefined && lineIndex === 0
                          ? 'inline'
                          : '',
                      ].join(' ')}
                    >
                      {renderLine(line)}
                    </span>
                  ))}
                </div>
              ) : (
                <span>
                  {lines.map((line, lineIndex) => (
                    <span key={lineIndex}>
                      {lineIndex > 0 ? ' ' : ''}
                      {renderLine(line)}
                    </span>
                  ))}
                </span>
              )}
            </div>

            {remarkAfter && <PastoralRemarkCallout remark={remarkAfter} />}
          </div>
        );
      })}
    </div>
  );
}
