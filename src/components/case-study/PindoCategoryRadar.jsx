import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { DeviceMobile, TShirt, House, Basketball, Sparkle, SquaresFour } from "@phosphor-icons/react";
import Lottie from "lottie-react";
import { RippleButton, RippleButtonRipples } from "@animate-ui/react/primitives/buttons/ripple";
import useTheme from "../../hooks/useTheme.js";
import smartphoneAnimation from "../../assets/lottie/IconlySmartphone.json";
import homeAnimation from "../../assets/lottie/IconlyHome.json";
import gridAnimation from "../../assets/lottie/IconlyGrid.json";
import clothingAnimation from "../../assets/lottie/IconlyClothing.json";
import sportsAnimation from "../../assets/lottie/IconlySports.json";
import beautyAnimation from "../../assets/lottie/IconlyBeauty.json";
import { VizFrame } from "./viz.jsx";

// Illustrative placeholders, not actual category-level results.
const categories = [
  { id: "digital", icon: DeviceMobile, name: "Electronics", paid: 10, delivered: 5, confirmed: 5, listings: 18000 },
  { id: "clothing", icon: TShirt, name: "Clothing", paid: 20, delivered: 15, confirmed: 10, listings: 14500 },
  { id: "home", icon: House, name: "Home", paid: 15, delivered: 10, confirmed: 5, listings: 10000 },
  { id: "sports", icon: Basketball, name: "Sports", paid: 20, delivered: 10, confirmed: 10, listings: 6500 },
  { id: "beauty", icon: Sparkle, name: "Beauty", paid: 15, delivered: 5, confirmed: 5, listings: 8000 },
  { id: "other", icon: SquaresFour, name: "Other", paid: 15, delivered: 10, confirmed: 5, listings: 11000 },
];
const metrics = [
  { id: "paid", label: "Paid" },
  { id: "delivered", label: "Delivered" },
  { id: "confirmed", label: "Confirmed OK" },
];
const cx = 220, cy = 150, radius = 105, max = 40;
function position(index, value, extra = 0) {
  const angle = -Math.PI / 2 + index * 2 * Math.PI / categories.length;
  const distance = radius * value / max + extra;
  return [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance];
}
function points(values) { return values.map((value, index) => position(index, value).join(",")).join(" "); }
function spectrumColor(value, isDark) {
  const t = Math.max(0, Math.min(1, value / max));
  const palette = isDark ? [[239, 85, 80], [243, 189, 56], [163, 230, 0]] : [[190, 53, 49], [174, 104, 0], [55, 119, 0]];
  const stops = t <= .42 ? [palette[0], palette[1], t / .42] : [palette[1], palette[2], (t - .42) / .58];
  return `rgb(${stops[0].map((channel, index) => Math.round(channel + (stops[1][index] - channel) * stops[2])).join(" ")})`;
}

const categoryAnimations = { digital: smartphoneAnimation, clothing: clothingAnimation, home: homeAnimation, sports: sportsAnimation, beauty: beautyAnimation, other: gridAnimation };
function CategoryIcon({ category, active, reduce, celebration }) {
  const animation = useRef(null);
  useEffect(() => {
    if (!animation.current) return;
    if (active && !reduce) animation.current.goToAndPlay(0, true);
    else animation.current.goToAndStop(0, true);
  }, [active, reduce, celebration]);
  const data = categoryAnimations[category.id];
  if (data) return <Lottie lottieRef={animation} animationData={data} autoplay={false} loop={false} className="pindo-category-card__item-icon pindo-category-card__lottie" aria-hidden="true" />;
  return <motion.span className="pindo-category-card__item-icon pindo-category-card__icon-motion" aria-hidden="true"
    animate={active && !reduce ? { scale: [1, 1.12, 1], rotate: [0, -6, 4, 0] } : { scale: 1, rotate: 0 }}
    transition={{ duration: .55, ease: "easeInOut" }}><category.icon size={21} weight="regular" /></motion.span>;
}

function AnimatedPercent({ value }) {
  return <strong>{value}%</strong>;
}

function ListingsTrace({ isDark, reduce, idlePhase, dragIndex, dragSeries, pointer, active, activeSeries }) {
  const maskId = `pindo-listings-mask-${useId().replace(/:/g, "")}`;
  const trace = useRef(null);
  const leader = useRef(null);
  const drawnLine = useRef(null);
  const [reached, setReached] = useState(reduce ? categories.length - 1 : -1);
  const [drawing, setDrawing] = useState(!reduce);
  const highest = Math.max(...categories.map((category) => category.listings));
  const coords = categories.map((category, index) => {
    const localPhase = idlePhase === null ? -1 : (idlePhase * 1.7 - index * .12) / .4;
    const ripple = localPhase > 0 && localPhase < 1 ? Math.sin(localPhase * Math.PI) * 2.2 : 0;
    return dragSeries === "listings" && dragIndex === index && pointer
      ? [pointer.x, pointer.y]
      : position(index, category.listings / highest * max, ripple);
  });
  const color = isDark ? "#82aef5" : "#326bb6";
  const path = `${coords.map(([x, y], index) => `${index ? "L" : "M"} ${x} ${y}`).join(" ")} Z`;
  useEffect(() => {
    if (reduce) { setReached(categories.length - 1); setDrawing(false); return undefined; }
    const line = trace.current;
    const head = leader.current;
    if (!line || !head) return undefined;
    const length = line.getTotalLength();
    const vertices = categories.map((category, index) => position(index, category.listings / highest * max));
    const distances = [0];
    for (let i = 1; i < vertices.length; i++) distances.push(distances[i - 1] + Math.hypot(vertices[i][0] - vertices[i - 1][0], vertices[i][1] - vertices[i - 1][1]));
    let frame, start, previous = -1;
    const tick = (time) => {
      start ??= time;
      const t = Math.min((time - start) / 650, 1);
      const progress = t * t * (3 - 2 * t);
      line.setAttribute("stroke-dashoffset", String(1 - progress));
      if (drawnLine.current) {
        drawnLine.current.setAttribute("stroke-width", String(.35 + progress * .55));
        drawnLine.current.setAttribute("opacity", String(.3 + progress * .7));
        drawnLine.current.style.filter = `drop-shadow(0 0 ${progress * (isDark ? 3 : 1)}px ${color})`;
      }
      const point = line.getPointAtLength(length * progress);
      head.setAttribute("cx", String(point.x));
      head.setAttribute("cy", String(point.y));
      const next = distances.reduce((last, distance, index) => progress * length >= distance ? index : last, -1);
      if (next !== previous) { previous = next; setReached(next); }
      if (t < 1) frame = requestAnimationFrame(tick);
      else setDrawing(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduce, highest]);
  const transition = reduce || idlePhase !== null ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 16 };
  return <motion.g initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .18 }} pointerEvents="none">
    <defs><mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="310"><path ref={trace} d={path} pathLength="1" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset="1" /></mask></defs>
    <motion.polygon ref={drawnLine} initial={false} animate={{ points: coords.map((point) => point.join(",")).join(" ") }} transition={transition} fill="none" stroke={color} strokeWidth=".9" strokeDasharray="4 3" strokeLinejoin="round" mask={drawing ? `url(#${maskId})` : undefined} />
    {coords.map(([x, y], index) => <motion.g key={categories[index].id} className="pindo-listings-point" data-reached={index <= reached || undefined} initial={false} animate={{ x, y }} transition={transition} style={{ "--pulse-delay": `${index * .24}s` }}>
      <circle className="pindo-listings-point__ripple" r="3" fill="none" stroke={color} strokeWidth="1" />
      {activeSeries === "listings" && active === index && <circle r="5" fill="none" stroke={color} strokeWidth="1" opacity=".55" />}
      <circle className="pindo-listings-point__dot" r={activeSeries === "listings" && active === index ? 3.2 : 2.2} fill={color} />
    </motion.g>)}
    {drawing && <circle ref={leader} className="pindo-listings-leader" cx={coords[0][0]} cy={coords[0][1]} r="2.8" fill={color} />}
  </motion.g>;
}

export default function PindoCategoryRadar() {
  const { isDark } = useTheme();
  const [metric, setMetric] = useState("paid");
  const [showListings, setShowListings] = useState(false);
  const [active, setActive] = useState(null);
  const [activeSeries, setActiveSeries] = useState("conversion");
  const [dragSeries, setDragSeries] = useState(null);
  const [pointer, setPointer] = useState(null);
  const cardRef = useRef(null);
  const dragging = useRef(null);
  const [dragIndex, setDragIndex] = useState(null);
  const [highlightBurst, setHighlightBurst] = useState(0);
  const reachedOuter = useRef(false);
  const inView = useInView(cardRef, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();
  const visible = useInView(cardRef, { amount: 0.3 });
  const [idlePhase, setIdlePhase] = useState(null);
  const idleTimer = useRef(null);
  const idleFrame = useRef(null);
  const idleRunning = useRef(false);
  const scheduleIdle = useRef(() => {});

  useEffect(() => {
    if (!visible || reduce) { setIdlePhase(null); return undefined; }
    function schedule() {
      clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => {
        if (document.hidden || dragging.current !== null) { schedule(); return; }
        idleRunning.current = true;
        let start;
        function tick(time) {
          start ??= time;
          const phase = Math.min((time - start) / 1600, 1);
          setIdlePhase(phase);
          if (phase < 1) idleFrame.current = requestAnimationFrame(tick);
          else { idleRunning.current = false; setIdlePhase(null); schedule(); }
        }
        idleFrame.current = requestAnimationFrame(tick);
      }, 10000);
    }
    scheduleIdle.current = () => {
      if (idleRunning.current) { cancelAnimationFrame(idleFrame.current); idleRunning.current = false; setIdlePhase(null); }
      schedule();
    };
    schedule();
    return () => { clearTimeout(idleTimer.current); cancelAnimationFrame(idleFrame.current); idleRunning.current = false; scheduleIdle.current = () => {}; };
  }, [visible, reduce]);
  const metricLabel = metrics.find((item) => item.id === metric).label;
  const values = categories.map((item) => item[metric]);
  function handlePointerMove(event) {
    if (event.pointerType === "touch" && dragging.current === null) return;
    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(matrix.inverse());
    if (dragging.current !== null) {
      const angle = -Math.PI / 2 + dragging.current * 2 * Math.PI / categories.length;
      const projection = (local.x - cx) * Math.cos(angle) + (local.y - cy) * Math.sin(angle);
      const snapped = Math.max(0, Math.min(max, Math.round(projection / radius * max / 5) * 5));
      const [x, y] = position(dragging.current, snapped);
      setPointer({ x, y });
      if (dragSeries !== "listings" && snapped === max && !reachedOuter.current) setHighlightBurst((count) => count + 1);
      reachedOuter.current = snapped === max;
      return;
    }
    let nearest = null, nearestSeries = "conversion", distance = 32;
    const highest = Math.max(...categories.map((category) => category.listings));
    categories.forEach((category, index) => {
      const candidates = [["conversion", category[metric]], ...(showListings ? [["listings", category.listings / highest * max]] : [])];
      candidates.forEach(([series, value]) => {
        const [x, y] = position(index, value);
        const d = Math.hypot(local.x - x, local.y - y);
        if (d < distance) { nearest = index; nearestSeries = series; distance = d; }
      });
    });
    setActive(nearest);
    setActiveSeries(nearestSeries);
    setPointer(nearest === null ? null : { x: local.x, y: local.y });
  }
  function startDrag(event) {
    if (active === null || event.button !== 0 || reduce) return;
    dragging.current = active;
    reachedOuter.current = false;
    setDragIndex(active);
    setDragSeries(activeSeries);
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
  function endDrag(event) {
    if (dragging.current === null) return;
    dragging.current = null;
    reachedOuter.current = false;
    setDragIndex(null);
    setDragSeries(null);
    setPointer(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  function clearPointer() { if (dragging.current === null) { setPointer(null); setActive(null); } }
  const [anchorX, anchorY] = active === null ? [0, 0] : position(active, activeSeries === "listings" ? categories[active].listings / Math.max(...categories.map((category) => category.listings)) * max : categories[active][metric]);
  const dx = pointer && !reduce ? dragIndex === null ? Math.max(-6, Math.min(6, (pointer.x - anchorX) * .3)) : pointer.x - anchorX : 0;
  const dy = pointer && !reduce ? dragIndex === null ? Math.max(-6, Math.min(6, (pointer.y - anchorY) * .3)) : pointer.y - anchorY : 0;
  const previewValue = dragIndex !== null && dragSeries !== "listings" && pointer
    ? Math.max(0, Math.min(max, Math.round(Math.hypot(pointer.x - cx, pointer.y - cy) / radius * max / 5) * 5))
    : null;
  const displayedPoints = values.map((value, index) => {
    const localPhase = idlePhase === null ? -1 : (idlePhase * 1.7 - index * .12) / .4;
    const ripple = localPhase > 0 && localPhase < 1 ? Math.sin(localPhase * Math.PI) * 2.8 : 0;
    const [x, y] = position(index, value, ripple);
    return `${x + (index === dragIndex && dragSeries !== "listings" ? dx : 0)},${y + (index === dragIndex && dragSeries !== "listings" ? dy : 0)}`;
  }).join(" ");
  return <VizFrame className="pindo-category-figure" kicker="Category comparison" title="Did the funnel look the same across categories?" caption="The solid line shows the share of carts at the selected stage (0–40%). The dashed line compares listing counts, scaled relative to the busiest category." headerActions={<div className="pindo-category-controls"><div className="pindo-metric-chips" role="group" aria-label="Funnel stage">
      {metrics.map((item) => <RippleButton key={item.id} type="button" className="pindo-metric-chips__item" aria-pressed={metric === item.id} whileTap={reduce ? undefined : { scale: .96 }} transition={{ type: "spring", stiffness: 440, damping: 28 }} onClick={() => { setMetric(item.id); scheduleIdle.current(); }}>{item.label}{!reduce && <RippleButtonRipples color="currentColor" />}</RippleButton>)}
    </div><button type="button" className="pindo-listings-toggle" role="switch" aria-checked={showListings} onClick={() => setShowListings((current) => !current)}><span>Listings</span><span className="pindo-listings-toggle__track" aria-hidden="true"><span /></span></button></div>}>
    <div className="pindo-category-card" ref={cardRef} onPointerMoveCapture={() => scheduleIdle.current()} onPointerDownCapture={() => scheduleIdle.current()} onKeyDownCapture={() => scheduleIdle.current()} onFocusCapture={() => scheduleIdle.current()} onChangeCapture={() => scheduleIdle.current()}>
      <div className="pindo-category-card__body">
      <svg viewBox="35 0 370 310" preserveAspectRatio="xMinYMid meet" className="pindo-category-card__chart" onPointerMove={handlePointerMove} onPointerDown={startDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onPointerLeave={clearPointer} style={{ cursor: dragIndex !== null ? "grabbing" : active !== null ? "grab" : "default" }} role="img" aria-label={`${metricLabel} as a percentage of carts, and listing counts relative to the busiest category`}>
        <defs>
          <radialGradient id="pindo-category-spectrum" gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={radius}>
            <stop offset="0%" stopColor={isDark ? "#ef5550" : "#be3531"} />
            <stop offset="42%" stopColor={isDark ? "#f3bd38" : "#ae6800"} />
            <stop offset="100%" stopColor={isDark ? "#a3e600" : "#377700"} />
          </radialGradient>
        </defs>
        {[5,15,25,35].map((step) => <polygon key={`minor-${step}`} points={points(categories.map(() => step))} fill="none" stroke="#525256" strokeWidth=".8" strokeDasharray="2 4" opacity=".26" />)}
        {[10,20,30,40].map((step) => <polygon key={step} points={points(categories.map(() => step))} fill="none" stroke="#525256" strokeWidth="1" opacity=".55" />)}
        {categories.map((category, index) => { const [x,y] = position(index,max); const [lx,ly] = position(index,max,18); return <g key={category.id}><line x1={cx} y1={cy} x2={x} y2={y} stroke="#525256" strokeWidth="1" opacity=".5" /><text className="pindo-category-card__axis-label" style={{ "--axis-x": `${(lx - cx) / Math.hypot(lx - cx, ly - cy) * 8}px`, "--axis-y": `${(ly - cy) / Math.hypot(lx - cx, ly - cy) * 8}px` }} data-active={active === index || undefined} data-peak={dragIndex === index && reachedOuter.current || undefined} data-low={dragIndex === index && previewValue !== null && previewValue <= 10 || undefined} x={lx} y={ly} textAnchor={Math.abs(lx-cx)<5 ? "middle" : lx>cx ? "start" : "end"} dominantBaseline="middle" fill="#a4a4a8" fontSize="11">{category.name}</text></g>; })}
        <AnimatePresence>{showListings && (inView || reduce) && <ListingsTrace key="listings" isDark={isDark} reduce={reduce} idlePhase={idlePhase} dragIndex={dragIndex} dragSeries={dragSeries} pointer={pointer} active={active} activeSeries={activeSeries} />}</AnimatePresence>
        <motion.polygon className="pindo-category-card__chart-glow" fill="none" stroke="url(#pindo-category-spectrum)" strokeWidth="4" strokeLinejoin="round" pointerEvents="none"
          initial={reduce ? false : { points: points(categories.map(() => 0)), opacity: 0 }}
          animate={{ points: inView || reduce ? displayedPoints : points(categories.map(() => 0)), opacity: inView || reduce ? (previewValue === null ? 0 : .14 + previewValue / max * .14) : 0 }}
          transition={reduce || idlePhase !== null ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 16 }} />
        <motion.polygon fill="none" stroke="url(#pindo-category-spectrum)" strokeWidth="1.3" strokeLinejoin="round"
          initial={reduce ? false : { points: points(categories.map(() => 0)), opacity: 0 }}
          animate={{ points: inView || reduce ? displayedPoints : points(categories.map(() => 0)), opacity: inView || reduce ? 1 : 0 }}
          transition={reduce || idlePhase !== null ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 16 }} />
        {(inView || reduce) && displayedPoints.split(" ").map((point, index) => {
          const [x, y] = point.split(",").map(Number);
          const selected = active === index && activeSeries !== "listings";
          return <motion.g key={`conversion-point-${categories[index].id}`} className="pindo-conversion-point" data-selected={selected || undefined} initial={reduce ? false : { x: cx, y: cy, opacity: 0 }} animate={{ x, y, opacity: 1 }} transition={reduce || idlePhase !== null ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 16 }} pointerEvents="none" style={{ "--pulse-delay": `${index * .24}s`, "--point-color": spectrumColor(values[index], isDark) }}>
            <circle className="pindo-conversion-point__ripple" r="3" fill="none" stroke="var(--point-color)" strokeWidth="1" />
            <circle className="pindo-conversion-point__dot" r="2.2" fill="var(--point-color)" />
          </motion.g>;
        })}
        {idlePhase !== null && categories.map((category, index) => {
          const localPhase = (idlePhase * 1.7 - index * .12) / .4;
          if (localPhase <= 0 || localPhase >= 1) return null;
          const ripple = Math.sin(localPhase * Math.PI);
          const [x, y] = position(index, category[metric], ripple * 2.8);
          return <g key={`idle-${category.id}`} pointerEvents="none">
            <circle cx={x} cy={y} r={4 + localPhase * 6} fill="none" stroke="url(#pindo-category-spectrum)" strokeWidth="1" opacity={ripple * .65} />
            <circle cx={x} cy={y} r="2.5" fill="url(#pindo-category-spectrum)" opacity={ripple * .9} />
          </g>;
        })}
        <AnimatePresence>
        {categories.map((category, index) => {
          const [x,y] = position(index,category[metric]);
          if (active !== index || activeSeries === "listings") return null;
          return <motion.g key={category.id} initial={{ opacity: 0 }} animate={{ opacity: 1, x: dx, y: dy }} exit={{ opacity: 0 }} transition={{ opacity: { duration: reduce ? 0 : .3, ease: "easeOut" }, x: { type: "spring", stiffness: 190, damping: 21 }, y: { type: "spring", stiffness: 190, damping: 21 } }} pointerEvents="none">
            {!reduce && <motion.circle cx={x} cy={y} r="7" fill="none" stroke="url(#pindo-category-spectrum)" strokeWidth="1.5" initial={{ opacity: .6, scale: .8 }} animate={{ opacity: [0.6, 0], scale: [0.8, 1.8] }} transition={{ duration: 1.15, repeat: Infinity, ease: "easeOut" }} style={{ transformOrigin: `${x}px ${y}px` }} />}
            {!reduce && dragIndex === index && reachedOuter.current && highlightBurst > 0 && <motion.circle key={highlightBurst} cx={x} cy={y} r="8" fill="none" stroke="#b6ff36" strokeWidth="2" initial={{ opacity: .9, scale: .6 }} animate={{ opacity: [0.9, .55, 0], scale: [.6, 1.35, 2.8] }} transition={{ duration: .8, ease: "easeOut" }} style={{ transformOrigin: `${x}px ${y}px`, filter: "drop-shadow(0 0 5px #a3e600)" }} />}
            <circle cx={x} cy={y} r="4" fill="url(#pindo-category-spectrum)" stroke="#141415" strokeWidth="1.5" />
          </motion.g>;
        })}
        </AnimatePresence>
      </svg>
      <ul className="pindo-category-card__items">{categories.map((category,index) => <motion.li key={category.id} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: inView || reduce ? 1 : 0, y: inView || reduce ? 0 : 10 }} transition={{ duration: reduce ? 0 : .35, delay: reduce ? 0 : .25 + index * .065 }}><button type="button" style={{ "--category-color": spectrumColor(index === dragIndex && previewValue !== null ? previewValue : category[metric], isDark) }} data-active={active === index || undefined} data-peak={dragIndex === index && reachedOuter.current || undefined} onPointerEnter={() => { setPointer(null); setActiveSeries("conversion"); setActive(index); }} onPointerLeave={() => setActive(null)} onFocus={() => { setActiveSeries("conversion"); setActive(index); }} onBlur={() => setActive(null)}><CategoryIcon category={category} active={active === index} reduce={reduce} celebration={active === index ? highlightBurst : 0} /><span className="pindo-category-card__item-copy"><span className="pindo-category-card__item-label">{category.name}</span><AnimatedPercent value={index === dragIndex && previewValue !== null ? previewValue : category[metric]} />{showListings && <span className="pindo-category-listings">{category.listings.toLocaleString("en-US")} listings</span>}</span></button></motion.li>)}</ul>
      </div>
    </div>
  </VizFrame>;
}
