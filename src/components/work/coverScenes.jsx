// Coordinates are in the shared 960 × 540 artboard. Clip the original artwork
// for moving parts so highlights, noise and bevels match the static poster.
function Deposit({ id, photo, url }) {
  return <>
    <defs>
      <clipPath id={id + "-behind"}><path d="M75 5H490V136L80 182Z" /></clipPath>
      <linearGradient id={id + "-edge"}>
        <stop stopColor="#035845"/><stop offset=".48" stopColor="#00654e"/>
        <stop offset=".66" stopColor="#009676"/><stop offset=".86" stopColor="#005345"/>
      </linearGradient>
      <clipPath id={id + "-bank"}>
        <path d="M128 175L123 133Q119 99 155 94L391 58Q428 54 435 93L443 138Z" />
      </clipPath>
      <clipPath id={id + "-coin"}><circle cx="215" cy="308" r="73.5" /></clipPath>
      <linearGradient id={id + "-green"} x2=".42" y2="1">
        <stop stopColor="#00d664"/><stop offset="1" stopColor="#008835"/>
      </linearGradient>
    </defs>
    <g clipPath={url("behind")}>
      <g className="bank">
        <path fill={url("edge")} d="M129 164L440 128L448 193L133 225Z"/>
        <g clipPath={url("bank")}>
          <use href={photo} />
          <path className="glint" fill={url("shine")} d="M-25 45H65L4 200H-86Z"/>
        </g>
      </g>
    </g>
    <g className="coin">
      <use href={photo} clipPath={url("coin")} />
      <g className="stamp" opacity="0">
        <circle cx="215" cy="308" r="54" fill={url("green")}/>
        <path className="tick" fill="none" stroke="white" strokeWidth="18" strokeLinecap="round"
          strokeLinejoin="round" strokeDasharray="110" strokeDashoffset="110" d="M182 314L204 335L250 283"/>
      </g>
    </g>
  </>;
}

function deposit(t, q) {
  t.to(q(".bank"), { y: -26, x: -4, rotation: -2, svgOrigin: "275 170", duration: .68 }, 0)
    .to(q(".glint"), { x: 550, duration: 1.06, ease: "sine.inOut" }, .09)
    .to(q(".stamp"), { opacity: 1, duration: .22 }, .32)
    .to(q(".coin"), { scale: 1.13, svgOrigin: "215 308", duration: .38 }, .4)
    .to(q(".tick"), { strokeDashoffset: 0, duration: .46, ease: "sine.inOut" }, .52)
    .to(q(".coin"), { scale: 1, duration: .6, ease: "back.out(1.6)" }, .78)
    .to(q(".stamp"), { opacity: 0, duration: .32 }, 1.02)
    .to(q(".bank"), { y: -8, x: -1, rotation: 0, duration: .81, ease: "power2.out" }, .91);
}

function Purchase({ id, photo, url }) {
  return <>
    <defs>
      <clipPath id={id + "-truck"}><circle cx="485" cy="361" r="40"/></clipPath>
      <linearGradient id={id + "-panel"} x2="0" y2="1">
        <stop stopColor="#1c1c1e"/><stop offset="1" stopColor="#171719"/>
      </linearGradient>
      <linearGradient id={id + "-gold"} x2=".4" y2="1">
        <stop stopColor="#fff392"/><stop offset=".18" stopColor="#ffde1c"/><stop offset="1" stopColor="#ffb400"/>
      </linearGradient>
    </defs>
    <path d="M485 361L757 350" stroke="#ffce03" strokeWidth="13" strokeDasharray="274"
      strokeDashoffset="274" className="route" />
    <circle cx="485" cy="361" r="31" fill="#ffcc07"/>
    <path className="tick" d="M468 361L481 374L505 347" fill="none" stroke="#31251b"
      strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="58" strokeDashoffset="58"/>
    <g className="truck"><use href={photo} clipPath={url("truck")}/></g>
    <g className="house" opacity="0">
      <circle cx="757" cy="350" r="40.5" fill={url("gold")}/>
      <path d="M737 348L757 332L777 348M742 345V366H753V355H762V366H773V345"
        stroke="#302315" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </g>
    <g className="status" opacity="0" transform="rotate(-2.5 452 244)">
      <rect x="440" y="157" width="370" height="101" fill={url("panel")}/>
      <text x="447" y="243" fontSize="78" fill="white" fontWeight="bold" fontFamily="Arial, sans-serif"
        textLength="344" lengthAdjust="spacingAndGlyphs">Delivered</text>
    </g>
  </>;
}

function purchase(t, q) {
  t.to(q(".truck"), { x: -8, duration: .22 }, 0)
    .addLabel("drive")
    .to(q(".truck"), { x: 272, y: -11, duration: 1.14, ease: "sine.inOut" }, "drive")
    .to(q(".route"), { strokeDashoffset: 0, duration: 1.14, ease: "sine.inOut" }, "drive")
    .to(q(".tick"), { strokeDashoffset: 0, duration: .29 }, .61)
    .to(q(".house"), { opacity: 1, duration: .22 }, 1.29)
    .to(q(".house"), { scale: 1.2, svgOrigin: "757 350", duration: .21 }, 1.3)
    .to(q(".house"), { scale: 1, duration: .48, ease: "back.out(1.75)" })
    .to(q(".status"), { opacity: 1, duration: .29 }, 1.32);
}

// The four silhouettes stay on their original path. Pulse from their visual
// centres so the thin selection frame and the pointer stay perfectly still.
const playFrames = [
  { origin: "181 249", scale: 1.115, light: .48, path: "M143 210Q141 193 158 199L237 232Q251 239 239 251L174 304Q160 314 157 297Z" },
  { origin: "306 191", scale: 1.095, light: .4, path: "M263 154Q261 135 279 140L362 169Q379 175 365 189L302 254Q287 268 281 249Z" },
  { origin: "446 165", scale: 1.08, light: .32, path: "M398 216L413 106Q416 86 433 97L521 156Q536 167 520 179L421 231Q397 242 398 216Z" },
  { origin: "645 175", scale: 1.065, light: .22, path: "M574 99Q577 67 606 78L745 156Q770 173 748 191L606 271Q575 284 574 252Z" },
];
const keyPositions = [150, 482, 832];
const playhead = 587;

function Motion({ id, photo, url }) {
  return <>
    <defs>
      <linearGradient id={id + "-pulse"} x1="0" y1="0" x2=".6" y2="1">
        <stop stopColor="#dbfff6"/><stop offset=".48" stopColor="#5cfdba"/><stop offset="1" stopColor="#19c386"/>
      </linearGradient>
      {playFrames.map(({ path }, i) => (
        <clipPath key={i} id={id + "-play" + i}><path d={path}/></clipPath>
      ))}
      <clipPath id={id + "-rail"}><path d="M571 365H602V386H598V492H576V386H571Z"/></clipPath>
      <clipPath id={id + "-needle"}><path d="M575 368H599V383H589V490H585V383H575Z"/></clipPath>
    </defs>
    {playFrames.map(({ path }, i) => (
      <g key={i} className="triangle">
        <use href={photo} clipPath={url("play" + i)}/>
        <path className="pulse" d={path} fill={url("pulse")} stroke="#a1ffdb" strokeWidth="2" opacity="0"/>
      </g>
    ))}
    {/* Cover the resting playhead with a tick-free section of the same track. */}
    <g clipPath={url("rail")}><use href={photo} x="64"/></g>
    {keyPositions.map(x => (
      <g className="key" key={x}>
        <rect x={x-13} y="426" width="26" height="26" rx="4" fill="#fff9dd" transform={"rotate(45 "+x+" 439)"}/>
      </g>
    ))}
    <g className="needle"><use href={photo} clipPath={url("needle")}/></g>
  </>;
}

function motion(t, q) {
  const cue = .7, sweep = 1.56;
  const [start, , end] = keyPositions;
  t.to(q(".needle"), { x: start - playhead, duration: cue, ease: "sine.inOut" }, 0)
    .to(q(".needle"), { x: end - playhead, duration: sweep, ease: "sine.inOut" }, cue);

  const lights = q(".pulse");
  q(".triangle").forEach((triangle, i) => {
    const { origin, scale, light } = playFrames[i];
    const peak = cue + sweep * i / (playFrames.length - 1);
    t.to(triangle, { svgOrigin: origin, scale, duration: .32, ease: "sine.inOut" }, peak - .32)
      .to(triangle, { scale: 1, duration: .52, ease: "sine.inOut" }, peak)
      .to(lights[i], { opacity: light, duration: .34, ease: "sine.inOut" }, peak - .34)
      .to(lights[i], { opacity: 0, duration: .55, ease: "sine.inOut" }, peak);
  });

  // Invert the sweep easing to hit the middle key exactly as the needle crosses it.
  q(".key").forEach((key, i) => {
    const progress = (keyPositions[i] - start) / (end - start);
    const peak = cue + sweep * Math.acos(1 - 2 * progress) / Math.PI;
    t.to(key, { svgOrigin: keyPositions[i] + " 439", scale: 1.24, duration: .2, ease: "sine.inOut" }, peak - .2)
      .to(key, { scale: 1, duration: .35, ease: "sine.inOut" }, peak);
  });
}


function Trust({ id, photo, url }) {
  return <>
    <defs>
      <clipPath id={id + "-behind"}><path d="M37 0H531V205L37 242Z"/></clipPath>
      <clipPath id={id + "-print"}>
        <path d="M126 238L109 145Q104 116 134 110L406 61Q438 56 443 87L466 210Z"/>
      </clipPath>
      <linearGradient id={id + "-done"} x2=".15" y2="1">
        <stop stopColor="#fff5dc"/><stop offset=".14" stopColor="#ffcf90"/><stop offset="1" stopColor="#ff9741"/>
      </linearGradient>
      <clipPath id={id + "-button"}>
        <path d="M624 282Q620 236 670 230L795 221Q844 215 851 263Q857 313 806 317L680 328Q628 332 624 282Z"/>
      </clipPath>
      <linearGradient id={id + "-panel"} x2="0" y2="1">
        <stop stopColor="#272124"/><stop offset="1" stopColor="#1e191a"/>
      </linearGradient>
    </defs>
    <g clipPath={url("behind")}>
      <g className="print">
        <g clipPath={url("print")}>
          <use href={photo}/>
          <path className="ray" d="M-30 30H90L17 260H-103Z" fill={url("shine")}/>
        </g>
      </g>
    </g>
    <path d="M803 294L860 308L866 350L854 361L839 366L815 367L805 352Z" fill="#241f21"/>
    <path d="M847 344L690 354" stroke="#3b3638" strokeWidth="10" strokeLinecap="round"/>
    <path className="timer" d="M717 352L115 394" stroke="#3d3638" strokeWidth="11" strokeLinecap="round"
      strokeDasharray="606" strokeDashoffset="606"/>
    <g clipPath={url("button")}>
      <use href={photo}/>
      <path d="M802 293L843 298L831 321L806 322Z" fill="#ffac59"/>
      <path className="press" d="M600 200H860V345H600Z" fill="#b13d03" opacity="0"/>
    </g>
    <g className="restored" opacity="0">
      <path d="M115 394L846 344" stroke="#ff9c32" strokeWidth="9" strokeLinecap="round"/>
      <g clipPath={url("button")}>
        <rect x="623" y="220" width="230" height="110" fill={url("done")}/>
        <path d="M713 274L730 290L760 254" fill="none" stroke="#251e22" strokeLinejoin="round" strokeLinecap="round" strokeWidth="10"/>
      </g>
      <path d="M123 269L608 236L615 329L130 360Z" fill={url("panel")}/>
      <g transform="rotate(-4 242 323)" fill="#faf6f2">
        <text x="237" y="323" fontFamily="Arial,sans-serif" fontSize="54" fontWeight="bold"
          textLength="343" lengthAdjust="spacingAndGlyphs">Item restored</text>
        <path d="M149 322A29 29 0 1 0 150 286L141 297M141 278V297H162" fill="none" stroke="#ffac59" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
    </g>
    <path className="pointer" d="M809 302L855 336L836 339L847 359L838 364L825 345L815 356Z"
      strokeLinejoin="round" strokeWidth="5" stroke="#fff9f3" fill="#171416"/>
  </>;
}

function trust(t, q) {
  t.to(q(".timer"), { strokeDashoffset: 359, duration: .79, ease: "sine.out" }, 0)
    .to(q(".pointer"), { x: -40, y: -21, duration: .5 }, 0)
    .to(q(".pointer"), { svgOrigin: "809 302", scale: .82, duration: .15 })
    .to(q(".press"), { opacity: .43, duration: .15 }, .5)
    .to(q(".press"), { opacity: 0, duration: .3 }, .65)
    .to(q(".pointer"), { scale: 1, duration: .32, ease: "back.out(1.6)" }, .65)
    .to(q(".pointer"), { x: 7, y: -3, duration: .61 }, .86)
    .to(q(".restored"), { opacity: 1, duration: .32 }, .67)
    .to(q(".timer"), { strokeDashoffset: 606, duration: .75 }, .69)
    .to(q(".print"), { svgOrigin: "296 223", scale: 1.16, rotation: 2, duration: .8, ease: "back.out(1.5)" }, .65)
    .to(q(".ray"), { x: 560, duration: 1.1, ease: "sine.inOut" }, .73);
}

function Verified({ id, photo, url }) {
  return <>
    <defs>
      <clipPath id={id + "-seal"}>
        <path d="M506 335Q516 323 527 335Q530 338 537 337Q547 337 547 347Q546 353 552 357Q561 366 550 376Q547 380 547 387Q547 397 535 397Q530 397 525 403Q516 412 507 402Q503 397 495 398Q484 398 484 385Q483 378 480 376Q472 367 482 357Q486 353 486 346Q486 337 500 338Z" />
      </clipPath>
      <clipPath id={id + "-lens"}><circle cx="334" cy="311" r="44"/></clipPath>
    </defs>
    <g clipPath={url("lens")}>
      <g className="iris">
        {Array.from({ length: 8 }, (_, i) =>
          <g key={i} transform={"rotate(" + i * 45 + " 334 311)"}>
            <path className="blade" d="M285 244H390L319 266H286Z" fill="#171927" stroke="#434552" strokeWidth="1.5"/>
          </g>
        )}
      </g>
      <path className="ray" d="M198 248H249L191 379H140Z" fill={url("shine")}/>
    </g>
    <circle className="flash" cx="334" cy="311" r="58" fill="#e1f3ff" opacity="0"/>
    <g className="seal"><use href={photo} clipPath={url("seal")}/></g>
    <path className="heart" d="M191 202C187 199 170 188 170 179C170 168 183 166 190 174C199 164 210 168 210 179C210 189 198 196 191 202Z" fill="white" opacity="0"/>
  </>;
}

function verified(t, q) {
  t.to(q(".iris"), { svgOrigin: "334 311", rotation: 56, duration: .75 }, 0)
    .to(q(".blade"), { y: 44, duration: .32 }, .08)
    .to(q(".blade"), { y: 0, duration: .38 }, .4)
    .to(q(".flash"), { opacity: .7, duration: .09 }, .37)
    .to(q(".flash"), { opacity: 0, duration: .45, ease: "power2.out" })
    .to(q(".ray"), { x: 245, duration: .82, ease: "sine.inOut" }, .47)
    .to(q(".seal"), { svgOrigin: "517 368", scale: 1.24, rotation: -9, duration: .39 }, .53)
    .to(q(".seal"), { scale: 1, rotation: 0, duration: .62, ease: "back.out(1.55)" })
    .to(q(".heart"), { opacity: 1, duration: .29 }, 1.08)
    .to(q(".heart"), { svgOrigin: "190 184", scale: 1.34, duration: .22 }, 1.17)
    .to(q(".heart"), { scale: 1, duration: .5, ease: "back.out(1.65)" });
}

function Gold({ id, photo, url }) {
  return <>
    <defs>
      <clipPath id={id + "-bars"}>
        <path d="M163 296L180 248L213 231L229 198L322 156L375 164L394 211L379 219L417 226L434 270L328 323L249 311L244 306L237 309Z"/>
      </clipPath>
      <clipPath id={id + "-first"}><rect x="158" y="367" width="146" height="31" rx="15"/></clipPath>
    </defs>
    <g clipPath={url("bars")}>
      <path className="ray" d="M40 143H134L31 343H-63Z" fill={url("shine")}/>
    </g>
    {[[315,366],[477,364],[637,362]].map(([x,y]) =>
      <g key={x} transform={"translate("+x+" "+y+")"}>
        <g className="payment">
          <g transform="scale(1.05 1) translate(-158 -367)"><use href={photo} clipPath={url("first")}/></g>
        </g>
      </g>
    )}
  </>;
}

function gold(t, q) {
  t.from(q(".payment"), { scaleX: 0, svgOrigin: "0 15", duration: .56, stagger: .45, ease: "sine.inOut" }, .1)
    .to(q(".ray"), { x: 520, duration: 1.36, ease: "sine.inOut" }, .29);
}

function Empty({ id, url }) {
  return <>
    <defs>
      <linearGradient id={id + "-button"} x2="0" y2="1">
        <stop stopColor="#985dff"/><stop offset="1" stopColor="#4511b8"/>
      </linearGradient>
      <linearGradient id={id + "-panel"} x2="0" y2="1">
        <stop stopColor="#f7f6fe"/><stop offset="1" stopColor="#efedf9"/>
      </linearGradient>
    </defs>
    <linearGradient id={id + "-shadow"} x2="0" y2="1">
      <stop stopColor="#7662b0"/><stop offset=".38" stopColor="#7966b5"/><stop offset="1" stopColor="#a28bdd"/>
    </linearGradient>
    <path d="M776 395L831 391L828 413L810 418L786 412Z" fill={url("shadow")}/>
    <g transform="translate(107 277) rotate(-3)">
      <rect width="747" height="159" rx="50" fill="#ddd7ee"/>
      <rect width="747" height="155" rx="49" fill={url("panel")} stroke="white" strokeWidth="2"/>
      <g fill="#10101b" fontSize="55" fontWeight="bold" fontFamily="Arial,sans-serif">
        <text className="before" x="48" y="94" textLength="257" lengthAdjust="spacingAndGlyphs">No results</text>
        <text className="results" opacity="0" x="48" y="94">12 results</text>
      </g>
      <g className="press">
        <rect x="422" y="44" width="295" height="86" rx="43" fill="#3a0c9d" opacity=".14"/>
        <rect x="422" y="39" width="295" height="86" rx="43" fill={url("button")}/>
        <g textAnchor="middle" fill="white" fontSize="39" fontWeight="bold" fontFamily="Arial,sans-serif">
          <text className="before" x="569" y="95">Clear filters</text>
          <text className="results" opacity="0" x="569" y="95">View bikes</text>
        </g>
      </g>
    </g>
    <path className="pointer" d="M781 350L827 381L810 385L824 405L815 411L801 392L792 403Z"
      strokeLinejoin="round" strokeWidth="5" stroke="white" fill="#1b1924"/>
  </>;
}

function empty(t, q) {
  t.to(q(".pointer"), { x: -47, y: -18, duration: .59 }, 0)
    .to(q(".pointer"), { svgOrigin: "781 350", scale: .8, duration: .14 })
    .to(q(".pointer"), { scale: 1, duration: .33, ease: "back.out(1.5)" })
    .to(q(".press"), { scale: .94, transformOrigin: "50% 50%", duration: .17 }, .56)
    .to(q(".press"), { scale: 1, duration: .32, ease: "back.out(1.7)" }, .73)
    .to(q(".before"), { opacity: 0, duration: .2 }, .69)
    .to(q(".results"), { opacity: 1, duration: .39 }, .8)
    .to(q(".pointer"), { x: -7, y: 8, duration: .69 }, .96);
}

function Defaults({ id, url }) {
  return <>
    <defs>
      <linearGradient id={id + "-track"} x2=".3" y2="1">
        <stop stopColor="#ccc8cc"/><stop offset="1" stopColor="#e9e6e9"/>
      </linearGradient>
      <linearGradient id={id + "-active"} x2=".3" y2="1">
        <stop stopColor="#bc0050"/><stop offset="1" stopColor="#ff1878"/>
      </linearGradient>
      <linearGradient id={id + "-knob"} x2=".3" y2="1">
        <stop stopColor="white"/><stop offset="1" stopColor="#efe9eb"/>
      </linearGradient>
    </defs>
    <linearGradient id={id + "-porcelain"}>
      <stop stopColor="#fbf0f6"/><stop offset=".58" stopColor="#fbedf3"/><stop offset="1" stopColor="#fae9f1"/>
    </linearGradient>
    <linearGradient id={id + "-lower"} x2=".72" y2=".93">
      <stop stopColor="#f8f1f5"/><stop offset="1" stopColor="#f0e2e9"/>
    </linearGradient>
    <filter id={id + "-soft"} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5"/>
    </filter>
    <rect x="578" y="136" width="226" height="152" rx="18" fill={url("porcelain")} filter={url("soft")}/>
    <path d="M602 290L790 284V381L606 388Z" fill={url("lower")}/>
    <path d="M567 271L811 260" stroke="#ded6dc" strokeWidth="2"/>
    <path d="M567 273L811 262" stroke="#fffcff" strokeWidth="1.5"/>
    {[true,false].map(active =>
      <g key={String(active)} transform={active ? "translate(609 163) rotate(-3)" : "translate(617 300) rotate(-3)"}>
        <rect width="155" height="77" rx="38.5" fill={url("track")}/>
        <rect className={active ? "auto" : "reminder"} width="155" height="77" rx="38.5" fill={url("active")} opacity={active ? 1 : 0}/>
        <g transform={active ? "translate(116 38.5)" : "translate(39 38.5)"}>
          <g className={active ? "renew" : "notify"}>
            <circle r="35.5" cy="3" fill="#36122c" opacity=".23"/>
            <circle r="34.5" fill={url("knob")}/>
          </g>
        </g>
      </g>
    )}
    <path className="pointer" d="M746 211L784 238L769 241L781 257L773 261L761 245L753 254Z"
      fill="#151218" stroke="white" strokeWidth="4" strokeLinejoin="round"/>
  </>;
}

function defaults(t, q) {
  t.to(q(".pointer"), { x: -19, y: -14, duration: .35 })
    .to(q(".pointer"), { svgOrigin: "746 211", scale: .8, duration: .14 })
    .to(q(".pointer"), { scale: 1, duration: .3, ease: "back.out(1.4)" })
    .to(q(".auto"), { opacity: 0, duration: .39 }, .43)
    .to(q(".renew"), { x: -77, duration: .54, ease: "back.out(1.26)" }, .45)
    .to(q(".pointer"), { x: -75, y: 124, duration: .66 }, .78)
    .to(q(".pointer"), { scale: .8, duration: .13 })
    .to(q(".pointer"), { scale: 1, duration: .32, ease: "back.out(1.4)" })
    .to(q(".reminder"), { opacity: 1, duration: .39 }, 1.49)
    .to(q(".notify"), { x: 77, duration: .54, ease: "back.out(1.26)" }, 1.51)
    .to(q(".pointer"), { x: -41, y: 144, duration: .54 }, 1.89);
}

export const scenes = {
  deposit: { Art: Deposit, animate: deposit },
  purchase: { Art: Purchase, animate: purchase },
  motion: { Art: Motion, animate: motion },
  trust: { Art: Trust, animate: trust },
  verified: { Art: Verified, animate: verified },
  gold: { Art: Gold, animate: gold },
  empty: { Art: Empty, animate: empty },
  default: { Art: Defaults, animate: defaults },
};
