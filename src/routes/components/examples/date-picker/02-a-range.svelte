<!-- Two months side by side, one on a phone. For when one night is not enough. -->
<script lang="ts">
	import { DatePicker, type DateRange } from '@joshicodes/cock';

	let stay = $state<DateRange>({ start: '', end: '' });
</script>

<div class="w-full max-w-xs">
	<DatePicker bind:value={stay} range clearable aria-label="Holiday" />
</div>
