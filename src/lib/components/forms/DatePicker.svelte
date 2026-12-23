<script lang="ts">
	import { tick } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { fade } from 'svelte/transition';
	import { cn } from '../../utils/cn.js';
	import { transition } from '../../utils/styles.js';
	import { uid } from '../../utils/id.js';
	import { anchored } from '../../utils/anchor.js';
	import { clickOutside } from '../../actions/clickOutside.js';
	import { portal } from '../../actions/portal.js';
	import { dayPattern, formatDay, isDay, parseDays, type DateRange } from '../../utils/date.js';
	import Calendar, { type CalendarLabels } from './Calendar.svelte';

	interface Props extends Omit<
		HTMLInputAttributes,
		'class' | 'value' | 'size' | 'type' | 'min' | 'max' | 'onchange' | 'children'
	> {
		/** `YYYY-MM-DD`, or `{ start, end }` with `range`. Empty strings mean nothing is picked. */
		value?: string | DateRange;
		/** Pick a first and a last day instead of a single one. */
		range?: boolean;
		/** First day that can be picked, as `YYYY-MM-DD`. */
		min?: string;
		/** Last day that can be picked, as `YYYY-MM-DD`. */
		max?: string;
		/** Return true for a day that cannot be picked, e.g. weekends. */
		unavailable?: (day: string) => boolean;
		/** Months side by side. Defaults to two with `range`, otherwise one. */
		months?: number;
		/** Decides the order of day and month, the names and the first weekday. Defaults to the visitor's language. */
		locale?: string;
		/** 0 is Sunday. Defaults to what the locale does. */
		weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
		/** Shows a button that empties the field. */
		clearable?: boolean;
		size?: 'sm' | 'md' | 'lg';
		invalid?: boolean;
		/** Replaces the English button names for screen readers. */
		labels?: Partial<CalendarLabels & { open: string; clear: string }>;
		class?: string;
		onchange?: (value: string | DateRange) => void;
	}

	let {
		value = $bindable(),
		range = false,
		min,
		max,
		unavailable,
		months = range ? 2 : 1,
		locale,
		weekStartsOn,
		clearable = false,
		size = 'md',
		invalid = false,
		disabled = false,
		readonly = false,
		labels,
		placeholder,
		name,
		id = uid('date'),
		class: className,
		onchange,
		...rest
	}: Props = $props();

	let input = $state<HTMLInputElement>();
	let field = $state<HTMLDivElement>();
	let panel = $state<HTMLDivElement>();
	let calendar = $state<Calendar>();

	let open = $state(false);
	/** What is being typed; null while the field just shows the value. */
	let draft = $state<string | null>(null);
	/** The typed text is not a day that can be picked. */
	let rejected = $state(false);
	/** Opened with a finger: keep the on-screen keyboard from covering the calendar. */
	let touch = $state(false);

	let days = $derived(
		(typeof value === 'object' ? [value.start, value.end] : [value]).filter(isDay)
	);
	let text = $derived(days.map((day) => formatDay(day, locale)).join(' – '));
	let hint = $derived.by(() => {
		const pattern = dayPattern(locale);
		return range ? `${pattern} – ${pattern}` : pattern;
	});
	let wrong = $derived(invalid || rejected);

	const nothing = () => (range ? { start: '', end: '' } : '');

	function set(next: string | DateRange) {
		draft = null;
		rejected = false;
		value = next;
		onchange?.(next);
	}

	/** Takes over what was typed. Text that is no valid day stays, marked as wrong. */
	function commit() {
		if (draft === null || rejected) return;
		if (draft === text) {
			draft = null;
			return;
		}
		if (!draft.trim()) {
			set(nothing());
			return;
		}

		const typed = parseDays(draft, range ? 2 : 1, locale)?.sort();
		const allowed = typed?.every(
			(day) => !(min && day < min) && !(max && day > max) && !unavailable?.(day)
		);
		if (typed && allowed) {
			set(range ? { start: typed[0], end: typed[1] } : typed[0]);
			return;
		}

		const kept = draft;
		set(nothing());
		draft = kept;
		rejected = true;
	}

	async function show() {
		if (disabled || readonly || open) return;
		open = true;
		await tick();
		// Halfway down a phone screen neither side has room; scroll until the one below does.
		const box = field?.getBoundingClientRect();
		if (!box || !panel) return;
		const height = panel.offsetHeight + 12;
		const missing = box.bottom + height - document.documentElement.clientHeight;
		if (missing > 0 && box.top < height) window.scrollBy({ top: missing });
	}

	function hide() {
		open = false;
	}

	function clear() {
		set(nothing());
		input?.focus();
	}

	function onpicked(next: string | DateRange) {
		set(next);
		hide();
		input?.focus();
	}

	async function enterCalendar() {
		commit();
		show();
		await tick();
		calendar?.focus();
	}

	function onkeydown(event: KeyboardEvent) {
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				enterCalendar();
				break;
			case 'Enter':
				// Enter first takes over the typed text; the next one submits the form.
				if (draft !== null && !rejected && draft !== text) event.preventDefault();
				commit();
				hide();
				break;
			case 'Escape':
				escape(event);
				break;
			case 'Tab':
				hide();
				break;
		}
	}

	function escape(event: KeyboardEvent) {
		if (!open) return;
		// Stop here, or the Modal or Drawer around this closes too.
		event.preventDefault();
		event.stopPropagation();
		hide();
		input?.focus();
	}

	function onpanelkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') return escape(event);
		if (event.key !== 'Tab' || !panel) return;

		// The panel sits at the end of <body>, so Tab has to be kept inside by hand.
		const stops = [
			...panel.querySelectorAll<HTMLElement>('button:not([disabled]):not([tabindex="-1"])')
		].filter((stop) => stop.offsetParent !== null);
		const at = stops.indexOf(document.activeElement as HTMLElement);
		const next = stops[(at + (event.shiftKey ? -1 : 1) + stops.length) % stops.length];
		event.preventDefault();
		next?.focus();
	}

	/** Clicks on the field but outside the input still focus it, and keep it focused. */
	function onfieldpointerdown(event: PointerEvent) {
		if (disabled) return;
		touch = event.pointerType === 'touch';
		if (event.target === input) return;
		event.preventDefault();
		input?.focus();
		if (open) hide();
		else show();
	}

	const sizes = {
		sm: 'h-8 gap-1 ps-2.5 pe-2 text-[0.8125rem]',
		md: 'h-9 gap-1.5 ps-3 pe-2.5 text-sm',
		lg: 'h-11 gap-1.5 ps-4 pe-3 text-[0.9375rem]'
	};
</script>

<!-- The input is the control; the box around it only forwards presses to it. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	bind:this={field}
	onpointerdown={onfieldpointerdown}
	class={cn(
		'flex w-full cursor-text items-center rounded-md border border-border bg-surface text-fg shadow-xs',
		'focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25',
		transition,
		sizes[size],
		wrong && 'border-danger focus-within:border-danger focus-within:ring-danger/25',
		disabled && 'cursor-not-allowed bg-muted opacity-60',
		className
	)}
>
	<input
		bind:this={input}
		{id}
		{disabled}
		{readonly}
		type="text"
		role="combobox"
		autocomplete="off"
		inputmode={touch ? 'none' : undefined}
		aria-haspopup="dialog"
		aria-expanded={open}
		aria-controls="{id}-calendar"
		aria-invalid={wrong || undefined}
		placeholder={placeholder ?? hint}
		{...rest}
		value={draft ?? text}
		oninput={(event) => {
			draft = event.currentTarget.value;
			rejected = false;
		}}
		{onkeydown}
		onclick={show}
		onblur={commit}
		class="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed"
	/>

	{#if clearable && (days.length || draft) && !disabled && !readonly}
		<button
			type="button"
			tabindex="-1"
			aria-label={labels?.clear ?? 'Clear'}
			onpointerdown={(event) => event.stopPropagation()}
			onclick={clear}
			class="cursor-pointer rounded-sm p-0.5 text-fg-subtle hover:text-fg"
		>
			<svg viewBox="0 0 24 24" fill="none" class="size-3.5" aria-hidden="true">
				<path
					d="m6 6 12 12M18 6 6 18"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
				/>
			</svg>
		</button>
	{/if}

	<svg
		viewBox="0 0 24 24"
		fill="none"
		aria-hidden="true"
		class={cn('size-4 shrink-0 text-fg-subtle', !disabled && !readonly && 'cursor-pointer')}
	>
		<path
			d="M4.75 9.5h14.5M8.5 3.75v3M15.5 3.75v3M6.75 5.25h10.5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6.75a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2Z"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg>

	{#each name ? days : [] as day, index (index)}
		<input type="hidden" {name} value={day} />
	{/each}
</div>

{#if open}
	<!-- Pressing inside the calendar must not take focus from the input. -->
	<div
		bind:this={panel}
		use:portal
		use:anchored={{ to: field, placement: 'bottom-start', offset: 4 }}
		use:clickOutside={{ handler: hide, ignore: [field] }}
		id="{id}-calendar"
		role="dialog"
		aria-label={labels?.open ?? 'Calendar'}
		tabindex="-1"
		onpointerdown={(event) => event.preventDefault()}
		onkeydown={onpanelkeydown}
		transition:fade={{ duration: 100 }}
		class="z-50 rounded-lg border border-border bg-surface p-3 shadow-lg"
	>
		<Calendar
			bind:this={calendar}
			{value}
			{range}
			{min}
			{max}
			{unavailable}
			{months}
			{locale}
			{weekStartsOn}
			{labels}
			onchange={onpicked}
		/>
	</div>
{/if}
