const open: symbol[] = [];

/**
 * Tracks which overlays are open, so Escape closes only the one on top. Their
 * key handlers all sit on `window`, where stopPropagation cannot keep them apart.
 */
export function createLayer() {
	const id = Symbol();

	return {
		/** Put this overlay on top. Returns a function that takes it off again. */
		open() {
			open.push(id);
			return () => {
				const index = open.indexOf(id);
				if (index >= 0) open.splice(index, 1);
			};
		},
		/**
		 * Whether this key press is for this overlay. One that a layer above already
		 * handled is not, even though that layer may be gone by now.
		 */
		owns(event: KeyboardEvent) {
			return !event.defaultPrevented && open.at(-1) === id;
		}
	};
}
