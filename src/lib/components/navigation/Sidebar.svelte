<script lang="ts" module>
	export interface SidebarContext {
		readonly collapsed: boolean;
		readonly current: string | undefined;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { setContext } from 'svelte';
	import { cn } from '../../utils/cn.js';
	import { focusRing, transition } from '../../utils/styles.js';
	import { uid } from '../../utils/id.js';
	import { formatHotkey, onHotkey } from '../../utils/hotkey.js';
	import { SIDEBAR } from '../../utils/context.js';
	import Tooltip from '../feedback/Tooltip.svelte';

	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'class'> {
		/** The current path, usually `page.url.pathname`. Items compare their `href` against it. */
		current?: string;
		/** Folded down to a rail of icons. */
		collapsed?: boolean;
		/** Show the button that folds the sidebar. Turn it off inside a `Drawer`. */
		collapsible?: boolean;
		/** Keyboard shortcut that folds and unfolds it, e.g. `mod+b`. */
		hotkey?: string;
		/** Names the navigation landmark for screen readers. */
		label?: string;
		/** Logo, workspace switcher or product name, at the top. */
		header?: Snippet<[{ collapsed: boolean }]>;
		/** Pinned to the bottom: the signed-in person, a usage meter, a help link. */
		footer?: Snippet<[{ collapsed: boolean }]>;
		class?: string;
		children?: Snippet;
	}

	let {
		current,
		collapsed = $bindable(false),
		collapsible = true,
		hotkey,
		label = 'Main',
		header,
		footer,
		class: className,
		children,
		...rest
	}: Props = $props();

	const id = uid('sidebar');
	let shortcut = $state('');

	setContext<SidebarContext>(SIDEBAR, {
		get collapsed() {
			return collapsed;
		},
		get current() {
			return current;
		}
	});

	$effect(() => {
		if (!collapsible || !hotkey) return;
		shortcut = formatHotkey(hotkey);
		return onHotkey(hotkey, () => (collapsed = !collapsed));
	});

	let toggleLabel = $derived(collapsed ? 'Expand sidebar' : 'Collapse sidebar');
</script>

{#snippet toggle()}
	<button
		type="button"
		aria-expanded={!collapsed}
		aria-controls="{id}-nav"
		aria-label={collapsed ? toggleLabel : undefined}
		onclick={() => (collapsed = !collapsed)}
		class={cn(
			'flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md text-sm text-fg-muted hover:bg-muted hover:text-fg',
			collapsed ? 'justify-center' : 'px-2.5',
			transition,
			focusRing
		)}
	>
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			class="size-4 shrink-0"
			aria-hidden="true"
		>
			<rect x="3.5" y="4.5" width="17" height="15" rx="2" />
			<path d="M9.5 4.5v15" />
			<path
				d={collapsed ? 'm13.5 10 2 2-2 2' : 'm16 10-2 2 2 2'}
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
		{#if !collapsed}
			<span class="flex-1 text-left">Collapse</span>
			{#if shortcut}
				<span class="text-xs text-fg-subtle">{shortcut}</span>
			{/if}
		{/if}
	</button>
{/snippet}

<aside
	{...rest}
	data-collapsed={collapsed || undefined}
	class={cn(
		'flex h-full shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 ease-out motion-reduce:transition-none',
		collapsed ? 'w-16' : 'w-60',
		className
	)}
>
	{#if header}
		<div
			class={cn(
				'flex h-14 shrink-0 items-center border-b border-border',
				collapsed ? 'justify-center px-2' : 'px-4'
			)}
		>
			{@render header({ collapsed })}
		</div>
	{/if}

	<nav
		id="{id}-nav"
		aria-label={label}
		class={cn('min-h-0 flex-1 overflow-x-hidden overflow-y-auto py-3', collapsed ? 'px-3' : 'px-2')}
	>
		<ul class="flex flex-col gap-0.5">
			{@render children?.()}
		</ul>
	</nav>

	{#if collapsible || footer}
		<div class={cn('shrink-0 space-y-2 py-3', collapsed ? 'px-3' : 'px-2')}>
			{#if collapsible}
				{#if collapsed}
					<div class="flex flex-col">
						<Tooltip
							content={shortcut ? `${toggleLabel} · ${shortcut}` : toggleLabel}
							placement="right"
						>
							{@render toggle()}
						</Tooltip>
					</div>
				{:else}
					{@render toggle()}
				{/if}
			{/if}

			{#if footer}
				<div class={cn('border-t border-border pt-3', !collapsed && 'px-1')}>
					{@render footer({ collapsed })}
				</div>
			{/if}
		</div>
	{/if}
</aside>
