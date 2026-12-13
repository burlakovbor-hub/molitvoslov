import type { GlossaryEntry } from '../../types';
import { Badge, BottomSheet, Button, Card } from '../ui';

interface GlossaryEntrySheetProps {
  entry: GlossaryEntry | null;
  onClose: () => void;
}

export function GlossaryEntrySheet({ entry, onClose }: GlossaryEntrySheetProps) {
  return (
    <BottomSheet
      open={entry !== null}
      onClose={onClose}
      title={entry?.cslWord ?? ''}
      subtitle="Словарь церковнославянских слов"
    >
      {entry && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Badge tone="ochre">Значение</Badge>
            <p className="font-serif text-lg leading-relaxed text-[var(--text-primary)]">
              {entry.ruMeaning}
            </p>
          </div>

          {entry.falseFriendNote && (
            <Card tone="subtle" padding="md">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Обрати внимание
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {entry.falseFriendNote}
              </p>
            </Card>
          )}

          {entry.example && (
            <div className="space-y-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-3.5">
              <p className="font-serif text-sm text-[var(--text-primary)]">
                {entry.example.csl}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {entry.example.ru}
              </p>
            </div>
          )}

          <Button variant="secondary" fullWidth onClick={onClose}>
            Закрыть
          </Button>
        </div>
      )}
    </BottomSheet>
  );
}
