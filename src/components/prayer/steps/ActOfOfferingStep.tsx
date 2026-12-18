import type { OfferingPrompt } from '../../../types';
import { Card } from '../../ui';

interface ActOfOfferingStepProps {
  prompt: OfferingPrompt;
}

export function ActOfOfferingStep({ prompt }: ActOfOfferingStepProps) {
  return (
    <Card tone="default" padding="lg">
      <div className="space-y-4 py-2">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
          {prompt.title}
        </p>

        <p className="font-serif text-lg leading-relaxed text-[var(--text-primary)]">
          Если на душе пусто или сейчас нечего сказать — это нормально. Просто
          побудьте немного в тишине перед Богом.
        </p>
      </div>
    </Card>
  );
}
