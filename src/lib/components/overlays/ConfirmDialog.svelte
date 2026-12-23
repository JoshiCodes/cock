<script lang="ts">
	import { onMount } from 'svelte';
	import { confirms, type ConfirmRequest } from '../../state/confirm.svelte.js';
	import Button from '../primitives/Button.svelte';
	import Modal from './Modal.svelte';

	interface Props {
		/** Used when a call does not pass its own `confirmLabel`. */
		confirmLabel?: string;
		/** Used when a call does not pass its own `cancelLabel`. */
		cancelLabel?: string;
		class?: string;
	}

	let { confirmLabel = 'Confirm', cancelLabel = 'Cancel', class: className }: Props = $props();

	let open = $state(false);
	// Outlives the request, so the text is still there while the dialog fades out.
	let shown = $state.raw<ConfirmRequest>();

	let next = $derived(confirms.items[0]);

	onMount(() => confirms.attach());

	$effect(() => {
		const request = next;
		open = false;
		if (!request) return;

		// A second question waits for the first to leave. Swapping the text in
		// place would put a new question under a finger that is already clicking.
		const timer = setTimeout(
			() => {
				shown = request;
				open = true;
			},
			document.querySelector('[data-ck-confirm]') ? 220 : 0
		);
		return () => clearTimeout(timer);
	});

	function answer(value: boolean) {
		// Ignores a second click while the dialog is already on its way out.
		if (open && shown) confirms.settle(shown.id, value);
	}
</script>

<Modal
	{open}
	role="alertdialog"
	title={shown?.title}
	description={shown?.description}
	size="sm"
	hideClose
	class={className}
	onclose={() => shown && confirms.settle(shown.id, false)}
>
	<div data-ck-confirm class="flex flex-wrap justify-end gap-2 pt-2">
		<!-- First in the markup, so it gets the focus and a stray Enter does no harm. -->
		<Button variant="outline" onclick={() => answer(false)}>
			{shown?.cancelLabel ?? cancelLabel}
		</Button>
		<Button variant={shown?.variant === 'danger' ? 'danger' : 'solid'} onclick={() => answer(true)}>
			{shown?.confirmLabel ?? confirmLabel}
		</Button>
	</div>
</Modal>
