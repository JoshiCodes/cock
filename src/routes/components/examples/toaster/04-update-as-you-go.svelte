<!-- For work with several steps: toast.loading() starts it, toast.update() moves it along. -->
<script lang="ts">
	import { Button, toast } from '@joshicodes/cock';

	let busy = $state(false);

	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	async function deploy() {
		busy = true;
		const id = toast.loading('Warming up', { description: 'Never skip this part.' });

		await wait(1500);
		toast.update(id, { title: 'Pushing', description: 'Slowly at first.' });

		await wait(1500);
		toast.update(id, {
			variant: 'success',
			title: 'Finished',
			description: 'Was it good for you, too?'
		});
		busy = false;
	}
</script>

<Button variant="outline" size="sm" loading={busy} onclick={deploy}>Deploy</Button>
