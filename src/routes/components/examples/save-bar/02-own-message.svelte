<!-- The children replace the message, so the bar can say what is about to be saved. -->
<script lang="ts">
	import { SaveBar, Switch } from '@joshicodes/cock';

	let flags = $state([
		{ label: 'New editor', on: false, was: false },
		{ label: 'Faster search', on: true, was: true },
		{ label: 'Dark charts', on: false, was: false }
	]);

	let changed = $derived(flags.filter((flag) => flag.on !== flag.was).length);

	function apply() {
		for (const flag of flags) flag.was = flag.on;
	}
</script>

<div class="space-y-3">
	{#each flags as flag (flag.label)}
		<Switch bind:checked={flag.on}>{flag.label}</Switch>
	{/each}
</div>

<SaveBar show={changed > 0} saveLabel="Apply" onsave={apply} hotkey={false}>
	{changed} flag{changed === 1 ? '' : 's'} changed. Applies to everyone in the workspace.
</SaveBar>
