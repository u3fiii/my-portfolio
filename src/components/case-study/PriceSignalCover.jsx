import { useEffect, useId, useRef, useState } from "react";
import {
  motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import peugeot from "../../assets/illustrations/price-signal-206.webp";
import "./PriceSignalCover.css";

// One step is ten million toman. Use the same price and cutoffs as the first test.
const market = 185;
const min = 140;
const max = 230;
const bands = [
  { label: "Good deal", reply: "Can I see it today?", mood: "excited", from: -Infinity },
  { label: "Fair price", reply: "That sounds fair.", mood: "happy", from: -.08 },
  { label: "High price", reply: "Would you go lower?", mood: "unsure", from: .08 },
  { label: "Too high", reply: "I’ll keep looking.", mood: "disappointed", from: .2 },
];
const bandAt = value => bands.findLastIndex(b => (value - market) / market >= b.from);
const price = value => (value / 100).toFixed(2) + "B";

const ticks = Array.from({ length: 31 }, (_, i) => <i key={i} />);

// Wheel hubs and tyre radius in the transparent 206 cutout's coordinate space.
const axles = [[264, 698], [1429, 694]];
const carWidth = 1774;
const travel = 1.4;
const tyreRadius = 153;

// Limit long sweeps to less than half a spoke interval per frame at 60 Hz.
// Small pointer adjustments still use the full spring response.
function useCarDrive(thumb, reduce) {
  const drive = useMotionValue(market);
  const pitch = useMotionValue(0);
  useEffect(() => {
    let frame = 0, last = 0, speed = 0, pitchSpeed = 0;
    function tick(now) {
      let remaining = Math.max(0, Math.min(.04, (now - last) / 1000));
      last = now;
      let position = drive.get();
      let angle = pitch.get();
      // Short substeps keep both springs stable during a quick reversal.
      while (remaining > 0) {
        const dt = Math.min(remaining, 1 / 240);
        const target = 157 * Math.tanh((thumb.get() - position) * 12 / 157);
        const acceleration = 30 * (target - speed);
        speed += acceleration * dt;
        position = Math.max(min, Math.min(max, position + speed * dt));

        // Weight shifts under acceleration and braking, then settles at cruise.
        const lean = -2.35 * Math.tanh(acceleration / 1250);
        pitchSpeed += ((lean - angle) * 340 - 19 * pitchSpeed) * dt;
        angle += pitchSpeed * dt;
        remaining -= dt;
      }
      const stopped = Math.abs(thumb.get() - position) < .005 && Math.abs(speed) < .1;
      drive.set(stopped ? thumb.get() : position);
      if (stopped && Math.abs(angle) < .004 && Math.abs(pitchSpeed) < .08) {
        frame = speed = pitchSpeed = 0;
        pitch.set(0);
        return;
      }
      pitch.set(angle);
      frame = requestAnimationFrame(tick);
    }
    const unsubscribe = thumb.on("change", value => {
      if (reduce) drive.jump(value);
      else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    if (reduce) {
      pitch.jump(0);
      drive.jump(thumb.get());
    }
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
    };
  }, [thumb, drive, pitch, reduce]);
  return { drive, pitch };
}

function Peugeot({ drive, pitch }) {
  const id = useId();
  const offset = useTransform(drive, [min, max], [`-${travel * 50}%`, `${travel * 50}%`]);
  const car = useRef(null);
  const body = useRef(null);
  const wells = useRef(null);
  useMotionValueEvent(drive, "change", value => {
    if (!car.current) return;
    const distance = (value - market) / (max - min) * travel * carWidth;
    const degrees = distance / tyreRadius * 180 / Math.PI;
    const wheels = car.current.querySelectorAll("[data-wheel]");
    axles.forEach(([x, y], i) => {
      wheels[i].setAttribute("transform", `rotate(${degrees} ${x} ${y})`);
    });
  });
  useMotionValueEvent(pitch, "change", angle => {
    const compression = Math.abs(angle) * 1.6;
    const pose = `translate(0 ${compression}) rotate(${angle} 846 696)`;
    body.current?.setAttribute("transform", pose);
    wells.current?.setAttribute("transform", pose);
  });

  return (
    <motion.svg ref={car} data-vehicle="" viewBox="0 0 1774 887" style={{ x: offset }}>
      <defs>
        <image id={id} href={peugeot} width="1774" height="887" />
        <radialGradient id={id + "-contact"}>
          <stop stopOpacity=".68" />
          <stop offset=".45" stopOpacity=".34" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-glass"} x2="0" y2="1">
          <stop stopColor="#0d1e34" stopOpacity=".25" />
          <stop offset="1" stopColor="#071728" stopOpacity=".36" />
        </linearGradient>
        <clipPath id={id + "-body"}>
          <path d="M0 0H1774V751H1588V694a159 175 0 0 0-318 0v57H421V698a157 169 0 0 0-314 0v53H0Z" />
        </clipPath>
        {axles.map(([x, y]) => (
          <g key={x}>
            <clipPath id={id + "-tyre" + x}><circle cx={x} cy={y} r={tyreRadius} /></clipPath>
            <clipPath id={id + "-wheel" + x}><circle cx={x} cy={y} r="106" /></clipPath>
          </g>
        ))}
      </defs>
      <ellipse cx="872" cy="842" rx="840" ry="38" fill={`url(#${id}-contact)`} opacity=".24" />
      <g ref={wells} fill="#090a0d">
        <path d="M98 735V693a165 178 0 0 1 330 0V739Z" />
        <path d="M1262 740V692a167 187 0 0 1 334 0V729Z" />
      </g>
      {axles.map(([x, y]) => (
        <g key={x}>
          <ellipse cx={x} cy={y + 151} rx="205" ry="22" fill={`url(#${id}-contact)`} />
          <circle cx={x} cy={y} r="152" fill="#121216" />
          <use href={"#" + id} clipPath={`url(#${id}-tyre${x})`} />
          <g data-wheel={x}>
            <use href={"#" + id} clipPath={`url(#${id}-wheel${x})`} />
          </g>
        </g>
      ))}
      <g ref={body} data-body="">
        <use href={"#" + id} clipPath={`url(#${id}-body)`} />
        <g fill={`url(#${id}-glass)`}>
          <path d="M350 244Q340 192 396 181Q475 164 612 164Q640 164 647 197L689 370Q486 358 409 346Q365 339 358 294Z" />
          <path d="M711 202Q702 167 737 168Q932 174 1102 297L1112 331Q1062 322 1061 373L1058 391L762 375Z" />
          <path opacity=".6" d="M951 172Q1028 185 1304 353L1276 364Q1052 222 951 172Z" />
        </g>
      </g>
    </motion.svg>
  );
}

function SellerPortrait() {
  return (
    <svg className="signal-demo__portrait" viewBox="0 0 48 48" aria-hidden="true" fill="#192033">
      <circle cx="24" cy="24" r="24" fill="#ffdbb6" />
      <path d="M5 49Q8 36 21 35L31 36Q39 38 43 49" fill="#d86640" />
      <path d="M18 29V36Q22 42 29 38V33Q37 33 37 24V17Q36 9 25 10Q14 10 14 21Q10 22 13 27Z" fill="#fff3df" />
      <path d="M16 31C11 29 10 25 10 22C5 18 9 12 13 12C13 6 19 5 22 7C26 2 32 6 32 8C40 6 42 15 36 17Q30 19 24 15Q24 20 19 21L18 25Q15 21 13 24Q12 27 16 28Z" />
      <path d="M20 27Q23 31 27 30Q29 26 32 27L37 28Q36 35 29 35Q21 35 20 27" />
      <path d="M26 21v1.5m8-1.5v1.5" stroke="#192033" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M29 30Q31 31.6 33 30" stroke="#fff3df" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const expressions = {
  excited: { mouth: "M17.5 29Q20.5 33.8 23.5 29", eyes: "M12.7 23.6Q14.5 20.2 16.3 23.6" },
  happy: { mouth: "M18 29Q20.5 31.7 23 29", eyes: "M14.5 22.5Q14.5 23 14.5 23.5" },
  unsure: { mouth: "M18 30Q20.5 29 23 29.5", eyes: "M13.2 22.4Q13.2 22.8 13.2 23.2" },
  disappointed: { mouth: "M17.5 30.5Q20.5 27 23.5 30.5", eyes: "M14.9 23Q14.9 23.5 14.9 24" },
};

function BuyerPortrait({ mood, reduce }) {
  const { mouth, eyes } = expressions[mood];
  const transition = reduce ? { duration: 0 } : { duration: .23, ease: "easeOut" };
  return (
    <svg className="signal-demo__portrait" viewBox="0 0 48 48" aria-hidden="true" fill="#192033">
      <circle cx="24" cy="24" r="24" fill="#c6e7ff" />
      <path d="M5 49Q8 36 21 35H29Q38 36 43 49" fill="#478cf9" />
      <g className="signal-demo__head">
        <path d="M9 22Q9 6 23 6Q38 5 39 22Q39 31 43 34Q38 39 25 36Q11 39 6 34Q9 29 9 22" />
        <path d="M12 19Q20 18 25 12Q28 19 33 21Q39 19 36 25Q35 27 32 27L29 31V36Q25 41 19 37V33Q12 32 12 24Z" fill="#fff3df" />
        <g fill="none" stroke="#192033" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="15" cy="23" r="4.3" /><circle cx="26" cy="23" r="4.3" />
          <path d="M20 22h1.7M31 22l3-1" />
          <motion.path initial={false} animate={{ d: mouth }} transition={transition} />
          <g className="signal-demo__eyes" strokeWidth="2.1">
            {[0, 11].map(x => (
              <g key={x} transform={`translate(${x} 0)`}>
                <motion.path initial={false} animate={{ d: eyes }} transition={transition} />
              </g>
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}

function PriceBubbles({ value, band, reduce }) {
  const [moving, setMoving] = useState(false);
  const [answer, setAnswer] = useState(band);
  const { mood } = bands[answer];
  const previous = useRef(value);
  const buyer = useRef(null);

  // Let the price update live, with just one lift and landing per scrub.
  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    if (reduce) return;
    setMoving(true);
    const timer = setTimeout(() => setMoving(false), 115);
    return () => clearTimeout(timer);
  }, [value, reduce]);

  // Skip price bands that the pointer only passes through briefly.
  useEffect(() => {
    if (answer === band) return;
    if (reduce) {
      setAnswer(band);
      return;
    }
    const timer = setTimeout(() => {
      setAnswer(band);
      const bubble = buyer.current;
      bubble.animate([
        { transform: getComputedStyle(bubble).transform, easing: "ease-out" },
        { transform: "translateY(.5px) scale(.99)", offset: .16, easing: "ease-in-out" },
        { transform: "translateY(-1.75px) scale(1.024)", offset: .46, easing: "ease-in-out" },
        { transform: "translateY(.25px) scale(.997)", offset: .79, easing: "ease-in-out" },
        { transform: "none" },
      ], { duration: 460 });
    }, 105);
    return () => clearTimeout(timer);
  }, [band, answer, reduce]);

  return (
    <>
      <motion.div className="signal-demo__bubble" data-speaker="seller"
        initial={false}
        animate={moving && !reduce
          ? { y: -1.5, scale: 1.018 }
          : { y: 0, scale: 1 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 24 }}>
        <SellerPortrait />
        <span>Seller</span>
        <strong>{price(value)} toman</strong>
      </motion.div>
      <div ref={buyer} className="signal-demo__bubble" data-speaker="buyer" data-mood={mood}>
        <BuyerPortrait mood={mood} reduce={reduce} />
        <span>Buyer</span>
        <div className="signal-demo__answers">
          {bands.map((item, index) => (
            <strong key={item.label} data-active={answer === index}>{item.reply}</strong>
          ))}
        </div>
      </div>
    </>
  );
}

export default function PriceSignalCover() {
  const id = useId();
  const cover = useRef(null);
  const travelArea = useRef(null);
  const interacted = useRef(false);
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState(market);
  const [display, setDisplay] = useState(market);
  const cursor = useMotionValue(market);
  const thumb = useSpring(cursor, { stiffness: 255, damping: 32 });
  const { drive, pitch } = useCarDrive(thumb, reduce);
  const progress = useTransform(thumb, [min, max], ["0%", "100%"]);
  const { scrollYProgress } = useScroll({ target: cover, offset: ["start 40%", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);
  const band = bandAt(display);
  const { label } = bands[band];

  // A single short drive into the fair band suggests the interaction. Never
  // overwrite a choice or use scroll position to change the listing price.
  useEffect(() => {
    if (reduce || interacted.current) return;
    const start = 164;
    cursor.set(start);
    thumb.jump(start);
    drive.jump(start);
    setDisplay(start);
    const timer = setTimeout(() => {
      if (!interacted.current) cursor.set(market);
    }, 720);
    return () => clearTimeout(timer);
  }, [cursor, thumb, drive, reduce]);

  useMotionValueEvent(thumb, "change", v => setDisplay(Math.round(v)));

  // Hover sets a persistent target. Re-entry eases from the current position.
  function followPointer(event) {
    if (event.pointerType !== "mouse" || event.buttons || reduce) return;
    const rect = travelArea.current.getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    choose(min + fraction * (max - min));
  }

  function choose(value) {
    interacted.current = true;
    setSelected(Math.round(value));
    cursor.set(value);
    if (reduce) {
      thumb.jump(value);
    }
  }

  return (
    <div ref={cover} className="signal-demo" data-band={band}
      onPointerEnter={followPointer} onPointerMove={followPointer}>
      <div className="signal-demo__scene" aria-hidden="true">
        <motion.svg className="signal-demo__title" viewBox="0 0 840 190" style={{ y: reduce ? 0 : titleY }}>
          <text x="-8" y="146" textLength="848" lengthAdjust="spacingAndGlyphs">Price Signal</text>
        </motion.svg>
        <PriceBubbles value={display} band={band} reduce={reduce} />
        <Peugeot drive={drive} pitch={pitch} />
      </div>
      <div className="signal-demo__scale">
        <div className="signal-demo__rail" aria-hidden="true">
          <div className="signal-demo__travel" ref={travelArea}>
            <motion.span className="signal-demo__thumb" style={{ left: progress }}>
              <CaretLeft weight="bold" /><CaretRight weight="bold" />
            </motion.span>
          </div>
          <div className="signal-demo__ticks">{ticks}</div>
        </div>
        <input type="range" min={min} max={max} value={selected}
          aria-label="Example asking price" aria-describedby={id + "-guide"}
          aria-valuetext={`${(selected * 10000000).toLocaleString("en-US")} toman, ${bands[bandAt(selected)].label}`}
          onFocus={() => { if (!interacted.current) choose(selected); }}
          onChange={event => choose(event.target.valueAsNumber)} />
        <span className="sr-only" id={id + "-guide"}>Adjust the asking price to see how it compares with a market price of 1.85 billion toman.</span>
        <div className="signal-demo__legend" aria-hidden="true">
          <span>{price(min)}</span>
          <strong key={label}>{label}</strong>
          <span>{price(max)}</span>
        </div>
      </div>
    </div>
  );
}
