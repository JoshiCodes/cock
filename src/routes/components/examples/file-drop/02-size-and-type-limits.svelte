<!-- Try a text file or a large photo. The box says which file it turned down and why. -->
<script lang="ts">
	import { FileDrop } from '@joshicodes/cock';

	let files = $state<File[]>([]);
</script>

<div class="w-full space-y-3">
	<FileDrop
		bind:files
		accept=".jpg,.jpeg,.png"
		maxSize={2 * 1024 * 1024}
		multiple
		hint="JPG or PNG, up to 2 MB each"
	/>

	{#if files.length}
		<p class="text-sm text-fg-muted">{files.map((file) => file.name).join(', ')}</p>
	{/if}
</div>
