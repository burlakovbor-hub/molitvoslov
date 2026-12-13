import { useState } from 'react';
import type { OfferingPrompt } from '../../../types';
import { Card } from '../../ui';

interface ActOfOfferingStepProps {
  prompt: OfferingPrompt;
}

const OFFERING_EXAMPLES = [
  '«Господи, я прихожу к Тебе сегодня рассеянным и уставшим — прими меня таким, какой я есть…»',
  '«Спасибо Тебе за это утро; отдаю сегодняшний день и всех, за кого болит сердце, в Твои руки…»',
];

export function ActOfOfferingStep({ prompt }: ActOfOfferingStepProps) {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  return (
    <Card tone="default" padding="lg">
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
            Акт предложения · честный вход
          </p>
          <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
            {prompt.title}
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            {prompt.guidance}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {prompt.quickStates.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                aria-pressed={active}
                className={[
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                ].join(' ')}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <div className="space-y-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3.5">
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            Скажи Богу своими словами — вслух или про себя
          </p>
          <div className="space-y-1.5">
            {OFFERING_EXAMPLES.map((example, idx) => (
              <p
                key={idx}
                className="font-serif text-xs italic leading-relaxed text-[var(--text-secondary)]"
              >
                {example}
              </p>
            ))}
          </div>
        </div>

        <p className="border-l-2 border-[var(--accent-ochre)]/55 pl-3 font-serif text-xs italic leading-relaxed text-[var(--text-primary)]">
          «{prompt.closingWords}»
        </p>
      </div>
    </Card>
  );
}
