<!-- It opens on top of a modal. Escape closes the question first, the form stays. -->
<script lang="ts">
	import { Button, Field, Modal, Textarea, confirm } from '@joshicodes/cock';

	let open = $state(false);
	let note = $state('');

	async function cancel() {
		if (
			note &&
			!(await confirm('Throw the note away?', {
				confirmLabel: 'Throw away',
				cancelLabel: 'Keep writing'
			}))
		)
			return;
		note = '';
		open = false;
	}
</script>

<Button variant="outline" onclick={() => (open = true)}>Write a note</Button>

<Modal bind:open title="Note for the kitchen" dismissible={false} hideClose>
	<Field label="Note">
		{#snippet children({ id, ...rest })}
			<Textarea {id} {...rest} bind:value={note} placeholder="Table 6 is allergic to walnuts" />
		{/snippet}
	</Field>

	{#snippet footer()}
		<Button variant="ghost" onclick={cancel}>Cancel</Button>
		<Button onclick={() => (open = false)}>Save note</Button>
	{/snippet}
</Modal>
