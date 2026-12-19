import { useEffect } from 'react';
import { useBackButtonHandler } from '../services/nativeBridge';
import {
  BellOffIcon,
  BookOpenIcon,
  Button,
  Card,
  ChaliceIcon,
  ChevronRightIcon,
  ClockIcon,
  CompassIcon,
  HomeIcon,
  LayersIcon,
  MosaicBorder,
  RubricLabel,
  SlidersIcon,
  SparklesIcon,
  StoneDivider,
  TimerIcon,
  UsersIcon,
} from '../components/ui';

export type AppGuideActionTarget =
  | 'mode_selector'
  | 'timer'
  | 'today'
  | 'settings'
  | 'commemoration'
  | 'liturgy'
  | 'communion'
  | 'soul';

interface AppGuidePageProps {
  onBack: () => void;
  onNavigate: (target: AppGuideActionTarget) => void;
}

interface GuideTopic {
  id: string;
  number: string;
  icon: typeof SparklesIcon;
  title: string;
  summary: string;
  highlights: string[];
  actionLabel: string;
  actionTarget: AppGuideActionTarget;
}

const GUIDE_TOPICS: GuideTopic[] = [
  {
    id: 'modes',
    number: '1',
    icon: SparklesIcon,
    title: 'Как выбрать сегодняшнюю меру — и почему не стыдно нажать «Тяжело» или «Нет сил»',
    summary:
      'В Молитвеннике пять мер: «Первые шаги» (6–8 мин), «Живой ритм» (12–15 мин), «Глубокий ритм» (20–25 мин), а также бережные режимы «Тяжело» и «Нет сил».',
    highlights: [
      'Мера — это не оценка и не соревнование, а честный выбор по сегодняшним силам.',
      'В болезнь, усталость или скорбь нажать «Тяжело» или «Нет сил» — не слабость, а трезвость: лучше 2 минуты живым сердцем, чем отложить молитву совсем.',
      'Карточки на главном экране сами перестраиваются по времени суток: утром сверху «Утро», днём — «Часы», вечером — «Вечер».',
    ],
    actionLabel: 'Выбрать меру',
    actionTarget: 'mode_selector',
  },
  {
    id: 'timer',
    number: '2',
    icon: TimerIcon,
    title: 'Режим «По таймеру» и пауза тишины',
    summary:
      'Способ святителя Феофана Затворника: вы отводите выбранное время (5, 10, 15 или 20 минут) и молитесь не спеша, не глядя на объём текста.',
    highlights: [
      'Кнопка «По таймеру» всегда под рукой прямо на главном экране.',
      'Каждое правило начинается с короткой тишины (30 сек, 1 или 2 мин) и мягко завершается паузой.',
      'Когда время тишины выходит, звучит мягкий звон (его можно выключить) и лёгкая вибрация — можно стоять с закрытыми глазами.',
    ],
    actionLabel: 'Открыть «По таймеру»',
    actionTarget: 'timer',
  },
  {
    id: 'scripture',
    number: '3',
    icon: BookOpenIcon,
    title: 'Утреннее Евангелие, вечерний Апостол и блок «Что здесь происходит»',
    summary:
      'В суточное правило встроены подлинные церковные чтения на каждый день года, рассчитанные офлайн по вечной Пасхалии.',
    highlights: [
      'Утром открывается Евангелие дня, вечером — Апостол дня, чтобы чтения не повторялись дважды (при желании второе чтение легко открыть по ссылке внизу).',
      'Под текстом Писания и псалмов есть блок «Что здесь происходит» с живыми деталями той эпохи и «Отклик в жизнь» — короткое размышление к чтению.',
      'Если какой-то стих задел сердце — вернитесь к нему и побудьте с ним в тишине.',
    ],
    actionLabel: 'На главный экран',
    actionTarget: 'today',
  },
  {
    id: 'views_and_cycles',
    number: '4',
    icon: LayersIcon,
    title: 'Как читать «Лентой» или «По шагам» — и как сменяются молитвы',
    summary:
      'В верхней строке экрана молитвы можно выбрать удобный вид чтения: «По шагам» (экран за экраном) или «Лентой» (весь чин на одной странице). Выбранный вид запоминается навсегда.',
    highlights: [
      'Недельный цикл: с понедельника по воскресенье псалмы и молитвы святых мягко меняются, чтобы текст не приедался.',
      'Годовой круг Писания: все 698 уникальных чтений Евангелия и Апостола сменяются сами по православному календарю.',
      'Круги Причастия: 5 Евангелий о Встрече и 3 круга молитв святых сменяются после завершения правила или вручную по кнопке «Другой круг молитв».',
    ],
    actionLabel: 'Настройки чтения',
    actionTarget: 'settings',
  },
  {
    id: 'commemoration',
    number: '5',
    icon: UsersIcon,
    title: 'Помянник «О здравии» и «О упокоении»',
    summary:
      'Все имена живых и усопших хранятся только на вашем телефоне — в двух понятных списках «О здравии» и «О упокоении».',
    highlights: [
      'Два режима: «Глубоко о нескольких» (3–5 имён за раз с мягкой ежедневной сменой, без скороговорки) или «Помянуть всех» (весь список целиком).',
      'Можно быстро вписать сразу много имён подряд через кнопку «Добавить и продолжить» или через запятую.',
      'Внизу Помянника есть кнопки сохранения списка в файл и восстановления — удобно при смене телефона.',
    ],
    actionLabel: 'Открыть Помянник',
    actionTarget: 'commemoration',
  },
  {
    id: 'liturgy',
    number: '6',
    icon: CompassIcon,
    title: 'Как следить за Литургией в храме',
    summary:
      'С главного экрана и из раздела «Причастие» открывается чин Божественной литургии святителя Иоанна Златоуста с пояснениями хода службы.',
    highlights: [
      'Три режима текста: церковнославянский («ЦСЯ»), русский перевод («Рус») или два столбика рядом («Столбиками»).',
      'Подчёркнутые редкие слова открывают короткий словарь по одному нажатию.',
      'Кнопка «Где сейчас служба?» вверху позволяет мгновенно перейти к текущему возгласу священника или хора. Внутри Литургии подставляются сегодняшние Апостол и Евангелие.',
    ],
    actionLabel: 'Открыть Литургию',
    actionTarget: 'liturgy',
  },
  {
    id: 'communion',
    number: '7',
    icon: ChaliceIcon,
    title: 'Причастие, исповедь и Благодарственные молитвы',
    summary:
      'В разделе «Причастие» собрано всё для спокойной подготовки ко Встрече: «Тихая» (~10 мин) или «Глубокая» (~20 мин) подготовка, честные вопросы к исповеди и Благодарственные после Чаши.',
    highlights: [
      'Это самостоятельная, достаточная подготовка сердца — её не нужно дополнять канонами (но привычное полное правило всегда остаётся в обычных молитвословах).',
      'Черновик к исповеди хранится только на этом устройстве и очищается в один клик после Таинства.',
      'После Литургии можно в один тап перейти к сквозному благодарственному правилу.',
    ],
    actionLabel: 'Открыть «Причастие»',
    actionTarget: 'communion',
  },
  {
    id: 'accessibility',
    number: '8',
    icon: SlidersIcon,
    title: 'Шрифт, авто-тема, «Не беспокоить» и работа без интернета',
    summary:
      'Молитвенник подстраивается под глаза и время суток, не требует интернета и бережёт вашу тишину.',
    highlights: [
      'Пять размеров шрифта, включая «Очень крупный» для слабовидящих — увеличивается весь интерфейс, кнопки и Литургия.',
      'Авто-тема: днём (с 7:00 до 20:00) включается тёплый папирус, вечером (с 20:00 до 7:00) — тёмный камень при лампаде.',
      'Кнопка колокольчика вверху экрана молитвы включает режим «Не отвлекать во время молитвы», чтобы ничто не прерывало тишину.',
      'Все молитвы, полная Псалтирь (все 150 псалмов, 20 кафизм в переводе П.А. Юнгерова), раздел «С детьми», Литургия и весь Новый Завет работают полностью офлайн.',
    ],
    actionLabel: 'Открыть настройки',
    actionTarget: 'settings',
  },
  {
    id: 'psalter_and_family',
    number: '9',
    icon: BookOpenIcon,
    title: 'Полная Псалтирь (20 кафизм), Писание и молитва с детьми',
    summary:
      'В разделе «Для души» собраны все 150 псалмов (20 кафизм в переводе П.А. Юнгерова с Септуагинты), полный Новый Завет («Писание» — Евангелие и Апостол) и тёплый раздел «С детьми» (3–10 лет).',
    highlights: [
      'Во вкладке «Псалтирь» можно переключаться между подборкой «По состояниям души» и полной Псалтирью («Вся Псалтирь · 20 кафизм») с чтением отдельного псалма или кафизмы целиком.',
      'Во вкладке «Писание» открыт весь Новый Завет (четыре Евангелия, Деяния, Послания и Откровение) с книжной вёрсткой, поиском и закладкой «Продолжить чтение» — полностью офлайн.',
      'Вкладка «С детьми» предлагает три коротких сценария без скуки и принуждения: Утро (1–2 мин), Вечер со свечой и камушками за близких (3–5 мин) и Ко Причастию с детьми (3–4 мин).',
    ],
    actionLabel: 'Открыть «Для души»',
    actionTarget: 'soul',
  },
];

export function AppGuidePage({ onBack, onNavigate }: AppGuidePageProps) {
  useBackButtonHandler(true, onBack);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="papyrus-surface mx-auto flex min-h-dvh w-full max-w-lg flex-col sm:border-x sm:border-[var(--border-soft)]">
      <header className="sticky top-0 z-30 pt-safe border-b border-[var(--border-soft)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <HomeIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
            <span>Меню</span>
          </button>

          <span className="truncate font-serif text-base font-semibold text-[var(--text-primary)]">
            Путеводитель
          </span>

          <span className="w-16 shrink-0" aria-hidden="true" />
        </div>
        <MosaicBorder />
      </header>

      <main className="flex-1 space-y-5 px-4 pb-[calc(3.5rem+env(safe-area-inset-bottom))] pt-5">
        <header className="space-y-2 text-center">
          <RubricLabel>Как здесь всё устроено</RubricLabel>
          <h1 className="font-serif text-2xl font-semibold leading-snug text-[var(--text-primary)]">
            Путеводитель по Молитвеннику
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Спокойный справочник по всем разделам. В приложении нет баллов,
            серий без пропусков и экзаменов — только живая молитва в вашей мере.
          </p>
        </header>

        <Card tone="ochre" variant="stone" padding="md">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--accent-rubric)]">
              <ClockIcon className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
                Главное правило этого приложения
              </p>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                «Бог смотрит не на множество слов, но на расположение души»
                (свт. Иоанн Златоуст). Начните с малого — и не бойтесь
                подстраивать шрифт, тему и ритм под себя.
              </p>
            </div>
          </div>
        </Card>

        <StoneDivider variant="triad" />

        <div className="space-y-4">
          {GUIDE_TOPICS.map((topic) => {
            const Icon = topic.icon;
            return (
              <Card key={topic.id} tone="default" variant="stone" padding="md">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <RubricLabel>Раздел {topic.number} из {GUIDE_TOPICS.length}</RubricLabel>
                      <h2 className="font-serif text-base font-semibold leading-snug text-[var(--text-primary)]">
                        {topic.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                    {topic.summary}
                  </p>

                  <ul className="space-y-2 border-l-2 border-[var(--accent-ochre)]/45 pl-3">
                    {topic.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>

                  <div className="pt-1">
                    <Button
                      variant="secondary"
                      size="md"
                      fullWidth
                      onClick={() => onNavigate(topic.actionTarget)}
                    >
                      <span>{topic.actionLabel}</span>
                      <ChevronRightIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <Card tone="subtle" padding="md">
          <div className="flex items-start gap-3">
            <BellOffIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-slate)]" />
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Все ваши списки Помянника, черновик к исповеди и настройки
              хранятся только на вашем устройстве и никуда не передаются.
            </p>
          </div>
        </Card>

        <p className="px-2 text-center text-xs leading-relaxed text-[var(--text-muted)]">
          Если что-то забудется, к Путеводителю всегда можно вернуться внизу
          главного экрана или в Настройках.
        </p>

        <Button variant="primary" size="lg" fullWidth onClick={onBack}>
          Вернуться на главный экран
        </Button>
      </main>
    </div>
  );
}
