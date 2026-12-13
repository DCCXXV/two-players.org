<script lang="ts">
	import type { AnyGameModule } from '$lib/games';
	import type { Side } from '$lib/games/types';

	let { module, side }: { module: AnyGameModule; side: Side } = $props();
</script>

{#if module.Marker}
	<module.Marker {side} />
{:else}
	<span class="font-bold {side === 0 ? 'text-blue-400' : 'text-red-400'}"
		>{module.symbols[side]}</span
	>
{/if}
