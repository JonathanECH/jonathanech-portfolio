<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

// Renders a <RouterLink> when `to` is set, otherwise a plain <a> (href/download pass through).
withDefaults(defineProps<{ variant?: 'primary' | 'secondary'; to?: RouteLocationRaw }>(), {
  variant: 'primary',
  to: undefined,
})

const VARIANT_CLASSES = {
  primary:
    'bg-cyan-accent font-bold text-accent-contrast shadow-[0_0_0_0_rgba(var(--ech-accent-rgb),0)] hover:bg-accent-hover hover:shadow-[0_0_28px_rgba(var(--ech-accent-rgb),0.45)]',
  secondary:
    'border border-border bg-surface/60 font-semibold text-foreground hover:border-border-hover hover:bg-surface-card hover:text-accent-hover',
} as const
</script>

<template>
  <component
    :is="to ? RouterLink : 'a'"
    :to="to"
    class="group inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] interactive-transition motion-safe:active:scale-[0.97] sm:text-xs"
    :class="VARIANT_CLASSES[variant]"
  >
    <slot />
  </component>
</template>
