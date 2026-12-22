<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, Lock, Maximize2, Pause, Play } from '@lucide/vue'
import GalleryLightbox from '@/components/detail/GalleryLightbox.vue'
import MockupCanvas from '@/components/detail/MockupCanvas.vue'
import { useCinematicCarousel } from '@/composables/useCinematicCarousel'
import { useGalleryLightbox } from '@/composables/useGalleryLightbox'
import { useI18n } from '@/i18n'
import type { Project } from '@/types/portfolio'

const props = defineProps<{ project: Project }>()
const { t } = useI18n()

const gallerySlides = props.project.gallery

const {
  activeIndex,
  activeSlide,
  isPlaying,
  progressKey,
  reducedMotion,
  next,
  prev,
  goTo,
  pause,
  resume,
  toggle,
} = useCinematicCarousel(gallerySlides)

const total = computed(() => gallerySlides.length)
const currentPath = computed(() => activeSlide.value?.path ?? 'overview')

const {
  isOpen: isLightboxOpen,
  activeSlide: lightboxSlide,
  activeIndex: lightboxIndex,
  imageSlides: lightboxSlides,
  canOpen: canOpenLightbox,
  open: openLightbox,
  close: closeLightbox,
  next: nextLightboxSlide,
  previous: previousLightboxSlide,
} = useGalleryLightbox(gallerySlides)

function openActiveSlide(): void {
  if (canOpenLightbox(activeSlide.value)) {
    openLightbox(activeSlide.value)
  }
}

watch(isLightboxOpen, (isOpen) => {
  if (isOpen) {
    pause({ manual: false })
    return
  }

  syncStagePause()
})

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

const counterLabel = computed(() => `${pad(activeIndex.value + 1)} / ${pad(total.value)}`)

const manualAnnouncement = ref('')

const stageRef = ref<HTMLElement | null>(null)
const isHovered = ref(false)
const isFocused = ref(false)

function syncStagePause(): void {
  if (isLightboxOpen.value || isHovered.value || isFocused.value) {
    pause({ manual: false })
    return
  }
  resume({ manual: false })
}

function handlePointerEnter(): void {
  isHovered.value = true
  syncStagePause()
}

function handlePointerLeave(): void {
  isHovered.value = false
  syncStagePause()
}

function handleFocusIn(): void {
  isFocused.value = true
  syncStagePause()
}

function handleFocusOut(event: FocusEvent): void {
  const nextTarget = event.relatedTarget
  if (nextTarget instanceof Node && stageRef.value?.contains(nextTarget)) {
    return
  }
  isFocused.value = false
  syncStagePause()
}

/**
 * Manual navigation calls `schedule(true)` inside the composable, which starts
 * a fresh timer. If the stage is still hovered or focused, re-apply the
 * transient pause so manual controls never resume autoplay under the pointer.
 */
function keepPausedWhileEngaged(): void {
  if (isHovered.value || isFocused.value) {
    pause({ manual: false })
  }
}

function handlePrev(): void {
  prev()
  keepPausedWhileEngaged()
  announceCurrent()
}

function handleNext(): void {
  next()
  keepPausedWhileEngaged()
  announceCurrent()
}

function handleGoTo(index: number): void {
  goTo(index)
  keepPausedWhileEngaged()
  announceCurrent()
}

function announceCurrent(): void {
  manualAnnouncement.value = t('gallery.manualAnnouncement', {
    index: activeIndex.value + 1,
    total: total.value,
    title: activeSlide.value?.title ?? '',
  })
}
</script>

<template>
  <section
    class="overflow-hidden rounded-xl border border-border bg-surface-card/50 shadow-[0_8px_32px_rgba(0,0,0,0.55)]"
    role="region"
    aria-roledescription="carousel"
    :aria-label="t('gallery.regionAria', { name: project.name })"
  >
    <!-- Console HUD -->
    <div
      class="relative flex h-10 items-center justify-between gap-2 border-b border-border bg-surface-card/70 px-3 sm:px-4"
    >
      <div class="flex min-w-0 flex-1 items-center gap-2">
        <div class="flex shrink-0 items-center gap-1.5" aria-hidden="true">
          <span class="h-2.5 w-2.5 rounded-full bg-danger/70" />
          <span class="h-2.5 w-2.5 rounded-full bg-warning-soft/70" />
          <span class="h-2.5 w-2.5 rounded-full bg-success/70" />
        </div>
        <span
          class="min-w-0 truncate font-mono text-[9px] tracking-wide text-muted sm:text-[11px]"
        >
          {{ project.liveHost }}
          <span class="text-foreground/20">//</span>
          <span class="text-foreground/70">{{ currentPath }}</span>
        </span>
      </div>

      <div class="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          class="flex h-6 items-center gap-1 rounded-sm border border-border bg-background/60 px-1.5 text-muted transition-colors hover:border-accent-hover/50 hover:text-accent-hover"
          :class="
            reducedMotion
              ? 'cursor-not-allowed opacity-50 hover:border-border hover:text-muted'
              : ''
          "
          :disabled="reducedMotion"
          :aria-label="
            reducedMotion
              ? t('gallery.autoplayDisabled')
              : isPlaying
                ? t('gallery.pauseAutoplay')
                : t('gallery.resumeAutoplay')
          "
          @click="toggle"
        >
          <Pause v-if="reducedMotion || isPlaying" class="h-3 w-3" aria-hidden="true" />
          <Play v-else class="h-3 w-3" aria-hidden="true" />
          <span class="font-mono text-[8px] uppercase tracking-wider sm:text-[9px]">
            {{ reducedMotion ? t('gallery.noAutoplay') : isPlaying ? t('gallery.autoplay') : t('gallery.pause') }}
          </span>
        </button>

        <span
          class="flex items-center gap-1.5 rounded-sm border border-border bg-background/60 px-2 py-0.5 font-mono text-[9px] font-semibold sm:text-[10px]"
          :style="{ color: project.accent }"
        >
          <span
            class="h-1.5 w-1.5 rounded-full"
            :class="isPlaying ? 'animate-pulse-dot' : 'opacity-40'"
            :style="{ backgroundColor: project.accent }"
          />
          {{ counterLabel }}
        </span>

        <span class="hidden items-center gap-1.5 font-mono text-[10px] text-muted md:flex">
          <Lock class="h-3 w-3" aria-hidden="true" />
          {{ t('gallery.secure') }}
        </span>
      </div>

      <div class="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-foreground/10">
        <div
          :key="progressKey"
          class="h-full w-full origin-left animate-carousel-progress"
          :style="{
            backgroundColor: project.accent,
            animationPlayState: isPlaying ? 'running' : 'paused',
          }"
        />
      </div>
    </div>

    <!-- Stage -->
    <div
      ref="stageRef"
      class="group relative aspect-4/3 w-full overflow-hidden bg-background sm:aspect-video"
      tabindex="0"
      role="group"
      :aria-label="
        t('gallery.captureAria', {
          index: activeIndex + 1,
          total,
          title: activeSlide?.title ?? '',
        })
      "
      @keydown.left.prevent="handlePrev"
      @keydown.right.prevent="handleNext"
      @mouseenter="handlePointerEnter"
      @mouseleave="handlePointerLeave"
      @focusin="handleFocusIn"
      @focusout="handleFocusOut"
    >
      <Transition name="gallery-slide">
        <div
          v-if="activeSlide"
          :key="`${project.slug}-${activeSlide.id}-${activeIndex}`"
          class="absolute inset-0"
        >
          <MockupCanvas
            :slide="activeSlide"
            :priority="activeIndex === 0"
          />
        </div>
      </Transition>

      <button
        v-if="activeSlide?.image"
        type="button"
        class="absolute inset-0 z-10 cursor-zoom-in focus-visible:bg-cyan-accent/5 focus-visible:outline-offset-[-3px]"
        :aria-label="t('gallery.openFull', { title: activeSlide.title })"
        @click="openActiveSlide"
      />

      <span
        v-if="activeSlide?.image"
        aria-hidden="true"
        class="pointer-events-none absolute bottom-2 right-2 z-20 inline-flex items-center gap-1.5 rounded-sm border border-border bg-background/80 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-muted backdrop-blur-md sm:text-[9px]"
      >
        <Maximize2 class="h-3 w-3" />
        <span class="hidden sm:inline">{{ t('gallery.expandHint') }}</span>
      </span>

      <button
        type="button"
        class="absolute left-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-border bg-background/80 text-foreground/80 backdrop-blur-md interactive-transition hover:border-accent-hover/70 hover:text-accent-hover motion-safe:active:scale-95 sm:left-4"
        :aria-label="t('gallery.previous')"
        @click="handlePrev"
      >
        <ChevronLeft class="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        class="absolute right-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-border bg-background/80 text-foreground/80 backdrop-blur-md interactive-transition hover:border-accent-hover/70 hover:text-accent-hover motion-safe:active:scale-95 sm:right-4"
        :aria-label="t('gallery.next')"
        @click="handleNext"
      >
        <ChevronRight class="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
      </button>

      <div
        class="absolute right-2 top-2 z-20 flex items-center rounded-sm border border-border bg-background/80 px-1 backdrop-blur-md sm:right-3 sm:top-3"
      >
        <button
          v-for="(slide, index) in gallerySlides"
          :key="slide.id"
          type="button"
          class="group flex h-7 items-center px-1 cursor-pointer"
          :aria-label="t('gallery.goTo', { index: index + 1, title: slide.title })"
          :aria-current="index === activeIndex ? 'true' : 'false'"
          @click="handleGoTo(index)"
        >
          <span
            class="block h-1.5 rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none"
            :class="index === activeIndex ? 'w-6' : 'w-2 bg-foreground/25 group-hover:bg-foreground/50'"
            :style="index === activeIndex ? { backgroundColor: project.accent } : undefined"
          />
        </button>
      </div>
    </div>

    <!-- Caption + badges -->
    <div class="border-t border-border bg-surface/60 px-4 py-3 sm:px-5 sm:py-4">
      <p class="sr-only" aria-live="polite" aria-atomic="true">{{ manualAnnouncement }}</p>
      <div>
        <p class="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-accent">
          {{ activeSlide?.title ?? t('gallery.noCapture') }}
        </p>
        <p class="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">
          {{ activeSlide?.caption }}
        </p>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
        <span
          v-for="badge in activeSlide?.badges ?? []"
          :key="badge"
          class="rounded-sm border border-cyan-accent/20 bg-cyan-accent/6 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-cyan-accent sm:text-[10px]"
        >
          {{ badge }}
        </span>
      </div>
    </div>

    <GalleryLightbox
      :open="isLightboxOpen"
      :slide="lightboxSlide"
      :index="lightboxIndex"
      :total="lightboxSlides.length"
      :project-name="project.name"
      @close="closeLightbox"
      @previous="previousLightboxSlide"
      @next="nextLightboxSlide"
    />
  </section>
</template>

<style scoped>
.gallery-slide-leave-active {
  pointer-events: none;
}

@media (prefers-reduced-motion: no-preference) {
  .gallery-slide-enter-active,
  .gallery-slide-leave-active {
    transition:
      opacity 420ms ease,
      transform 420ms ease;
  }

  .gallery-slide-enter-from {
    opacity: 0;
    transform: scale(1.02);
  }

  .gallery-slide-leave-to {
    opacity: 0;
    transform: scale(0.99);
  }
}
</style>
