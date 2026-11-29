<script lang="ts">
	import type { Snippet } from 'svelte';
	import { slide } from 'svelte/transition';
	import { cn } from '../../utils/cn.js';
	import { focusRing, transition } from '../../utils/styles.js';
	import { uid } from '../../utils/id.js';
	import { SIDEBAR, requireContext } from '../../utils/context.js';
	import type { SidebarContext } from './Sidebar.svelte';

	interface Props {
		/** Section heading. On the folded rail it turns into a thin rule. */
		label: string;
		/** Lets the section fold away behind its heading. */
		collapsible?: boolean;
		/** Whether a collapsible section is expanded. */
		open?: boolean;
		class?: string;
		children?: Snippet;
	}

	let {
		label,
		collapsible = false,
		open = $bindable(true),
		class: className,
		children
	}: Props = $props();

	const sidebar = requireContext<SidebarContext>(SIDEBAR, 'SidebarGroup', 'Sidebar');
	const id = uid('sidebargroup');

	// The rail has no headings to click, so every section stays open there.
	let expanded = $derived(sidebar.collapsed || !collapsible || open);

	const heading = 'px-2.5 text-xs font-medium text-fg-subtle';
</script>

<li class={cn('pt-5 first:pt-0', className)}>
	{#if sidebar.collapsed}
		<span id="{id}-label" class="sr-only">{label}</span>
		<span aria-hidden="true" class="mx-auto mb-2 block h-px w-6 bg-border [li:first-child>&]:hidden"
		></span>
	{:else if collapsible}
		<button
			type="button"
			id="{id}-label"
			aria-expanded={open}
			aria-controls="{id}-list"
			onclick={() => (open = !open)}
			class={cn(
				heading,
				'mb-1 flex w-full cursor-pointer items-center justify-between rounded-md py-1 hover:text-fg',
				transition,
				focusRing
			)}
		>
			{label}
			<svg
				viewBox="0 0 24 24"
				fill="none"
				aria-hidden="true"
				class={cn('size-3.5 transition-transform duration-200', !open && '-rotate-90')}
			>
				<path
					d="m7 10 5 5 5-5"
					stroke="currentColor"
					stroke-width="1.75"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		</button>
	{:else}
		<span id="{id}-label" class={cn(heading, 'mb-1 block truncate py-1')}>{label}</span>
	{/if}

	{#if expanded}
		<ul
			id="{id}-list"
			aria-labelledby="{id}-label"
			class="flex flex-col gap-0.5"
			transition:slide={{ duration: collapsible ? 180 : 0 }}
		>
			{@render children?.()}
		</ul>
	{/if}
</li>
