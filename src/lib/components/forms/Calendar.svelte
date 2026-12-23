<script lang="ts" module>
	export interface CalendarLabels {
		previous: string;
		next: string;
		/** The button above the days, which leads to the months and years. */
		zoom: string;
	}
</script>

<script lang="ts">
	import { tick, untrack } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '../../utils/cn.js';
	import { focusRing, transition } from '../../utils/styles.js';
	import {
		addDays,
		addMonths,
		firstDayOfWeek,
		isDay,
		startOfMonth,
		startOfWeek,
		today as getToday,
		utc,
		type DateRange
	} from '../../utils/date.js';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onchange' | 'children'> {
		/** `YYYY-MM-DD`, or `{ start, end }` with `range`. */
		value?: string | DateRange;
		/** Pick a first and a last day instead of a single one. */
		range?: boolean;
		/** First day that can be picked, as `YYYY-MM-DD`. */
		min?: string;
		/** Last day that can be picked, as `YYYY-MM-DD`. */
		max?: string;
		/** Return true for a day that cannot be picked, e.g. weekends. */
		unavailable?: (day: string) => boolean;
		/** Months side by side. On a phone only the first one shows. */
		months?: number;
		/** Defaults to the visitor's language. */
		locale?: string;
		/** 0 is Sunday. Defaults to what the locale does. */
		weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
		disabled?: boolean;
		/** Replaces the English button names for screen readers. */
		labels?: Partial<CalendarLabels>;
		class?: string;
		onchange?: (value: string | DateRange) => void;
	}

	let {
		value = $bindable(),
		range = false,
		min,
		max,
		unavailable,
		months = 1,
		locale,
		weekStartsOn,
		disabled = false,
		labels,
		class: className,
		onchange,
		...rest
	}: Props = $props();

	let names = $derived<CalendarLabels>({
		previous: 'Previous',
		next: 'Next',
		zoom: 'choose month and year',
		...labels
	});

	let root = $state<HTMLDivElement>();
	const today = getToday();

	let picked = $derived.by<DateRange>(() => {
		if (typeof value === 'object') {
			return isDay(value.start) && isDay(value.end) ? value : { start: '', end: '' };
		}
		return isDay(value) ? { start: value, end: value } : { start: '', end: '' };
	});

	const clamp = (day: string) => (min && day < min ? min : max && day > max ? max : day);

	/** First of the leftmost month on screen. */
	let view = $state(untrack(() => startOfMonth(picked.start || clamp(today))));
	/** The first end of a range, until the second one is picked. */
	let anchor = $state('');
	/** Where the range would end if picked now. */
	let preview = $state('');
	/** The day the keyboard is on. */
	let cursor = $state('');
	/** Months or years instead of days, in the month at `index`. */
	let zoom = $state<{ level: 'months' | 'years'; index: number; year: number } | null>(null);

	let visible = $derived(Array.from({ length: months }, (_, index) => addMonths(view, index)));
	const isVisible = (day: string) => visible.includes(startOfMonth(day));

	// Follow a value set from outside, but leave the view alone while it still shows it.
	$effect(() => {
		const day = picked.start;
		untrack(() => {
			if (day && !isVisible(day) && !(picked.end && isVisible(picked.end)))
				view = startOfMonth(day);
		});
	});

	/** The one day Tab lands on. */
	let tabStop = $derived(
		[cursor, picked.start, clamp(today)].find((day) => day && isVisible(day)) ?? clamp(view)
	);

	let shown = $derived.by<DateRange>(() => {
		if (!anchor) return picked;
		const other = preview || anchor;
		return anchor <= other ? { start: anchor, end: other } : { start: other, end: anchor };
	});

	/* -- text ----------------------------------------------------------------- */

	// Always Gregorian, because that is what the grid is.
	const formatter = (options: Intl.DateTimeFormatOptions) =>
		new Intl.DateTimeFormat(locale, { ...options, calendar: 'gregory', timeZone: 'UTC' });

	let monthYear = $derived(formatter({ month: 'long', year: 'numeric' }));
	let monthOnly = $derived(formatter({ month: 'short' }));
	let yearOnly = $derived(formatter({ year: 'numeric' }));
	let fullDay = $derived(formatter({ dateStyle: 'full' }));
	let digits = $derived(new Intl.NumberFormat(locale));

	let firstDay = $derived(weekStartsOn ?? firstDayOfWeek(locale));
	let weekdays = $derived.by(() => {
		const short = formatter({ weekday: 'short' });
		const long = formatter({ weekday: 'long' });
		const first = startOfWeek(today, firstDay);
		const names = Array.from({ length: 7 }, (_, index) => {
			const date = utc(addDays(first, index));
			return { short: short.format(date), long: long.format(date) };
		});
		// Arabic and a few others have no short form that fits a column.
		if (names.every((name) => name.short.length <= 4)) return names;
		const narrow = formatter({ weekday: 'narrow' });
		return names.map((name, index) => ({
			...name,
			short: narrow.format(utc(addDays(first, index)))
		}));
	});

	/** Always six weeks, so the panel does not change height between months. */
	const weeksOf = (month: string) => {
		const first = startOfWeek(month, firstDay);
		return Array.from({ length: 6 }, (_, week) =>
			Array.from({ length: 7 }, (_, index) => addDays(first, week * 7 + index))
		);
	};

	/* -- picking -------------------------------------------------------------- */

	const isOut = (day: string) => Boolean((min && day < min) || (max && day > max));
	const isBlocked = (day: string) => disabled || isOut(day) || Boolean(unavailable?.(day));

	function pick(day: string) {
		if (isBlocked(day)) return;
		cursor = day;

		if (range && !anchor) {
			anchor = day;
			preview = day;
			return;
		}

		value = range ? { start: anchor < day ? anchor : day, end: anchor < day ? day : anchor } : day;
		anchor = '';
		preview = '';
		onchange?.(value);
	}

	/* -- moving --------------------------------------------------------------- */

	const element = (day: string) =>
		root?.querySelector<HTMLElement>(`[data-day="${day}"]:not([data-outside])`);

	async function moveTo(day: string) {
		day = clamp(day);
		cursor = day;
		if (anchor) preview = day;
		if (day < view) view = startOfMonth(day);
		else if (!isVisible(day)) view = addMonths(startOfMonth(day), 1 - months);
		await tick();
		// On a phone the later months are there but hidden.
		if (element(day)?.offsetParent === null) {
			view = startOfMonth(day);
			await tick();
		}
		element(day)?.focus();
	}

	/** Puts the keyboard on the selected day, or on today. */
	export function focus() {
		zoom = null;
		return moveTo(tabStop);
	}

	const isRtl = () => root !== undefined && getComputedStyle(root).direction === 'rtl';

	function ondaykeydown(event: KeyboardEvent, day: string) {
		const forward = isRtl() ? -1 : 1;
		const page = event.shiftKey ? 12 : 1;
		const first = startOfWeek(day, firstDay);
		const moves: Record<string, () => string> = {
			ArrowRight: () => addDays(day, forward),
			ArrowLeft: () => addDays(day, -forward),
			ArrowDown: () => addDays(day, 7),
			ArrowUp: () => addDays(day, -7),
			Home: () => first,
			End: () => addDays(first, 6),
			PageDown: () => addMonths(day, page),
			PageUp: () => addMonths(day, -page)
		};
		const move = moves[event.key];
		if (!move || event.ctrlKey || event.metaKey || event.altKey) return;
		event.preventDefault();
		moveTo(move());
	}

	/* -- months and years ------------------------------------------------------ */

	const decade = (year: number) => year - (year % 12);

	let cells = $derived.by(() => {
		if (!zoom) return [];
		const { level, index, year } = zoom;
		const current = visible[index];

		return Array.from({ length: 12 }, (_, i) => {
			const inMonths = level === 'months';
			const y = inMonths ? year : decade(year) + i;
			const first = `${String(y).padStart(4, '0')}-${inMonths ? String(i + 1).padStart(2, '0') : '01'}-01`;
			const last = addDays(addMonths(first, inMonths ? 1 : 12), -1);
			const length = inMonths ? 7 : 4;
			return {
				first,
				text: (inMonths ? monthOnly : yearOnly).format(utc(first)),
				label: (inMonths ? monthYear : yearOnly).format(utc(first)),
				current: first.slice(0, length) === current.slice(0, length),
				now: first.slice(0, length) === today.slice(0, length),
				blocked: Boolean((min && last < min) || (max && first > max))
			};
		});
	});

	let zoomStop = $derived.by(() => {
		const current = cells.findIndex((cell) => cell.current && !cell.blocked);
		return current >= 0 ? current : cells.findIndex((cell) => !cell.blocked);
	});

	async function focusCell(index = zoomStop) {
		await tick();
		root?.querySelectorAll<HTMLElement>('[data-cell]')[index]?.focus();
	}

	function zoomOut(index: number) {
		if (!zoom || zoom.index !== index) {
			zoom = { level: 'months', index, year: Number(visible[index].slice(0, 4)) };
		} else if (zoom.level === 'months') {
			zoom.level = 'years';
		} else {
			zoom = null;
			return;
		}
	}

	function zoomIn(first: string) {
		if (!zoom) return;
		if (zoom.level === 'years') {
			zoom = { ...zoom, level: 'months', year: Number(first.slice(0, 4)) };
			focusCell();
			return;
		}
		view = addMonths(first, -zoom.index);
		zoom = null;
		moveTo(cursor && isVisible(cursor) ? cursor : first);
	}

	function oncellkeydown(event: KeyboardEvent, index: number) {
		if (event.key === 'PageDown' || event.key === 'PageUp') {
			event.preventDefault();
			page(event.key === 'PageDown' ? 1 : -1);
			focusCell();
			return;
		}
		const forward = isRtl() ? -1 : 1;
		const steps: Record<string, number> = {
			ArrowRight: forward,
			ArrowLeft: -forward,
			ArrowDown: 3,
			ArrowUp: -3
		};
		const step = steps[event.key];
		if (!step) return;
		event.preventDefault();
		if (cells[index + step]) focusCell(index + step);
	}

	/** The arrows at the top: a month, a year or twelve years, depending on the zoom. */
	function page(step: 1 | -1) {
		if (zoom) zoom.year += step * (zoom.level === 'months' ? 1 : 12);
		else view = addMonths(view, step);
	}

	let edge = $derived.by(() => {
		if (!zoom) return { from: view, to: addMonths(view, months) };
		const from = zoom.level === 'months' ? zoom.year : decade(zoom.year);
		const to = from + (zoom.level === 'months' ? 1 : 12);
		return {
			from: `${String(from).padStart(4, '0')}-01-01`,
			to: `${String(to).padStart(4, '0')}-01-01`
		};
	});

	function titleOf(index: number) {
		if (zoom?.index !== index) return '';
		if (zoom.level === 'months') return yearOnly.format(utc(edge.from));
		return `${yearOnly.format(utc(edge.from))} – ${yearOnly.format(utc(addDays(edge.to, -1)))}`;
	}

	const arrow = cn(
		'absolute top-0 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-fg-muted hover:bg-muted hover:text-fg',
		'disabled:pointer-events-none disabled:opacity-35',
		transition,
		focusRing
	);
</script>

<div
	bind:this={root}
	role="group"
	aria-disabled={disabled || undefined}
	{...rest}
	class={cn('relative inline-flex gap-6', disabled && 'opacity-60', className)}
>
	<button
		type="button"
		aria-label={names.previous}
		disabled={disabled || Boolean(min && edge.from <= min)}
		onclick={() => page(-1)}
		class={cn(arrow, 'end-8')}
	>
		<svg viewBox="0 0 24 24" fill="none" class="size-4 rtl:rotate-180" aria-hidden="true">
			<path
				d="m14 7-5 5 5 5"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	</button>
	<button
		type="button"
		aria-label={names.next}
		disabled={disabled || Boolean(max && edge.to > max)}
		onclick={() => page(1)}
		class={cn(arrow, 'end-0')}
	>
		<svg viewBox="0 0 24 24" fill="none" class="size-4 rtl:rotate-180" aria-hidden="true">
			<path
				d="m10 7 5 5-5 5"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	</button>

	{#each visible as month, index (index)}
		<div class={cn('w-63', index > 0 && 'max-sm:hidden')}>
			<div class="flex h-8 items-center pe-16">
				<button
					type="button"
					{disabled}
					onclick={() => zoomOut(index)}
					class={cn(
						'h-8 cursor-pointer rounded-md px-2.5 text-[0.9375rem] font-semibold text-fg hover:bg-muted disabled:pointer-events-none',
						transition,
						focusRing
					)}
				>
					<span aria-live="polite">
						{#if zoom?.index === index}
							{titleOf(index)}
						{:else}
							{#each monthYear.formatToParts(utc(month)) as part, i (i)}<span
									class={cn(part.type !== 'month' && 'font-normal text-fg-muted')}
									>{part.value}</span
								>{/each}
						{/if}
					</span>
					<span class="sr-only">, {names.zoom}</span>
				</button>
			</div>

			{#if zoom?.index === index}
				<div class="mt-2 grid h-65 grid-cols-3">
					{#each cells as cell, i (i)}
						<button
							type="button"
							data-cell
							tabindex={i === zoomStop ? 0 : -1}
							aria-label={cell.label}
							aria-pressed={cell.current}
							aria-disabled={cell.blocked || undefined}
							onclick={() => !cell.blocked && zoomIn(cell.first)}
							onkeydown={(event) => oncellkeydown(event, i)}
							class={cn(
								'h-9 cursor-pointer self-center rounded-sm px-2.5 text-start text-sm text-fg tabular-nums hover:bg-muted',
								transition,
								focusRing,
								cell.now && 'font-semibold underline decoration-2 underline-offset-4',
								cell.current && 'bg-accent text-accent-fg hover:bg-accent-hover',
								cell.blocked && 'cursor-not-allowed text-fg-subtle opacity-50 hover:bg-transparent'
							)}
						>
							{cell.text}
						</button>
					{/each}
				</div>
			{:else}
				<div
					role="grid"
					tabindex="-1"
					aria-label={monthYear.format(utc(month))}
					aria-multiselectable={range || undefined}
					onpointerleave={() => anchor && (preview = anchor)}
					class="mt-2"
				>
					<div role="row" class="grid grid-cols-7">
						{#each weekdays as name (name.long)}
							<span
								role="columnheader"
								aria-label={name.long}
								class="flex h-8 items-center justify-center text-xs text-fg-muted"
							>
								{name.short}
							</span>
						{/each}
					</div>

					{#each weeksOf(month) as week, row (row)}
						<div role="row" class="grid h-9.5 grid-cols-7">
							{#each week as day, column (column)}
								{@const outside = startOfMonth(day) !== month}
								{#if outside && months > 1}
									<span
										role="gridcell"
										class={cn(
											week.some((d) => startOfMonth(d) === month) && 'border-t border-border'
										)}
									></span>
								{:else}
									{@const blocked = isBlocked(day)}
									{@const inside = Boolean(shown.start) && day >= shown.start && day <= shown.end}
									{@const end = inside && (day === shown.start || day === shown.end)}
									{@const band = inside && shown.start !== shown.end}
									<div
										role="gridcell"
										aria-selected={inside}
										class={cn(
											'border-t border-border',
											band && 'bg-muted shadow-[inset_0_-2px_0_var(--ck-accent)]'
										)}
									>
										<button
											type="button"
											data-day={day}
											data-outside={outside || undefined}
											tabindex={day === tabStop && !outside ? 0 : -1}
											aria-label={fullDay.format(utc(day))}
											aria-current={day === today ? 'date' : undefined}
											aria-disabled={blocked || undefined}
											onclick={() => pick(day)}
											onkeydown={(event) => ondaykeydown(event, day)}
											onpointerenter={() => anchor && !blocked && (preview = day)}
											class={cn(
												'relative flex h-full w-full cursor-pointer items-center justify-center text-sm text-fg tabular-nums',
												transition,
												focusRing,
												'focus-visible:z-10',
												!inside && 'hover:bg-muted',
												outside && 'text-fg-subtle',
												day === today && 'font-semibold underline decoration-2 underline-offset-4',
												end && 'bg-accent font-medium text-accent-fg hover:bg-accent-hover',
												blocked &&
													'cursor-not-allowed text-fg-subtle opacity-50 hover:bg-transparent',
												blocked && day !== today && 'line-through'
											)}
										>
											{digits.format(Number(day.slice(8)))}
										</button>
									</div>
								{/if}
							{/each}
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{/each}
</div>
