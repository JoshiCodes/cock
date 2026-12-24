<!-- Type it, with whatever separators you like, or open the calendar. It takes it both ways. -->
<script lang="ts">
	import { DatePicker } from '@joshicodes/cock';

	let hatched = $state('');
</script>

<div class="w-full max-w-xs space-y-2">
	<DatePicker bind:value={hatched} clearable aria-label="Hatching day" />
	<p class="text-sm text-fg-muted">
		{hatched ? `Bound value: ${hatched}` : 'When did he hatch? Try leaving out the year.'}
	</p>
</div>
