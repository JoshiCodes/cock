import type { Action } from 'svelte/action';

/** Where each portaled node was rendered, before it moved. */
const origins = new WeakMap<Node, Node>();

/**
 * Like `node.contains(target)`, but follows portals back to where they were
 * rendered: the list of a combobox counts as inside the popover around it.
 */
export function containsRendered(node: Node, target: Node): boolean {
	let current: Node | null = target;
	while (current) {
		if (current === node) return true;
		current = origins.get(current) ?? current.parentNode;
	}
	return false;
}

/** Move a node to the end of <body> (or any selector/element) while it lives. */
export const portal: Action<HTMLElement, string | HTMLElement | undefined> = (node, target) => {
	let current: HTMLElement | null = null;
	if (node.parentNode) origins.set(node, node.parentNode);

	function mount(to: string | HTMLElement | undefined) {
		const el =
			typeof to === 'string' ? document.querySelector<HTMLElement>(to) : (to ?? document.body);
		current = el ?? document.body;
		current.appendChild(node);
	}

	mount(target);

	return {
		update(next) {
			mount(next);
		},
		destroy() {
			if (node.parentNode) node.parentNode.removeChild(node);
			current = null;
		}
	};
};
