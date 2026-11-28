<script setup lang="ts">
import { computed, ref } from 'vue'
import { Activity, ArrowRight, Download, MapPin, Terminal } from '@lucide/vue'
import CtaLink from '@/components/ui/CtaLink.vue'
import { useParticleField } from '@/composables/useParticleField'
import { usePreferences } from '@/composables/usePreferences'
import { useI18n } from '@/i18n'

const { content, t } = useI18n()
const { resolvedTheme } = usePreferences()
const profile = computed(() => content.value.profile)

const sectionRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const spotlightRef = ref<HTMLElement | null>(null)

useParticleField({
  section: sectionRef,
  canvas: canvasRef,
  spotlight: spotlightRef,
  colorSource: resolvedTheme,
})
</script>

<template>
  <section
    id="inicio"
    ref="sectionRef"
    class="relative flex min-h-screen w-full scroll-mt-20 items-center overflow-hidden border-b border-border/60 bg-background lg:min-h-svh"
  >
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref="canvasRef" class="absolute inset-0 block h-full w-full" />
      <div class="absolute inset-0 bg-grid opacity-[0.14]" />
      <div ref="spotlightRef" class="hero-spotlight absolute inset-0" />
      <div class="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-background to-transparent" />
    </div>

    <svg
      class="christmas-decor christmas-decor--desktop pointer-events-none select-none hidden lg:block absolute top-0 right-10 w-36 h-60"
      viewBox="0 0 144 240"
      fill="none"
      aria-hidden="true"
    >
      <path class="xmas-thread" d="M40 0v46M104 0v78" />
      <g class="xmas-bauble xmas-bauble--gold">
        <path d="M32 46h16" stroke="currentColor" stroke-width="2" />
        <circle cx="40" cy="68" r="22" stroke="currentColor" />
        <path
          d="M40 46v44M18 68h44M24 52l32 32M56 52L24 84"
          stroke="currentColor"
          stroke-width="0.8"
          opacity="0.55"
        />
      </g>
      <g class="xmas-bauble xmas-bauble--ruby xmas-bauble--delayed">
        <path d="M98 78h12" stroke="currentColor" stroke-width="2" />
        <circle cx="104" cy="96" r="18" stroke="currentColor" />
        <path
          d="M104 78v36M86 96h36M91 83l26 26M117 83L91 109"
          stroke="currentColor"
          stroke-width="0.8"
          opacity="0.55"
        />
      </g>
    </svg>

    <div
      class="hero-content relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-16 pt-28 text-center sm:px-6 sm:pt-32 lg:px-12 lg:pb-[clamp(2rem,4vh,3.5rem)] lg:pt-[clamp(5rem,9vh,7.5rem)]"
    >
      <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <p
          class="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted sm:text-[11px]"
        >
          <MapPin :size="13" class="text-cyan-accent" aria-hidden="true" />
          {{ profile.location }}
        </p>

        <span class="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />

        <span
          class="xmas-badge relative inline-flex items-center gap-2 rounded-full border border-cyan-accent/25 bg-cyan-accent/5 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-cyan-accent sm:text-[10px]"
        >
          <span
            class="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-cyan-accent"
            aria-hidden="true"
          />
          {{ t('hero.available') }}
          <span
            class="christmas-decor pointer-events-none select-none absolute -right-3 -top-1 text-[10px] leading-none text-cyan-accent"
            aria-hidden="true"
            >✦</span
          >
        </span>
      </div>

      <p class="mt-7 font-mono text-xs tracking-[0.08em] text-foreground/65 sm:text-sm lg:mt-[clamp(0.75rem,1.6vh,1.25rem)]">
        {{ profile.name }}<span
          class="ml-0.5 inline-block h-3.5 w-0.5 translate-y-0.5 animate-cursor bg-cyan-accent align-middle"
          aria-hidden="true"
        />
      </p>

      <h1 class="mt-3 flex flex-col items-center gap-2 lg:mt-[clamp(0.5rem,1vh,0.875rem)]">
        <span
          class="block font-sans text-2xl font-bold uppercase leading-tight tracking-[-0.02em] text-foreground sm:text-3xl lg:text-[clamp(1.5rem,3vh,2.25rem)]"
        >
          {{ profile.headline[0] }}
        </span>
        <span
          class="block font-sans text-[2.4rem] font-black uppercase leading-[0.95] tracking-[-0.04em] text-cyan-accent text-glow min-[380px]:text-5xl sm:text-6xl lg:text-[clamp(3rem,8vh,6rem)]"
        >
          {{ profile.headline[1] }}
        </span>
      </h1>

      <p
        class="mt-7 max-w-2xl text-balance text-sm leading-relaxed text-muted sm:text-base lg:mt-[clamp(0.875rem,2vh,1.5rem)] lg:text-[17px]"
      >
        {{ t('hero.intro') }}
      </p>

      <div class="mt-9 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row lg:mt-[clamp(1.25rem,2.6vh,2rem)]">
        <CtaLink href="#proyectos">
          <Terminal :size="16" aria-hidden="true" />
          {{ t('hero.explore') }}
          <ArrowRight
            :size="15"
            class="transition-transform duration-300 motion-safe:group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </CtaLink>

        <CtaLink variant="secondary" href="/cv/CV_JonathanCampos.pdf" download>
          <Download
            :size="16"
            class="transition-transform duration-300 motion-safe:group-hover:translate-y-0.5"
            aria-hidden="true"
          />
          {{ t('nav.downloadCv') }}
        </CtaLink>
      </div>

      <div class="mt-12 w-full max-w-2xl lg:mt-[clamp(1.5rem,3.2vh,2.5rem)]">
        <div
          class="mb-3 flex items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-muted sm:text-[10px] lg:mb-[clamp(0.5rem,1vh,0.75rem)]"
        >
          <Activity :size="12" class="text-cyan-accent" aria-hidden="true" />
          {{ t('hero.metrics') }}
        </div>

        <dl
          class="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border/60 sm:grid-cols-3"
        >
          <div
            v-for="stat in profile.stats"
            :key="stat.label"
            class="bg-background/85 px-5 py-4 text-center sm:text-left lg:py-[clamp(0.5rem,1.4vh,1rem)]"
          >
            <dt class="font-mono text-[9px] uppercase tracking-[0.2em] text-muted sm:text-[10px]">
              {{ stat.label }}
            </dt>
            <dd class="mt-1 font-sans text-sm font-semibold text-foreground">{{ stat.value }}</dd>
          </div>
        </dl>
      </div>

      <a
        href="#stack"
        class="mt-10 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-muted transition-colors duration-300 hover:text-accent-hover sm:text-[10px] lg:mt-[clamp(1.25rem,2.6vh,2rem)]"
      >
        {{ t('hero.scroll') }}
        <ArrowRight :size="13" class="rotate-90" aria-hidden="true" />
      </a>
    </div>
  </section>
</template>
