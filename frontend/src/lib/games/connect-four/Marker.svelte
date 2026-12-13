<script lang="ts">
	import Piece from '$lib/components/connectfour/Piece.svelte';
	import type { Side } from '../types';
	import { CONNECT_FOUR_SYMBOLS } from './index';

	let { side }: { side: Side } = $props();
</script>

<span class="inline-block size-[1em] align-[-0.125em]">
	<Piece value={CONNECT_FOUR_SYMBOLS[side]} />
</span>
