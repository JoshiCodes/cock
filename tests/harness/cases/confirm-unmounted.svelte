<script lang="ts">
	import { confirm } from '@joshicodes/cock';

	let message = $state('');
</script>

<button type="button" onclick={() => confirm('Hello?').catch((error) => (message = error.message))}>
	Ask
</button>
<p>{message}</p>
