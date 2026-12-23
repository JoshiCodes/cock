<script lang="ts">
	import { Button, Modal } from '@joshicodes/cock';

	let outer = $state(false);
	let inner = $state(false);
</script>

<Button onclick={() => (outer = true)}>Open outer</Button>

<Modal bind:open={outer} title="Outer">
	<Button onclick={() => (inner = true)}>Open inner</Button>
</Modal>

<Modal bind:open={inner} title="Inner">Inner content</Modal>
