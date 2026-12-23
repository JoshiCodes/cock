<script lang="ts">
	import { Button, DatePicker, Modal, Popover } from '@joshicodes/cock';

	let open = $state(true);
	let day = $state('');
</script>

<Modal bind:open title="Around the picker">
	<Popover>
		{#snippet trigger(attrs)}
			<Button {...attrs}>Open popover</Button>
		{/snippet}
		<DatePicker bind:value={day} locale="en-GB" aria-label="Day" />
		<p>Picked {day || 'nothing'}</p>
	</Popover>
</Modal>
