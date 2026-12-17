<script setup lang="ts">
import { onMounted, ref, type CSSProperties } from 'vue'

interface Snowflake {
  left: string
  size: number
  duration: string
  delay: string
  opacity: number
  drift: string
  rotate: string
  sway: string
  swayDuration: string
}

const MIN_FLAKE_SIZE = 5
const MAX_FLAKE_SIZE = 14

// Fixed coordinates keep the prerendered HTML identical on every build and on
// every hydration; `onMounted` randomizes horizontal positions, sizes, and
// fall phases afterwards while always originating from under the navbar (`top: 0`).
const DEFAULT_SNOWFLAKES: readonly Snowflake[] = [
  { left: '4%', size: 10, duration: '14s', delay: '-2s', opacity: 0.5, drift: '22px', rotate: '240deg', sway: '14px', swayDuration: '4.5s' },
  { left: '12%', size: 7, duration: '18s', delay: '-7s', opacity: 0.4, drift: '-18px', rotate: '-210deg', sway: '12px', swayDuration: '5.2s' },
  { left: '19%', size: 12, duration: '16s', delay: '-11s', opacity: 0.55, drift: '28px', rotate: '300deg', sway: '18px', swayDuration: '4.1s' },
  { left: '26%', size: 8, duration: '20s', delay: '-4s', opacity: 0.35, drift: '-24px', rotate: '-180deg', sway: '15px', swayDuration: '5.8s' },
  { left: '33%', size: 10, duration: '15s', delay: '-9s', opacity: 0.5, drift: '16px', rotate: '260deg', sway: '13px', swayDuration: '4.8s' },
  { left: '40%', size: 6, duration: '17s', delay: '-13s', opacity: 0.38, drift: '-14px', rotate: '-240deg', sway: '11px', swayDuration: '5.5s' },
  { left: '47%', size: 11, duration: '19s', delay: '-1s', opacity: 0.52, drift: '30px', rotate: '280deg', sway: '16px', swayDuration: '4.3s' },
  { left: '54%', size: 8, duration: '14s', delay: '-6s', opacity: 0.44, drift: '-20px', rotate: '-200deg', sway: '14px', swayDuration: '5.0s' },
  { left: '61%', size: 9, duration: '21s', delay: '-15s', opacity: 0.42, drift: '24px', rotate: '220deg', sway: '17px', swayDuration: '6.1s' },
  { left: '68%', size: 7, duration: '16s', delay: '-3s', opacity: 0.46, drift: '-26px', rotate: '-260deg', sway: '12px', swayDuration: '4.7s' },
  { left: '75%', size: 12, duration: '18s', delay: '-10s', opacity: 0.5, drift: '20px', rotate: '320deg', sway: '19px', swayDuration: '4.4s' },
  { left: '82%', size: 8, duration: '15s', delay: '-12s', opacity: 0.36, drift: '-16px', rotate: '-190deg', sway: '13px', swayDuration: '5.4s' },
  { left: '88%', size: 10, duration: '20s', delay: '-5s', opacity: 0.48, drift: '26px', rotate: '250deg', sway: '15px', swayDuration: '4.9s' },
  { left: '93%', size: 6, duration: '17s', delay: '-8s', opacity: 0.34, drift: '-22px', rotate: '-230deg', sway: '10px', swayDuration: '5.7s' },
  { left: '8%', size: 9, duration: '19s', delay: '-14s', opacity: 0.4, drift: '18px', rotate: '210deg', sway: '14px', swayDuration: '5.1s' },
  { left: '57%', size: 7, duration: '22s', delay: '-16s', opacity: 0.38, drift: '-15px', rotate: '-270deg', sway: '12px', swayDuration: '6.0s' },
]

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function createRandomSnowflakes(count = DEFAULT_SNOWFLAKES.length): Snowflake[] {
  return Array.from({ length: count }, () => {
    const size = Math.round(randomBetween(MIN_FLAKE_SIZE, MAX_FLAKE_SIZE))
    const depthRatio = (size - MIN_FLAKE_SIZE) / (MAX_FLAKE_SIZE - MIN_FLAKE_SIZE)
    const durationSeconds = 22 - depthRatio * 8 + randomBetween(-1.5, 1.5)
    const spinDirection = Math.random() < 0.5 ? -1 : 1
    const spinDegrees = Math.round(randomBetween(160, 340) * spinDirection)

    return {
      left: `${randomBetween(2, 96).toFixed(1)}%`,
      size,
      duration: `${durationSeconds.toFixed(1)}s`,
      delay: `-${randomBetween(0, durationSeconds).toFixed(1)}s`,
      opacity: Number((0.32 + depthRatio * 0.24).toFixed(2)),
      drift: `${Math.round(randomBetween(-36, 36))}px`,
      rotate: `${spinDegrees}deg`,
      sway: `${Math.round(randomBetween(10, 22))}px`,
      swayDuration: `${randomBetween(3.6, 6.4).toFixed(1)}s`,
    }
  })
}

const snowflakes = ref<readonly Snowflake[]>(DEFAULT_SNOWFLAKES)

onMounted(() => {
  snowflakes.value = createRandomSnowflakes()
})

function flakeStyle(flake: Snowflake): CSSProperties {
  return {
    left: flake.left,
    top: '0px',
    width: `${flake.size}px`,
    height: `${flake.size}px`,
    opacity: flake.opacity,
    '--flake-duration': flake.duration,
    '--flake-delay': flake.delay,
    '--flake-opacity': flake.opacity,
    '--flake-drift': flake.drift,
    '--flake-rotate': flake.rotate,
    '--flake-sway': flake.sway,
    '--flake-sway-duration': flake.swayDuration,
  } as CSSProperties
}
</script>

<template>
  <div
    class="christmas-decor fixed inset-x-0 bottom-0 top-18 z-30 overflow-hidden pointer-events-none select-none"
    aria-hidden="true"
  >
    <div
      v-for="(flake, index) in snowflakes"
      :key="index"
      class="xmas-flake absolute"
      :style="flakeStyle(flake)"
    >
      <svg class="xmas-flake-svg block h-full w-full" viewBox="0 0 24 24" fill="none">
        <path class="xmas-flake-arm" d="M12 1v22M1 6.5l22 11M1 17.5l22-11" />
        <circle class="xmas-flake-core" cx="12" cy="12" r="2" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.xmas-flake-svg {
  overflow: visible;
}

.xmas-flake-arm {
  stroke: currentColor;
  stroke-width: 1.2;
  stroke-linecap: round;
}

.xmas-flake-core {
  fill: var(--ech-xmas-gold, var(--ech-accent));
}
</style>
