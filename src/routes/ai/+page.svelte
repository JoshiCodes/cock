<script lang="ts">
	import { Button, Code, CopyButton } from '@joshicodes/cock';
	import Prose from '../showcase/Prose.svelte';
	import Seo from '../showcase/Seo.svelte';
	import { site } from '../seo.js';

	const files = [
		{
			path: '/llms.txt',
			what: 'Just the tip. Every component and template in one line, with a link to its page.'
		},
		{
			path: '/llms-full.txt',
			what: 'The full length: props, defaults, snippets, events and keyboard behavior. It is a lot to take in, so use a model with room for it.'
		}
	];

	const prompt = `Build me a website with SvelteKit, Svelte 5, Tailwind 4 and the component kit @joshicodes/cock.

Before you write code, read ${site.url}/llms.txt. It lists every component and template. Look up props in ${site.url}/llms-full.txt instead of guessing them.

Setup:
- Install @joshicodes/cock and follow ${site.url}/docs/getting-started, including the dark mode hook.
- Pick a background, a text color and an accent that suit the site, for light and dark. Set them as --ck-bg, --ck-fg and --ck-accent, plus --ck-accent-hover and --ck-accent-fg to match.

While building:
- If the kit has a component for it, use it. Don't rebuild it and don't add a second UI library.
- Use the theme classes (bg-surface, text-fg-muted, border-border, bg-accent) and no hardcoded colors.
- Let the content decide the layout. No purple gradients, no glow, no emoji as icons, no row of three identical feature cards under the hero.
- Write short, plain copy. Don't invent numbers, customers or quotes. If you are missing a fact, ask me.
- Run svelte-check when you are done and fix what it finds.

The site:
- What it is:
- Who it is for:
- Pages:
- Colors or sites I like:`;

	const rules = `## UI

This project uses @joshicodes/cock (Svelte 5, Tailwind 4).

- Component list: ${site.url}/llms.txt
- Props and defaults: ${site.url}/llms-full.txt. Look them up, don't guess.
- Use a component from the kit before writing your own.
- Colors come from the theme classes (bg-surface, text-fg-muted, border-border). Never hardcode them.
- To change how one component looks, pass \`class\`. Your classes win over the defaults.`;
</script>

<Seo
	title="AI: how cock was made and how to use it with yours"
	path="/ai"
	description="cock was mostly made with AI. What that means for you, plus the llms.txt files and a prompt to copy so your own AI can build a site with the kit."
/>

<!-- A prompt is prose, so unlike CodeBlock it wraps instead of scrolling sideways. -->
{#snippet copyable(title: string, text: string)}
	<div class="mt-5 overflow-hidden rounded-lg border border-border bg-surface">
		<div class="flex items-center justify-between gap-4 border-b border-border py-2 pr-2 pl-5">
			<span class="text-sm font-medium text-fg">{title}</span>
			<CopyButton value={text} variant="ghost" />
		</div>
		<div class="px-5 py-4 text-sm leading-relaxed break-words whitespace-pre-wrap text-fg">
			<!-- Browsers break after a hyphen, which would tear --ck-bg in two. -->
			{#each text.split(/(--[\w-]+)/) as part, index (index)}{#if part.startsWith('--')}<span
						class="whitespace-nowrap">{part}</span
					>{:else}{part}{/if}{/each}
		</div>
	</div>
{/snippet}

<div class="mx-auto max-w-7xl px-5 lg:px-8">
	<Prose>
		<h1 class="text-4xl font-semibold tracking-tight text-fg">
			Yes, this cock is artificially enhanced.
		</h1>
		<p class="text-lg">
			It is my own project, and I built it for myself. I am meh at frontend but still want to make
			my own things, so most of the work here was done with AI, Claude to be exact. No shame in a
			little help getting it up.
		</p>
		<p>
			It is mainly meant for private use, as cocks tend to be. If you want to play with it too, go
			ahead, I am happy to see it out in the wild. Just know what you are getting: a personal kit
			under the
			<a href="{site.repo}/blob/master/LICENSE">MIT license</a>, which means no warranty. Have a
			look at the <a href={site.repo}>source</a> before you put anything important on top of it, and
			<a href="{site.repo}/issues">open an issue</a> if something goes limp.
		</p>

		<h2 id="use">Let your own AI handle it</h2>
		<p>
			The docs also exist as two plain text files. Give your AI the links, or paste the contents if
			it cannot open web pages.
		</p>
		<dl class="mt-5 border-y border-border">
			{#each files as file (file.path)}
				<div
					class="grid gap-x-6 gap-y-1 border-b border-border py-4 last:border-b-0 sm:grid-cols-[9rem_minmax(0,1fr)]"
				>
					<dt class="font-mono text-sm"><a href={file.path}>{file.path.slice(1)}</a></dt>
					<dd class="text-sm leading-relaxed text-fg-muted">{file.what}</dd>
				</div>
			{/each}
		</dl>

		<h2 id="prompt">A prompt to start with</h2>
		<p>
			Copy it, fill in the last four lines and send it. Size matters here: the more you write, the
			less the result looks like every other site.
		</p>
		{@render copyable('New website', prompt)}

		<h2 id="rules">For a project you already have</h2>
		<p>
			Put this in the file your tool reads at the start of every chat, such as
			<Code>CLAUDE.md</Code> or <Code>AGENTS.md</Code>, so you don't have to repeat it.
		</p>
		{@render copyable('CLAUDE.md or AGENTS.md', rules)}

		<h2 id="colors">Pick the colors yourself</h2>
		<p>
			Left alone, an AI tends to pick the same few colors. Roll a palette in the theme generator,
			copy the CSS and paste it in with the prompt. A
			<a href="/templates">template</a> you like is a good starting point too: copy its source and tell
			the AI what to change.
		</p>
		<div class="mt-6 flex flex-wrap gap-3">
			<Button href="/themes">Generate a theme</Button>
			<Button variant="outline" href="/templates">Browse templates</Button>
		</div>
	</Prose>
</div>
