import type { PastoralRemark, PrayerStanza } from '../../types';

interface BreathTextRendererProps {
  stanzas: PrayerStanza[];
  showBreathFormatting: boolean;
  showPastoralRemarks: boolean;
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
    <sup className="relative -top-[0.38em] mr-1.5 select-none align-baseline font-sans text-[0.68rem] font-semibold leading-none text-[var(--text-muted)]">
      {number}
    </sup>
  );
}

export function BreathTextRenderer({
  stanzas,
  showBreathFormatting,
  showPastoralRemarks,
}: BreathTextRendererProps) {
  return (
    <div className="space-y-4">
      {stanzas.map((stanza, stanzaIndex) => {
        const lines = stanza.lines.ru;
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
              {showBreathFormatting ? (
                <div className="space-y-1">
                  {lines.map((line, lineIndex) => (
                    <p key={lineIndex} className="m-0">
                      {lineIndex === 0 && stanza.verseNumber !== undefined && (
                        <VerseNumberSup number={stanza.verseNumber} />
                      )}
                      <span>{line}</span>
                    </p>
                  ))}
                </div>
              ) : (
                <p className="m-0">
                  {stanza.verseNumber !== undefined && (
                    <VerseNumberSup number={stanza.verseNumber} />
                  )}
                  <span>{lines.join(' ')}</span>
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
