<svelte:options namespace="svg" />

<script lang="ts">
	import type { Side } from '../types';

	let {
		x1,
		y1,
		x2,
		y2,
		side,
		width = 0.1,
		opacity = 1
	}: {
		x1: number;
		y1: number;
		x2: number;
		y2: number;
		side: Side;
		width?: number;
		opacity?: number;
	} = $props();
</script>

<line
	{x1}
	{y1}
	{x2}
	{y2}
	{opacity}
	stroke-width={width}
	stroke-linecap={side === 0 ? 'square' : 'round'}
	stroke-dasharray={side === 0 ? undefined : `0.001 ${width * 2.2}`}
	class={side === 0 ? 'stroke-blue-400' : 'stroke-red-400'}
/>
