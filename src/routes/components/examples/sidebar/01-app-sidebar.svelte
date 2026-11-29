<!-- Sections, counts and a person at the bottom. Fold it with the button or with ⌘B / Ctrl+B, and the labels move into tooltips. -->
<script lang="ts">
	import { Avatar, Badge, Sidebar, SidebarGroup, SidebarItem } from '@joshicodes/cock';

	let current = $state('#inbox');
	let collapsed = $state(false);

	function go(event: MouseEvent) {
		event.preventDefault();
		current = (event.currentTarget as HTMLAnchorElement).getAttribute('href') ?? '';
	}
</script>

<div class="flex h-[30rem] w-full overflow-hidden rounded-lg border border-border">
	<Sidebar {current} bind:collapsed hotkey="mod+b" label="Example sidebar">
		{#snippet header({ collapsed })}
			<span class="flex min-w-0 items-center gap-2.5">
				<span
					class="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-sm font-semibold text-accent-fg"
				>
					H
				</span>
				{#if !collapsed}
					<span class="truncate text-[0.9375rem] font-semibold tracking-tight text-fg"
						>Henhouse</span
					>
				{/if}
			</span>
		{/snippet}

		<SidebarGroup label="Workspace">
			<SidebarItem href="#inbox" label="Inbox" onclick={go}>
				{#snippet icon()}
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
						<path d="M4 13h4l1.5 2.5h5L16 13h4M5.5 5h13L20 13v6H4v-6z" stroke-linejoin="round" />
					</svg>
				{/snippet}
				{#snippet trailing()}
					<Badge size="sm" variant="accent">4</Badge>
				{/snippet}
			</SidebarItem>
			<SidebarItem href="#flock" label="Flock" onclick={go}>
				{#snippet icon()}
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
						<circle cx="9" cy="8" r="3" />
						<path
							d="M3.5 19c.6-3 2.8-5 5.5-5s4.9 2 5.5 5M16 5.5a3 3 0 0 1 0 5M18 14c1.4.7 2.3 2.4 2.5 5"
							stroke-linecap="round"
						/>
					</svg>
				{/snippet}
			</SidebarItem>
			<SidebarItem href="#coops" label="Coops" onclick={go}>
				{#snippet icon()}
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
						<path d="M4 11 12 5l8 6v8H4z M10 19v-5h4v5" stroke-linejoin="round" />
					</svg>
				{/snippet}
			</SidebarItem>
		</SidebarGroup>

		<SidebarGroup label="Records">
			<SidebarItem href="#ledger" label="Egg ledger" onclick={go}>
				{#snippet icon()}
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
						<path d="M6 4h12v16H6zM9 8h6M9 12h6M9 16h3" stroke-linecap="round" />
					</svg>
				{/snippet}
			</SidebarItem>
			<SidebarItem href="#feed" label="Feed orders" onclick={go}>
				{#snippet icon()}
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
						<path d="M5 9h14l-1.5 11h-11zM9 9V6a3 3 0 0 1 6 0v3" stroke-linejoin="round" />
					</svg>
				{/snippet}
			</SidebarItem>
		</SidebarGroup>

		{#snippet footer({ collapsed })}
			<div class="flex min-w-0 items-center gap-2.5 {collapsed ? 'justify-center' : ''}">
				<Avatar name="Mabel Leghorn" size="sm" />
				{#if !collapsed}
					<div class="min-w-0 text-sm">
						<p class="truncate font-medium text-fg">Mabel Leghorn</p>
						<p class="truncate text-xs text-fg-muted">Head of laying</p>
					</div>
				{/if}
			</div>
		{/snippet}
	</Sidebar>

	<div class="min-w-0 flex-1 bg-muted p-6">
		<p class="text-sm text-fg-muted">You are in</p>
		<p class="mt-1 text-lg font-semibold text-fg capitalize">{current.slice(1)}</p>
	</div>
</div>
