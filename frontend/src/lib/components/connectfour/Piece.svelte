<script lang="ts">
	import Glyph from '$lib/components/ui/Glyph.svelte';

	let {
		value,
		ghost = false,
		winning = false
	}: {
		value: 'R' | 'B';
		ghost?: boolean;
		winning?: boolean;
	} = $props();

	let shape = $derived(value === 'R' ? ('circle' as const) : ('star' as const));
	let r = $derived(value === 'R' ? 34 : 39);
</script>

<svg
	viewBox="0 0 100 100"
	class="h-full w-full {value === 'R' ? 'text-blue-400' : 'text-red-400'}"
	aria-hidden="true"
>
	{#if winning}
		<Glyph
			{shape}
			x={50}
			y={50}
			{r}
			gap={8}
			outlineWidth={3.5}
			outline="solid"
			class="text-zinc-200"
		/>
	{/if}
	<Glyph {shape} x={50} y={50} {r} {ghost} />
</svg>
