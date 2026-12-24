<!-- First click starts it, second click ends it, in either direction. It is flexible. -->
<script lang="ts">
	import { Calendar, type DateRange } from '@joshicodes/cock';

	let stay = $state<DateRange>({ start: '', end: '' });
</script>

<div class="space-y-3">
	<Calendar bind:value={stay} range months={2} aria-label="Holiday" />
	<p class="text-sm text-fg-muted">
		{stay.start
			? `Someone feeds the hens from ${stay.start} to ${stay.end}.`
			: 'Who feeds the hens?'}
	</p>
</div>
