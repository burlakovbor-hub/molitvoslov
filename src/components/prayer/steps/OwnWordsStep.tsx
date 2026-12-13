import { Card, MessageCircleIcon } from '../../ui';

const EXAMPLES = [
  '«Господи, я сегодня устал и тревожусь за то, что впереди — побудь со мной и дай мне тишину внутри…»',
  '«Спасибо Тебе за сегодняшнюю встречу, за свет дня и за то, что близкие живы…»',
  '«Господи, у меня сейчас нет складных слов — просто знай, что я стою перед Тобой…»',
];

export function OwnWordsStep() {
  return (
    <Card tone="default" padding="lg">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--accent-slate)]">
          <MessageCircleIcon className="h-4 w-4" />
          <span>Своими словами</span>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
            Скажи Богу своими словами — вслух или про себя
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Молитва — не письменный отчёт. Остановись на полминуты и просто
            поговори с Богом так, как говоришь с Тем, Кто тебя любит и знает без
            прикрас.
          </p>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--accent-ochre-soft)]/55 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
            Живые ориентиры, если трудно начать
          </p>
          <ul className="space-y-2">
            {EXAMPLES.map((example, idx) => (
              <li
                key={idx}
                className="font-serif text-sm italic leading-relaxed text-[var(--text-primary)]"
              >
                {example}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
