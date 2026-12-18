import { Card, MessageCircleIcon } from '../../ui';

export function OwnWordsStep() {
  return (
    <Card tone="default" padding="lg">
      <div className="space-y-4 py-2">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--accent-slate)]">
          <MessageCircleIcon className="h-4 w-4" />
          <span>Своими словами</span>
        </div>

        <p className="font-serif text-lg leading-relaxed text-[var(--text-primary)]">
          Скажите Богу несколько слов от себя — вслух или про себя. А если сейчас
          нечего сказать — просто предстаньте перед Ним с этим молчанием.
        </p>
      </div>
    </Card>
  );
}
