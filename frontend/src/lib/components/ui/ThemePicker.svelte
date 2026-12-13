<script lang="ts">
	import { THEMES, theme, setTheme } from '$lib/theme';
</script>

<div class="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Theme">
	{#each THEMES as option (option.id)}
		<button
			type="button"
			role="radio"
			aria-checked={$theme === option.id}
			aria-label={option.name}
			title={option.name}
			onclick={() => setTheme(option.id)}
			class="flex cursor-pointer items-center border-1 p-1.5 transition-colors {$theme === option.id
				? 'border-zinc-400 text-zinc-200'
				: 'border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-300'}"
		>
			<span class="flex gap-0.5">
				<span class="h-2.5 w-2.5" style:background={option.left}></span>
				<span class="h-2.5 w-2.5" style:background={option.right}></span>
			</span>
		</button>
	{/each}
</div>
