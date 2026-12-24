<!-- Click the month name to jump further. Hens do not work weekends. He does, but nobody asked him to. -->
<script lang="ts">
	import { Calendar } from '@joshicodes/cock';

	let day = $state('');

	const weekend = (day: string) => [0, 6].includes(new Date(day).getUTCDay());
</script>

<div class="space-y-3">
	<Calendar bind:value={day} unavailable={weekend} aria-label="Delivery day" />
	<p class="text-sm text-fg-muted">{day ? `Eggs arrive on ${day}.` : 'No eggs ordered yet.'}</p>
</div>
