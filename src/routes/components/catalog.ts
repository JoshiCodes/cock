/**
 * What the sources cannot say: how a component behaves, which keys it answers
 * to, and which other component you probably wanted instead.
 *
 * Props, types and defaults are not in here. They are read out of the component
 * sources by props.server.ts, so they cannot drift.
 */

export interface CategoryMeta {
	id: string;
	title: string;
	blurb: string;
}

export interface ComponentMeta {
	/** The exported component name, and the heading of its page. */
	name: string;
	slug: string;
	category: string;
	/** One line, used on the index and in search results. */
	summary: string;
	/** The opening paragraph of the page. */
	description?: string;
	/**
	 * The punchline after the opening paragraph. Only the page shows it: the
	 * search results and the llms files are meant to be useful to strangers.
	 */
	joke?: string;
	/** Parts documented on the same page, e.g. Card and its header. */
	parts?: string[];
	/** Other exports the page covers, e.g. the `toast` helper. */
	exports?: string[];
	/** Signatures of the functions among those exports. Components have their props read instead. */
	functions?: { name: string; type: string; description: string }[];
	/** How to call them, for llms-full.txt. No jokes in here: models copy it into real sites. */
	usage?: string;
	/** Code the component needs somewhere else before the examples work, e.g. a layout. */
	setup?: { file: string; code: string };
	/** `[keys, what happens]`. Only where the component adds something. */
	keyboard?: [string, string][];
	/** Behavior worth knowing before you reach for it. */
	notes?: string[];
	related?: string[];
}

export const categories: CategoryMeta[] = [
	{
		id: 'primitives',
		title: 'Primitives',
		blurb: 'The small stuff that ends up in every screen. Small, but it gets the job done.'
	},
	{ id: 'layout', title: 'Layout', blurb: 'Boxes to put it in.' },
	{
		id: 'forms',
		title: 'Forms',
		blurb: 'Inputs, their labels and their error states. They handle input really well.'
	},
	{
		id: 'feedback',
		title: 'Feedback',
		blurb: 'Telling people what happened. Nobody likes to be left hanging.'
	},
	{
		id: 'overlays',
		title: 'Overlays',
		blurb: 'Everything that renders above the page. They always end up on top.'
	},
	{
		id: 'navigation',
		title: 'Navigation',
		blurb: 'Moving between views and pages without pulling out of the app.'
	},
	{
		id: 'data',
		title: 'Data',
		blurb: 'Numbers and tables, without a chart library. We measured from the base.'
	},
	{
		id: 'effects',
		title: 'Effects',
		blurb: 'Motion for landing pages and empty states. They all know when to stop.'
	}
];

const portalNote =
	'Renders into `<body>` and positions itself against its trigger, so an `overflow: hidden` ancestor or a scrolling table cannot clip it.';
const motionNote =
	'Skips straight to the final state when the visitor has reduced motion turned on.';
const srNote = 'Screen readers get the finished text, not the animation.';

export const components: ComponentMeta[] = [
	/* -- primitives ---------------------------------------------------------- */
	{
		name: 'Button',
		slug: 'button',
		category: 'primitives',
		summary: 'Six variants, five sizes, a loading state and an anchor mode.',
		description:
			'The one component everything else borrows from. Pass `href` and it renders an `<a>` with the same look, which saves wrapping buttons in links and getting the keyboard behavior wrong.',
		joke: 'Six ways to get pushed.',
		notes: [
			'`loading` disables the button and shows a spinner, so a double submit is not possible while a request is in flight.',
			'With `href` the component renders an `<a>`; `disabled` then becomes `aria-disabled` plus `tabindex="-1"`, because a link cannot be disabled.',
			'Every other attribute is forwarded, so `type="submit"`, `form` and `onclick` work as usual.'
		],
		related: ['link', 'copy-button', 'theme-toggle', 'dropdown-menu']
	},
	{
		name: 'Link',
		slug: 'link',
		category: 'primitives',
		summary: 'An inline text link that knows when it leaves the site.',
		description:
			'For links inside running text, footers and fine print. A URL that starts with `https://` opens in a new tab, gets a small arrow and the `rel` that goes with it; everything else stays a plain link.',
		joke: 'It knows when to pull out, and opens a new tab for it.',
		notes: [
			'An external link gets `target="_blank"` and `rel="noopener noreferrer"` unless you pass your own. Screen readers hear `newTabLabel` after the text, so nobody is surprised by the new tab.',
			'Every absolute URL counts as external, your own domain included. Pass `external={false}` for those, or `external` to mark a relative one.',
			'The underline sits at 35% of the text color and fills in on hover, so a paragraph full of links still reads as a paragraph.',
			'Wants to look like a button? Use `Button` with `href` instead.'
		],
		related: ['button', 'breadcrumb', 'navbar']
	},
	{
		name: 'Badge',
		slug: 'badge',
		category: 'primitives',
		summary: 'A small status label, with an optional leading dot.',
		joke: 'Label things. It helps everyone know where they stand.',
		related: ['alert', 'stat', 'status-dot']
	},
	{
		name: 'StatusDot',
		slug: 'status-dot',
		category: 'primitives',
		summary: 'A colored dot for up, down and everything in between.',
		description:
			'For the places a whole badge is too much: a row in a list of services, a line in a table, next to a name. It sits still. If something is on fire, the color says so.',
		joke: 'If yours burns, get it checked.',
		notes: [
			'With text next to it the dot is decoration and hidden from screen readers. On its own it is an image, and `label` is what gets read out.',
			'Uses the same tones as `Badge`, `Alert` and `HistoryBar`, so a status means the same color everywhere.'
		],
		related: ['badge', 'avatar', 'history-bar']
	},
	{
		name: 'RelativeTime',
		slug: 'relative-time',
		category: 'primitives',
		summary: '"5 minutes ago", kept current, with the exact time on hover.',
		description:
			"A `<time>` element that says how long ago something was, in the visitor's language, and keeps saying it correctly while the tab stays open.",
		joke: '"4 seconds ago" is a perfectly respectable time.',
		notes: [
			'Built on `Intl.RelativeTimeFormat`, so there are no locale files to ship; `numeric="auto"` gives "yesterday" instead of "1 day ago".',
			'The server renders with its own clock and the browser corrects the text after hydration. Pass `now` to pin the reference point, in tests or screenshots.',
			'Updates every second for the first minute, then less often as the wording changes less often.'
		],
		related: ['timeline', 'tooltip']
	},
	{
		name: 'Avatar',
		slug: 'avatar',
		category: 'primitives',
		summary: 'Picture, initials or a fallback glyph, with a status dot.',
		joke: 'Without a picture is fine. Nobody asked for that kind of picture anyway.',
		notes: [
			'Falls back to initials from `name` when `src` is missing or fails to load, and to a neutral glyph when there is no name either.',
			'Overlapping a row of avatars is a `-space-x-2` on the wrapper and a ring on each one; there is no separate group component.'
		],
		related: ['badge', 'skeleton']
	},
	{
		name: 'CopyButton',
		slug: 'copy-button',
		category: 'primitives',
		summary: 'Copies a string and confirms it in place.',
		joke: "One touch and it's done.",
		notes: [
			'Uses the asynchronous clipboard API, which browsers only allow from a real click on a secure origin. If the write is refused the button simply does not change.'
		],
		related: ['button', 'code']
	},
	{
		name: 'ThemeToggle',
		slug: 'theme-toggle',
		category: 'primitives',
		summary: 'Light and dark, or a segmented control that adds system.',
		joke: 'Some prefer it with the lights off.',
		notes: [
			'Writes through the `theme` state, so the choice is stored and every other instance updates with it.',
			'Pair it with the no-flash script, or the page renders in the wrong scheme for a frame.'
		],
		related: ['button']
	},
	{
		name: 'Spinner',
		slug: 'spinner',
		category: 'primitives',
		summary: 'A borrowed-border spinner that takes the current text color.',
		joke: 'For when it takes a while to get going.',
		related: ['progress-ring', 'skeleton', 'button']
	},
	{
		name: 'Skeleton',
		slug: 'skeleton',
		category: 'primitives',
		summary: 'Gray placeholder blocks, with a shortcut for stacked text lines.',
		joke: 'The only bone in the kit. Everything else runs on blood flow.',
		related: ['spinner', 'empty-state']
	},
	{
		name: 'Separator',
		slug: 'separator',
		category: 'primitives',
		summary: 'A hairline, horizontal or vertical, optionally with a label.',
		joke: 'Sometimes you just need a little space.',
		related: ['card']
	},
	{
		name: 'Kbd',
		slug: 'kbd',
		category: 'primitives',
		summary: 'A key cap for documenting shortcuts.',
		joke: 'Fingers only.',
		related: ['code', 'command-palette']
	},
	{
		name: 'Code',
		slug: 'code',
		category: 'primitives',
		summary: 'Inline code, bordered so it separates from the sentence.',
		joke: 'Short is fine here.',
		related: ['kbd', 'terminal']
	},

	/* -- layout -------------------------------------------------------------- */
	{
		name: 'Card',
		slug: 'card',
		category: 'layout',
		summary: 'A bordered box with optional header, content and footer parts.',
		description:
			'Flat by default: a border and nothing else. Ask for depth with `variant`, or skip the parts entirely and set `padding` when all you want is a box.',
		joke: 'Comes in four positions.',
		parts: ['CardHeader', 'CardTitle', 'CardDescription', 'CardContent', 'CardFooter'],
		notes: [
			'`CardHeader` takes an `actions` snippet for the top right corner, which is where a badge or a menu button usually goes.',
			'On a dark background a shadow is nearly invisible, so `elevated` also lightens the surface.'
		],
		related: ['empty-state', 'separator']
	},
	{
		name: 'EmptyState',
		slug: 'empty-state',
		category: 'layout',
		summary: 'The dashed box for lists that have nothing in them yet.',
		joke: 'Nothing is up. Be kind about it.',
		related: ['card', 'skeleton']
	},
	{
		name: 'Resizable',
		slug: 'resizable',
		category: 'layout',
		summary: 'Panels with a line between them you can drag.',
		description:
			'For layouts that people arrange themselves: a file tree beside an editor, a preview under the code. Put `ResizablePanel`s in a `Resizable` with a `ResizableHandle` between each pair, and nest groups for a grid.',
		joke: 'Finally something that does get bigger when you pull on it.',
		parts: ['ResizablePanel', 'ResizableHandle'],
		keyboard: [
			['← → / ↑ ↓', 'Moves the focused handle by 5%'],
			['Home / End', 'Shrinks or grows the panel before it as far as it may go']
		],
		notes: [
			'Sizes and limits are percentages of the group. Panels without a `size` share what the others leave.',
			'Dragging respects both neighbors: a handle stops when either panel reaches its `min` or `max`.',
			'Each handle is a focusable `separator` that reports the panel size, which is the ARIA pattern for a splitter.',
			'The group fills its parent, so give the parent a height. `onresize` hands you the sizes to store if the layout should survive a reload.'
		],
		related: ['scroll-area', 'card']
	},
	{
		name: 'ScrollArea',
		slug: 'scroll-area',
		category: 'layout',
		summary: 'Thin, themed scrollbars, with shadows where there is more to see.',
		description:
			'The native scrollbar, styled to match the theme, so scrolling, touch and the keyboard behave exactly as the platform does. Shadows on the edges show that there is more content in that direction, and fade out when there is not.',
		joke: 'There is more down there than you think.',
		notes: [
			'Set the height on the component: a `max-h-*` grows with the content up to that size, a `h-*` is fixed.',
			'While the content overflows, the region becomes focusable with `tabindex="0"`, so it can be scrolled with the arrow keys. Give it a `label`, since a focusable region needs a name.',
			'Chrome, Edge and Firefox read the standard `scrollbar-color`; older Safari falls back to the prefixed pseudo-elements. Nothing is reimplemented in JavaScript.'
		],
		related: ['table', 'card']
	},

	/* -- forms --------------------------------------------------------------- */
	{
		name: 'Field',
		slug: 'field',
		category: 'forms',
		summary: 'Wires a label, help text and error message to one control.',
		description:
			'Generates an id, points the label at it and sets `aria-describedby`, then hands all three to you through a snippet. It is the piece that stops every form growing its own slightly different label markup.',
		joke: 'It tells you exactly where to put it.',
		notes: [
			'`error` replaces `description` while it is set, and switches the control to its invalid styling.',
			'The snippet receives `id`, `invalid` and `aria-describedby`. Spread the rest onto the control so the wiring survives.'
		],
		related: ['label', 'input', 'select']
	},
	{
		name: 'Input',
		slug: 'input',
		category: 'forms',
		summary: 'Text input in three sizes, with slots inside either end.',
		joke: 'Pick the size you can handle.',
		notes: [
			'`bind:value` keeps a string even for `type="number"`, because the component writes through the input event rather than the native binding.',
			'`leading` is not interactive; put a button in `trailing` if it needs to be clickable.'
		],
		related: ['field', 'textarea', 'tag-input']
	},
	{
		name: 'NumberInput',
		slug: 'number-input',
		category: 'forms',
		summary: 'A quantity field with step buttons that does not lose what you typed.',
		description:
			'A number field built on `type="text"`. A native number input empties itself the moment a stray letter lands in it, changes value when the scroll wheel passes over, and hands back an empty string for anything it considers invalid — so the component never sees what the person actually typed. This one parses the text itself.',
		joke: 'Adding a few inches has never been this easy.',
		notes: [
			'`value` is `number | null`. An empty field is `null`, which is not the same as `0`, and a form that treats them alike is a bug waiting for a quantity of zero.',
			'Clamping to `min` and `max` happens on blur, not on every keystroke, or typing `100` into a field capped at 50 would stop at `5`.',
			'`step` decides the decimal places, so a step of `0.25` keeps two and never shows `0.30000000000000004`.',
			'The step buttons are out of the tab order: the field is already a spinbutton, and the arrow keys do the same job.'
		],
		keyboard: [
			['↑ / ↓', 'One step'],
			['Page Up / Page Down', 'Ten steps'],
			['Home / End', 'Jumps to min or max, when they are set']
		],
		related: ['input', 'slider', 'field']
	},
	{
		name: 'Textarea',
		slug: 'textarea',
		category: 'forms',
		summary: 'Multi-line input that can grow with its content.',
		joke: 'A grower, not a shower.',
		related: ['input', 'field']
	},
	{
		name: 'Select',
		slug: 'select',
		category: 'forms',
		summary: 'The native select, styled, with an options array or your own markup.',
		joke: 'No shame in a short one.',
		notes: [
			'A real `<select>`, so the phone opens its own picker and the keyboard behavior is the platform one.'
		],
		related: ['combobox', 'field', 'dropdown-menu']
	},
	{
		name: 'ColorPicker',
		slug: 'color-picker',
		category: 'forms',
		summary: 'A small color picker: one area, one hue slider, one text field.',
		description:
			'Drag in the area for saturation and lightness, slide for the hue, or type a value. It works in OKLCH like the theme does, and every point in the area is a color a normal screen can show.',
		joke: 'If it turns blue, take a break.',
		exports: ['parseColor', 'formatOklch', 'oklchToHex'],
		keyboard: [
			['← →', 'Less or more saturation, in the area'],
			['↑ ↓', 'Lighter or darker, in the area'],
			['Shift', 'Held with an arrow, moves ten times as far']
		],
		notes: [
			'`value` is an `oklch(…)` string. The text field also takes hex, and converts it.',
			'It renders inline. For a swatch that opens a picker, put it in a `Popover`.'
		],
		related: ['popover', 'slider']
	},
	{
		name: 'Combobox',
		slug: 'combobox',
		category: 'forms',
		summary: 'A select you can type into, for one value or several.',
		description:
			'For the lists that are too long to scroll: countries, people, tags. Typing narrows the options, ignoring case and accents, and the keyboard never has to leave the input. With `multiple` the choices become chips inside the field.',
		joke: 'For when one is not enough.',
		keyboard: [
			['↓ ↑', 'Opens the list, then moves through it, skipping disabled options'],
			['Enter', 'Picks the highlighted option'],
			['Esc', 'Closes the list without picking'],
			['Backspace', 'With `multiple` and an empty input, removes the last chip']
		],
		notes: [
			'Follows the ARIA combobox pattern: focus stays in the input and `aria-activedescendant` points at the highlighted option, so screen readers announce it as you move.',
			'The list opens on a click, an arrow key or the first letter typed, not on focus, so tabbing through a form does not pop it open.',
			'Reopening shows every option again; it only filters once you type. A single combobox puts its label back in the input when it closes.',
			'Give it a `name` and it renders hidden inputs, one per value, so a plain form submit carries the selection.',
			portalNote,
			'Use `Select` when the list is short. A native select gets the phone its own picker, which is hard to beat.'
		],
		related: ['select', 'tag-input', 'command-palette']
	},
	{
		name: 'Calendar',
		slug: 'calendar',
		category: 'forms',
		summary: 'A month to pick a day or a range from.',
		description:
			"The panel inside `DatePicker`, on its own. Month names, weekday order and digits come from `Intl`, so it speaks the visitor's language without a locale file. Click the month to jump to another one, or to another year.",
		joke: 'Pick any morning you like. He will be up.',
		keyboard: [
			['← →', 'A day back or ahead'],
			['↑ ↓', 'A week back or ahead'],
			['Home End', 'First or last day of the week'],
			['PageUp PageDown', 'A month back or ahead; with Shift, a year'],
			['Enter', 'Picks the day']
		],
		notes: [
			'Values are `YYYY-MM-DD` strings, not `Date` objects. A day has no time zone, so it cannot slip to the day before on its way to the server.',
			'With `range`, `value` only changes once both ends are picked. The order does not matter.',
			'A range may contain unavailable days; it just cannot start or end on one.',
			'`min` and `max` close off everything before and after. `unavailable` gets each day as a string and returns `true` for the ones nobody can pick.'
		],
		related: ['date-picker', 'heatmap']
	},
	{
		name: 'DatePicker',
		slug: 'date-picker',
		category: 'forms',
		summary: 'A date field you can type into, with a calendar below it.',
		description:
			'Type the date the way you would write it, or pick it. The field reads the order your locale uses, takes any separator and fills in a missing year. With `range` it takes two.',
		joke: 'With a package name like this, it is the closest you will get to a date.',
		keyboard: [
			['↓', 'Opens the calendar and moves into it'],
			['Enter', 'Takes over what was typed, or picks the day'],
			['Esc', 'Closes the calendar']
		],
		notes: [
			'Values are `YYYY-MM-DD` strings whatever the field displays, and that is what a form submits when you give it a `name`. A range submits two values under that name.',
			'Text that is not a date, or not one you allow, stays in the field, turns it red and empties the value.',
			'On a touch screen the calendar opens without the on-screen keyboard.',
			portalNote
		],
		related: ['calendar', 'input', 'popover']
	},
	{
		name: 'Checkbox',
		slug: 'checkbox',
		category: 'forms',
		summary: 'Checkbox with a label, help text and an indeterminate state.',
		joke: 'Consent in one box. Never check it for someone else.',
		related: ['switch', 'radio-group']
	},
	{
		name: 'RadioGroup',
		slug: 'radio-group',
		category: 'forms',
		summary: 'A set of radios that share a name and a bound value.',
		joke: 'Strictly one at a time. It is old-fashioned like that.',
		parts: ['Radio'],
		notes: [
			'`Radio` reads the group through context, so it has to sit inside a `RadioGroup`. On its own it throws with a readable message rather than silently doing nothing.'
		],
		related: ['checkbox', 'select']
	},
	{
		name: 'Rating',
		slug: 'rating',
		category: 'forms',
		summary: 'Stars to give, or to show an average.',
		joke: 'Be honest. It can take it.',
		notes: [
			'Built from real radio buttons, so the arrow keys, form submission and screen readers behave as they do for any radio group.',
			'Clicking the current rating again clears it, which a plain radio group cannot do.',
			'`readonly` draws fractions, so an average of 3.6 shows three stars and most of a fourth, and is announced as "3.6 out of 5".',
			'`tone` takes the filled stars into a theme color and follows light and dark mode; `color` takes any CSS color instead, including a variable of your own.'
		],
		related: ['radio-group', 'slider']
	},
	{
		name: 'SegmentedControl',
		slug: 'segmented-control',
		category: 'forms',
		summary: 'A short list of options as one strip, for choices worth seeing.',
		description:
			'For three or four options that fit on screen, where a select would hide the answer behind a click. It is a radio group, not a tab list: it picks a value rather than swapping a panel, and the arrow keys select as they move, which is how a radio group is meant to behave.',
		joke: "Lay it all out on the table, as long as it isn't too long.",
		notes: [
			'Reach for `Select` once the list gets long or the labels get wordy; this one stops being readable at about four.',
			'The whole strip is one stop in the tab order. Tab moves past it, the arrows move inside it.',
			'`stretch` fills the width, which is what you want in a narrow column or on a phone.'
		],
		keyboard: [
			['← / → or ↑ / ↓', 'Moves to the next option and selects it'],
			['Home / End', 'First or last option']
		],
		exports: ['SegmentedOption'],
		related: ['radio-group', 'tabs', 'select']
	},
	{
		name: 'Stepper',
		slug: 'stepper',
		category: 'forms',
		summary: 'A multi-step form with progress, validation and a finish line.',
		description:
			'Splits a long form into steps. The progress row comes from a `steps` array, the content from a snippet that gets the current step, and Back, Next and Finish are built in. `validate` decides whether Next may move on, and both it and `onfinish` may be async.',
		joke: 'Foreplay for long forms.',
		notes: [
			'With `linear`, the default, only steps already reached can be clicked; the ones ahead wait. Turn it off for a form that can be filled in any order.',
			'After every move focus goes to the new step, which is announced as "Step 2 of 3", so keyboard and screen reader users do not have to find their way back down.',
			'While `validate` or `onfinish` is pending the button shows a spinner and the steps are locked, so nothing gets submitted twice.',
			'On a phone only the current step keeps its title in the progress row; the others are numbers.'
		],
		related: ['field', 'tabs', 'progress']
	},
	{
		name: 'Switch',
		slug: 'switch',
		category: 'forms',
		summary: 'An on/off toggle for settings that apply immediately.',
		joke: 'Turns on instantly. Lucky.',
		notes: [
			'A `role="switch"` button, not a checkbox. Use it for things that take effect at once; use a checkbox inside a form that gets submitted.'
		],
		related: ['checkbox', 'theme-toggle']
	},
	{
		name: 'Slider',
		slug: 'slider',
		category: 'forms',
		summary: 'A styled range input with an optional formatted value.',
		joke: 'Back and forth until it feels right.',
		related: ['progress', 'input']
	},
	{
		name: 'PinInput',
		slug: 'pin-input',
		category: 'forms',
		summary: 'One box per character, for verification codes.',
		joke: 'Goes in one digit at a time.',
		keyboard: [
			['Backspace', 'Clears the current box, or steps back and clears the previous one'],
			['← →', 'Moves between boxes'],
			['Paste', 'Fills from the box you pasted into, ignoring anything that does not fit']
		],
		notes: [
			'The first box carries `autocomplete="one-time-code"`, so the phone offers the code from the SMS.'
		],
		related: ['input', 'field']
	},
	{
		name: 'TagInput',
		slug: 'tag-input',
		category: 'forms',
		summary: 'Free-text tags with keyboard editing and a limit.',
		joke: 'Take as many as you can handle, then set `max`.',
		keyboard: [
			['Enter or ,', 'Adds the tag being typed'],
			['Backspace', 'On an empty field, removes the last tag'],
			['Paste', 'Splits on commas and newlines']
		],
		notes: [
			'A rejected tag — duplicate, over the limit or turned down by `validate` — flashes instead of disappearing silently, so Enter never looks broken.'
		],
		related: ['input', 'badge']
	},
	{
		name: 'FileDrop',
		slug: 'file-drop',
		category: 'forms',
		summary: 'A drop zone that is also a real file input.',
		description:
			'A `<label>` wrapped around a hidden file input, which is the whole trick: clicking, tabbing to it and pressing Enter all work because the browser already does them. The drag handling is the only part written by hand.',
		joke: 'It checks the size at the door. Nothing personal.',
		notes: [
			'`accept` is checked on dropped files too. The browser only enforces it in its own dialog, so a drop would otherwise hand you the PDF you said you did not want.',
			'Files that fail `accept` or `maxSize` are named in the box until the next pick. `onreject` gets them too, with the reason.',
			'`rejectMessage` changes that wording, for another language or another tone. Return an empty string to show nothing.',
			'The input is cleared after every pick, so choosing the same file again after removing it still fires.',
			'`multiple` appends to the list rather than replacing it; a single-file drop zone replaces.'
		],
		keyboard: [['Tab, then Enter or Space', 'Opens the file dialog']],
		related: ['tag-input', 'empty-state', 'progress']
	},
	{
		name: 'SaveBar',
		slug: 'save-bar',
		category: 'forms',
		summary: 'A bar that flies in from the bottom while a form has unsaved changes.',
		description:
			'Instead of a Save button that sits there all the time, the bar shows up once something changed and leaves again after saving. Drive `show` from your own dirty check; the bar does not look at the form itself.',
		joke: 'Always wrap it up before you leave.',
		notes: [
			'`show` decides everything. Compare the current values with the saved ones and pass the result, so typing a change and undoing it hides the bar again.',
			'While the bar is shown, ⌘S or Ctrl+S calls `onsave` instead of opening the browser’s save dialog. Pass `hotkey={false}` to leave the shortcut alone.',
			'`saving` puts a spinner on the button and ignores the shortcut until it is false again, so a slow request is not sent twice.',
			'`guard` asks before the tab is closed or reloaded while there is something to save. Navigation inside a SvelteKit app is yours to handle with `beforeNavigate`.',
			'The discard button only appears with `ondiscard`.',
			'`contained` keeps the bar where it is written and pins it to the bottom of the nearest positioned parent, for a settings panel inside a modal, a drawer or a card. Give that parent `relative` and some bottom padding.',
			'Otherwise it renders into `<body>`, centered above the bottom edge of the window. Leave some padding at the end of a long form so the bar does not cover the last field.'
		],
		keyboard: [['⌘S / Ctrl+S', 'Calls `onsave` while the bar is shown']],
		related: ['button', 'toaster', 'field']
	},
	{
		name: 'Label',
		slug: 'label',
		category: 'forms',
		summary: 'A form label with an optional required marker.',
		joke: 'Say what it is. People get it wrong in the dark.',
		related: ['field']
	},

	/* -- feedback ------------------------------------------------------------ */
	{
		name: 'Alert',
		slug: 'alert',
		category: 'feedback',
		summary: 'An inline message in six tones, optionally dismissible.',
		joke: 'If it lasts longer than four hours, see a doctor.',
		notes: [
			'Alerts stay in the layout and stay put. For something that happened elsewhere, use a toast.'
		],
		related: ['toaster', 'badge']
	},
	{
		name: 'Toaster',
		slug: 'toaster',
		category: 'feedback',
		summary: 'The toast container, plus the `toast` function that feeds it.',
		description:
			'Mount `Toaster` once in your root layout, then call `toast()` from anywhere — including outside a component, since the queue is plain state rather than context.',
		joke: 'Pops up unannounced and goes down on its own.',
		exports: ['toast'],
		functions: [
			{
				name: 'toast',
				type: '(title: string, options?: ToastOptions) => string',
				description:
					'Shows a toast and returns its id. `toast.success`, `toast.warning`, `toast.error` and `toast.info` work the same and set the variant.'
			},
			{
				name: 'toast.loading',
				type: '(title: string, options?: ToastOptions) => string',
				description: 'Shows a spinner and stays until you update or dismiss it.'
			},
			{
				name: 'toast.update',
				type: '(id: string, options: ToastOptions) => boolean',
				description:
					'Changes a toast in place and restarts its timer. Returns `false` if it is already gone.'
			},
			{
				name: 'toast.promise',
				type: '(work: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>) => Promise<T>',
				description:
					'One toast from loading to result. `success` and `error` take a message, or a function that gets the value or the reason.'
			},
			{
				name: 'toast.dismiss',
				type: '(id: string) => void',
				description: 'Removes one toast.'
			},
			{
				name: 'toast.clear',
				type: '() => void',
				description: 'Removes all of them.'
			}
		],
		usage: `toast.success('Changes saved');
toast.error('Upload failed', { duration: 0, action: { label: 'Retry', onclick: retry } });

// One toast that follows a promise
toast.promise(save(), {
	loading: 'Saving',
	success: (result) => \`Saved \${result.name}\`,
	error: 'Could not save'
});

// Or step by step
const id = toast.loading('Uploading');
toast.update(id, { title: 'Processing' });
toast.update(id, { variant: 'success', title: 'Done' });`,
		setup: {
			file: 'src/routes/+layout.svelte',
			code:
				`<script lang="ts">
	import { Toaster } from '@joshicodes/cock';

	let { children } = $props();
<` +
				`/script>

{@render children()}

<Toaster position="bottom-right" />`
		},
		notes: [
			'Without a mounted `Toaster`, `toast()` still queues the message but nothing shows up. Mount it once; a second one shows every toast twice.',
			'`toast.success`, `toast.warning`, `toast.error` and `toast.info` set the variant. All of them take the same options as `toast()`.',
			'`duration: 0` keeps a toast until it is dismissed, which is what you want for an error with a retry action.',
			'`toast()` returns an id that `toast.dismiss(id)` and `toast.update(id, options)` take.',
			'`toast.promise()` hands the promise back, so you can still await the result or catch the error yourself.',
			'A loading toast has no close button and no timer. It stays until it is updated or dismissed.'
		],
		related: ['alert', 'modal']
	},
	{
		name: 'Progress',
		slug: 'progress',
		category: 'feedback',
		summary: 'A determinate or indeterminate bar.',
		joke: 'Length, measured honestly.',
		related: ['progress-ring', 'spinner', 'slider']
	},
	{
		name: 'ProgressRing',
		slug: 'progress-ring',
		category: 'feedback',
		summary: 'The round version, for tight spots and dashboards.',
		joke: 'Yes, a cock ring. We know.',
		related: ['progress', 'spinner']
	},
	{
		name: 'Tooltip',
		slug: 'tooltip',
		category: 'feedback',
		summary: 'A short hint on hover and on keyboard focus.',
		joke: 'Just the tip.',
		notes: [
			portalNote,
			'Opens on focus as well as hover, so it is reachable without a mouse. Never put anything in it that is only available there.'
		],
		related: ['popover', 'kbd']
	},

	/* -- overlays ------------------------------------------------------------ */
	{
		name: 'Modal',
		slug: 'modal',
		category: 'overlays',
		summary: 'A centered dialog with a backdrop, focus trap and footer slot.',
		joke: "Keeps you tied up until you say the safe word. It's Escape.",
		keyboard: [
			['Esc', 'Closes, unless `dismissible` is false'],
			['Tab', 'Cycles inside the dialog']
		],
		notes: [
			portalNote,
			'Locks body scrolling while open, counted, so nested overlays do not unlock it early.',
			'Focus moves to the first focusable element and returns to the opener on close.'
		],
		related: ['confirm-dialog', 'drawer', 'popover', 'command-palette']
	},
	{
		name: 'ConfirmDialog',
		slug: 'confirm-dialog',
		category: 'overlays',
		summary: 'Ask before you delete, with `await confirm()` instead of a modal and its state.',
		description:
			'Mount `ConfirmDialog` once in your root layout, then `await confirm()` from any event handler. It resolves to `true` or `false`, like the one built into the browser, but it follows your theme.',
		joke: 'Always ask first. No means no, and so does Escape.',
		exports: ['confirm'],
		functions: [
			{
				name: 'confirm',
				type: '(title: string, options?: ConfirmOptions) => Promise<boolean>',
				description:
					'Asks the question and resolves to the answer. `variant: "danger"` paints the confirm button red.'
			}
		],
		usage: `const sure = await confirm('Delete this project?', {
	description: 'This cannot be undone.',
	confirmLabel: 'Delete project',
	variant: 'danger'
});
if (sure) await remove();`,
		setup: {
			file: 'src/routes/+layout.svelte',
			code:
				`<script lang="ts">
	import { ConfirmDialog } from '@joshicodes/cock';

	let { children } = $props();
<` +
				`/script>

{@render children()}

<ConfirmDialog />`
		},
		keyboard: [
			['Esc', 'Answers no'],
			['Enter', 'Presses the focused button, which is Cancel at first'],
			['Tab', 'Moves between the two buttons']
		],
		notes: [
			'Write the action on the button. "Delete project" can be answered without reading the question again, "OK" cannot.',
			'Escape and a click on the backdrop both count as no.',
			'Asked twice at once, the second question waits until the first one is answered.',
			'Without a mounted `ConfirmDialog` the promise rejects instead of waiting forever. The same goes for calls on the server.',
			'`confirmLabel` and `cancelLabel` on the component set the wording for the whole app, e.g. in another language.'
		],
		related: ['modal', 'toaster']
	},
	{
		name: 'Drawer',
		slug: 'drawer',
		category: 'overlays',
		summary: 'The same dialog, sliding in from any edge.',
		joke: 'Slides in from whichever side you like.',
		keyboard: [['Esc', 'Closes, unless `dismissible` is false']],
		notes: [portalNote, 'Takes the modal props plus `side`.'],
		related: ['modal', 'popover']
	},
	{
		name: 'Popover',
		slug: 'popover',
		category: 'overlays',
		summary: 'A positioned panel anchored to a trigger you supply.',
		joke: "If it doesn't fit, it tries the other side. Never force it.",
		keyboard: [['Esc', 'Closes and returns focus to the trigger']],
		notes: [
			portalNote,
			'Flips to the other side when the preferred one does not fit, and stays clear of the viewport edge.',
			'The trigger snippet receives the attributes to spread, which is what keeps `aria-expanded` correct.'
		],
		related: ['dropdown-menu', 'tooltip', 'modal']
	},
	{
		name: 'ContextMenu',
		slug: 'context-menu',
		category: 'overlays',
		summary: 'The right-click menu, built from the same items as the dropdown.',
		description:
			"Wrap an area, give it a `menu` snippet, and a right click opens it at the pointer instead of the browser's own. The items are the ones `DropdownMenu` uses, so a menu written for one works in the other.",
		joke: 'Some things only happen when you touch it the right way.',
		keyboard: [
			['Shift+F10', 'Opens the menu for the focused area, below it'],
			['↓ ↑', 'Moves between items'],
			['Home / End', 'First and last item'],
			['Esc', 'Closes and returns focus to where it was']
		],
		notes: [
			'Opens at the pointer and slides back in rather than run off the edge of the screen. Scrolling, resizing or leaving the window closes it.',
			'The area needs `tabindex="0"` for Shift+F10 to reach it; the component does not add one, because often the area is already a focusable thing.',
			'Safari on iOS fires no context menu on a long press. Anything important should be reachable another way too, which is good advice for right-click menus anyway.',
			"`disabled` lets the browser's own menu through, for example while someone is editing text inside the area.",
			'Renders into `<body>`, so an `overflow: hidden` ancestor cannot clip it.'
		],
		related: ['dropdown-menu', 'command-palette']
	},
	{
		name: 'DropdownMenu',
		slug: 'dropdown-menu',
		category: 'overlays',
		summary: 'An anchored menu with full keyboard control.',
		joke: 'Goes down when asked.',
		parts: ['MenuItem', 'MenuLabel', 'MenuSeparator'],
		keyboard: [
			['↑ ↓', 'Moves between items, wrapping at the ends'],
			['Home / End', 'First and last item'],
			['Esc', 'Closes and returns focus to the trigger'],
			['Tab', 'Closes and moves on']
		],
		notes: [
			portalNote,
			'Opening with the mouse or the keyboard focuses the first item either way.'
		],
		related: ['popover', 'command-palette', 'select']
	},
	{
		name: 'CommandPalette',
		slug: 'command-palette',
		category: 'overlays',
		summary: 'Fuzzy search over a list of commands, on a global shortcut.',
		description:
			'The ⌘K dialog. Hand it an array of commands with groups, keywords and callbacks; it handles the search, the grouping and the keyboard.',
		joke: 'Finds the right spot, even if you are bad at describing it.',
		keyboard: [
			['⌘K / Ctrl+K', 'Opens and closes it, unless `shortcut` says otherwise'],
			['↑ ↓', 'Moves through the results'],
			['Enter', 'Runs the highlighted command'],
			['Esc', 'Closes']
		],
		notes: [
			'Search matches labels and keywords; a plain substring ranks above a scattered match, and a match at the start of a word ranks highest.',
			'Built as a combobox: focus stays in the input and the active option is announced through `aria-activedescendant`.'
		],
		related: ['dropdown-menu', 'modal']
	},

	/* -- navigation ---------------------------------------------------------- */
	{
		name: 'Tabs',
		slug: 'tabs',
		category: 'navigation',
		summary: 'Underlined or pill tabs with arrow-key navigation.',
		joke: 'Handles position changes with ease.',
		parts: ['TabList', 'Tab', 'TabPanel'],
		keyboard: [
			['← →', 'Moves to the previous or next tab and selects it'],
			['Home / End', 'First and last tab']
		],
		notes: [
			'Panels only render while selected, so an expensive panel costs nothing until it is opened.',
			'The strip scrolls sideways when the tabs do not fit, rather than wrapping or overflowing.'
		],
		related: ['accordion', 'pagination']
	},
	{
		name: 'Accordion',
		slug: 'accordion',
		category: 'navigation',
		summary: 'Collapsible sections, one at a time or several at once.',
		joke: 'Opens up for one, or for several at once. No judgment.',
		parts: ['AccordionItem'],
		notes: [
			'`type="multiple"` takes an array as its bound value; the single variant takes a string.'
		],
		related: ['tabs']
	},
	{
		name: 'Navbar',
		slug: 'navbar',
		category: 'navigation',
		summary: 'A top bar or a sidebar, from the same links.',
		description:
			'One component for both places a site keeps its links. `orientation="horizontal"` is a top bar that folds into a menu button on small screens; `vertical` is a sidebar with optional section headings. Pass the current path once and every link works out on its own whether it is the page you are on.',
		joke: 'Works standing up or lying down.',
		parts: ['NavbarLink', 'NavbarGroup'],
		keyboard: [['Esc', 'Closes the folded menu and returns focus to its button']],
		notes: [
			'Renders a `<nav>` with a real list inside, so screen readers announce the landmark and the number of links. Give each navbar on a page its own `label`.',
			'The active link gets `aria-current="page"`. `match="prefix"` keeps a section lit on the pages below it; `active` overrides the comparison entirely. An `href` starting with `#` is compared whole, for hash routers.',
			'A horizontal bar folds at `md` by default. The breakpoint follows the viewport, not the container, so in a narrow preview it only folds once the window does.',
			'A sidebar does not hide itself on phones. Put the vertical navbar in a `Drawer` there, as in the last example.',
			'Clicking a link closes the folded menu, which matters with client-side routing where the page never reloads.'
		],
		related: ['sidebar', 'breadcrumb', 'tabs', 'drawer']
	},
	{
		name: 'Sidebar',
		slug: 'sidebar',
		category: 'navigation',
		summary: 'The app frame on the left, folding down to a rail of icons.',
		description:
			'The column most products are built around: a header for the logo or workspace, sections of links, and a footer for the person signed in. Fold it and it becomes a rail of icons that name themselves on hover, so the page gets the room back without losing its way around.',
		joke: 'It gets small sometimes. It was cold.',
		parts: ['SidebarGroup', 'SidebarItem'],
		keyboard: [['hotkey', 'Folds and unfolds the sidebar, when you pass one such as `mod+b`']],
		notes: [
			'Renders an `<aside>` with a labelled `<nav>` and real lists inside. The fold button carries `aria-expanded` and points at the navigation it controls.',
			'An item with `href` is a link and gets `aria-current="page"` when it matches `current`. Without `href` it is a button, for apps that switch views in place; pass `active` then.',
			'On the rail, item labels move into tooltips and stay readable to screen readers, and group headings become thin rules. Give every item an icon if the sidebar can fold.',
			'`header` and `footer` receive `{ collapsed }`, so they can show a logo mark instead of the full name when there is no room.',
			'It does not hide itself on phones. Put it in a `Drawer` there with `collapsible={false}`, or reach for `Navbar` when a plain list of links is all you need.'
		],
		related: ['navbar', 'drawer', 'tooltip']
	},
	{
		name: 'Collapsible',
		slug: 'collapsible',
		category: 'navigation',
		summary: 'One section that opens and closes.',
		description:
			'A single disclosure: a trigger and the content it shows. Use it for "show more", advanced settings or a long answer, where an `Accordion` would be a whole list for one item.',
		joke: 'Looks small at first. Give it a click.',
		notes: [
			'With `title` it renders a small chevron button. Pass a `trigger` snippet instead and spread the attrs onto your own button; `aria-expanded` and `aria-controls` come with them.',
			'The content is only rendered while open.'
		],
		related: ['accordion', 'popover']
	},
	{
		name: 'TreeView',
		slug: 'tree-view',
		category: 'navigation',
		summary: 'Nested items that fold, with the full ARIA tree keyboard.',
		description:
			'File trees, nested settings, anything with branches. Give it nodes with `children`, bind which ones are open and which is selected, and the keyboard works the way screen reader users expect a tree to.',
		joke: 'Morning wood, with branches.',
		keyboard: [
			['↓ ↑', 'Next or previous visible item'],
			['→', 'Opens a branch, or moves into an open one'],
			['←', 'Closes a branch, or moves up to its parent'],
			['Home / End', 'First and last visible item'],
			['Enter / Space', 'Selects; Enter also opens or closes a branch'],
			['*', 'Opens every branch on the same level'],
			['a–z', 'Jumps to the next item starting with what you typed']
		],
		notes: [
			'One item is in the tab order at a time, so Tab leaves the tree instead of walking through every row.',
			'Every item reports its level, position and set size, so "item 2 of 3, level 2" is read out without you doing anything.',
			"The `item` snippet replaces a row's label, for icons or badges; the chevron and indentation stay."
		],
		related: ['accordion', 'navbar']
	},
	{
		name: 'Breadcrumb',
		slug: 'breadcrumb',
		category: 'navigation',
		summary: 'The trail back up, from an array of items.',
		joke: 'For when you went in too deep.',
		notes: ['The last item is rendered as the current page and is never a link.'],
		related: ['pagination']
	},
	{
		name: 'Pagination',
		slug: 'pagination',
		category: 'navigation',
		summary: 'Page numbers with ellipses, and a compact mode on phones.',
		joke: 'Long things go down easier in pieces.',
		notes: [
			'Below the `sm` breakpoint the numbers are replaced by the position, because a dozen buttons do not fit on a phone.'
		],
		related: ['table', 'breadcrumb']
	},

	/* -- data ---------------------------------------------------------------- */
	{
		name: 'Table',
		slug: 'table',
		category: 'data',
		summary: 'Styling for plain table markup, in two tones.',
		description:
			'It styles `thead` and `tbody`; the markup stays yours. Sorting and selection are deliberately left out, because every project wants them slightly differently.',
		joke: 'Lies there and lets you do the work.',
		notes: [
			'`tone="accent"` carries the theme color into the header, the stripes and the hover state.',
			'`<tr aria-selected="true">` marks a selected row in either tone.',
			'The wrapper scrolls sideways, so a wide table does not break the page on a phone.'
		],
		related: ['pagination', 'stat']
	},
	{
		name: 'DataTable',
		slug: 'data-table',
		category: 'data',
		summary: 'Table with sorting, row selection, search and pages.',
		description:
			'`Table` with the behavior most screens end up writing by hand. Give it rows and column definitions and it sorts, filters by a search string, selects rows by a key you choose, and pages with `Pagination`. Every cell can be rendered through one snippet, so badges and links still fit.',
		joke: 'Sort by size if you must.',
		notes: [
			'Sorting compares numbers as numbers, dates as dates and text in natural order, so "Hen 10" comes after "Hen 9". Empty values stay at the bottom either way.',
			'A third click on a sorted header returns the rows to the order they came in. The header carries `aria-sort`, so screen readers announce the direction.',
			'Selection is a bound array of row keys. It survives sorting, searching and paging; "select all" covers every row that matches the search, not just the page on screen.',
			'Everything happens in the browser. For thousands of rows or server-side paging, sort and slice on the server and give it one page at a time with `pageSize={0}`.',
			'`tone`, `striped`, `dense` and `caption` are passed on to `Table` and look the same there: `tone="accent"` carries the theme color into the header, the stripes and the hover state.'
		],
		related: ['table', 'pagination', 'checkbox']
	},
	{
		name: 'Carousel',
		slug: 'carousel',
		category: 'data',
		summary: 'Slides that swipe, with buttons, dots and optional autoplay.',
		description:
			'Built on native scroll snapping, so swiping, trackpads and momentum behave as they do everywhere else on the device. Buttons and dots move it for everyone without a touch screen.',
		joke: "Keeps going until you touch it. Usually it's the other way round.",
		parts: ['CarouselSlide'],
		notes: [
			'Follows the ARIA carousel pattern: the region and every slide carry a role description, and each slide is labeled "2 of 5".',
			'`autoplay` stops while the pointer is over it or focus is inside, comes with a button to stop it for good, and never starts when the visitor prefers reduced motion.',
			'While it rotates, the active dot fills up until the next slide, and a label next to the controls says whether it is playing, paused or stopped.',
			'A slide is full width by default. Give `CarouselSlide` a class like `basis-1/2` to show two at a time.',
			'Use it for things people may skip. Anything they must see belongs on the page, not on slide four.'
		],
		related: ['marquee', 'card']
	},
	{
		name: 'Timeline',
		slug: 'timeline',
		category: 'data',
		summary: 'Events in order, with a dot, a line and a time.',
		joke: 'Everyone who came, in the order they came.',
		parts: ['TimelineItem'],
		notes: [
			'An ordered list underneath, and `time` renders a `<time>` element; give it `datetime` and machines can read it too.',
			'`tone` colors the marker; an `icon` snippet replaces the dot.'
		],
		related: ['stepper', 'stat']
	},
	{
		name: 'Stat',
		slug: 'stat',
		category: 'data',
		summary: 'A single number with a label and a trend.',
		joke: 'One big number. No exaggeration.',
		related: ['sparkline', 'count-up', 'table']
	},
	{
		name: 'Sparkline',
		slug: 'sparkline',
		category: 'data',
		summary: 'A trend line that fills its container, without a chart library.',
		joke: 'Goes up, goes down, goes up again. Perfectly normal.',
		notes: [
			'The line keeps its stroke width while the SVG stretches, and the end dot stays round.',
			'Give it a `label`: to a screen reader a sparkline is a picture and needs describing.',
			'`min` and `max` fix the scale, so several sparklines can be compared; a `baseline` outside the data widens the range until it fits.',
			'`animate` draws the line in once, and is skipped when the visitor prefers reduced motion.'
		],
		related: ['stat', 'heatmap']
	},
	{
		name: 'Heatmap',
		slug: 'heatmap',
		category: 'data',
		summary: 'One cell per value, shaded with the accent.',
		joke: 'Where it gets hot, and how often.',
		notes: [
			'`fit` fills the width, down to `minCell`; past that the grid scrolls instead of becoming unreadable.'
		],
		related: ['sparkline', 'stat', 'history-bar']
	},
	{
		name: 'HistoryBar',
		slug: 'history-bar',
		category: 'data',
		summary: 'One bar per day, colored by how it went.',
		description:
			'The row of bars from every status page, without the status page. Each bar takes a tone, so it works just as well for uptime, CI runs, backups or anything else that happens on a schedule and sometimes goes wrong.',
		joke: 'How often it was up, with proof.',
		notes: [
			'The bars share the width between them, down to `minBar`; past that the row scrolls instead of turning into a gray smear.',
			'`null` is a period without data and renders muted, which is not the same as a good day.',
			'`describe` sets the tooltip of each bar. Give the whole thing a `label` too, because to a screen reader it is one picture.'
		],
		related: ['heatmap', 'status-dot', 'sparkline']
	},

	/* -- effects ------------------------------------------------------------- */
	{
		name: 'Typewriter',
		slug: 'typewriter',
		category: 'effects',
		summary: 'Types a line, pauses, deletes it and moves to the next.',
		joke: 'Comes out slowly, takes it back, tries again.',
		notes: [
			'`reserve` holds the width of the longest string, so the text around it does not jump.',
			motionNote,
			srNote
		],
		related: ['caret', 'scramble', 'terminal']
	},
	{
		name: 'Terminal',
		slug: 'terminal',
		category: 'effects',
		summary: 'A fake shell session that types itself.',
		joke: "Looks like it's working hard. It's faking it.",
		notes: [
			'Reserves the height of every line up front, so the box does not grow while it types.',
			'Waits until it scrolls into view unless `startOnView` is false.',
			srNote
		],
		related: ['typewriter', 'caret', 'code']
	},
	{
		name: 'Caret',
		slug: 'caret',
		category: 'effects',
		summary: 'The blinking bar on its own, in three shapes.',
		joke: 'Stands up straight, never gets tired.',
		related: ['typewriter', 'terminal']
	},
	{
		name: 'Scramble',
		slug: 'scramble',
		category: 'effects',
		summary: 'Settles from random glyphs into the real text.',
		joke: 'A mess at first, but it knows how to finish.',
		notes: ['Plays on scroll, on hover or whenever the text changes.', motionNote, srNote],
		related: ['typewriter', 'count-up']
	},
	{
		name: 'CountUp',
		slug: 'count-up',
		category: 'effects',
		summary: 'Counts to a number when it scrolls into view.',
		joke: 'Starts at zero, finishes big.',
		notes: [
			'After the first run it animates from the old value to the new one.',
			motionNote,
			srNote
		],
		related: ['odometer', 'stat']
	},
	{
		name: 'Odometer',
		slug: 'odometer',
		category: 'effects',
		summary: 'Digits that roll like a mechanical counter.',
		joke: "Rolls over when it's done.",
		notes: ['Digits are keyed from the right, so the ones column stays put as the number grows.'],
		related: ['count-up', 'stat']
	},
	{
		name: 'Marquee',
		slug: 'marquee',
		category: 'effects',
		summary: 'A looping strip that pauses on hover.',
		joke: 'It just keeps going.',
		notes: [
			'Repeats the content enough times to cover the container, so the loop never shows a gap.'
		],
		related: ['reveal']
	},
	{
		name: 'Reveal',
		slug: 'reveal',
		category: 'effects',
		summary: 'Fades content in as it scrolls into view.',
		joke: 'A slow striptease, one section at a time.',
		notes: [
			'Content already on screen at load is left alone, unless you pass `appear`.',
			'Stagger a row by giving each one a larger `delay`.',
			motionNote
		],
		related: ['highlight', 'marquee']
	},
	{
		name: 'GridBackground',
		slug: 'grid-background',
		category: 'effects',
		summary: 'A line or dot grid behind a section, still, drifting, lit or lifted by the pointer.',
		description:
			'Draws graph paper behind whatever you put inside it. Lines or dots, any spacing, an optional fade toward the edges, and three kinds of motion: `pan` lets the pattern drift, `spotlight` lights up the part under the pointer, and `lift` raises the dots near it off the page.',
		joke: 'Happy to do it from behind.',
		notes: [
			'Pure CSS gradients, so a full-page grid costs next to nothing. Only `lift` draws on a canvas, and only while dots are still moving.',
			'Dots sit exactly where the lines would cross, so switching `variant` keeps the rhythm of the layout.',
			'`spotlight` follows the pointer on the window, so it keeps working when cards and buttons sit on top of the grid.',
			'For a page background, give it `class="fixed inset-0 -z-10"` and no children.',
			'Text straight on the pattern gets hard to read. Put it on a panel such as `bg-surface/85 shadow-[0_0_20px_14px] shadow-surface/85`, or fade the grid out behind it.',
			'`pan` stands still when the visitor has reduced motion turned on, and `lift` falls back to `spotlight`. On lines, `lift` is a `spotlight` too.'
		],
		related: ['marquee', 'reveal']
	},
	{
		name: 'Highlight',
		slug: 'highlight',
		category: 'effects',
		summary: 'A marker stroke that draws itself across the text.',
		joke: "One clean stroke and it's done.",
		notes: [
			'Survives a line break, because the stroke is a background rather than a box.',
			motionNote
		],
		related: ['reveal', 'typewriter']
	}
];

/**
 * Page titles, for the handful of components whose own name is not the word
 * anyone would search for. Everything else is derived below: "Svelte table
 * component" is what people type, and it beats "Table — cock" by a mile.
 */
const titles: Record<string, string> = {
	Avatar: 'Svelte avatar with initials fallback',
	Caret: 'Blinking caret for Svelte',
	Code: 'Inline code styling for Svelte',
	Combobox: 'Svelte combobox with search and multi-select',
	ContextMenu: 'Svelte right-click context menu',
	Collapsible: 'Svelte collapsible section',
	Rating: 'Star rating component for Svelte',
	Timeline: 'Svelte timeline component',
	Resizable: 'Resizable panels for Svelte',
	TreeView: 'Svelte tree view with keyboard navigation',
	Carousel: 'Svelte carousel with swipe and autoplay',
	ScrollArea: 'Custom scrollbars for Svelte, themed',
	Stepper: 'Svelte stepper and multi-step form wizard',
	DataTable: 'Svelte data table: sorting, selection, paging',
	ColorPicker: 'Svelte color picker component',
	CommandPalette: 'Svelte command palette, Ctrl+K search',
	ConfirmDialog: 'Svelte confirm dialog you can await',
	CopyButton: 'Copy to clipboard button for Svelte',
	CountUp: 'Animated number counter for Svelte',
	Drawer: 'Svelte drawer and slide-over panel',
	DropdownMenu: 'Svelte dropdown menu with keyboard nav',
	EmptyState: 'Empty state component for Svelte',
	Field: 'Form field labels and errors in Svelte',
	Heatmap: 'Contribution heatmap for Svelte',
	Highlight: 'Text highlight marker for Svelte',
	Kbd: 'Keyboard key badge for Svelte',
	Marquee: 'Svelte marquee and logo ticker',
	Modal: 'Svelte modal dialog component',
	Navbar: 'Svelte navbar and sidebar component',
	Odometer: 'Rolling odometer digits for Svelte',
	PinInput: 'One-time code input for Svelte',
	Reveal: 'Scroll reveal animation for Svelte',
	Scramble: 'Text scramble effect for Svelte',
	Separator: 'Svelte separator and divider',
	Skeleton: 'Skeleton loading placeholder for Svelte',
	Sidebar: 'Collapsible sidebar for Svelte apps',
	Sparkline: 'Svelte sparkline, no chart library',
	Spinner: 'Loading spinner for Svelte',
	Stat: 'Stat tiles for Svelte dashboards',
	Switch: 'Svelte toggle switch component',
	Table: 'Svelte table component for Tailwind',
	Terminal: 'Animated terminal for Svelte',
	ThemeToggle: 'Dark mode toggle for Svelte',
	Toaster: 'Svelte toast notifications',
	Typewriter: 'Typewriter effect for Svelte'
};

/** The `<title>` of a component page. Kept under 60 characters; see `titles`. */
export function pageTitle(entry: ComponentMeta): string {
	const named = titles[entry.name];
	if (named) return named;

	const phrase = entry.name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
	return `Svelte ${phrase} ${entry.category === 'effects' ? 'effect' : 'component'}`;
}

export const bySlug = new Map(components.map((entry) => [entry.slug, entry]));

/**
 * Components including their parts: Card and CardHeader count as two. The one
 * number every count on the site is derived from.
 */
export const componentCount = components.reduce(
	(sum, entry) => sum + 1 + (entry.parts?.length ?? 0),
	0
);

export function categoryOf(id: string): CategoryMeta {
	return categories.find((category) => category.id === id)!;
}

/** Components grouped for the sidebar and the index, in category order. */
export const grouped = categories.map((category) => ({
	category,
	items: components.filter((entry) => entry.category === category.id)
}));
