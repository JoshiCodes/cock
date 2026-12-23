<script lang="ts">
	import { Button, Modal } from '@joshicodes/cock';

	let open = $state(false);
	let closed = $state(0);
</script>

<Button onclick={() => (open = true)}>Open modal</Button>
<p>Closed {closed} times</p>

<Modal bind:open title="Stubborn" dismissible={false} onclose={() => (closed += 1)}>
	Use the button.
</Modal>
