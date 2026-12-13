import type { PrayerMode } from './prayer';

export type SchoolArticleCategory =
  | 'getting_started'
  | 'choosing_rhythm'
  | 'prayer_practice'
  | 'hard_times'
  | 'csl_guide';

export interface SchoolArticleSection {
  heading?: string;
  paragraphs: string[];
  quote?: {
    text: string;
    author: string;
  };
}

/** Памятка или руководство из раздела «Школа молитвы». */
export interface SchoolArticle {
  id: string;
  slug: string;
  category: SchoolArticleCategory;
  title: string;
  subtitle: string;
  readingMinutes: number;
  isFeaturedGuide?: boolean;
  sections: SchoolArticleSection[];
  relatedModes?: PrayerMode[];
}

export type MentorTipCategory =
  | 'attention'
  | 'dryness'
  | 'thoughts'
  | 'relationships'
  | 'rhythm'
  | 'body_and_honesty';

export type MentorTipAction =
  | { type: 'switch_mode'; mode: PrayerMode; label: string }
  | { type: 'enable_timer'; label: string }
  | { type: 'open_everyday_prayers'; label: string }
  | { type: 'open_commemoration'; label: string }
  | { type: 'open_reminders'; label: string };

export interface MentorTip {
  id: string;
  category: MentorTipCategory;
  title: string;
  situationTag: string;
  quote: {
    text: string;
    author: string;
  };
  advice: string;
  action?: MentorTipAction;
}

export interface PrayerLadderStep {
  id: string;
  stepNumber: number;
  title: string;
  practice: string;
  examplePrayer?: string;
  guidance: string;
}
