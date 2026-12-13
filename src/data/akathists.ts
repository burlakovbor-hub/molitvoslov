import type { Akathist, AkathistId } from '../types';
import { akathistGlory } from './akathistGlory';
import { akathistSavior } from './akathistSavior';

export { akathistGlory } from './akathistGlory';
export { akathistSavior } from './akathistSavior';

export const AKATHISTS: Akathist[] = [akathistGlory, akathistSavior];

export const AKATHISTS_BY_ID: Record<AkathistId, Akathist> = {
  glory_to_god_for_all: akathistGlory,
  savior_not_made_by_hands: akathistSavior,
};
