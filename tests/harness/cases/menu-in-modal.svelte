<script lang="ts">
	import { Button, DropdownMenu, MenuItem, Modal } from '@joshicodes/cock';

	let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open modal</Button>

<Modal bind:open title="Outer">
	<DropdownMenu>
		{#snippet trigger(attrs)}
			<Button {...attrs}>Options</Button>
		{/snippet}
		<MenuItem>Edit</MenuItem>
		<MenuItem>Duplicate</MenuItem>
	</DropdownMenu>
</Modal>
