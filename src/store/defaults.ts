import type {
  AppState,
  CommemorationCategory,
  PrayerMode,
  PrayerModeMeta,
} from '../types';

export const APP_STATE_VERSION = 5;
export const STORAGE_KEY = 'molitvoslov_app_state_v1';

export const PRAYER_MODE_META: Record<PrayerMode, PrayerModeMeta> = {
  no_strength: {
    id: 'no_strength',
    label: 'Нет сил',
    shortDescription: 'Бережный минимум при болезни, выгорании и аврале',
    whenToChoose:
      'Когда тело или душа истощены, но хочется остаться перед Богом хотя бы на пару минут.',
    durationMinutes: { min: 2, max: 3 },
    includesHours: false,
    includesScripture: false,
    includesIntercession: true,
    intercessionCardRange: { min: 1, max: 3 },
    defaultOpeningSilenceSec: 30,
    defaultClosingSilenceSec: 30,
    supportsCrisisOffering: true,
  },
  hard_times: {
    id: 'hard_times',
    label: 'Тяжело',
    shortDescription: 'Кризисный режим: псалмы утешения, молитвы Ионы и Аввакума',
    whenToChoose:
      'Когда на душе скорбь, тревога, боль, растерянность или внутренний тупик.',
    durationMinutes: { min: 5, max: 10 },
    includesHours: false,
    includesScripture: true,
    includesIntercession: true,
    intercessionCardRange: { min: 2, max: 4 },
    defaultOpeningSilenceSec: 60,
    defaultClosingSilenceSec: 30,
    supportsCrisisOffering: true,
  },
  first_steps: {
    id: 'first_steps',
    label: 'Первые шаги',
    shortDescription: 'Короткий псалом или библейская песнь, «Отче наш» и Писание дня',
    whenToChoose:
      'Чтобы выстроить спокойную ежедневную привычку без спешки и перегрузки.',
    durationMinutes: { min: 6, max: 8 },
    includesHours: false,
    includesScripture: true,
    includesIntercession: true,
    intercessionCardRange: { min: 3, max: 4 },
    defaultOpeningSilenceSec: 60,
    defaultClosingSilenceSec: 30,
    supportsCrisisOffering: false,
  },
  living_rhythm: {
    id: 'living_rhythm',
    label: 'Живой ритм',
    shortDescription: 'Псалом, библейская молитва, 2–3 молитвы святых, Писание и Часы',
    whenToChoose:
      'Устойчивый библейский ритм на 7 дней — по объёму равен привычному утреннему и вечернему правилу.',
    durationMinutes: { min: 12, max: 15 },
    includesHours: true,
    includesScripture: true,
    includesIntercession: true,
    intercessionCardRange: { min: 3, max: 5 },
    defaultOpeningSilenceSec: 60,
    defaultClosingSilenceSec: 30,
    supportsCrisisOffering: false,
  },
  deep_rhythm: {
    id: 'deep_rhythm',
    label: 'Глубокий ритм',
    shortDescription:
      'Два псалма, библейская молитва, Символ веры / Ин. 17, 3–4 молитвы святых, Евангелие и Апостол',
    whenToChoose:
      'Когда есть время, тишина и внутренний простор для глубокой библейской молитвы.',
    durationMinutes: { min: 20, max: 25 },
    includesHours: true,
    includesScripture: true,
    includesIntercession: true,
    intercessionCardRange: { min: 4, max: 5 },
    defaultOpeningSilenceSec: 60,
    defaultClosingSilenceSec: 30,
    supportsCrisisOffering: false,
  },
};

export const COMMEMORATION_CATEGORY_LABELS: Record<CommemorationCategory, string> = {
  loved_ones: 'Близкие',
  sick: 'Болящие',
  departed: 'Усопшие',
  offenders: 'Обидевшие',
  church: 'Церковь и духовники',
};

export const DEFAULT_APP_STATE: AppState = {
  version: APP_STATE_VERSION,
  preferences: {
    prayerMode: 'first_steps',
    readingStyle: 'by_rule',
    prayerViewMode: 'steps',
    timerConfig: {
      targetMinutes: 10,
      gentleBellOnEnd: true,
      showRemainingTime: true,
      allowFinishCurrentPrayer: true,
    },
    openingSilenceSec: 60,
    closingSilenceSec: 30,
    silenceBellEnabled: true,
    dndDuringPrayer: false,
    showPastoralRemarks: true,
    showBreathFormatting: true,
    fontSize: 'md',
    theme: 'warm_light',
    liturgicalContextOverride: 'auto',
    communionPrepLevel: 'quiet_encounter',
    hasCompletedOnboarding: false,
    guideSeen: false,
    reminders: {
      enabled: false,
      morning: { enabled: true, time: '07:30' },
      hour3: { enabled: false, time: '09:00' },
      hour6: { enabled: true, time: '12:00' },
      hour9: { enabled: false, time: '15:00' },
      evening: { enabled: true, time: '22:00' },
    },
  },
  commemorations: [],
  commemorationSettings: {
    commemorationMode: 'focused',
    cardsPerSession: 4,
    includePinnedFirst: true,
    enabledCategories: ['loved_ones', 'sick', 'departed', 'offenders', 'church'],
  },
  confessionDraft: {
    items: [],
    freeNotes: '',
    updatedAt: null,
  },
  favoritePsalmIds: [],
  favoritePrayerIds: [],
  favoriteEverydayPrayerIds: [],
  akathistPositions: {},
  completedLadderStepIds: [],
};
