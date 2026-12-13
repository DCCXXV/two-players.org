<script lang="ts">
	import { getAllGameConfigs } from '$lib/config/games';
	import ThemePicker from './ThemePicker.svelte';

	const games = getAllGameConfigs();
	const GITHUB_URL = 'https://github.com/DCCXXV/two-players.org';
	const DISCORD_URL = 'https://discord.gg/8s9NneBy';

	interface FooterLink {
		label: string;
		href: string;
		external?: boolean;
	}

	const sections: { title: string; links: FooterLink[] }[] = [
		{
			title: 'Community',
			links: [
				{ label: 'Discord', href: DISCORD_URL, external: true },
				{ label: 'GitHub', href: GITHUB_URL, external: true },
				{ label: 'Report a bug', href: `${GITHUB_URL}/issues`, external: true },
				{ label: 'Contact', href: '/contact' }
			]
		},
		{
			title: 'Legal',
			links: [
				{ label: 'Privacy Policy', href: '/privacy-policy' },
				{ label: 'Terms of Service', href: '/terms-of-service' }
			]
		}
	];
</script>

<footer class="xl-landscape:px-16 mt-12 bg-zinc-950 px-4 text-sm">
	<div class="grid grid-cols-2 gap-8 py-10 sm:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
		<div class="col-span-2 sm:col-span-4 lg:col-span-1">
			<a href="/" class="app-logo text-lg text-zinc-500 hover:brightness-80">
				<span class="text-blue-400">two</span>-<span class="text-red-400">players</span>.org
			</a>
			<p class="mt-3 max-w-xs text-zinc-400">
				Free and open-source platform for playing combinatorial games against other people. No
				account needed.
			</p>
		</div>

		<nav aria-label="Games" class="col-span-2">
			<h2 class="mb-3 text-xs font-semibold tracking-wider text-zinc-300 uppercase">Games</h2>
			<ul class="grid grid-cols-2 gap-x-6 gap-y-2">
				{#each games as game (game.id)}
					<li>
						<a href="/play/{game.path}" class="text-zinc-400 transition-colors hover:text-blue-400"
							>{game.displayName}</a
						>
					</li>
				{/each}
			</ul>
		</nav>

		{#each sections as section (section.title)}
			<nav aria-label={section.title}>
				<h2 class="mb-3 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
					{section.title}
				</h2>
				<ul class="space-y-2">
					{#each section.links as link (link.label)}
						<li>
							<a
								href={link.href}
								target={link.external ? '_blank' : undefined}
								rel={link.external ? 'noopener noreferrer' : undefined}
								class="text-zinc-400 transition-colors hover:text-blue-400">{link.label}</a
							>
						</li>
					{/each}
				</ul>
			</nav>
		{/each}
	</div>

	<div
		class="flex flex-col gap-4 border-t-1 border-zinc-800 py-5 sm:flex-row sm:items-center sm:justify-between"
	>
		<p class="text-zinc-500">&copy; {new Date().getFullYear()} two-players.org</p>
		<ThemePicker />
	</div>
</footer>
