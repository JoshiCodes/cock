<!-- A landing-page hero that shows the product doing its job: a bank feed reconciling itself line by line on graph paper, under a headline with one phrase marked. -->
<script lang="ts" module>
	export const meta = {
		height: 720,
		thumbnail: { motion: false },
		options: [
			{
				name: 'layout',
				label: 'Layout',
				type: 'select',
				default: 'split',
				options: [
					{ value: 'split', label: 'Side by side' },
					{ value: 'stacked', label: 'Stacked' }
				]
			},
			{ name: 'motion', label: 'Animate', type: 'boolean', default: true },
			{ name: 'product', label: 'Product', type: 'text', default: 'Ledger', placeholder: 'Product' }
		]
	};
</script>

<script lang="ts">
	import {
		Badge,
		Button,
		Card,
		CountUp,
		GridBackground,
		Highlight,
		Link,
		Marquee,
		Navbar,
		NavbarLink,
		Progress,
		Reveal,
		Separator,
		Sparkline
	} from '@joshicodes/cock';

	let {
		layout = 'split',
		motion = true,
		product = 'Ledger'
	}: { layout?: 'split' | 'stacked'; motion?: boolean; product?: string } = $props();

	let split = $derived(layout === 'split');

	const lines = [
		{ day: 'Nov 28', payee: 'Hetzner Online', amount: -38.9, matched: true },
		{ day: 'Nov 27', payee: 'Studio Park, invoice 0142', amount: 4200, matched: true },
		{ day: 'Nov 27', payee: 'Deutsche Bahn', amount: -129.4, matched: true },
		{ day: 'Nov 26', payee: 'Café Kranich', amount: -23.5, matched: false },
		{ day: 'Nov 25', payee: 'Fjord AB, invoice 0139', amount: 1850, matched: true }
	];
	const matched = lines.filter((line) => line.matched).length;

	const firms = [
		'Hartmann Studio',
		'Fjord',
		'Atelier Nord',
		'Weber & Co',
		'Tidewater',
		'Kobayashi Lab',
		'Osei Build',
		'Silva Imports'
	];

	const money = (value: number) =>
		value.toLocaleString('en-US', {
			style: 'currency',
			currency: 'EUR',
			signDisplay: 'exceptZero'
		});
</script>

{#snippet row(line: (typeof lines)[number])}
	<div class="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 px-5 py-3 text-sm">
		<span class="text-xs text-fg-subtle tabular-nums">{line.day}</span>
		<span class="min-w-0">
			<span class="block truncate text-fg">{line.payee}</span>
			{#if line.matched}
				<Badge variant="success" size="sm" class="mt-1">Matched</Badge>
			{:else}
				<Badge variant="warning" size="sm" class="mt-1">Needs a receipt</Badge>
			{/if}
		</span>
		<span class="tabular-nums {line.amount > 0 ? 'font-medium text-success' : 'text-fg'}">
			{money(line.amount)}
		</span>
	</div>
{/snippet}

<section class="@container flex min-h-[45rem] flex-col bg-bg">
	<Navbar collapse="never" label="Site" class="border-b-0 px-6 @3xl:px-10">
		{#snippet brand()}
			<span class="text-[0.9375rem] font-semibold tracking-tight text-fg">{product}</span>
		{/snippet}
		<NavbarLink href="/" class="max-@2xl:hidden">Product</NavbarLink>
		<NavbarLink href="/" class="max-@2xl:hidden">Pricing</NavbarLink>
		<NavbarLink href="/" class="max-@2xl:hidden">Customers</NavbarLink>
		{#snippet actions()}
			<Button variant="ghost" size="sm">Sign in</Button>
			<Button size="sm">Start free</Button>
		{/snippet}
	</Navbar>

	<div
		class="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-14 @3xl:px-10 {split
			? '@4xl:grid-cols-[1.05fr_1fr] @4xl:gap-16'
			: ''}"
	>
		<div class={split ? '' : 'mx-auto max-w-3xl text-center'}>
			<p class="text-sm text-fg-muted">
				<span class="font-medium text-fg">{product} 2.0</span> reconciles bank feeds on its own.
				<Link href="/">What changed</Link>
			</p>

			<h1
				class="mt-6 text-5xl leading-[1.04] font-semibold tracking-tight text-balance text-fg @3xl:text-6xl"
			>
				Close the month
				<Highlight trigger="mount" delay={motion ? 350 : 0} duration={motion ? 800 : 0}
					>before lunch.</Highlight
				>
			</h1>

			<p class="mt-6 max-w-xl text-lg leading-relaxed text-fg-muted {split ? '' : 'mx-auto'}">
				{product} matches every payment to its invoice or receipt while you sleep, and leaves you the
				few it could not place. Bookkeeping for small firms that would rather be working.
			</p>

			<div class="mt-9 flex flex-wrap items-center gap-3 {split ? '' : 'justify-center'}">
				<Button size="lg">Start free for 30 days</Button>
				<Button size="lg" variant="ghost">See it on your own bank →</Button>
			</div>
			<p class="mt-4 text-sm text-fg-subtle">No card. Connects to 2,400 banks in the EU.</p>
		</div>

		<GridBackground
			size={24}
			major={5}
			fade="radial"
			class="relative rounded-xl border border-border px-4 pt-10 pb-10 @md:px-10 @md:pb-28 {split
				? ''
				: 'mx-auto w-full max-w-2xl'}"
		>
			<Card padding="none" variant="elevated" class="relative max-w-md overflow-hidden">
				<div class="px-5 pt-5 pb-4">
					<div class="flex items-baseline justify-between gap-4">
						<p class="text-sm font-medium text-fg">Business account · November</p>
						<span class="text-xs text-fg-subtle">Live</span>
					</div>
					<p class="mt-3 text-3xl font-semibold tracking-tight text-fg tabular-nums">
						{#if motion}
							<CountUp value={48213.9} decimals={2} prefix="€" locale="en-US" duration={1600} />
						{:else}
							€48,213.90
						{/if}
					</p>
					<p class="text-sm text-fg-muted">reconciled this month</p>
					<Progress
						value={matched}
						max={lines.length}
						size="sm"
						label="{matched} of {lines.length} lines matched"
						class="mt-4"
					/>
				</div>
				<Separator />
				<div class="divide-y divide-border">
					{#each lines as line, i (line.payee)}
						{#if motion}
							<Reveal delay={500 + i * 160} distance={8} appear>
								{@render row(line)}
							</Reveal>
						{:else}
							{@render row(line)}
						{/if}
					{/each}
				</div>
				<Separator />
				<p class="px-5 py-3 text-sm text-fg-muted">
					{lines.length - matched} left for you. <Link href="/">Review</Link>
				</p>
			</Card>
			<!-- A second sheet dropped on top, slightly askew, like paper on a desk. -->
			<Card
				padding="md"
				variant="elevated"
				class="absolute right-3 bottom-3 hidden w-48 rotate-3 @md:block"
				aria-hidden="true"
			>
				<p class="text-xs text-fg-muted">Cash in hand</p>
				<p class="mt-1 text-lg font-semibold text-fg tabular-nums">€31,904</p>
				<Sparkline
					data={[12, 14, 13, 17, 16, 19, 22, 21, 25, 28]}
					height={36}
					curve="smooth"
					class="mt-2 text-accent"
				/>
			</Card>
		</GridBackground>
	</div>

	<div class="border-t border-border py-6">
		<p class="text-center text-xs text-fg-subtle">Keeping the books for 4,000 small firms</p>
		{#if motion}
			<Marquee speed={28} fade gap="3rem" class="mt-4">
				{#each firms as firm (firm)}
					<span class="text-lg font-semibold tracking-tight whitespace-nowrap text-fg-muted"
						>{firm}</span
					>
				{/each}
			</Marquee>
		{:else}
			<div class="mt-4 flex flex-wrap justify-center gap-x-12 gap-y-3 px-6">
				{#each firms.slice(0, 5) as firm (firm)}
					<span class="text-lg font-semibold tracking-tight text-fg-muted">{firm}</span>
				{/each}
			</div>
		{/if}
	</div>
</section>
