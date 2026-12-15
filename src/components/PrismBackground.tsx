import SharkPaths from './SharkPaths'

export const BACKGROUND_ID = 'prism-bg'

const VIEW_BOX = '-70 -50 314 262'

/**
 * Fixed full-page shark: three blurred colour copies under a page-coloured copy, so only the fringes show.
 *
 * Each copy is its own <svg> so the browser can keep it as a separate GPU layer: the blur is drawn once,
 * and the drift animation and scroll transform only move finished layers around.
 */
export default function PrismBackground() {
  return (
    <>
      <div className="bg" aria-hidden="true">
        <div className="bg-shark" id={BACKGROUND_ID}>
          {['ch r', 'ch g', 'ch u', 'ghost'].map((layer) => (
            <svg key={layer} className={layer} viewBox={VIEW_BOX} preserveAspectRatio="xMidYMid meet">
              <g><SharkPaths /></g>
            </svg>
          ))}
        </div>
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  )
}
