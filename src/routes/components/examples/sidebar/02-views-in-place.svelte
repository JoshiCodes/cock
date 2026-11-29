<!-- No routes, just views: leave out href and the items are buttons, lit by active. A collapsible group keeps the archive out of the way. -->
<script lang="ts">
	import { Sidebar, SidebarGroup, SidebarItem } from '@joshicodes/cock';

	let view = $state('today');
	let archiveOpen = $state(false);

	const views = [
		{ id: 'today', label: 'Today', path: 'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4' },
		{ id: 'upcoming', label: 'Upcoming', path: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z' },
		{ id: 'done', label: 'Done', path: 'm5 12.5 4.5 4.5L19 7.5' }
	];
</script>

<div class="flex h-[24rem] overflow-hidden rounded-lg border border-border">
	<Sidebar label="Views" class="border-r">
		{#each views as item (item.id)}
			<SidebarItem label={item.label} active={view === item.id} onclick={() => (view = item.id)}>
				{#snippet icon()}
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d={item.path} />
					</svg>
				{/snippet}
			</SidebarItem>
		{/each}

		<SidebarGroup label="Archive" collapsible bind:open={archiveOpen}>
			{#each ['2025', '2024'] as year (year)}
				<SidebarItem label={year} active={view === year} onclick={() => (view = year)}>
					{#snippet icon()}
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
							<path d="M4 5h16v4H4zM5 9v10h14V9M10 13h4" stroke-linejoin="round" />
						</svg>
					{/snippet}
				</SidebarItem>
			{/each}
		</SidebarGroup>
	</Sidebar>

	<div class="flex-1 bg-muted p-6">
		<p class="text-sm text-fg-muted">Showing</p>
		<p class="mt-1 text-lg font-semibold text-fg capitalize">{view}</p>
	</div>
</div>
