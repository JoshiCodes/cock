<!-- Change a field and the bar comes up from the bottom of the window. Change it back and it leaves again. -->
<script lang="ts">
	import { Field, Input, SaveBar, Switch, toast } from '@joshicodes/cock';

	const initial = { name: 'Avery Lindqvist', email: 'avery@northstar.co', digest: true };

	let saved = $state({ ...initial });
	let draft = $state({ ...initial });
	let saving = $state(false);

	let dirty = $derived(
		draft.name !== saved.name || draft.email !== saved.email || draft.digest !== saved.digest
	);

	async function save() {
		saving = true;
		await new Promise((resolve) => setTimeout(resolve, 900));
		saved = { ...draft };
		saving = false;
		toast.success('Profile saved');
	}
</script>

<div class="max-w-md space-y-5">
	<Field label="Name">
		{#snippet children(field)}
			<Input {...field} bind:value={draft.name} />
		{/snippet}
	</Field>
	<Field label="Email">
		{#snippet children(field)}
			<Input {...field} type="email" bind:value={draft.email} />
		{/snippet}
	</Field>
	<Switch bind:checked={draft.digest} description="Every Monday morning.">Weekly summary</Switch>
</div>

<SaveBar show={dirty} {saving} onsave={save} ondiscard={() => (draft = { ...saved })} />
