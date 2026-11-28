<script setup lang="ts">
// Round toolbar button; `disabled`, `autofocus` and listeners fall through to <button>.
defineProps<{ label: string }>()
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    class="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-surface/80 text-foreground shadow-lg interactive-transition hover:border-accent-hover hover:bg-accent-hover hover:text-accent-contrast motion-safe:active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-border disabled:hover:bg-surface/80 disabled:hover:text-foreground disabled:active:scale-100 sm:h-11 sm:w-11"
  >
    <slot />
  </button>
</template>
