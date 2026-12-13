<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius } from './players';
	import type { Side } from './types';

	let { side }: { side: Side } = $props();
</script>

<svg viewBox="0 0 10 10" class="inline-block size-[1em] align-[-0.125em]" aria-hidden="true">
	<Glyph shape={SIDE_SHAPES[side]} x={5} y={5} r={shapeRadius(side, 3.6)} class={SIDE_TEXT[side]} />
</svg>
