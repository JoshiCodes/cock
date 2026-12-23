<script lang="ts">
	import { Button, ConfirmDialog, Popover, confirm } from '@joshicodes/cock';

	let answer = $state<boolean>();
</script>

<Popover>
	{#snippet trigger(attrs)}
		<Button {...attrs}>Open popover</Button>
	{/snippet}
	<Button onclick={async () => (answer = await confirm('Delete it?'))}>Delete</Button>
	<p>Answer: {answer ?? 'none'}</p>
</Popover>

<ConfirmDialog />
