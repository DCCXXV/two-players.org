<script lang="ts">
	import type { Side } from '../types';
	import Edge from './Edge.svelte';

	let { side }: { side: Side } = $props();
</script>

<svg
	viewBox="0 0 1.2 0.5"
	class="inline-block h-[0.5em] w-[1.2em] align-[0.1em]"
	aria-hidden="true"
>
	<Edge x1={0.15} y1={0.25} x2={1.05} y2={0.25} {side} width={0.2} />
</svg>
