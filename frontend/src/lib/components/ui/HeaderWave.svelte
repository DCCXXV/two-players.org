<script lang="ts">
	const HEIGHT = 24;
	const MID = HEIGHT / 2;
	const AMPLITUDE = 3;
	const HALF_PERIOD = 10;
	const DOT_SPACING = HALF_PERIOD * 3;
	const MAX_DOTS = 128;
	const CURVE = HALF_PERIOD * 0.3642;

	let width = $state(0);

	let count = $derived(width > 0 ? Math.min(MAX_DOTS, Math.ceil(width / DOT_SPACING)) : MAX_DOTS);
	let length = $derived(count * DOT_SPACING);

	let path = $derived.by(() => {
		let d = `M${-HALF_PERIOD / 2},${MID - AMPLITUDE}`;
		for (let i = 0; i <= count * 3; i++) {
			const dy = (i % 2 === 0 ? 2 : -2) * AMPLITUDE;
			d += `c${CURVE},0 ${HALF_PERIOD - CURVE},${dy} ${HALF_PERIOD},${dy}`;
		}
		return d;
	});

	let dots = $derived(
		Array.from({ length: count }, (_, i) => ({
			x: (i + 0.5) * DOT_SPACING,
			y: i % 2 === 0 ? MID - AMPLITUDE : MID + AMPLITUDE,
			color: i % 2 === 0 ? 'blue' : 'red'
		}))
	);
</script>

<div class="h-6 min-w-0 flex-1" bind:clientWidth={width} aria-hidden="true">
	<div class="wave mx-auto h-6">
		<svg
			width={length}
			height={HEIGHT}
			viewBox="0 0 {length} {HEIGHT}"
			class="block max-w-none overflow-visible"
		>
			<path
				d={path}
				fill="none"
				stroke-width="1.5"
				stroke-linecap="round"
				class="stroke-[#5e7d62]"
			/>
			{#each dots as dot, index (index)}
				<circle
					cx={dot.x}
					cy={dot.y}
					r="2.5"
					class="wave-dot {dot.color === 'blue'
						? 'fill-blue-400 text-blue-400'
						: 'fill-red-400 text-red-400'}"
					style="animation-delay: {(index % 7) * -0.5}s"
				/>
			{/each}
		</svg>
	</div>
</div>

<style>
	.wave {
		width: 100%;
		width: round(down, 100%, 30px);
		overflow-x: clip;
	}

	.wave-dot {
		filter: drop-shadow(0 0 3px currentColor) drop-shadow(0 0 6px currentColor);
		animation: wave-glow 3.5s ease-in-out infinite;
	}

	@keyframes wave-glow {
		0%,
		100% {
			opacity: 0.75;
		}
		50% {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.wave-dot {
			animation: none;
		}
	}
</style>
