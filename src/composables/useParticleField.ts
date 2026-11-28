import { onBeforeUnmount, onMounted, watch } from 'vue'
import type { Ref, WatchSource } from 'vue'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  baseRadius: number
  radius: number
  alpha: number
  currentAlpha: number
}

export interface UseParticleFieldOptions {
  /** Element that receives pointer events and defines the canvas size. */
  readonly section: Readonly<Ref<HTMLElement | null>>
  readonly canvas: Readonly<Ref<HTMLCanvasElement | null>>
  /** Leaf overlay that receives `--mouse-x` / `--mouse-y`. Falls back to `section`. */
  readonly spotlight?: Readonly<Ref<HTMLElement | null>>
  /** Re-reads the CSS colour tokens whenever this source changes (e.g. the theme). */
  readonly colorSource?: WatchSource<unknown>
}

const POINTER_RADIUS = 180
const CONNECT_DISTANCE = 115
const MAX_PARTICLES = 36
const MOBILE_MAX_PARTICLES = 18

/**
 * Interactive particle network drawn on a canvas behind a section.
 *
 * Respects `prefers-reduced-motion` (single static frame), pauses while the
 * section is off-screen and only listens to the pointer on fine-pointer devices.
 */
export function useParticleField(options: UseParticleFieldOptions): void {
  const { section: sectionRef, canvas: canvasRef, spotlight: spotlightRef } = options

  let ctx: CanvasRenderingContext2D | null = null
  let particles: Particle[] = []
  let width = 0
  let height = 0
  let sectionDocLeft = 0
  let sectionDocTop = 0
  let pointerX = 0
  let pointerY = 0
  let targetX = 0
  let targetY = 0
  let isHovered = false
  let clock = 0
  let rafId: number | null = null
  let resizeObserver: ResizeObserver | null = null
  let visibilityObserver: IntersectionObserver | null = null
  let prefersReducedMotion = false
  let isVisible = true
  let allowGlow = false
  let spotlightDirty = true
  let particleRgb = '0, 229, 255'
  let particleGlow = '#00E5FF'

  function syncParticleColor(): void {
    const section = sectionRef.value

    if (!section) {
      return
    }

    const styles = getComputedStyle(section)
    const rgb = styles.getPropertyValue('--ech-particle-rgb').trim()
    const glow = styles.getPropertyValue('--ech-accent').trim()

    if (rgb) {
      particleRgb = rgb
    }

    if (glow) {
      particleGlow = glow
    }
  }

  if (options.colorSource) {
    watch(
      options.colorSource,
      () => {
        syncParticleColor()

        if (prefersReducedMotion) {
          drawFrame(false)
        }
      },
      { flush: 'post' },
    )
  }

  function createParticles(): void {
    // Canvas shadowBlur is expensive on mobile GPUs, so keep the effect on larger screens.
    allowGlow = width >= 640
    const particleLimit = allowGlow ? MAX_PARTICLES : MOBILE_MAX_PARTICLES
    const count = Math.min(Math.floor((width * 500) / 12000), particleLimit)

    particles = Array.from({ length: count }, () => {
      const baseRadius = Math.random() * 1.5 + 0.8
      const alpha = Math.random() * 0.45 + 0.2

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        baseRadius,
        radius: baseRadius,
        alpha,
        currentAlpha: alpha,
      }
    })
  }

  // Write spotlight coordinates to the leaf overlay element rather than the root
  // <section> to keep style invalidation off the rest of the DOM subtree.
  function updateSpotlight(): void {
    const target = spotlightRef?.value ?? sectionRef.value

    if (!target || width === 0 || height === 0) {
      return
    }

    target.style.setProperty('--mouse-x', `${((pointerX / width) * 100).toFixed(2)}%`)
    target.style.setProperty('--mouse-y', `${((pointerY / height) * 100).toFixed(2)}%`)
  }

  function drawParticle(context: CanvasRenderingContext2D, particle: Particle): void {
    context.beginPath()
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
    context.fillStyle = `rgba(${particleRgb}, ${particle.currentAlpha})`

    if (allowGlow) {
      context.shadowBlur = particle.radius > 2 ? 10 : 4
      context.shadowColor = particleGlow
    }

    context.fill()

    if (allowGlow) {
      context.shadowBlur = 0
    }
  }

  function updateParticle(particle: Particle): void {
    particle.x += particle.vx
    particle.y += particle.vy

    if (particle.x < 0) {
      particle.x = width
    } else if (particle.x > width) {
      particle.x = 0
    }

    if (particle.y < 0) {
      particle.y = height
    } else if (particle.y > height) {
      particle.y = 0
    }

    const dx = pointerX - particle.x
    const dy = pointerY - particle.y
    const distance = Math.hypot(dx, dy)

    if (distance < POINTER_RADIUS) {
      const factor = (POINTER_RADIUS - distance) / POINTER_RADIUS
      const angle = Math.atan2(dy, dx)

      particle.x -= Math.cos(angle) * factor * 2.8
      particle.y -= Math.sin(angle) * factor * 2.8
      particle.radius = particle.baseRadius + factor * 2.2
      particle.currentAlpha = Math.min(1, particle.alpha + factor * 0.6)
    } else {
      particle.radius = particle.baseRadius
      particle.currentAlpha = particle.alpha
    }
  }

  function drawConnections(context: CanvasRenderingContext2D): void {
    // Index loops on purpose: this runs every frame, so avoid per-frame array allocations.
    for (let i = 0; i < particles.length; i += 1) {
      const a = particles[i]

      if (!a) {
        continue
      }

      for (let j = i + 1; j < particles.length; j += 1) {
        const b = particles[j]

        if (!b) {
          continue
        }

        const distance = Math.hypot(a.x - b.x, a.y - b.y)

        if (distance >= CONNECT_DISTANCE) {
          continue
        }

        const midX = (a.x + b.x) / 2
        const midY = (a.y + b.y) / 2
        const nearPointer = Math.hypot(pointerX - midX, pointerY - midY) < POINTER_RADIUS
        const glowMultiplier = nearPointer ? 2.2 : 1
        const alpha = (1 - distance / CONNECT_DISTANCE) * 0.16 * glowMultiplier

        context.beginPath()
        context.moveTo(a.x, a.y)
        context.lineTo(b.x, b.y)
        context.strokeStyle = `rgba(${particleRgb}, ${Math.min(alpha, 0.5)})`
        context.lineWidth = glowMultiplier > 1 ? 0.9 : 0.6
        context.stroke()
      }

      const pointerDistance = Math.hypot(pointerX - a.x, pointerY - a.y)

      if (pointerDistance < POINTER_RADIUS) {
        context.beginPath()
        context.moveTo(a.x, a.y)
        context.lineTo(pointerX, pointerY)
        context.strokeStyle = `rgba(${particleRgb}, ${(1 - pointerDistance / POINTER_RADIUS) * 0.28})`
        context.lineWidth = 0.85
        context.stroke()
      }
    }
  }

  function drawFrame(advance: boolean): void {
    if (!ctx) {
      return
    }

    ctx.clearRect(0, 0, width, height)

    for (const particle of particles) {
      if (advance) {
        updateParticle(particle)
      }

      drawParticle(ctx, particle)
    }

    drawConnections(ctx)
  }

  function tick(): void {
    rafId = null

    if (!ctx || width === 0 || height === 0) {
      return
    }

    clock += 0.018

    if (!isHovered) {
      targetX = width * 0.5 + Math.sin(clock * 0.7) * width * 0.25
      targetY = height * 0.4 + Math.cos(clock * 0.5) * height * 0.15
    }

    pointerX += (targetX - pointerX) * 0.085
    pointerY += (targetY - pointerY) * 0.085

    if (spotlightDirty) {
      updateSpotlight()

      if (!isHovered && Math.hypot(targetX - pointerX, targetY - pointerY) < 1) {
        spotlightDirty = false
      }
    }

    drawFrame(true)

    rafId = window.requestAnimationFrame(tick)
  }

  function startAnimation(): void {
    if (prefersReducedMotion || rafId !== null) {
      return
    }

    rafId = window.requestAnimationFrame(tick)
  }

  function stopAnimation(): void {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  function resizeCanvas(force = false): void {
    const section = sectionRef.value
    const canvas = canvasRef.value

    if (!section || !canvas) {
      return
    }

    const rect = section.getBoundingClientRect()

    if (rect.width === 0 || rect.height === 0) {
      return
    }

    sectionDocLeft = rect.left + window.scrollX
    sectionDocTop = rect.top + window.scrollY

    // Ignore small vertical resizes caused by the mobile browser address bar
    // retracting or expanding during scroll so we do not reallocate the GPU
    // canvas buffer or reset particle positions mid-scroll.
    if (
      !force &&
      width > 0 &&
      height > 0 &&
      Math.abs(rect.width - width) < 1 &&
      Math.abs(rect.height - height) < 160
    ) {
      return
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    width = rect.width
    height = rect.height
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    ctx = canvas.getContext('2d')

    if (!ctx) {
      return
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.scale(dpr, dpr)

    syncParticleColor()

    pointerX = width * 0.5
    pointerY = height * 0.45
    targetX = pointerX
    targetY = pointerY
    spotlightDirty = false

    createParticles()
    updateSpotlight()

    if (prefersReducedMotion) {
      drawFrame(false)
    }
  }

  // Use cached document-relative section offsets instead of calling
  // `getBoundingClientRect()` on every pointermove event to avoid layout thrashing.
  function handlePointerMove(event: PointerEvent): void {
    if (event.pointerType === 'touch' || width === 0 || height === 0) {
      return
    }

    targetX = event.pageX - sectionDocLeft
    targetY = event.pageY - sectionDocTop
    isHovered = true
    spotlightDirty = true
  }

  function handlePointerEnter(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      return
    }

    isHovered = true
    spotlightDirty = true
  }

  function handlePointerLeave(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      return
    }

    isHovered = false
    targetX = width * 0.5
    targetY = height * 0.45
    spotlightDirty = true
  }

  onMounted(() => {
    prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    resizeCanvas(true)

    const section = sectionRef.value

    if (!section) {
      return
    }

    if (!prefersReducedMotion) {
      if (hasFinePointer) {
        section.addEventListener('pointerenter', handlePointerEnter, { passive: true })
        section.addEventListener('pointermove', handlePointerMove, { passive: true })
        section.addEventListener('pointerleave', handlePointerLeave, { passive: true })
      }

      visibilityObserver = new IntersectionObserver(([entry]) => {
        isVisible = entry?.isIntersecting ?? false

        if (isVisible) {
          startAnimation()
        } else {
          stopAnimation()
        }
      })
      visibilityObserver.observe(section)
    }

    resizeObserver = new ResizeObserver(() => {
      resizeCanvas()

      if (!prefersReducedMotion && isVisible) {
        startAnimation()
      }
    })
    resizeObserver.observe(section)
  })

  onBeforeUnmount(() => {
    stopAnimation()

    const section = sectionRef.value

    section?.removeEventListener('pointerenter', handlePointerEnter)
    section?.removeEventListener('pointermove', handlePointerMove)
    section?.removeEventListener('pointerleave', handlePointerLeave)

    resizeObserver?.disconnect()
    visibilityObserver?.disconnect()
    resizeObserver = null
    visibilityObserver = null
    ctx = null
    particles = []
  })
}
