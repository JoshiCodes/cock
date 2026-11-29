<!-- The frame most products start from: a sidebar that folds to icons with ⌘B, a top bar with search, and room for the page. -->
<script lang="ts" module>
	export const meta = {
		height: 680,
		options: [
			{
				name: 'width',
				label: 'Sidebar',
				type: 'select',
				default: 'full',
				options: [
					{ value: 'full', label: 'Labels' },
					{ value: 'rail', label: 'Icons only' }
				]
			},
			{
				name: 'workspace',
				label: 'Workspace',
				type: 'text',
				default: 'Northstar',
				placeholder: 'Workspace'
			}
		]
	};
</script>

<script lang="ts">
	import {
		Avatar,
		Badge,
		Button,
		Card,
		DropdownMenu,
		Input,
		Kbd,
		MenuItem,
		MenuLabel,
		MenuSeparator,
		Progress,
		Sidebar,
		SidebarGroup,
		SidebarItem,
		Skeleton
	} from '@joshicodes/cock';

	let { width = 'full', workspace = 'Northstar' }: { width?: 'full' | 'rail'; workspace?: string } =
		$props();

	// Follows the option, but the fold button and ⌘B still work.
	let collapsed = $state(false);
	$effect.pre(() => {
		collapsed = width === 'rail';
	});

	let current = $state('Overview');

	const sections = [
		{
			label: 'Workspace',
			items: [
				{ name: 'Overview', icon: 'M3 10.5 10 4l7 6.5V17H3z' },
				{ name: 'Projects', icon: 'M3 5h5l2 2h7v10H3z' },
				{ name: 'Inbox', icon: 'M3 4h14v12H3zM3 11h4l1 2h4l1-2h4', count: 4 },
				{ name: 'Reports', icon: 'M4 17V9M10 17V3M16 17v-6' }
			]
		},
		{
			label: 'Account',
			items: [
				{
					name: 'Members',
					icon: 'M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 17c0-3 2.5-5 5-5s5 2 5 5M13 4a3 3 0 0 1 0 5M15 12c2 .5 3 2.5 3 5'
				},
				{
					name: 'Settings',
					icon: 'M10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM10 1v3M10 16v3M1 10h3M16 10h3M3.6 3.6l2.1 2.1M14.3 14.3l2.1 2.1M3.6 16.4l2.1-2.1M14.3 5.7l2.1-2.1'
				}
			]
		}
	];
</script>

<div class="@container flex min-h-[40rem] bg-bg">
	<Sidebar bind:collapsed hotkey="mod+b" class="h-auto">
		{#snippet header({ collapsed })}
			<span class="flex min-w-0 items-center gap-2.5">
				<span
					class="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-sm font-semibold text-accent-fg"
				>
					{workspace.charAt(0)}
				</span>
				{#if !collapsed}
					<span class="truncate text-sm font-semibold text-fg">{workspace}</span>
				{/if}
			</span>
		{/snippet}

		{#each sections as section (section.label)}
			<SidebarGroup label={section.label}>
				{#each section.items as item (item.name)}
					<SidebarItem
						label={item.name}
						active={current === item.name}
						onclick={() => (current = item.name)}
					>
						{#snippet icon()}
							<svg
								viewBox="0 0 20 20"
								fill="none"
								stroke="currentColor"
								stroke-width="1.6"
								stroke-linejoin="round"
							>
								<path d={item.icon} />
							</svg>
						{/snippet}
						{#snippet trailing()}
							{#if item.count}
								<Badge size="sm" variant="accent">{item.count}</Badge>
							{/if}
						{/snippet}
					</SidebarItem>
				{/each}
			</SidebarGroup>
		{/each}

		{#snippet footer({ collapsed })}
			{#if collapsed}
				<Progress value={64} size="sm" label="Storage used" />
			{:else}
				<p class="text-xs font-medium text-fg">Storage</p>
				<Progress value={64} size="sm" label="Storage used" class="mt-2" />
				<p class="mt-2 text-xs text-fg-muted">6.4 of 10 GB used</p>
			{/if}
		{/snippet}
	</Sidebar>

	<div class="flex min-w-0 flex-1 flex-col">
		<header class="flex h-14 items-center gap-3 border-b border-border px-4 @2xl:px-6">
			<div class="relative max-w-sm flex-1">
				<Input type="search" placeholder="Search" aria-label="Search" size="sm" />
				<Kbd class="max-@md:hidden pointer-events-none absolute top-1/2 right-2 -translate-y-1/2"
					>⌘K</Kbd
				>
			</div>
			<div class="ml-auto flex items-center gap-2">
				<Button size="sm">New project</Button>
				<DropdownMenu placement="bottom-end" label="Account">
					{#snippet trigger(attrs)}
						<Button {...attrs} variant="ghost" size="icon" aria-label="Account">
							<Avatar name="Avery Lindqvist" size="sm" />
						</Button>
					{/snippet}
					<MenuLabel>avery@northstar.co</MenuLabel>
					<MenuItem>Profile</MenuItem>
					<MenuItem>Preferences</MenuItem>
					<MenuSeparator />
					<MenuItem variant="danger">Sign out</MenuItem>
				</DropdownMenu>
			</div>
		</header>

		<main class="flex-1 bg-muted p-4 @2xl:p-6">
			<h1 class="text-xl font-semibold tracking-tight text-fg">{current}</h1>
			<p class="mt-1 text-sm text-fg-muted">Your page goes here. The frame stays put.</p>
			<div class="mt-6 grid gap-4 @3xl:grid-cols-3">
				{#each ['This week', 'Open items', 'Shared with you'] as title (title)}
					<Card padding="md" class="min-h-32">
						<p class="text-sm font-medium text-fg">{title}</p>
						<div class="mt-4"><Skeleton lines={2} /></div>
					</Card>
				{/each}
			</div>
		</main>
	</div>
</div>
