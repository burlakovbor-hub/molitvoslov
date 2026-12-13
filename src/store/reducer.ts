import type {
  AkathistId,
  AppState,
  CommemorationCategory,
  CommemorationRotationSettings,
  ConfessionDraftItem,
  Language,
  PersonalNote,
  PersonalNoteKind,
  PrayerMode,
  ReadingStyle,
  ReminderPreferences,
  ReminderSlotId,
  ReminderSlotSetting,
  TimerPrayerConfig,
  UserPreferences,
} from '../types';
import { DEFAULT_APP_STATE, PRAYER_MODE_META } from './defaults';

export type AppAction =
  | { type: 'SET_LANGUAGE'; language: Language }
  | { type: 'TOGGLE_LANGUAGE' }
  | { type: 'SET_PRAYER_MODE'; mode: PrayerMode; syncSilenceDefaults?: boolean }
  | { type: 'SET_READING_STYLE'; style: ReadingStyle }
  | { type: 'UPDATE_TIMER_CONFIG'; patch: Partial<TimerPrayerConfig> }
  | { type: 'UPDATE_PREFERENCES'; patch: Partial<UserPreferences> }
  | {
      type: 'ADD_COMMEMORATION';
      card: {
        id: string;
        name: string;
        category: CommemorationCategory;
        note?: string;
        pinned?: boolean;
      };
    }
  | {
      type: 'UPDATE_COMMEMORATION';
      id: string;
      patch: Partial<{
        name: string;
        category: CommemorationCategory;
        note: string;
        pinned: boolean;
        isArchived: boolean;
      }>;
    }
  | { type: 'REMOVE_COMMEMORATION'; id: string }
  | { type: 'MARK_COMMEMORATIONS_PRAYED'; ids: string[]; prayedAt?: string }
  | {
      type: 'UPDATE_COMMEMORATION_SETTINGS';
      patch: Partial<CommemorationRotationSettings>;
    }
  | {
      type: 'ADD_CONFESSION_DRAFT_ITEM';
      item: { id: string; text: string; questionId?: string };
    }
  | { type: 'REMOVE_CONFESSION_DRAFT_ITEM'; id: string }
  | { type: 'SET_CONFESSION_FREE_NOTES'; freeNotes: string }
  | { type: 'CLEAR_CONFESSION_DRAFT' }
  | {
      type: 'ADD_PERSONAL_NOTE';
      note: {
        id: string;
        kind: PersonalNoteKind;
        content: string;
        stateTags?: string[];
        scriptureRef?: string;
      };
    }
  | { type: 'UPDATE_PERSONAL_NOTE'; id: string; content: string }
  | { type: 'REMOVE_PERSONAL_NOTE'; id: string }
  | { type: 'TOGGLE_FAVORITE_PSALM'; psalmId: string }
  | { type: 'TOGGLE_FAVORITE_EVERYDAY_PRAYER'; prayerId: string }
  | { type: 'SET_AKATHIST_POSITION'; akathistId: AkathistId; sectionIndex: number }
  | { type: 'TOGGLE_COMMUNION_CHECKED_ITEM'; itemId: string }
  | { type: 'RESET_COMMUNION_CHECKED_ITEMS' }
  | { type: 'NEXT_COMMUNION_CIRCLE'; totalCircles?: number }
  | { type: 'SET_COMMUNION_CIRCLE'; index: number; totalCircles?: number }
  | { type: 'TOGGLE_COMMUNION_CANON' }
  | { type: 'MARK_COMMEMORATION_ANSWERED'; id: string; gratitudeNote?: string }
  | { type: 'CLEAR_COMMEMORATION_ANSWERED'; id: string }
  | { type: 'UPDATE_REMINDERS'; patch: Partial<ReminderPreferences> }
  | {
      type: 'UPDATE_REMINDER_SLOT';
      slot: ReminderSlotId;
      patch: Partial<ReminderSlotSetting>;
    }
  | { type: 'TOGGLE_LADDER_STEP'; stepId: string }
  | { type: 'RESTORE_APP_STATE'; state: AppState }
  | { type: 'RESET_ALL_LOCAL_DATA' };

function toggleId(list: string[], targetId: string): string[] {
  return list.includes(targetId)
    ? list.filter((id) => id !== targetId)
    : [...list, targetId];
}

export function appReducer(state: AppState, action: AppAction): AppState {
  const now = new Date().toISOString();

  switch (action.type) {
    case 'SET_LANGUAGE':
      return {
        ...state,
        preferences: { ...state.preferences, language: action.language },
      };

    case 'TOGGLE_LANGUAGE':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          language: state.preferences.language === 'ru' ? 'csl' : 'ru',
        },
      };

    case 'SET_PRAYER_MODE': {
      const meta = PRAYER_MODE_META[action.mode];
      return {
        ...state,
        preferences: {
          ...state.preferences,
          prayerMode: action.mode,
          ...(action.syncSilenceDefaults
            ? {
                openingSilenceSec: meta.defaultOpeningSilenceSec,
                closingSilenceSec: meta.defaultClosingSilenceSec,
              }
            : {}),
        },
      };
    }

    case 'SET_READING_STYLE':
      return {
        ...state,
        preferences: { ...state.preferences, readingStyle: action.style },
      };

    case 'UPDATE_TIMER_CONFIG':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          timerConfig: { ...state.preferences.timerConfig, ...action.patch },
        },
      };

    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        preferences: { ...state.preferences, ...action.patch },
      };

    case 'ADD_COMMEMORATION':
      return {
        ...state,
        commemorations: [
          ...state.commemorations,
          {
            id: action.card.id,
            name: action.card.name,
            category: action.card.category,
            note: action.card.note,
            pinned: action.card.pinned ?? false,
            isArchived: false,
            createdAt: now,
            lastPrayedAt: null,
            prayedCount: 0,
          },
        ],
      };

    case 'UPDATE_COMMEMORATION':
      return {
        ...state,
        commemorations: state.commemorations.map((card) =>
          card.id === action.id ? { ...card, ...action.patch } : card,
        ),
      };

    case 'REMOVE_COMMEMORATION':
      return {
        ...state,
        commemorations: state.commemorations.filter((c) => c.id !== action.id),
      };

    case 'MARK_COMMEMORATIONS_PRAYED': {
      const idSet = new Set(action.ids);
      const prayedAt = action.prayedAt ?? now;
      return {
        ...state,
        commemorations: state.commemorations.map((card) =>
          idSet.has(card.id)
            ? { ...card, lastPrayedAt: prayedAt, prayedCount: card.prayedCount + 1 }
            : card,
        ),
      };
    }

    case 'UPDATE_COMMEMORATION_SETTINGS':
      return {
        ...state,
        commemorationSettings: {
          ...state.commemorationSettings,
          ...action.patch,
        },
      };

    case 'ADD_CONFESSION_DRAFT_ITEM': {
      const nextItem: ConfessionDraftItem = {
        id: action.item.id,
        text: action.item.text,
        questionId: action.item.questionId,
        createdAt: now,
      };
      return {
        ...state,
        confessionDraft: {
          ...state.confessionDraft,
          items: [...state.confessionDraft.items, nextItem],
          updatedAt: now,
        },
      };
    }

    case 'REMOVE_CONFESSION_DRAFT_ITEM':
      return {
        ...state,
        confessionDraft: {
          ...state.confessionDraft,
          items: state.confessionDraft.items.filter((i) => i.id !== action.id),
          updatedAt: now,
        },
      };

    case 'SET_CONFESSION_FREE_NOTES':
      return {
        ...state,
        confessionDraft: {
          ...state.confessionDraft,
          freeNotes: action.freeNotes,
          updatedAt: now,
        },
      };

    case 'CLEAR_CONFESSION_DRAFT':
      return {
        ...state,
        confessionDraft: {
          items: [],
          freeNotes: '',
          updatedAt: null,
        },
      };

    case 'ADD_PERSONAL_NOTE': {
      const nextNote: PersonalNote = {
        id: action.note.id,
        kind: action.note.kind,
        content: action.note.content,
        stateTags: action.note.stateTags,
        scriptureRef: action.note.scriptureRef,
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...state,
        notes: [nextNote, ...state.notes],
      };
    }

    case 'UPDATE_PERSONAL_NOTE':
      return {
        ...state,
        notes: state.notes.map((n) =>
          n.id === action.id ? { ...n, content: action.content, updatedAt: now } : n,
        ),
      };

    case 'REMOVE_PERSONAL_NOTE':
      return {
        ...state,
        notes: state.notes.filter((n) => n.id !== action.id),
      };

    case 'TOGGLE_FAVORITE_PSALM':
      return {
        ...state,
        favoritePsalmIds: toggleId(state.favoritePsalmIds, action.psalmId),
      };

    case 'TOGGLE_FAVORITE_EVERYDAY_PRAYER':
      return {
        ...state,
        favoriteEverydayPrayerIds: toggleId(
          state.favoriteEverydayPrayerIds,
          action.prayerId,
        ),
      };

    case 'SET_AKATHIST_POSITION':
      return {
        ...state,
        akathistPositions: {
          ...state.akathistPositions,
          [action.akathistId]: Math.max(0, action.sectionIndex),
        },
      };

    case 'TOGGLE_COMMUNION_CHECKED_ITEM':
      return {
        ...state,
        communionCheckedItemIds: toggleId(
          state.communionCheckedItemIds,
          action.itemId,
        ),
      };

    case 'RESET_COMMUNION_CHECKED_ITEMS':
      return {
        ...state,
        communionCheckedItemIds: [],
      };

    case 'NEXT_COMMUNION_CIRCLE': {
      const total = Math.max(1, action.totalCircles ?? 3);
      return {
        ...state,
        communionPrayerCircleIndex:
          (state.communionPrayerCircleIndex + 1) % total,
      };
    }

    case 'SET_COMMUNION_CIRCLE': {
      const total = Math.max(1, action.totalCircles ?? 3);
      const normalized = ((Math.trunc(action.index) % total) + total) % total;
      return {
        ...state,
        communionPrayerCircleIndex: normalized,
      };
    }

    case 'TOGGLE_COMMUNION_CANON':
      return {
        ...state,
        communionCanonOffset: (state.communionCanonOffset + 1) % 2,
      };

    case 'MARK_COMMEMORATION_ANSWERED':
      return {
        ...state,
        commemorations: state.commemorations.map((card) =>
          card.id === action.id
            ? {
                ...card,
                answeredAt: now,
                gratitudeNote: action.gratitudeNote?.trim() || card.gratitudeNote,
              }
            : card,
        ),
      };

    case 'CLEAR_COMMEMORATION_ANSWERED':
      return {
        ...state,
        commemorations: state.commemorations.map((card) =>
          card.id === action.id
            ? { ...card, answeredAt: null, gratitudeNote: undefined }
            : card,
        ),
      };

    case 'UPDATE_REMINDERS':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          reminders: {
            ...state.preferences.reminders,
            ...action.patch,
          },
        },
      };

    case 'UPDATE_REMINDER_SLOT':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          reminders: {
            ...state.preferences.reminders,
            [action.slot]: {
              ...state.preferences.reminders[action.slot],
              ...action.patch,
            },
          },
        },
      };

    case 'TOGGLE_LADDER_STEP':
      return {
        ...state,
        completedLadderStepIds: toggleId(
          state.completedLadderStepIds,
          action.stepId,
        ),
      };

    case 'RESTORE_APP_STATE':
      return action.state;

    case 'RESET_ALL_LOCAL_DATA':
      return DEFAULT_APP_STATE;

    default:
      return state;
  }
}
