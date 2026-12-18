export interface FullPsalterVerse {
  n: number;
  text: string;
}

export interface FullPsalterPsalm {
  numberLxx: number;
  numberMasoretic?: number | string;
  kathisma: number;
  slava: 1 | 2 | 3;
  title?: string;
  firstLine: string;
  verses: FullPsalterVerse[];
}

export interface FullPsalterSlava {
  number: 1 | 2 | 3;
  psalms: number[];
  verseRange?: {
    psalm: number;
    fromVerse: number;
    toVerse: number;
  };
}

export interface FullPsalterKathisma {
  number: number;
  title: string;
  psalmRange: string;
  slavas: FullPsalterSlava[];
}

export interface FullPsalterData {
  translation: string;
  copyrightStatus: string;
  kathismas: FullPsalterKathisma[];
  psalms: FullPsalterPsalm[];
}

export interface PsalterBookmark {
  mode: 'psalm' | 'kathisma';
  kathisma: number;
  psalmNumber: number;
  updatedAt: string;
}
