import type {
  DailyScripture,
  DailySessionPlan,
  GlossaryDictionary,
  OfferingPrompt,
  PatristicQuote,
  PrayerFlowStepType,
  PrayerItem,
  PsalmEntry,
} from '../types';
import type { SessionLaunchRequest } from '../pages/TodayPage';
import { resolveWeeklySession } from './weeklyCycles';

export type ResolvedSessionItem =
  | { kind: 'prayer'; prayer: PrayerItem }
  | { kind: 'psalm'; psalm: PsalmEntry };

export interface ResolvedPrayerSession {
  plan: DailySessionPlan;
  quote: PatristicQuote;
  offeringPrompt: OfferingPrompt;
  resolvedItems: ResolvedSessionItem[];
  scripture?: DailyScripture;
  secondaryScripture?: DailyScripture;
  steps: PrayerFlowStepType[];
  glossary: GlossaryDictionary;
}

/**
 * Единая точка сборки молитвенной сессии, использующая
 * 7-дневный цикл всех 5 режимов из weeklyCycles.ts.
 */
export function resolveDemoSession(
  request: SessionLaunchRequest,
): ResolvedPrayerSession {
  return resolveWeeklySession(request);
}
