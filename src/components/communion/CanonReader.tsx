import { useState } from 'react';
import type { CanonOde, CommunionCanon, GlossaryEntry, Language } from '../../types';
import { GLOSSARY } from '../../data/glossary';
import {
  Badge,
  Button,
  Card,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../ui';
import {
  BreathTextRenderer,
  PastoralRemarkCallout,
} from '../prayer/BreathTextRenderer';

interface CanonReaderProps {
  canon: CommunionCanon;
  language: Language;
  showBreathFormatting: boolean;
  showPastoralRemarks: boolean;
  highlightCslGlossaryWords: boolean;
  isChecked: boolean;
  onToggleChecked: () => void;
  onBack: () => void;
  onSelectGlossaryEntry: (entry: GlossaryEntry) => void;
}

type CanonSectionPart =
  | {
      key: string;
      shortLabel: string;
      kind: 'ode';
      ode: CanonOde;
    }
  | {
      key: string;
      shortLabel: string;
      kind: 'kontakion_ikos';
    }
  | {
      key: string;
      shortLabel: string;
      kind: 'closing_prayer';
    };

function buildCanonParts(canon: CommunionCanon): CanonSectionPart[] {
  const parts: CanonSectionPart[] = [];
  for (const ode of canon.odes) {
    parts.push({
      key: `ode-${ode.odeNumber}`,
      shortLabel: `Песнь ${ode.odeNumber}`,
      kind: 'ode',
      ode,
    });
    if (ode.odeNumber === 6) {
      parts.push({
        key: 'kontakion-ikos',
        shortLabel: 'Кондак и икос',
        kind: 'kontakion_ikos',
      });
    }
  }
  if (canon.closingPrayer) {
    parts.push({
      key: 'closing-prayer',
      shortLabel: 'Молитва',
      kind: 'closing_prayer',
    });
  }
  return parts;
}

export function CanonReader({
  canon,
  language,
  showBreathFormatting,
  showPastoralRemarks,
  highlightCslGlossaryWords,
  isChecked,
  onToggleChecked,
  onBack,
  onSelectGlossaryEntry,
}: CanonReaderProps) {
  const parts = buildCanonParts(canon);
  const [partIndex, setPartIndex] = useState(0);

  const safeIndex = Math.min(Math.max(0, partIndex), parts.length - 1);
  const activePart = parts[safeIndex];
  const isLastPart = safeIndex === parts.length - 1;

  const goToPart = (nextIndex: number) => {
    setPartIndex(nextIndex);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
          <ChevronLeftIcon className="h-4 w-4" />
          К правилу подготовки
        </Button>

        <Button
          variant={isChecked ? 'ochre' : 'secondary'}
          size="sm"
          onClick={onToggleChecked}
        >
          <CheckIcon className="h-3.5 w-3.5" />
          {isChecked ? 'Прочитано' : 'Отметить'}
        </Button>
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="ochre">{canon.toneLabel[language]}</Badge>
          <span className="text-xs text-[var(--text-muted)]">
            ~{canon.estimatedMinutes} мин · Часть {safeIndex + 1} из {parts.length}
          </span>
        </div>
        <h1 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
          {canon.title[language]}
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          {canon.authorOrOrigin}
        </p>
      </div>

      <div
        aria-label="Навигация по песням канона"
        className="flex gap-1.5 overflow-x-auto pb-1"
      >
        {parts.map((part, idx) => {
          const active = idx === safeIndex;
          return (
            <button
              key={part.key}
              type="button"
              onClick={() => goToPart(idx)}
              className={[
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                active
                  ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
              ].join(' ')}
            >
              {part.shortLabel}
            </button>
          );
        })}
      </div>

      {showPastoralRemarks && canon.introRemark && safeIndex === 0 && (
        <PastoralRemarkCallout remark={canon.introRemark} />
      )}

      <Card tone="default" padding="lg">
        {activePart.kind === 'ode' && (
          <div className="space-y-5">
            <h2 className="font-serif text-lg font-semibold text-[var(--accent-ochre)]">
              {activePart.ode.heading[language]}
            </h2>

            <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5">
              <BreathTextRenderer
                stanzas={[activePart.ode.irmos]}
                language={language}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
                highlightCslGlossaryWords={highlightCslGlossaryWords}
                glossary={GLOSSARY}
                onSelectGlossaryEntry={onSelectGlossaryEntry}
              />
            </div>

            <div className="space-y-4">
              {activePart.ode.troparia.map((troparion, idx) => (
                <div key={troparion.id ?? idx} className="space-y-2">
                  {idx < 2 && (
                    <p className="font-serif text-xs font-medium italic text-[var(--accent-ochre)]">
                      {activePart.ode.refrain[language]}
                    </p>
                  )}
                  <BreathTextRenderer
                    stanzas={[troparion]}
                    language={language}
                    showBreathFormatting={showBreathFormatting}
                    showPastoralRemarks={showPastoralRemarks}
                    highlightCslGlossaryWords={highlightCslGlossaryWords}
                    glossary={GLOSSARY}
                    onSelectGlossaryEntry={onSelectGlossaryEntry}
                  />
                </div>
              ))}
            </div>

            {activePart.ode.afterOde && (
              <div className="space-y-2.5 border-t border-[var(--border-soft)] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-ochre)]">
                  {activePart.ode.afterOde.heading[language]}
                </p>
                <BreathTextRenderer
                  stanzas={activePart.ode.afterOde.stanzas}
                  language={language}
                  showBreathFormatting={showBreathFormatting}
                  showPastoralRemarks={showPastoralRemarks}
                  highlightCslGlossaryWords={highlightCslGlossaryWords}
                  glossary={GLOSSARY}
                  onSelectGlossaryEntry={onSelectGlossaryEntry}
                />
              </div>
            )}
          </div>
        )}

        {activePart.kind === 'kontakion_ikos' && (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <h2 className="font-serif text-lg font-semibold text-[var(--accent-ochre)]">
                {language === 'ru' ? 'Кондак' : 'Конда́к'}
              </h2>
              <BreathTextRenderer
                stanzas={[canon.kontakion]}
                language={language}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
                highlightCslGlossaryWords={highlightCslGlossaryWords}
                glossary={GLOSSARY}
                onSelectGlossaryEntry={onSelectGlossaryEntry}
              />
            </div>

            <div className="space-y-2.5 border-t border-[var(--border-soft)] pt-4">
              <h2 className="font-serif text-lg font-semibold text-[var(--accent-ochre)]">
                {language === 'ru' ? 'Икос' : 'И́кос'}
              </h2>
              <BreathTextRenderer
                stanzas={[canon.ikos]}
                language={language}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
                highlightCslGlossaryWords={highlightCslGlossaryWords}
                glossary={GLOSSARY}
                onSelectGlossaryEntry={onSelectGlossaryEntry}
              />
            </div>
          </div>
        )}

        {activePart.kind === 'closing_prayer' && canon.closingPrayer && (
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-semibold text-[var(--accent-ochre)]">
              {language === 'ru'
                ? 'Заключительная молитва после канона'
                : 'Моли́тва по кано́не'}
            </h2>
            <BreathTextRenderer
              stanzas={[canon.closingPrayer]}
              language={language}
              showBreathFormatting={showBreathFormatting}
              showPastoralRemarks={showPastoralRemarks}
              highlightCslGlossaryWords={highlightCslGlossaryWords}
              glossary={GLOSSARY}
              onSelectGlossaryEntry={onSelectGlossaryEntry}
            />
          </div>
        )}
      </Card>

      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="md"
          disabled={safeIndex === 0}
          onClick={() => goToPart(safeIndex - 1)}
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Назад
        </Button>

        {!isLastPart ? (
          <Button
            variant="ochre"
            size="md"
            fullWidth
            onClick={() => goToPart(safeIndex + 1)}
          >
            <span>Дальше · {parts[safeIndex + 1].shortLabel}</span>
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            variant="ochre"
            size="md"
            fullWidth
            onClick={() => {
              if (!isChecked) {
                onToggleChecked();
              }
              onBack();
            }}
          >
            <CheckIcon className="h-4 w-4" />
            <span>{isChecked ? 'Вернуться к правилу' : 'Завершить и отметить'}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
