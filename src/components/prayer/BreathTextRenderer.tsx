import type { PastoralRemark, PrayerStanza } from '../../types';

interface BreathTextRendererProps {
  stanzas: PrayerStanza[];
  showBreathFormatting: boolean;
  showPastoralRemarks: boolean;
  dropCap?: boolean;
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

function VerseNumberSup({ number }: { number: number | string }) {
  return (
    <sup className="relative -top-[0.38em] mr-1.5 select-none align-baseline font-sans text-[0.68rem] font-semibold leading-none text-[var(--accent-rubric)]/75">
      {number}
    </sup>
  );
}

function splitDropCapText(text: string): {
  prefix: string;
  letter: string;
  rest: string;
} | null {
  const match = /^([«„"(\s]*)(\p{L})(.*)$/su.exec(text);
  if (!match) return null;
  return {
    prefix: match[1] ?? '',
    letter: match[2],
    rest: match[3] ?? '',
  };
}

function renderDropCapLead(
  text: string,
  verseNumber?: number | string,
) {
  const parts = splitDropCapText(text);
  if (!parts) {
    return (
      <>
        {verseNumber !== undefined && <VerseNumberSup number={verseNumber} />}
        <span>{text}</span>
      </>
    );
  }

  return (
    <>
      <span className="rubric-drop-cap-wrap">
        {verseNumber !== undefined && (
          <sup className="mr-0.5 mt-0.5 select-none font-sans text-[0.65rem] font-semibold leading-none text-[var(--accent-rubric)]/80">
            {verseNumber}
          </sup>
        )}
        {parts.prefix && (
          <span className="mr-0.5 mt-1 font-serif text-base font-medium leading-none text-[var(--accent-rubric)]/80">
            {parts.prefix.trim()}
          </span>
        )}
        <span className="rubric-drop-cap-letter">{parts.letter}</span>
      </span>
      <span>{parts.rest}</span>
    </>
  );
}

export function BreathTextRenderer({
  stanzas,
  showBreathFormatting,
  showPastoralRemarks,
  dropCap = false,
}: BreathTextRendererProps) {
  return (
    <div className="space-y-4">
      {stanzas.map((stanza, stanzaIndex) => {
        const lines = stanza.lines.ru;
        const useDropCap = dropCap && stanzaIndex === 0 && lines.length > 0;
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

            <div
              className={[
                'font-serif text-[1.0625rem] leading-[1.82] text-[var(--text-primary)]',
                useDropCap ? 'flow-root' : '',
              ].join(' ')}
            >
              {showBreathFormatting ? (
                <div className="space-y-1">
                  {lines.map((line, lineIndex) => (
                    <p key={lineIndex} className="m-0">
                      {useDropCap && lineIndex === 0 ? (
                        renderDropCapLead(line, stanza.verseNumber)
                      ) : (
                        <>
                          {lineIndex === 0 && stanza.verseNumber !== undefined && (
                            <VerseNumberSup number={stanza.verseNumber} />
                          )}
                          <span>{line}</span>
                        </>
                      )}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="m-0">
                  {useDropCap ? (
                    renderDropCapLead(lines.join(' '), stanza.verseNumber)
                  ) : (
                    <>
                      {stanza.verseNumber !== undefined && (
                        <VerseNumberSup number={stanza.verseNumber} />
                      )}
                      <span>{lines.join(' ')}</span>
                    </>
                  )}
                </p>
              )}
            </div>

            {remarkAfter && <PastoralRemarkCallout remark={remarkAfter} />}
          </div>
        );
      })}
    </div>
  );
}
