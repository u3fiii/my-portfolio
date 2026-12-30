import { useCallback, useEffect, useId, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

// Preserve the cutout in the original mark, extending its tail past the disc edge.
// Each pose traces the same points from the lower tail through the two wings.
// Curved flanks let the wings lag behind the tip as the spark pulls free.
const spark = 'M4.75 24.76 Q10.615 20.15 16.48 15.54 Q19.44 16.9 22.4 18.26 Q21.04 15.3 19.68 12.34 Q21.04 9.375 22.4 6.41 Q19.44 7.775 16.48 9.14 Q13.52 7.775 10.56 6.41 Q11.92 9.375 13.28 12.34 Q8.665 18.215 4.05 24.09 L-2 30Z'
const sparkDrawn = 'M2.3 27.1 Q11.8 18.7 16.5 14.4 Q18.5 14.0 20.9 17.1 Q19.1 13.5 20.6 10.9 Q22.8 7.5 26.1 2.5 Q20.6 7.4 17.6 8.5 Q14.8 9.1 12.0 7.8 Q14.2 10.0 14.0 12.4 Q10.7 17.7 1.7 26.4 L-7 35Z'
const sparkCompressed = 'M6.8 23.3 Q12.4 18.5 16.0 16.9 Q18.5 16.3 23.4 19.5 Q19.4 14.9 19.0 12.9 Q18.9 11.1 20.4 8.4 Q17.7 10.3 15.8 10.0 Q12.7 9.4 9.0 5.9 Q12.6 11.2 12.3 13.7 Q11.4 16.4 5.7 22.5 L-2 30Z'
// Spread each impact over the facing semicircle, tapering off at its shoulders.
function rimPath(exit = 0, entry = 0) {
  const radius = 14.17
  const step = Math.PI / 8
  const points = Array.from({ length: 16 }, (_, i) => {
    const arc = i * step
    const angle = arc - Math.PI / 4
    const facing = Math.cos(arc)
    const r = radius + exit * Math.max(0, facing) ** 3 + entry * Math.max(0, -facing) ** 3
    return [radius + r * Math.cos(angle), radius + r * Math.sin(angle)]
  })
  const pointAt = i => points[(i + points.length) % points.length]
  const format = p => p.map(value => value.toFixed(3)).join(' ')
  const handle = Math.tan(step / 4) * 2 / (3 * Math.sin(step))
  function control(i, direction) {
    return pointAt(i).map((v, axis) =>
      v + direction * handle * (pointAt(i + 1)[axis] - pointAt(i - 1)[axis]))
  }
  return points.reduce((d, _, i) =>
    d + ` C${format(control(i, 1))} ${format(control(i + 1, -1))} ${format(pointAt(i + 1))}`,
  `M${format(points[0])}`) + 'Z'
}

const disc = rimPath()
const rimPoses = [
  [0, disc],
  [.10, rimPath(-1.4)],
  [.27, rimPath(6.8)],
  [.37, rimPath(-2.4)],
  [.46, rimPath(.6)],
  [.56, rimPath(0, -4.9)],
  [.67, rimPath(0, 2.1)],
  [.78, rimPath(0, -.6)],
  [.89, disc],
  [1, disc],
]

function animateLogo(logo) {
  if (!logo.animate) return []

  const timing = { duration: 1060, easing: 'linear', fill: 'both' }
  const ease = 'cubic-bezier(.3,0,.24,1)'
  const discMotion = logo.querySelector('.logo-disc').animate(
    rimPoses.map(([offset, d]) => ({ offset, d: `path("${d}")`, easing: ease })), timing)
  function morphSpark(selector, poses) {
    return logo.querySelector(selector).animate(poses.map(([offset, d]) =>
      ({ offset, d: `path("${d}")`, easing: ease })), timing)
  }
  const outgoingShape = morphSpark('.spark-out', [[0, spark], [.10, sparkCompressed], [.22, sparkDrawn], [.39, spark]])
  const incomingShape = morphSpark('.spark-in', [[0, spark], [.39, spark], [.54, sparkDrawn],
    [.66, sparkCompressed], [.76, spark], [.90, spark]])
  const outgoingMotion = logo.querySelector('.spark-out').animate([
    { transform: 'none' },
    { transform: 'translate(-1.2px,1.2px)', offset: .10, easing: 'ease-in' },
    { transform: 'translate(9px,-9px)', offset: .25, easing: 'ease-out' },
    { transform: 'translate(34px,-34px)', offset: .39 },
    { transform: 'translate(34px,-34px)' },
  ], timing)
  const incomingMotion = logo.querySelector('.spark-in').animate([
    { transform: 'translate(-30px,30px)' },
    { transform: 'translate(-30px,30px)', offset: .39, easing: 'ease-in' },
    { transform: 'translate(-9px,9px)', offset: .55, easing: 'ease-out' },
    { transform: 'translate(1.8px,-1.8px)', offset: .66, easing: ease },
    { transform: 'translate(-.55px,.55px)', offset: .78, easing: ease },
    { transform: 'none', offset: .90 }, { transform: 'none' },
  ], timing)
  const wordmark = logo.querySelector('.startup-wordmark')
  const { x: wordmarkX, width: wordmarkWidth } = wordmark.getBBox()
  const center = wordmarkX + wordmarkWidth / 2
  // Start at the spark's return impact and stagger from the center outwards.
  const letters = Array.from(wordmark.querySelectorAll('path'), (letter) => {
    const { x, width } = letter.getBBox()
    const distance = Math.abs(x + width / 2 - center)
    const delay = timing.duration * .55 + 95 * distance / (wordmarkWidth / 2)
    const duration = delay + 320
    return letter.animate([
      { transform: 'none', opacity: 1, easing: 'ease-out' },
      { transform: 'translateY(-1px)', opacity: 0, offset: 180 / duration },
      { transform: 'translateY(5px)', opacity: 0, offset: delay / duration, easing: 'cubic-bezier(.18,.72,.23,1)' },
      { transform: 'translateY(-1.2px)', opacity: 1, offset: (delay + 186) / duration, easing: 'ease-in-out' },
      { transform: 'translateY(.3px)', opacity: 1, offset: (delay + 259) / duration, easing: 'ease-out' },
      { transform: 'none', opacity: 1 },
    ], { duration })
  })
  return [discMotion, outgoingShape, incomingShape, outgoingMotion, incomingMotion, ...letters]
}

const letterPaths = [
  "M56.974 9.93354C55.9734 9.02334 54.5965 8.49437 53.1386 8.49437C50.3942 8.49437 47.6308 10.3719 47.6308 14.5703C47.6308 18.7686 50.4466 20.7844 53.2434 20.7844C56.0402 20.7844 59.0132 18.7972 59.0371 15.1136V4.00058H56.9788V9.93354H56.974ZM56.974 14.3511V14.7943C56.974 17.5106 55.1349 18.9354 53.3197 18.9354C51.5044 18.9354 49.6843 17.5868 49.6843 14.5751C49.6843 11.5633 51.4805 10.2719 53.2577 10.2719C55.0349 10.2719 56.974 11.6729 56.974 14.3511Z",
  "M68.9902 15.8998C68.9902 18.1062 67.375 18.8925 65.8599 18.8925C64.3447 18.8925 62.7296 18.1062 62.7296 15.8998V8.71834H60.6713V15.8998C60.6713 18.8687 62.7057 20.7844 65.8599 20.7844C69.014 20.7844 71.0293 18.8639 71.0293 15.8998V8.71834H68.9949V15.8998H68.9902Z",
  "M77.6759 8.71834C74.5265 8.71834 72.4873 10.6388 72.4873 13.6029V20.7844H74.5455V13.6029C74.5455 11.3965 76.1655 10.6102 77.6759 10.6102C79.1862 10.6102 80.8061 11.3917 80.8061 13.6029V20.7844H82.8406V13.6029C82.8406 10.634 80.8109 8.71834 77.6711 8.71834H77.6759Z",
  "M86.4044 8.9185H84.37V20.7892H86.4044V8.9185Z",
  "M85.3896 7.58894C86.0947 7.58894 86.6713 7.01232 86.6713 6.30704C86.6713 5.60175 86.0852 5.02514 85.3896 5.02514C84.694 5.02514 84.108 5.61129 84.108 6.30704C84.108 7.00279 84.6844 7.58894 85.3896 7.58894Z",
  "M101.375 7.57465V8.80412C99.8833 8.74217 99.221 9.1663 99.159 9.95259C100.083 10.8771 100.631 12.1685 100.631 13.622C100.631 16.424 98.5968 18.721 95.5332 18.721C92.4697 18.721 90.4352 16.424 90.4352 13.622C90.4352 10.8199 92.4697 8.52296 95.5332 8.52296C96.4576 8.52296 97.3056 8.74218 98.0298 9.12818C98.4539 7.99878 99.7832 7.51746 101.375 7.57465ZM99.159 19.3405H100.569C100.569 22.6668 98.4539 24.3394 95.5332 24.3394C92.6126 24.3394 90.4971 22.6668 90.4971 19.3405H91.9075C91.9075 21.8995 93.5179 23.1909 95.5332 23.1909C97.5486 23.1909 99.159 21.8995 99.159 19.3405ZM95.5332 9.64761C93.2749 9.64761 91.7883 11.4203 91.7883 13.6172C91.7883 15.8141 93.2796 17.5868 95.5332 17.5868C97.7869 17.5868 99.2591 15.795 99.2591 13.6172C99.2591 11.4394 97.7678 9.64761 95.5332 9.64761Z",
  "M113 14.3844C113 17.5677 110.703 20.1458 107.24 20.1458C103.776 20.1458 101.479 17.5677 101.479 14.3844C101.479 11.2011 103.776 8.62305 107.24 8.62305C110.703 8.62305 113 11.2011 113 14.3844ZM111.59 14.3844C111.59 11.8445 109.855 9.7715 107.24 9.7715C104.624 9.7715 102.89 11.8492 102.89 14.3844C102.89 16.9197 104.624 18.9974 107.24 18.9974C109.855 18.9974 111.59 16.9435 111.59 14.3844Z",
  "M46.4968 14.8705C46.4968 10.8866 44.3766 8.50391 40.827 8.50391C37.2775 8.50391 35.1096 10.7913 35.1096 14.6227C35.1096 18.4541 37.2441 20.7844 40.827 20.7844C43.8239 20.7844 45.8393 19.1213 46.3634 16.2239L46.3873 16.0857H44.3242L44.3004 16.1715C43.8478 17.9299 42.5757 18.9402 40.8223 18.9402C38.6259 18.9402 37.2537 17.4629 37.1298 14.9801H46.4921V14.861L46.4968 14.8705ZM37.2918 13.1454C37.7254 11.3632 39.0071 10.3481 40.8223 10.3481C42.6376 10.3481 43.7954 11.3679 44.2623 13.1454H37.287H37.2918Z"
]

export function EdunigoLogo() {
  const maskId = useId()
  const logo = useRef(null)
  const animations = useRef([])
  const inView = useInView(logo, { once: true, amount: .75 })
  const reduce = useReducedMotion()
  const replay = useCallback(() => {
    if (animations.current.some(a => a.playState === 'running')) return
    animations.current.forEach(a => a.cancel())
    animations.current = animateLogo(logo.current)
  }, [])

  useEffect(() => {
    if (inView && !reduce) replay()
    return () => {
      animations.current.forEach(a => a.cancel())
      animations.current = []
    }
  }, [inView, reduce, replay])

  return (
    <button className="motion-logo" type="button" ref={logo}
      aria-label="Replay Edunigo logo animation" title="Replay Edunigo logo animation"
      onClick={replay}>
      <svg className="startup-logo" viewBox="0 0 28.34 28.34">
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-5" y="-5" width="40" height="40">
          <rect x="-5" y="-5" width="40" height="40" fill="white" />
          <path className="spark-out" d={spark} fill="black" />
          <path className="spark-in" d={spark} fill="black" />
        </mask>
        <path className="logo-disc" d={disc} mask={`url(#${maskId})`} />
      </svg>
      <svg className="startup-wordmark" viewBox="34 2 80 24">
        {letterPaths.map((d, index) => <path key={index} d={d} />)}
      </svg>
    </button>
  )
}
