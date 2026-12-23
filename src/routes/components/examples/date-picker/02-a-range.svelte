<!-- Two months side by side, one on a phone. -->
<script lang="ts">
	import { DatePicker, type DateRange } from '@joshicodes/cock';

	let stay = $state<DateRange>({ start: '', end: '' });
</script>

<div class="w-full max-w-xs">
	<DatePicker bind:value={stay} range clearable aria-label="Holiday" />
</div>
