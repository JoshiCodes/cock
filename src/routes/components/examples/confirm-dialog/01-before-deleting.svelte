<!-- Needs the ConfirmDialog from the setup above. Danger paints the button red. -->
<script lang="ts">
	import { Button, confirm, toast } from '@joshicodes/cock';

	async function remove() {
		const sure = await confirm('Delete invoice 2024-117?', {
			description: 'It was already sent to Brandt & Sons. They keep their copy, you lose yours.',
			confirmLabel: 'Delete invoice',
			variant: 'danger'
		});

		if (sure) toast('Invoice 2024-117 deleted');
	}

	async function publish() {
		const sure = await confirm('Publish the menu?', {
			description: 'Guests see the new prices right away.',
			confirmLabel: 'Publish',
			cancelLabel: 'Not yet'
		});

		if (sure) toast.success('Menu is live');
	}
</script>

<div class="flex flex-wrap gap-3">
	<Button variant="outline" onclick={remove}>Delete invoice</Button>
	<Button variant="outline" onclick={publish}>Publish menu</Button>
</div>
