<script lang="ts">
	import { Button, Combobox, Modal } from '@joshicodes/cock';

	let open = $state(false);
	const options = [
		{ value: 'doris', label: 'Doris' },
		{ value: 'mabel', label: 'Mabel' }
	];
</script>

<Button onclick={() => (open = true)}>Open modal</Button>

<Modal bind:open title="Outer">
	<Combobox {options} aria-label="Hen" />
</Modal>
