import { useEffect, useState } from 'react';
import { NT_BOOK_META, type DailyScripture } from '../../types';
import { getReadingsForDate } from '../../data/lectionary/yearReadings';
import {
  resolveReadingsForDateAsync,
  resolveReadingsForDateSync,
} from '../../services/bibleLoader';
import { useAppStore } from '../../store';
import { formatIsoDateKey } from '../../utils/orthodoxCalendar';
import {
  Badge,
  BookOpenIcon,
  BottomSheet,
  Button,
  CalendarIcon,
  Card,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../ui';
import { DailyScriptureStep } from '../prayer/steps';
import {
  SectionGuideCard,
  SectionGuideTrigger,
} from '../guide/SectionGuideCard';

interface ChurchCalendarSheetProps {
  open: boolean;
  onClose: () => void;
}

function addDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

function parseIsoDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function ChurchCalendarSheet({
  open,
  onClose,
}: ChurchCalendarSheetProps) {
  const { state } = useAppStore();
  const { showBreathFormatting, showPastoralRemarks } = state.preferences;

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [resolvedReadings, setResolvedReadings] = useState<{
    gospel: DailyScripture;
    apostle: DailyScripture;
  }>(() => resolveReadingsForDateSync(new Date()));

  const lookup = getReadingsForDate(selectedDate);
  const { dayInfo, gospel, apostle } = lookup;
  const dateInputKey = formatIsoDateKey(selectedDate);

  useEffect(() => {
    setResolvedReadings(resolveReadingsForDateSync(selectedDate));
    let cancelled = false;
    resolveReadingsForDateAsync(selectedDate).then((next) => {
      if (!cancelled) {
        setResolvedReadings(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [dateInputKey]);

  const handleClose = () => {
    setIsReadingMode(false);
    onClose();
  };

  const rawFormattedDate = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(selectedDate);
  const formattedFullDate = rawFormattedDate
    ? rawFormattedDate.charAt(0).toUpperCase() + rawFormattedDate.slice(1)
    : rawFormattedDate;

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title="Церковный день и чтения"
      subtitle={
        isReadingMode
          ? dayInfo.liturgicalTitle
          : 'Православный календарь и суточные зачала Писания'
      }
    >
      {isReadingMode ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsReadingMode(false)}
              className="-ml-2"
            >
              <ChevronLeftIcon className="h-4 w-4" />
              К описанию дня
            </Button>
            <Badge tone="neutral">{formattedFullDate}</Badge>
          </div>

          <DailyScriptureStep
            key={dateInputKey}
            scripture={resolvedReadings.gospel}
            secondaryScripture={resolvedReadings.apostle}
            showBreathFormatting={showBreathFormatting}
            showPastoralRemarks={showPastoralRemarks}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedDate((prev) => addDays(prev, -1))}
              >
                <ChevronLeftIcon className="h-3.5 w-3.5" />
                Вчера
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedDate(new Date())}
              >
                Сегодня
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedDate((prev) => addDays(prev, 1))}
              >
                Завтра
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </Button>
            </div>

            <input
              type="date"
              aria-label="Выбрать дату"
              value={dateInputKey}
              onChange={(e) => {
                const next = parseIsoDateInput(e.target.value);
                if (next) {
                  setSelectedDate(next);
                }
              }}
              className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] outline-none focus:border-[var(--accent-ochre)]"
            />
          </div>

          <Card tone={dayInfo.feastTitle ? 'ochre' : 'default'} padding="md">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                  <CalendarIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                  <span>{formattedFullDate}</span>
                </span>

                {dayInfo.fastLabel && (
                  <Badge tone="slate">{dayInfo.fastLabel}</Badge>
                )}
              </div>

              <h2 className="font-serif text-lg font-semibold leading-snug text-[var(--text-primary)]">
                {dayInfo.liturgicalTitle}
              </h2>

              {dayInfo.feastTitle && (
                <p className="text-xs font-medium text-[var(--accent-ochre)]">
                  Праздник: {dayInfo.feastTitle}
                </p>
              )}

              {dayInfo.readingNote && (
                <p className="text-xs italic text-[var(--text-secondary)]">
                  {dayInfo.readingNote}
                </p>
              )}
            </div>
          </Card>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Чтения дня
              </p>
              <SectionGuideTrigger
                id="calendar_readings"
                label="Как устроен суточный круг Писания"
              />
            </div>

            <SectionGuideCard
              id="calendar_readings"
              title="Зачем читать Писание по суточному кругу"
              body="Каждый день Церковь предлагает небольшие отрывки из Апостола и Евангелия — «зачала», чтобы за год неспешно пройти весь Новый Завет. Перед чтением загляните в исторический контекст: он помогает увидеть живую обстановку, в которой звучали слова Христа и апостолов. Тогда знакомые строки перестают скользить мимо слуха и обращаются лично к вам."
            />

            <Card tone="subtle" padding="sm">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--accent-ochre)]">
                    Евангелие
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge tone="ochre">{gospel.zachalo}</Badge>
                    <Badge tone="neutral">{gospel.reference}</Badge>
                  </div>
                </div>
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  {NT_BOOK_META[gospel.bookId].ruTitle}
                </p>
                {gospel.title && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    {gospel.title}
                  </p>
                )}
              </div>
            </Card>

            <Card tone="subtle" padding="sm">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--accent-slate)]">
                    Апостол
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge tone="slate">{apostle.zachalo}</Badge>
                    <Badge tone="neutral">{apostle.reference}</Badge>
                  </div>
                </div>
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  {NT_BOOK_META[apostle.bookId].ruTitle}
                </p>
                {apostle.title && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    {apostle.title}
                  </p>
                )}
              </div>
            </Card>
          </div>

          <Button
            variant="ochre"
            size="lg"
            fullWidth
            onClick={() => setIsReadingMode(true)}
          >
            <BookOpenIcon className="h-4 w-4" />
            Открыть чтения этого дня
          </Button>
        </div>
      )}
    </BottomSheet>
  );
}
