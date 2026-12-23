<script lang="ts">
	import { ConfirmDialog, confirm } from '@joshicodes/cock';

	let answers = $state<boolean[]>([]);

	async function ask() {
		answers = await Promise.all([confirm('First?'), confirm('Second?')]);
	}
</script>

<button type="button" onclick={ask}>Ask twice</button>
<p>Answers: {answers.join(', ')}</p>

<ConfirmDialog />
