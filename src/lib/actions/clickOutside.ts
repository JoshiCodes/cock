import type { Action } from 'svelte/action';
import { containsRendered } from './portal.js';

type Handler = (event: PointerEvent) => void;

export type ClickOutsideParams =
	| Handler
	| {
			handler: Handler;
			/** Presses inside these elements do not count as outside. */
			ignore?: (HTMLElement | null | undefined)[];
	  };

/** Call back when a pointer press lands outside the node and everything rendered in it. */
export const clickOutside: Action<HTMLElement, ClickOutsideParams> = (node, params) => {
	let current = params;

	function onPointerDown(event: PointerEvent) {
		const target = event.target as Node | null;
		if (!target || containsRendered(node, target)) return;

		// A modal that opened over this node takes the press for itself, backdrop included.
		const modal = target instanceof Element && target.closest('[data-ck-modal]');
		if (modal && !containsRendered(modal, node)) return;

		const handler = typeof current === 'function' ? current : current.handler;
		const ignore = typeof current === 'function' ? [] : (current.ignore ?? []);
		if (ignore.some((element) => element && containsRendered(element, target))) return;

		handler(event);
	}

	// Capture phase, so inner handlers that stop propagation cannot swallow it.
	document.addEventListener('pointerdown', onPointerDown, true);

	return {
		update(next: ClickOutsideParams) {
			current = next;
		},
		destroy() {
			document.removeEventListener('pointerdown', onPointerDown, true);
		}
	};
};
