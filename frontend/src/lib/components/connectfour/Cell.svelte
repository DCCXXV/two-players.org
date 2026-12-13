<script lang="ts">
	import Piece from './Piece.svelte';

	let {
		value = '',
		isWinning = false,
		isPreview = false,
		previewValue = 'R'
	} = $props<{
		value: 'R' | 'B' | '';
		isWinning?: boolean;
		isPreview?: boolean;
		previewValue?: 'R' | 'B';
	}>();
</script>

<div class="aspect-square w-full p-[8%]">
	{#if value}
		<Piece {value} winning={isWinning} />
	{:else if isPreview}
		<Piece value={previewValue} ghost />
	{/if}
</div>
