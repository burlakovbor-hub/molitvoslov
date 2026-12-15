import type { PatristicQuote } from '../../../types';
import { formatRussianQuote } from '../../../utils/typography';
import { Card, FeatherIcon } from '../../ui';

interface OpeningQuoteStepProps {
  quote: PatristicQuote;
}

export function OpeningQuoteStep({ quote }: OpeningQuoteStepProps) {
  return (
    <Card tone="ochre" padding="lg">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
          <FeatherIcon className="h-4 w-4" />
          <span>Слово на входе</span>
        </div>

        <blockquote className="font-serif text-lg italic leading-relaxed text-[var(--text-primary)]">
          {formatRussianQuote(quote.text)}
        </blockquote>

        <p className="text-xs font-medium text-[var(--text-secondary)]">
          — {quote.author}
          {quote.source ? `, ${quote.source}` : ''}
        </p>
      </div>
    </Card>
  );
}
