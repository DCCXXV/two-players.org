<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<span
	class="inline-block border-1 border-zinc-700 bg-zinc-900 px-1.5 py-px text-[11px] leading-4 text-zinc-300 first-letter:uppercase"
>
	{@render children()}
</span>
