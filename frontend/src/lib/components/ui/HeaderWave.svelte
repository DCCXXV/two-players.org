<script lang="ts">
	const HEIGHT = 24;
	const MID = HEIGHT / 2;
	const AMPLITUDE = 3;
	const PERIOD = 20;
	const STEP = 1;
	const DOT_SPACING = PERIOD * 1.5;

	let width = $state(0);

	function waveY(x: number): number {
		return MID - AMPLITUDE * Math.sin((2 * Math.PI * (x - PERIOD / 4)) / PERIOD);
	}

	let path = $derived.by(() => {
		if (width <= 0) return '';
		const parts: string[] = [];
		for (let x = 0; x <= width; x += STEP) {
			parts.push(`${parts.length ? 'L' : 'M'}${x.toFixed(1)},${waveY(x).toFixed(2)}`);
		}
		return parts.join(' ');
	});

	let dots = $derived.by(() => {
		const list: { x: number; y: number; color: 'blue' | 'red' }[] = [];
		const count = Math.floor((width - PERIOD) / DOT_SPACING);
		const offset = (width - count * DOT_SPACING) / 2;
		const start = Math.round((offset - PERIOD / 2) / PERIOD) * PERIOD + PERIOD / 2;
		for (let i = 0; i <= count; i++) {
			const x = start + i * DOT_SPACING;
			if (x < 4 || x > width - 4) continue;
			list.push({ x, y: waveY(x), color: i % 2 === 0 ? 'blue' : 'red' });
		}
		return list;
	});
</script>

<div class="h-6 min-w-0 flex-1" bind:clientWidth={width} aria-hidden="true">
	{#if width >= PERIOD * 2}
		<svg {width} height={HEIGHT} viewBox="0 0 {width} {HEIGHT}" class="block overflow-visible">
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
	{/if}
</div>

<style>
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
