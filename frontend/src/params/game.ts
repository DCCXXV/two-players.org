import type { ParamMatcher } from '@sveltejs/kit';
import { GAME_CONFIGS } from '$lib/config/games';

export const match: ParamMatcher = (param) => param in GAME_CONFIGS;
