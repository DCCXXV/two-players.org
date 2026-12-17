<script lang="ts">
	import Glyph from './Glyph.svelte';
	import { SIDE_SHAPES, SIDE_TEXT, shapeRadius } from '$lib/games/players';

	let { class: className = 'size-10' }: { class?: string } = $props();
</script>

<svg viewBox="0 0 24 24" class="inline-block shrink-0 {className}" role="img" aria-label="Loading">
	<g class="orbit">
		<Glyph shape={SIDE_SHAPES[0]} x={5} y={12} r={shapeRadius(0, 3.6)} class={SIDE_TEXT[0]} />
		<g class="upright">
			<Glyph shape={SIDE_SHAPES[1]} x={19} y={12} r={shapeRadius(1, 3.6)} class={SIDE_TEXT[1]} />
		</g>
	</g>
</svg>

<style>
	.orbit,
	.upright {
		transform-box: view-box;
		animation: orbit 1.4s linear infinite;
	}

	.orbit {
		transform-origin: 12px 12px;
	}

	.upright {
		transform-origin: 19px 12px;
		animation-direction: reverse;
	}

	@keyframes orbit {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.orbit,
		.upright {
			animation: none;
		}
	}
</style>
