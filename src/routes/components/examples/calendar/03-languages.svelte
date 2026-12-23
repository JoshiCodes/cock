<!-- Names, digits and the first day of the week follow the locale. -->
<script lang="ts">
	import { Calendar } from '@joshicodes/cock';
</script>

<div class="flex flex-wrap gap-8">
	<Calendar locale="de-DE" aria-label="Deutsch" />
	<Calendar locale="ja-JP" aria-label="日本語" />
	<div dir="rtl">
		<Calendar locale="ar-EG" aria-label="العربية" />
	</div>
</div>
