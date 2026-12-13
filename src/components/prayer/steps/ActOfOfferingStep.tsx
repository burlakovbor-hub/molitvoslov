import { useState } from 'react';
import type { OfferingPrompt } from '../../../types';
import { useAppStore } from '../../../store';
import { Button, Card, CheckIcon } from '../../ui';

interface ActOfOfferingStepProps {
  prompt: OfferingPrompt;
  onSavedAndAdvance?: () => void;
}

export function ActOfOfferingStep({
  prompt,
  onSavedAndAdvance,
}: ActOfOfferingStepProps) {
  const { dispatch } = useAppStore();
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [noteText, setNoteText] = useState('');
  const [saved, setSaved] = useState(false);

  const toggleTag = (tag: string) => {
    setSaved(false);
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const hasContent = selectedTags.length > 0 || noteText.trim().length > 0;

  const handleSave = () => {
    if (hasContent) {
      dispatch({
        type: 'ADD_PERSONAL_NOTE',
        note: {
          id: `offering-${Date.now()}`,
          kind: 'offering_state',
          content:
            noteText.trim() ||
            `Состояние перед молитвой: ${selectedTags.join(', ')}`,
          stateTags: selectedTags.length > 0 ? selectedTags : undefined,
        },
      });
      setSaved(true);
    }
    onSavedAndAdvance?.();
  };

  return (
    <Card tone="default" padding="lg">
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
            Акт предложения · по желанию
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

        <textarea
          rows={2}
          value={noteText}
          onChange={(e) => {
            setSaved(false);
            setNoteText(e.target.value);
          }}
          placeholder="Можно написать 1–2 строки своими словами (необязательно)..."
          className="w-full resize-none rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-ochre)]"
        />

        <p className="font-serif text-xs italic text-[var(--text-secondary)]">
          «{prompt.closingWords}»
        </p>

        <div className="flex items-center justify-between gap-3">
          {saved ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-ochre)]">
              <CheckIcon className="h-3.5 w-3.5" />
              Сохранено в заметках
            </span>
          ) : (
            <span className="text-[11px] text-[var(--text-muted)]">
              Хранится только на твоём устройстве
            </span>
          )}

          {hasContent && (
            <Button variant="secondary" size="sm" onClick={handleSave}>
              Положить перед Богом
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
