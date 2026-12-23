<!-- Field hands over the id and the aria wiring. With a name it also submits like any input. -->
<script lang="ts">
	import { DatePicker, Field } from '@joshicodes/cock';

	let day = $state('');
</script>

<div class="w-full max-w-xs">
	<Field label="Liefertermin" description="Ab Januar 2027, der Hahn hat Urlaub.">
		{#snippet children({ id, ...rest })}
			<DatePicker {id} {...rest} name="delivery" locale="de-DE" min="2027-01-01" bind:value={day} />
		{/snippet}
	</Field>
</div>
