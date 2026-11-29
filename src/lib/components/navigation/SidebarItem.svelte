<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../utils/cn.js';
	import { focusRing, transition } from '../../utils/styles.js';
	import { SIDEBAR, requireContext } from '../../utils/context.js';
	import type { SidebarContext } from './Sidebar.svelte';
	import Tooltip from '../feedback/Tooltip.svelte';

	interface Props {
		/** The visible text. On the folded rail it becomes the tooltip and the accessible name. */
		label: string;
		/** Renders a link. Leave it out for a button that switches a view in place. */
		href?: string;
		/** Overrides the comparison with the sidebar's `current`. */
		active?: boolean;
		/** `prefix` also marks the item on pages below it, so `/projects` stays lit on `/projects/42`. */
		match?: 'exact' | 'prefix';
		/** Sixteen-pixel icon. Give every item one if the sidebar can fold. */
		icon?: Snippet;
		/** Pushed to the far end: a count, a badge, a shortcut. Hidden on the rail. */
		trailing?: Snippet;
		onclick?: (event: MouseEvent) => void;
		class?: string;
	}

	let {
		label,
		href,
		active,
		match = 'exact',
		icon,
		trailing,
		onclick,
		class: className
	}: Props = $props();

	const sidebar = requireContext<SidebarContext>(SIDEBAR, 'SidebarItem', 'Sidebar');

	function matches(current: string | undefined): boolean {
		if (current === undefined || href === undefined) return false;
		if (href.startsWith('#')) return current === href;
		const path = href.split(/[?#]/)[0];
		if (current === path) return true;
		if (match !== 'prefix') return false;
		return current.startsWith(path.endsWith('/') ? path : `${path}/`);
	}

	let isActive = $derived(active ?? matches(sidebar.current));
	let collapsed = $derived(sidebar.collapsed);

	let classes = $derived(
		cn(
			'relative flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md text-sm',
			collapsed ? 'justify-center' : 'px-2.5',
			isActive
				? // A short bar on the inside edge marks the page you are on, even on the rail.
					'bg-muted font-medium text-fg before:absolute before:inset-y-2 before:-left-2 before:w-0.5 before:rounded-full before:bg-accent'
				: 'text-fg-muted hover:bg-muted/60 hover:text-fg',
			transition,
			focusRing,
			className
		)
	);
</script>

{#snippet content()}
	{#if icon}
		<span
			aria-hidden="true"
			class={cn(
				'flex size-4 shrink-0 items-center justify-center [&>svg]:size-4',
				isActive ? 'text-accent' : 'text-fg-subtle'
			)}
		>
			{@render icon()}
		</span>
	{/if}
	{#if collapsed}
		<span class="sr-only">{label}</span>
	{:else}
		<span class="min-w-0 flex-1 truncate text-left">{label}</span>
		{#if trailing}
			<span class="flex shrink-0 items-center pl-2">{@render trailing()}</span>
		{/if}
	{/if}
{/snippet}

{#snippet item()}
	{#if href !== undefined}
		<a {href} {onclick} aria-current={isActive ? 'page' : undefined} class={classes}>
			{@render content()}
		</a>
	{:else}
		<button type="button" {onclick} aria-current={isActive ? 'page' : undefined} class={classes}>
			{@render content()}
		</button>
	{/if}
{/snippet}

<li class="flex min-w-0 flex-col">
	{#if collapsed}
		<Tooltip content={label} placement="right">
			{@render item()}
		</Tooltip>
	{:else}
		{@render item()}
	{/if}
</li>
