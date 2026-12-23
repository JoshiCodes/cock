<script lang="ts">
	import { Button, Drawer, Popover } from '@joshicodes/cock';

	let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open drawer</Button>

<Drawer bind:open title="Outer">
	<Popover>
		{#snippet trigger(attrs)}
			<Button {...attrs}>Details</Button>
		{/snippet}
		{#snippet children()}
			Popover content
		{/snippet}
	</Popover>
</Drawer>
