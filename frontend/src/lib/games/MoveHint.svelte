<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children?: Snippet } = $props();
</script>

<p
	class="mx-auto mt-2 flex h-10 max-w-md items-center justify-center text-center text-sm text-balance text-zinc-500"
>
	{@render children?.()}
</p>
