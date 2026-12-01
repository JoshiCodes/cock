<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { fly } from 'svelte/transition';
	import { cn } from '../../utils/cn.js';
	import { focusRing, transition } from '../../utils/styles.js';
	import { onHotkey } from '../../utils/hotkey.js';
	import { portal } from '../../actions/portal.js';
	import Button from '../primitives/Button.svelte';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
		/** Whether there is anything to save. The bar flies in and out with it. */
		show?: boolean;
		message?: string;
		saveLabel?: string;
		discardLabel?: string;
		/** Shows a spinner on the save button and disables both buttons. */
		saving?: boolean;
		/** Shortcut that saves while the bar is shown. `false` turns it off. */
		hotkey?: string | false;
		/** Ask before the tab is closed or reloaded while the bar is shown. */
		guard?: boolean;
		/** Stay in place and pin to the bottom of the nearest positioned parent instead of the window. */
		contained?: boolean;
		onsave?: () => void;
		/** Renders a discard button and calls back when pressed. */
		ondiscard?: () => void;
		/** Replaces the message, e.g. to name what changed. */
		children?: Snippet;
		class?: string;
	};

	let {
		show = false,
		message = 'You have unsaved changes.',
		saveLabel = 'Save',
		discardLabel = 'Discard',
		saving = false,
		hotkey = 'mod+s',
		guard = false,
		contained = false,
		onsave,
		ondiscard,
		children,
		class: className,
		...rest
	}: Props = $props();

	$effect(() => {
		if (!show || !hotkey) return;
		return onHotkey(hotkey, () => {
			if (!saving) onsave?.();
		});
	});

	$effect(() => {
		if (!show || !guard) return;
		const listener = (event: BeforeUnloadEvent) => event.preventDefault();
		window.addEventListener('beforeunload', listener);
		return () => window.removeEventListener('beforeunload', listener);
	});
</script>

{#snippet bar()}
	<div
		role="region"
		aria-label="Unsaved changes"
		in:fly|global={{ y: 72, duration: 260, opacity: 1 }}
		out:fly|global={{ y: 72, duration: 180, opacity: 1 }}
		class={cn(
			'pointer-events-auto flex w-full max-w-xl items-center gap-3 rounded-xl bg-fg py-2.5 pr-2.5 pl-4 text-bg shadow-lg ring-1 ring-fg/10 dark:bg-muted dark:text-fg dark:shadow-black/40 dark:ring-border-strong',
			className
		)}
		{...rest}
	>
		<p role="status" class="min-w-0 flex-1 text-sm leading-snug font-medium">
			{#if children}{@render children()}{:else}{message}{/if}
		</p>

		{#if ondiscard}
			<button
				type="button"
				onclick={ondiscard}
				disabled={saving}
				class={cn(
					'h-8 shrink-0 cursor-pointer rounded-md px-3 text-[0.8125rem] font-medium text-bg/70 hover:bg-bg/10 hover:text-bg disabled:pointer-events-none disabled:opacity-50 dark:text-fg-muted dark:hover:bg-fg/10 dark:hover:text-fg',
					transition,
					focusRing
				)}
			>
				{discardLabel}
			</button>
		{/if}

		<Button size="sm" loading={saving} onclick={onsave} class="shadow-none">
			{saveLabel}
		</Button>
	</div>
{/snippet}

{#if show}
	{#if contained}
		<div
			class="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center overflow-hidden p-4"
		>
			{@render bar()}
		</div>
	{:else}
		<div
			use:portal
			class="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4 sm:pb-6"
		>
			{@render bar()}
		</div>
	{/if}
{/if}
