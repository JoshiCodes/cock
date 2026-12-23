/**
 * Calendar math on `YYYY-MM-DD` strings.
 *
 * A day has no time zone, a `Date` always does. Keeping days as strings and
 * doing the math in UTC means nobody west of Greenwich loses one, and two days
 * compare with `<`.
 */

export interface DateRange {
	/** `YYYY-MM-DD`, or empty. */
	start: string;
	end: string;
}

const DAY = 86_400_000;

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

/** The day as a `Date` at midnight UTC. Format it with `timeZone: 'UTC'`. */
export const utc = (day: string) => new Date(`${day}T00:00:00Z`);

const fromUtc = (date: Date) => date.toISOString().slice(0, 10);

/** Builds a day, or returns null for one that does not exist, like 30 February. */
export function toDay(year: number, month: number, day: number): string | null {
	const text = `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
	const date = utc(text);
	return !Number.isNaN(date.getTime()) && fromUtc(date) === text ? text : null;
}

export function isDay(value: unknown): value is string {
	if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const date = utc(value);
	return !Number.isNaN(date.getTime()) && fromUtc(date) === value;
}

/** Today where the visitor is. */
export function today(): string {
	const now = new Date();
	return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const addDays = (day: string, count: number) =>
	fromUtc(new Date(utc(day).getTime() + count * DAY));

/** Moves by months and stays in the target month: 31 January plus one is 28 February. */
export function addMonths(day: string, count: number): string {
	const date = utc(day);
	const wanted = date.getUTCDate();
	date.setUTCDate(1);
	date.setUTCMonth(date.getUTCMonth() + count);
	const last = new Date(date);
	last.setUTCMonth(last.getUTCMonth() + 1);
	last.setUTCDate(0);
	date.setUTCDate(Math.min(wanted, last.getUTCDate()));
	return fromUtc(date);
}

export const startOfMonth = (day: string) => `${day.slice(0, 7)}-01`;

/** 0 is Sunday, as in `Date`. */
export const weekday = (day: string) => utc(day).getUTCDay();

export const startOfWeek = (day: string, firstDay: number) =>
	addDays(day, -((weekday(day) - firstDay + 7) % 7));

interface WeekInfo {
	firstDay: number;
}

// Only for browsers without week data in Intl.
const SUNDAY = 'US CA MX BR AR CO PE VE JP KR TW HK IN ID IL PH SG TH ZA PT'.split(' ');
const SATURDAY = 'AE AF BH DZ EG IQ IR JO KW LY OM QA SD SY'.split(' ');

/** The day a week starts on in this locale; 0 is Sunday. */
export function firstDayOfWeek(locale?: string): number {
	const resolved = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale);
	const source = resolved as Intl.Locale & { getWeekInfo?: () => WeekInfo; weekInfo?: WeekInfo };
	const info = source.getWeekInfo?.() ?? source.weekInfo;
	if (info) return info.firstDay % 7;

	const region = resolved.maximize().region ?? '';
	return SUNDAY.includes(region) ? 0 : SATURDAY.includes(region) ? 6 : 1;
}

type Field = 'day' | 'month' | 'year';

// Latin digits, so what the field shows is also what it can read back.
const numeric = (locale?: string) =>
	new Intl.DateTimeFormat(locale, {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		calendar: 'gregory',
		numberingSystem: 'latn',
		timeZone: 'UTC'
	});

/** A day the way the locale writes it in digits, e.g. `24.12.2026`. */
export const formatDay = (day: string, locale?: string) => numeric(locale).format(utc(day));

/** The pattern to type, in the locale's own letters: `dd/mm/yyyy`, `TT.MM.JJJJ`. */
export function dayPattern(locale?: string): string {
	const names = new Intl.DisplayNames(
		locale ?? new Intl.DateTimeFormat().resolvedOptions().locale,
		{
			type: 'dateTimeField'
		}
	);
	return numeric(locale)
		.formatToParts(utc('2026-12-24'))
		.map(({ type, value }) => {
			if (type !== 'day' && type !== 'month' && type !== 'year') return value;
			return ([...(names.of(type) ?? type)][0] ?? '').repeat(value.length);
		})
		.join('');
}

function readDay(groups: string[], order: Field[], now: string): string | null {
	const fields = groups[0].length === 4 ? (['year', 'month', 'day'] as Field[]) : order;
	const wanted = groups.length === 2 ? fields.filter((field) => field !== 'year') : fields;
	const parts: Partial<Record<Field, string>> = {};
	wanted.forEach((field, index) => (parts[field] = groups[index]));

	const current = Number(now.slice(0, 4));
	let year = parts.year ? Number(parts.year) : current;
	if (parts.year && parts.year.length <= 2) {
		// Two digits mean the closest sensible century: 27 is ahead, 84 is a birthday.
		year += Math.floor(current / 100) * 100;
		if (year > current + 20) year -= 100;
	}
	return toDay(year, Number(parts.month), Number(parts.day));
}

/**
 * Reads typed days in the order the locale writes them. ISO works everywhere,
 * separators do not matter and the year can be left out. Returns null unless
 * the text holds exactly `count` real days.
 */
export function parseDays(text: string, count: 1 | 2, locale?: string): string[] | null {
	const groups = text.match(/\d+/g) ?? [];
	const size = groups.length / count;
	if (size !== 2 && size !== 3) return null;

	const order = numeric(locale)
		.formatToParts(utc('2026-12-24'))
		.map((part) => part.type)
		.filter((type): type is Field => type === 'day' || type === 'month' || type === 'year');

	const now = today();
	const days: string[] = [];
	for (let i = 0; i < groups.length; i += size) {
		const day = readDay(groups.slice(i, i + size), order, now);
		if (!day) return null;
		days.push(day);
	}
	return days;
}
