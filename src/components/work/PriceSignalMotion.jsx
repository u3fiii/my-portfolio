import { useEffect, useId, useRef } from "react";
import "./PriceSignalMotion.css";

// Coordinates are in the original 960 × 540 illustration. The wheel centres
// stay on the road while the body pitches around the midpoint of the axles.
const body = `M228 254 Q202 254 200 245 L198 235 L202 229 L200 207
  Q194 195 205 187 L209 156 Q211 140 226 132 L224 126 Q225 120 231 124
  Q255 96 280 79 L279 72 L313 67 Q422 49 498 71
  Q532 80 610 129 Q624 125 633 134 Q697 143 738 168
  Q751 176 756 197 L762 203 L757 222 L754 242 Q764 261 745 262
  L713 265 L710 241 A53 55 0 0 0 604 241 L600 267
  L339 264 L336 241 A53 55 0 0 0 230 241Z`;

const states = [
  ["Good deal", "#00b891"],
  ["Fair price", "#007cff"],
  ["High price", "#ed9a16"],
  ["Too high", "#fb486c"],
];

function listen(scene) {
  const link = scene.closest("a");
  if (!link) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const part = name => scene.querySelector(`[data-part="${name}"]`);
  const chassis = part("body"), car = part("car"), knob = part("knob");
  const wheels = scene.querySelectorAll("[data-wheel]");
  const labels = scene.querySelectorAll("[data-label]");
  const dot = part("dot"), lamp = part("lamp");
  let frame = 0, last = 0, target = 0, hovered = false, focused = false;
  let state = 1;
  let aim = 0, glide = 0, slider = 0, drive = 0, speed = 0, pitch = 0;
  const travel = .20;

  function tick(now) {
    const active = hovered || focused;
    const goal = active ? target : 0;
    let remaining = Math.min(.05, (now - last) / 1000);
    last = now;
    // Three damped stages keep both position and velocity continuous on
    // direction changes. Limit only the input so small adjustments stay light.
    while (remaining > 0) {
      const dt = Math.min(1 / 240, remaining);
      const follow = 1 - Math.exp(-12 * dt);
      aim += 155 * Math.tanh((goal - aim) / 155) * follow;
      glide += (aim - glide) * follow;
      slider += (glide - slider) * follow;
      const previousSpeed = speed;
      const distance = (slider * travel - drive) * (1 - Math.exp(-18 * dt));
      drive += distance;
      speed = distance / dt;
      const acceleration = (speed - previousSpeed) / dt;
      pitch += (-.52 * Math.tanh(acceleration / 840) - pitch) * follow;
      remaining -= dt;
    }

    const x = drive;
    car.setAttribute("transform", `translate(${x} 0)`);
    chassis.setAttribute("transform", `rotate(${pitch} 470 243)`);
    for (const wheel of wheels) {
      const cx = wheel.dataset.wheel;
      wheel.setAttribute("transform", `rotate(${x / 48 * 180 / Math.PI} ${cx} 242.5)`);
    }
    knob.setAttribute("transform", `translate(${slider} 0)`);
    lamp.setAttribute("opacity", Math.max(0, Math.min(1, pitch * 1.1)));
    // Give each band a little hysteresis near the colour boundary.
    const cut = (index, edge) => edge + (state < index ? 6 : -6);
    const next = slider < cut(1, -102) ? 0 : slider < cut(2, 94) ? 1 : slider < cut(3, 224) ? 2 : 3;
    if (state !== next) {
      labels[state].removeAttribute("data-current");
      labels[next].setAttribute("data-current", "");
      dot.setAttribute("fill", states[next][1]);
      state = next;
    }
    const settled = Math.abs(aim - goal) < .1 && Math.abs(glide - goal) < .1 &&
      Math.abs(slider - goal) < .1 && Math.abs(drive - goal * travel) < .05 &&
      Math.abs(speed) < .4 && Math.abs(pitch) < .003;
    if (settled) {
      frame = 0;
      if (!active) scene.removeAttribute("data-active");
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (motion.matches) return;
    if (!hovered && !focused && !scene.hasAttribute("data-active")) return;
    if ((hovered || focused) && !scene.hasAttribute("data-active")) {
      scene.setAttribute("data-active", "");
    }
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function move(event) {
    if (event.pointerType === "touch" || motion.matches) return;
    const rect = scene.getBoundingClientRect();
    const scale = Math.max(rect.width / 960, rect.height / 540);
    const offset = (event.clientX - rect.left - rect.width / 2) / scale;
    target = 270 * Math.tanh(offset / 290);
    hovered = true;
    wake();
  }
  function leave() { hovered = false; target = focused ? -185 : 0; wake(); }
  function focus() {
    if (!link.matches(":focus-visible")) return;
    focused = true;
    if (!hovered) target = -185;
    wake();
  }
  function blur() { focused = false; if (!hovered) leave(); }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    hovered = focused = false;
    target = 0;
    aim = glide = slider = drive = speed = pitch = 0;
    tick(last);
  }
  const events = { pointerenter: move, pointermove: move, pointerleave: leave, pointercancel: leave, focus, blur };
  for (const [type, fn] of Object.entries(events)) link.addEventListener(type, fn);
  motion.addEventListener("change", reset);
  window.addEventListener("blur", reset);
  return () => {
    cancelAnimationFrame(frame);
    for (const [type, fn] of Object.entries(events)) link.removeEventListener(type, fn);
    motion.removeEventListener("change", reset);
    window.removeEventListener("blur", reset);
  };
}

export default function PriceSignalMotion({ image }) {
  const root = useRef(null);
  const id = useId();
  const url = name => `url(#${id}-${name})`;
  const source = `#${id}-photo`;
  useEffect(() => listen(root.current), []);

  return (
    <div className="price-motion" aria-hidden="true" ref={root}>
      <img src={image} alt="" draggable="false" />
      <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice">
        <defs>
          <image id={id + "-photo"} href={image} width="960" height="540" />
          <clipPath id={id + "-body"}><path d={body} /></clipPath>
          <clipPath id={id + "-thumb"}><circle cx="480" cy="338.5" r="22.7" /></clipPath>
          <clipPath id={id + "-fair"}><rect x="372" y="382" width="270" height="62" /></clipPath>
          <linearGradient id={id + "-blend"}>
            <stop stopColor="black"/><stop offset=".10" stopColor="white"/>
            <stop offset=".90" stopColor="white"/><stop offset="1" stopColor="black"/>
          </linearGradient>
          <mask id={id + "-field"}>
            <rect x="110" y="0" width="740" height="199" fill={url("blend")}/>
          </mask>
          <radialGradient id={id + "-sky"} cx="480" cy="272" r="575" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 12) scale(1 .85)">
            <stop stopColor="#47c8ff"/><stop offset=".37" stopColor="#1ca3fe"/><stop offset=".65" stopColor="#0d8ffa"/><stop offset=".84" stopColor="#0079ea"/><stop offset="1" stopColor="#0061d4"/>
          </radialGradient>
          <pattern id={id + "-grid"} x="28" y="6.8" width="24.32" height="23.83" patternUnits="userSpaceOnUse">
            <circle cx="1.25" cy="1.25" r="1.25" fill="#c6f6ff" opacity=".56"/>
          </pattern>
          <linearGradient id={id + "-panel"} x2="0" y2="1">
            <stop stopColor="#fff"/><stop offset=".06" stopColor="#f2f6fe"/><stop offset=".52" stopColor="#ecf2fc"/><stop offset="1" stopColor="#e4edfa"/>
          </linearGradient>
          <linearGradient id={id + "-rail"}>
            {["#05efb7","#00e6d5","#00b5f9","#0076ff","#0290fb","#f6c050","#ffab3a","#fb477a"].map((color, i) =>
              <stop key={color} offset={[0,.18,.3,.46,.54,.73,.84,1][i]} stopColor={color} />)}
          </linearGradient>
          <radialGradient id={id + "-shadow"}>
            <stop stopColor="#0c1c34" /><stop offset=".43" stopColor="#1a3658" stopOpacity=".65" /><stop offset="1" stopColor="#285186" stopOpacity="0" />
          </radialGradient>
          <filter id={id + "-soft"} x="-10%" y="-130%" width="120%" height="360%">
            <feGaussianBlur stdDeviation="18 5" />
          </filter>
          <radialGradient id={id + "-brake"}>
            <stop stopColor="#fffbd8" /><stop offset=".4" stopColor="#ff5140" stopOpacity=".9" /><stop offset="1" stopColor="#ff1726" stopOpacity="0" />
          </radialGradient>
          {[283.5, 657].map(cx => <clipPath key={cx} id={id + "-rim" + cx}><circle cx={cx} cy="242.5" r="39" /></clipPath>)}
          {[283.5, 657].map(cx => <clipPath key={cx} id={id + "-tire" + cx}><circle cx={cx} cy="243" r="48" /></clipPath>)}
        </defs>
        <use href={source} />
        <g mask={url("field")}>
          <path fill={url("sky")} d="M0 0H960V199H0Z" />
          <path fill={url("grid")} d="M0 0H960V199H0Z" />
        </g>
        <rect x="130" y="198" width="700" height="256" rx="48" fill={url("panel")}/>
        <g data-part="car">
          <ellipse cx="474" cy="285" rx="295" ry="24" fill={url("shadow")} opacity=".63"/>
          <ellipse cx="474" cy="284" rx="273" ry="9" fill="#132642" filter={url("soft")} />
          <ellipse cx="474" cy="284" rx="259" ry="7" fill={url("shadow")}/>
          {[283.5,657].map(cx => <g key={cx}>
            <ellipse cx={cx} cy="287" rx="70" ry="9" fill={url("shadow")} />
            <path transform={`translate(${cx} 243)`} d="M-55 8V-6A55 54 0 0 1 55 -6V11L39 16H-39Z" fill="#040610" />
            <circle cx={cx} cy="243" r="48.5" fill="#0c0e14" />
            <use href={source} clipPath={url("tire"+cx)}/>
            <g data-wheel={cx}>
              <use href={source} clipPath={url("rim"+cx)}/>
            </g>
          </g>)}
          <g data-part="body">
            <path d="M318 68L311 67L282 23Z" fill="#123452"/>
            <use href={source} clipPath={url("body")} />
            <ellipse data-part="lamp" cx="230" cy="151" rx="32" ry="18" fill={url("brake")} opacity="0"/>
          </g>
        </g>
        <rect x="166" y="328" width="628" height="23" rx="11.5" fill={url("rail")} />
        <g data-part="knob">
          <ellipse cx="480" cy="356" rx="40" ry="26" fill={url("shadow")} opacity=".45"/>
          <ellipse cx="480" cy="354" rx="28" ry="17" fill={url("shadow")} opacity=".64"/>
          <use href={source} clipPath={url("thumb")} />
        </g>
        <circle data-part="dot" cx="344" cy="411" r="14" fill="#007cff"/>
        {states.map(([label], i) => <g key={label} data-label="" data-current={i===1 ? "" : undefined}>
          {i === 1 ? <use href={source} clipPath={url("fair")} /> :
            <text x="375" y="430" textLength={i === 3 ? 245 : 284} lengthAdjust="spacingAndGlyphs"
              fontSize="59" fontFamily="Arial, sans-serif" fontWeight="bold" letterSpacing="-1.2" stroke="#061535" strokeWidth="1.2" fill="#061535">{label}</text>}
        </g>)}
      </svg>
    </div>
  );
}
