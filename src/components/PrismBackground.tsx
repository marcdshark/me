import { useEffect, useRef } from 'react'

export const BACKGROUND_ID = 'prism-bg'

// The shark mark (174 x 162) sits inside this box, which is scaled to fit the viewport.
const VIEW = { x: -70, y: -50, w: 314, h: 262 }
const SHARK = [
  'M137.407 51.5327C103.807 9.13269 54.4075 -0.133977 33.9075 0.53269C43.0741 13.6994 61.4075 45.4327 61.4075 67.0327L137.407 51.5327Z',
  'M171.907 58.0327L77.9075 116.533L115.407 121.033L124.407 159.533L171.907 58.0327Z',
  'M0.407471 159.033L59.4075 76.0327L87.9075 103.533L0.407471 159.033Z',
  'M64.9075 73.5327L169.907 51.5327L93.9075 100.533L64.9075 73.5327Z',
]

/** Three colour fringes under a page-coloured copy. `blur` is in viewBox units. */
const LAYERS = [
  { className: 'ch r', colorVar: '--fringe-r', blur: 5 },
  { className: 'ch g', colorVar: '--fringe-g', blur: 5 },
  { className: 'ch u', colorVar: '--fringe-b', blur: 5 },
  { className: 'ghost', colorVar: '--bg', blur: 3 },
]

// Layers are painted at one canvas pixel per CSS pixel (the shapes are blurred, so device resolution adds
// nothing), capped so a very large window does not allocate huge textures.
const MAX_CANVAS_PIXELS = 1_400_000

function drawLayer(canvas: HTMLCanvasElement, color: string, blurUnits: number) {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const ctx = canvas.getContext('2d')
  if (!ctx || !width || !height) return
  const RESOLUTION = Math.min(1, Math.sqrt(MAX_CANVAS_PIXELS / (width * height)))
  canvas.width = Math.round(width * RESOLUTION)
  canvas.height = Math.round(height * RESOLUTION)

  const unit = Math.min(width / VIEW.w, height / VIEW.h) // one viewBox unit in CSS px
  const scale = unit * RESOLUTION
  const left = ((width - VIEW.w * unit) / 2 - VIEW.x * unit) * RESOLUTION
  const top = ((height - VIEW.h * unit) / 2 - VIEW.y * unit) * RESOLUTION

  // Blur via a shadow: the shape itself is drawn off-canvas and only its blurred shadow lands in view.
  // (ctx.filter would be simpler but is missing in older Safari.)
  const offset = canvas.width * 2
  ctx.shadowColor = color
  ctx.shadowBlur = blurUnits * scale * 2 // shadowBlur is twice the Gaussian sigma that CSS blur() uses
  ctx.shadowOffsetX = offset
  ctx.fillStyle = color
  ctx.setTransform(scale, 0, 0, scale, left - offset, top)
  for (const d of SHARK) ctx.fill(new Path2D(d))
}

/** Fixed full-page shark. Each layer is painted once into a small canvas; drift and scroll only transform them. */
export default function PrismBackground() {
  const boxRef = useRef<HTMLDivElement>(null)
  const canvases = useRef<(HTMLCanvasElement | null)[]>([])

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    let raf = 0
    function paint() {
      const styles = getComputedStyle(document.documentElement)
      LAYERS.forEach((layer, i) => {
        const canvas = canvases.current[i]
        if (canvas) drawLayer(canvas, styles.getPropertyValue(layer.colorVar).trim(), layer.blur)
      })
    }
    // Repaint only when the box itself changes size. Its height is the small viewport height, so the
    // mobile address bar sliding in and out (which fires window resize) does not trigger a repaint.
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(paint)
    })
    observer.observe(box)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [])

  return (
    <>
      <div className="bg" aria-hidden="true">
        <div className="bg-shark" id={BACKGROUND_ID} ref={boxRef}>
          {LAYERS.map((layer, i) => (
            <canvas
              key={layer.className}
              className={layer.className}
              ref={(el) => {
                canvases.current[i] = el
              }}
            />
          ))}
        </div>
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  )
}
