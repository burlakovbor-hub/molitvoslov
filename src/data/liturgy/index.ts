import type { LiturgyPart, LiturgySection } from '../../types';
import { LITURGY_CATECHUMENS_SECTIONS } from './liturgyCatechumens';
import { LITURGY_FAITHFUL_SECTIONS } from './liturgyFaithful';

export { LITURGY_CATECHUMENS_SECTIONS } from './liturgyCatechumens';
export { LITURGY_FAITHFUL_SECTIONS } from './liturgyFaithful';
export { LITURGY_GLOSSARY, LITURGY_GLOSSARY_BY_ID } from './liturgyGlossary';

export const ALL_LITURGY_SECTIONS: LiturgySection[] =
  LITURGY_CATECHUMENS_SECTIONS.concat(LITURGY_FAITHFUL_SECTIONS);

export const LITURGY_PART_META: Record<
  LiturgyPart,
  { title: string; subtitle: string }
> = {
  proskomedia: {
    title: 'Проскомидия',
    subtitle: 'Приготовление даров до начала службы',
  },
  catechumens: {
    title: 'Литургия оглашенных',
    subtitle: 'Собрание общины, вход и Литургия Слова',
  },
  faithful: {
    title: 'Литургия верных',
    subtitle: 'Принесение даров, Анафора, Причащение и Отпуст',
  },
};
