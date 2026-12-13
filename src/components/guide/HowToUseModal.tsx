import { BottomSheet, Button, Card } from '../ui';

interface HowToUseModalProps {
  open: boolean;
  onClose: () => void;
}

export function HowToUseModal({ open, onClose }: HowToUseModalProps) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Как пользоваться молитвословом"
      subtitle="Краткая памятка о мере, тишине и живом ритме"
    >
      <div className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
        <Card tone="ochre" padding="md">
          <p className="font-serif text-base font-medium text-[var(--text-primary)]">
            Пять режимов — это мера по силам, а не уровни сложности
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            В приложении нет баллов, «стриков» и штрафов за пропуски. Перейти с
            «Глубокого ритма» на «Первые шаги», «Тяжело» или «Нет сил» — не шаг
            назад, а честность перед Богом и забота о душе.
          </p>
        </Card>

        <section className="space-y-1.5">
          <h3 className="font-serif text-base font-semibold text-[var(--text-primary)]">
            Когда что выбирать
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li>
              <strong className="text-[var(--text-primary)]">Первые шаги / Живой / Глубокий ритм</strong>{' '}
              — для спокойного ежедневного течения жизни, в зависимости от времени
              и внутреннего простора.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Тяжело</strong> — когда накрывает скорбь, тревога, бессилие или внутренний тупик: особый подбор утешительных псалмов и честный разговор с Богом.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Нет сил</strong> — 2–3 минуты при болезни, выгорании или аврале, чтобы не терять нить присутствия Божия.
            </li>
          </ul>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-serif text-base font-semibold text-[var(--text-primary)]">
            Два способа чтения: по правилу и по таймеру
          </h3>
          <p className="text-xs sm:text-sm">
            По умолчанию вы идёте по структуре правила. В настройках можно включить
            режим <strong className="text-[var(--text-primary)]">«По таймеру»</strong>{' '}
            (метод свт. Феофана Затворника): выбрать, например, 10 минут и читать
            неспешно столько, сколько вмещается в это время без гонки дочитать до конца.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-serif text-base font-semibold text-[var(--text-primary)]">
            Русский и ЦСЯ в один тап
          </h3>
          <p className="text-xs sm:text-sm">
            Кнопка <strong className="text-[var(--text-primary)]">Рус / ЦСЯ</strong> в
            верхней шапке мгновенно переключает язык молитв. На церковнославянском
            расставлены ударения и доступны подсказки по сложным словам.
          </p>
        </section>

        <div className="pt-1">
          <Button variant="primary" fullWidth onClick={onClose}>
            Понятно, вернуться
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
