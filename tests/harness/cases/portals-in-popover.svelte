<script lang="ts">
	import { Button, Combobox, DropdownMenu, MenuItem, Popover } from '@joshicodes/cock';

	const options = [
		{ value: 'doris', label: 'Doris' },
		{ value: 'mabel', label: 'Mabel' }
	];
	let picked = $state('nothing');
</script>

<Popover>
	{#snippet trigger(attrs)}
		<Button {...attrs}>Open popover</Button>
	{/snippet}
	{#snippet children()}
		<p>Popover content</p>
		<Combobox {options} aria-label="Hen" />
		<DropdownMenu>
			{#snippet trigger(attrs)}
				<Button {...attrs}>Options</Button>
			{/snippet}
			<MenuItem onselect={() => (picked = 'edit')}>Edit</MenuItem>
		</DropdownMenu>
		<p>Picked {picked}</p>
	{/snippet}
</Popover>

<p style="position: fixed; right: 0; bottom: 0">Outside</p>
