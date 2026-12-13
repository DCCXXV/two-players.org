<svelte:options namespace="svg" />

<script module lang="ts">
	export type GlyphShape = 'circle' | 'star' | 'cross';
</script>

<script lang="ts">
	let {
		shape,
		x,
		y,
		r,
		ghost = false,
		outline = null,
		gap = 0,
		outlineWidth = 0.035,
		class: className = ''
	}: {
		shape: GlyphShape;
		x: number;
		y: number;
		r: number;
		ghost?: boolean;
		outline?: 'solid' | 'dashed' | null;
		gap?: number;
		outlineWidth?: number;
		class?: string;
	} = $props();

	let corners = $derived(
		Array.from({ length: 10 }, (_, i) => {
			const radius = i % 2 === 0 ? r : r * 0.42;
			const angle = -Math.PI / 2 + (i * Math.PI) / 5;
			return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
		})
	);

	let points = $derived(corners.map(([px, py]) => `${px.toFixed(3)},${py.toFixed(3)}`).join(' '));

	const fmt = (px: number, py: number) => `${px.toFixed(3)} ${py.toFixed(3)}`;

	let starOutline = $derived.by(() => {
		const n = corners.length;
		const normals = corners.map(([ax, ay], i) => {
			const [bx, by] = corners[(i + 1) % n];
			const length = Math.hypot(bx - ax, by - ay);
			return [(by - ay) / length, -(bx - ax) / length];
		});
		let path = '';
		corners.forEach(([px, py], i) => {
			const [ix, iy] = normals[(i + n - 1) % n];
			const [ox, oy] = normals[i];
			if (i % 2 === 0) {
				const start = fmt(px + gap * ix, py + gap * iy);
				path += `${i === 0 ? 'M' : 'L'}${start} A${gap} ${gap} 0 0 1 ${fmt(px + gap * ox, py + gap * oy)} `;
			} else {
				const scale = gap / (1 + ix * ox + iy * oy);
				path += `L${fmt(px + scale * (ix + ox), py + scale * (iy + oy))} `;
			}
		});
		return path + 'Z';
	});

	let stroke = $derived(outline ? outlineWidth : r * 0.14);
	let hollow = $derived(ghost || outline !== null);
	let dashed = $derived(ghost || outline === 'dashed');
</script>

<g
	class={className}
	fill={hollow ? 'none' : 'currentColor'}
	stroke={hollow ? 'currentColor' : 'none'}
	stroke-width={stroke}
	stroke-dasharray={outline === 'dashed'
		? `${stroke * 1.4} ${stroke * 1.4}`
		: dashed
			? `${stroke * 2} ${stroke * 1.5}`
			: undefined}
	opacity={ghost ? 0.75 : 1}
>
	{#if outline && shape === 'circle'}
		<circle cx={x} cy={y} r={r + gap} />
	{:else if outline && shape === 'star'}
		<path d={starOutline} stroke-linejoin="round" />
	{:else if shape === 'circle'}
		<circle cx={x} cy={y} {r} />
	{:else if shape === 'star'}
		<polygon {points} stroke-linejoin="round" />
	{:else}
		<g stroke="currentColor" stroke-width={r * 0.3} stroke-linecap="square">
			<line x1={x - r * 0.7} y1={y - r * 0.7} x2={x + r * 0.7} y2={y + r * 0.7} />
			<line x1={x - r * 0.7} y1={y + r * 0.7} x2={x + r * 0.7} y2={y - r * 0.7} />
		</g>
	{/if}
</g>
