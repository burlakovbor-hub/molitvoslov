export type AmvrosyTopic = 'simplicity' | 'people' | 'trials' | 'prayer';

export interface AmvrosySaying {
  id: string;
  topic: AmvrosyTopic;
  text: string;
  source?: string;
}

export const AMVROSY_TOPIC_ORDER: AmvrosyTopic[] = [
  'simplicity',
  'people',
  'trials',
  'prayer',
];

export const AMVROSY_TOPIC_LABELS: Record<AmvrosyTopic, string> = {
  simplicity: 'Простота и доверие',
  people: 'Люди и мир в сердце',
  trials: 'В скорби и усталости',
  prayer: 'О молитве и жизни с Богом',
};

/**
 * Подлинные изречения и краткие присловия преподобного Амвросия Оптинского (1812–1891).
 * Источники (общественное достояние): Собрание писем прп. Амвросия Оптинского,
 * Житие старца Амвросия (архим. Агапит Беловидов, 1900), воспоминания духовных чад.
 */
export const AMVROSY_SAYINGS: AmvrosySaying[] = [
  {
    id: 'amv-1',
    topic: 'simplicity',
    text: 'Где просто, там ангелов со сто; а где мудрено, там ни одного.',
  },
  {
    id: 'amv-2',
    topic: 'simplicity',
    text: 'Жить — не тужить, никого не осуждать, никому не досаждать, и всем моё почтение.',
  },
  {
    id: 'amv-3',
    topic: 'simplicity',
    text: 'Отчего человек бывает плох? Оттого, что забывает, что над ним Бог.',
  },
  {
    id: 'amv-4',
    topic: 'simplicity',
    text: 'Надо жить нелицемерно и вести себя примерно; тогда дело наше будет верно, а иначе выйдет скверно.',
  },
  {
    id: 'amv-6',
    topic: 'simplicity',
    text: 'Жить на земле надо так, как колесо вертится: чуть только одной точкой касается земли, а остальным непременно стремится вверх.',
  },
  {
    id: 'amv-13',
    topic: 'people',
    text: 'Кто уступает, тот больше приобретает.',
  },
  {
    id: 'amv-26',
    topic: 'trials',
    text: 'Скука — унынию внука, а лени — дочь; чтобы отогнать её, в деле потрудись, в молитве не ленись.',
  },
];

/**
 * Возвращает стабильное «Слово дня» по локальной дате (меняется каждый день).
 */
export function getDailyAmvrosyIndex(date: Date = new Date()): number {
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return ((dayNumber % AMVROSY_SAYINGS.length) + AMVROSY_SAYINGS.length) % AMVROSY_SAYINGS.length;
}
