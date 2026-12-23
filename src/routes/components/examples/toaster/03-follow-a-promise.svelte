<!-- One toast from start to finish. It says what is happening, then how it went. Honest, unlike most. -->
<script lang="ts">
	import { Button, toast } from '@joshicodes/cock';

	function send(works: boolean) {
		return new Promise<{ sent: number }>((resolve, reject) => {
			setTimeout(
				() => (works ? resolve({ sent: 48 }) : reject(new Error('The mail server said no.'))),
				2000
			);
		});
	}

	function newsletter(works: boolean) {
		toast.promise(send(works), {
			loading: 'Sending the newsletter',
			success: ({ sent }) => `Sent to ${sent} people`,
			error: (reason) => ({
				title: 'Newsletter not sent',
				description: reason instanceof Error ? reason.message : undefined,
				duration: 0,
				action: { label: 'Try again', onclick: () => newsletter(true) }
			})
		});
	}
</script>

<div class="flex flex-wrap gap-3">
	<Button variant="outline" size="sm" onclick={() => newsletter(true)}>Send newsletter</Button>
	<Button variant="outline" size="sm" onclick={() => newsletter(false)}>Send, but it fails</Button>
</div>
