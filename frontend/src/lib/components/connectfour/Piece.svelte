<script lang="ts">
	let {
		value,
		ghost = false,
		winning = false
	}: {
		value: 'R' | 'B';
		ghost?: boolean;
		winning?: boolean;
	} = $props();

	const STAR =
		'50,11 60.3,38.8 89.9,40 66.6,58.4 74.7,87 50,70.5 25.3,87 33.4,58.4 10.1,40 39.7,38.8';
</script>

<svg
	viewBox="0 0 100 100"
	class="h-full w-full {value === 'R' ? 'text-blue-400' : 'text-red-400'}"
	aria-hidden="true"
>
	{#if winning}
		<circle cx="50" cy="50" r="47" fill="none" class="stroke-zinc-200" stroke-width="3" />
	{/if}
	{#if value === 'R'}
		<circle
			cx="50"
			cy="50"
			r="34"
			fill={ghost ? 'none' : 'currentColor'}
			stroke={ghost ? 'currentColor' : 'none'}
			stroke-width="4"
			stroke-dasharray={ghost ? '8 6' : undefined}
			opacity={ghost ? 0.7 : 1}
		/>
	{:else}
		<polygon
			points={STAR}
			fill={ghost ? 'none' : 'currentColor'}
			stroke={ghost ? 'currentColor' : 'none'}
			stroke-width="4"
			stroke-linejoin="round"
			stroke-dasharray={ghost ? '8 6' : undefined}
			opacity={ghost ? 0.7 : 1}
		/>
	{/if}
</svg>
