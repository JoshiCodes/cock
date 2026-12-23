<!-- rejectMessage gets the file and the reason. The limit is 100 kB, so nearly every photo is too much. -->
<script lang="ts">
	import { FileDrop, type FileRejection } from '@joshicodes/cock';

	let files = $state<File[]>([]);
	let turnedDown = $state(0);

	function explain({ file, reason }: FileRejection) {
		if (reason === 'size') return `${file.name} is too big for me. That does not happen often.`;
		if (reason === 'type') return `${file.name} is not my type.`;
		return `${file.name} has to wait. One at a time.`;
	}
</script>

<div class="w-full space-y-3">
	<FileDrop
		bind:files
		accept="image/*"
		maxSize={100 * 1024}
		hint="One picture, 100 kB at most. Be gentle."
		rejectMessage={explain}
		onreject={(rejections) => (turnedDown += rejections.length)}
	/>

	<p class="text-sm text-fg-muted">
		{files.length ? `${files[0].name} fits.` : 'Nothing in yet.'}
		{turnedDown ? `Turned down so far: ${turnedDown}.` : ''}
	</p>
</div>
