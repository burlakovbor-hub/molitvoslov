import { useState } from 'react';
import { useAppStore } from '../../../store';
import { Button, Card, CheckIcon, MessageCircleIcon } from '../../ui';

export function OwnWordsStep() {
  const { dispatch } = useAppStore();
  const [content, setContent] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    dispatch({
      type: 'ADD_PERSONAL_NOTE',
      note: {
        id: `own-${Date.now()}`,
        kind: 'own_words',
        content: trimmed,
      },
    });
    setSaved(true);
  };

  return (
    <Card tone="default" padding="lg">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--accent-slate)]">
          <MessageCircleIcon className="h-4 w-4" />
          <span>Своими словами</span>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
            Скажи Богу несколько слов от себя
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Поблагодари, попроси о чём-то важном или просто побудь рядом в
            открытом разговоре. Писать необязательно.
          </p>
        </div>

        <textarea
          rows={4}
          value={content}
          onChange={(e) => {
            setSaved(false);
            setContent(e.target.value);
          }}
          placeholder="Если хочется — запиши несколько мыслей или прошений здесь..."
          className="w-full resize-none rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-3 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-ochre)]"
        />

        <div className="flex items-center justify-between gap-2">
          {saved ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-ochre)]">
              <CheckIcon className="h-4 w-4" />
              Заметка сохранена
            </span>
          ) : (
            <span className="text-[11px] text-[var(--text-muted)]">
              Только на этом устройстве
            </span>
          )}
          {content.trim().length > 0 && (
            <Button variant="secondary" size="sm" onClick={handleSave}>
              Сохранить заметку
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
