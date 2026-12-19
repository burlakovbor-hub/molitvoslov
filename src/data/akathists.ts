import type { Akathist, AkathistId } from '../types';
import { akathistGlory } from './akathistGlory';

export { akathistGlory } from './akathistGlory';

export const AKATHISTS: Akathist[] = [akathistGlory];

export const AKATHISTS_BY_ID: Record<AkathistId, Akathist> = {
  glory_to_god_for_all: akathistGlory,
};
