import type { GlyphShape } from '$lib/components/ui/Glyph.svelte';
import type { Side } from './types';

export const SIDE_SHAPES: [GlyphShape, GlyphShape] = ['circle', 'star'];
export const SIDE_TEXT = ['text-blue-400', 'text-red-400'];
export const SIDE_STROKE = ['stroke-blue-400', 'stroke-red-400'];
export const SIDE_FILL = ['fill-blue-400', 'fill-red-400'];

export const shapeRadius = (side: Side, r: number) => (side === 0 ? r : r * 1.25);

export function sideOf(value: string, symbols: [string, string]): Side | null {
	const index = symbols.indexOf(value);
	return index === 0 || index === 1 ? index : null;
}
