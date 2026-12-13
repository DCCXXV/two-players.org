<script lang="ts">
	import { OG_HEIGHT, OG_WIDTH, SITE_NAME, type Meta } from '$lib/meta';

	let { meta }: { meta: Meta } = $props();

	const serialize = (entry: Record<string, unknown>) =>
		JSON.stringify(entry).replace(/</g, '\\u003c').replace(/&/g, '\\u0026');
</script>

<svelte:head>
	<title>{meta.title}</title>
	<meta name="description" content={meta.description} />
	<link rel="canonical" href={meta.url} />
	{#if meta.noindex}
		<meta name="robots" content="noindex" />
	{/if}
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:type" content="website" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={meta.url} />
	<meta property="og:title" content={meta.title} />
	<meta property="og:description" content={meta.description} />
	<meta property="og:image" content={meta.image} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content={String(OG_WIDTH)} />
	<meta property="og:image:height" content={String(OG_HEIGHT)} />
	<meta property="og:image:alt" content={meta.imageAlt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={meta.title} />
	<meta name="twitter:description" content={meta.description} />
	<meta name="twitter:image" content={meta.image} />
	<meta name="twitter:image:alt" content={meta.imageAlt} />
	{#each meta.jsonLd ?? [] as entry, index (index)}
		<svelte:element this={'script'} type="application/ld+json">{serialize(entry)}</svelte:element>
	{/each}
</svelte:head>
