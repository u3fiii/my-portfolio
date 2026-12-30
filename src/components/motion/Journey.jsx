// Edunigo's home illustration. The reel drives the original six-second drift
// and the entrance keyframes with one clock, including when seeking backwards.
import './journey.css'

export function positionJourney(root, seconds) {
  const phase = seconds / 6 * 2 * Math.PI
  const sway = Math.sin(phase)
  const rise = Math.cos(phase)
  const move = (item, x, y) => root.querySelector(item).setAttribute('transform', `translate(${x} ${y})`)
  move('.float-world', 0, 3 * rise)
  move('.float-ticket', 2 * sway, -4 * rise)
  move('.float-passport', -2 * sway, 4 * rise)
  move('.float-land', 7 * sway, 0)
}

function Globe() {
  return <g transform="translate(314 209) rotate(-15)">
    <defs><clipPath id="motion-journey-land-edge"><circle r="105"/></clipPath></defs>
    <circle cy="5" r="107" fill="#0a7a2f"/>
    <circle r="106" fill="#93f7b9"/>
    <g clipPath="url(#motion-journey-land-edge)">
      <g className="float-land" fill="#0db14b" stroke="#0db14b" strokeWidth="4.5" strokeLinejoin="round">
        <path d="m-105-55 19-22 19-2 7 6 15-6 11 9-5 13-15 3-6 9 7 5-6 14-14 2-6 13-10-6-6-21z"/>
        <path d="m-71-4 17 1 8 8 13 3 8 15-5 15-13 10-5 19-12 12-4-18 2-24-9-14z"/>
        <path d="m-36-83 13-5 7 6-6 11-13 4z"/>
        <path d="m-5-40 12-12 12 1 3-15 18-5 8 7 17-7 28 8 21 20-7 16-18-2-7 15-13-7-3 12-8 5-10-17-14-4-8-9-16 4z"/>
        <path d="m2-18 19-3 16 8 7 14-13 9-6 22-12 8-5-17-10-9-3-17z"/>
        <path d="m71 50 14-9 16 6 6 10-10 8-20-4z"/>
      </g>
      <g fill="none" stroke="#087a42" strokeWidth="1.6" opacity=".32">
        <ellipse rx="48" ry="106"/><ellipse rx="85" ry="106"/>
        <path d="M0-106v212M-106 0h212M-96-47q96 19 192 0M-96 47q96 18 192 0M-68-81q68 12 136 0"/>
      </g>
    </g>
  </g>
}

function Passport() {
  return <g transform="rotate(-15 176 257)">
    <rect x="98" y="155" width="157" height="202" rx="16" fill="#10392d"/>
    <rect x="102" y="150" width="149" height="201" rx="12" fill="#e6f6df"/>
    <path d="M113 346h125" stroke="#aad9b7" strokeWidth="2" strokeLinecap="round"/>
    <rect x="94" y="144" width="157" height="199" rx="14" fill="#0db14b"/>
    <path d="M108 145v196" stroke="#009536" strokeWidth="4"/>
    <g fontFamily="Inter, sans-serif" fill="#10392d" textAnchor="middle" fontWeight="750">
      <text className="paper-detail" x="178" y="176" fontSize="10" letterSpacing="2.5">EDUNIGO</text>
      <text className="paper-detail paper-title" style={{ '--after-lift': '225ms' }} x="178" y="299" fontSize="16" letterSpacing="1.5">PASSPORT</text>
    </g>
    <g className="paper-detail paper-seal" style={{ '--after-lift': '85ms' }}>
      <circle cx="178" cy="234" r="36" fill="#0a7a2f"/>
      <circle cx="178" cy="229" r="36" fill="#e5fc0b"/>
      <g fill="none" stroke="#0a7a2f" strokeWidth="2.6" transform="rotate(15 178 229)">
        <ellipse cx="178" cy="229" rx="14" ry="28"/>
        <circle cx="178" cy="229" r="28"/>
        <path d="M150 229h56m-52-15q24 10 48 0m-48 29q24-9 48 0"/>
      </g>
    </g>
    <path className="paper-detail paper-glint" style={{ '--after-lift': '335ms' }} d="M204 197q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11" fill="#fff"/>
    <g className="paper-detail paper-city" style={{ '--after-lift': '305ms' }} fill="none" stroke="#10392d" strokeWidth="1.6">
      <rect x="170" y="311" width="16" height="9" rx="2"/><circle cx="178" cy="315.5" r="2.4"/>
    </g>
  </g>
}

const ticket = 'M12 0h143a6 6 0 0 0 12 0h33q12 0 12 12v77q0 12-12 12h-33a6 6 0 0 0-12 0H12Q0 101 0 89V12Q0 0 12 0z'
function BoardingPass() {
  return <g transform="translate(265 239) rotate(10 106 50)">
    <path d={ticket} transform="translate(0 5)" fill="#473ba9"/>
    <path d={ticket} fill="#ad9bff"/>
    <path d="M12 0h143a6 6 0 0 0 12 0h33q12 0 12 12v10H0V12Q0 0 12 0z" fill="#473ba9"/>
    <path d="M161 10v81" stroke="#7965c6" strokeWidth="2" strokeDasharray="4 4"/>
    <g fontFamily="Inter, sans-serif" fontWeight="750">
      <text className="paper-type" x="13" y="15" fill="white" fontSize="9" letterSpacing="1.2">BOARDING PASS</text>
      <text className="paper-detail paper-code" style={{ '--after-lift': '130ms' }} x="13" y="54" fill="#302571" fontSize="24">IKA</text>
      <text className="paper-detail paper-city" style={{ '--after-lift': '205ms' }} x="14" y="66" fill="#473ba9" fontSize="7" letterSpacing="1.2">TEHRAN</text>
      <path className="paper-detail paper-route" style={{ '--after-lift': '190ms' }} pathLength="1"
        d="M65 46h17m-5-4 5 4-5 4" fill="none" stroke="#473ba9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <text className="paper-detail paper-code" style={{ '--after-lift': '275ms' }} x="93" y="54" fill="#302571" fontSize="24">LHR</text>
      <text className="paper-detail paper-city" style={{ '--after-lift': '355ms' }} x="94" y="66" fill="#473ba9" fontSize="7" letterSpacing="1.2">LONDON</text>
      <g className="paper-detail paper-barcode" style={{ '--after-lift': '320ms' }} fill="#473ba9">
        {[2,1,4,2,3,1,2,3,2,4,1,2,1,3,2,1,4,2,1,3,2,4,1,2].map((width, index) =>
          <rect key={index} x={14 + index * 5.5} y="77" width={width} height="13" />)}
      </g>
      <g fill="#473ba9" textAnchor="middle">
        <text className="paper-detail paper-city" style={{ '--after-lift': '410ms' }} x="186" y="48" fontSize="8">SEAT</text>
        <text className="paper-detail paper-code" style={{ '--after-lift': '490ms' }} x="186" y="68" fontSize="16">12A</text>
      </g>
    </g>
  </g>
}

export function Journey() {
  return <svg viewBox="10 0 525 416" width="100%" height="100%" aria-hidden="true">
    <g className="float-world">
      <g className="paper-arrival world"><Globe/></g>
    </g>
    <g className="float-ticket">
      <g className="paper-arrival ticket"><BoardingPass/></g>
    </g>
    <g transform="translate(330 74)">
      <g className="paper-arrival paper-aircraft">
        <g transform="rotate(-1) translate(-39.5714 24.3673)">
          <path d="m-34-9 70-17q5-1 3 4L15 28q-1 3-4 0L-2 11l-13 8-4-19z" fill="#f8692a"/>
          <path d="M-19 0 32-21-8 8l-7 11z" fill="#bd4821"/>
          <path d="m-8 8 40-29L-2 11l13 17z" fill="#ff8d66"/>
        </g>
      </g>
    </g>
    <g className="float-passport">
      <g className="paper-arrival passport"><Passport/></g>
    </g>
    <g className="paper-glints">
      <path d="M420 114q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11" fill="#ad9bff"/>
      <path d="M69 250q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8" fill="#93f7b9"/>
    </g>
  </svg>
}
