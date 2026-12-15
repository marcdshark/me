import SharkPaths from './SharkPaths'

export const BACKGROUND_ID = 'prism-bg'

/** Fixed full-page shark: three blurred colour copies under a page-coloured copy, so only the fringes show. */
export default function PrismBackground() {
  return (
    <>
      <div className="bg" id={BACKGROUND_ID} aria-hidden="true">
        <svg viewBox="-70 -50 314 262" preserveAspectRatio="xMidYMid meet">
          <g className="ch r"><SharkPaths /></g>
          <g className="ch g"><SharkPaths /></g>
          <g className="ch u"><SharkPaths /></g>
          <g className="ghost"><SharkPaths /></g>
        </svg>
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  )
}
