// Adapted from beUI Star Rating: https://beui.dev/micro-interactions/star-rating
import { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { Star } from "@phosphor-icons/react";

const stagger = .06;
const ease = [0.22, 1, 0.36, 1];
const sparks = Array.from({ length: 6 }, (_, index) => {
  const angle = index * Math.PI / 3 - Math.PI / 2;
  const distance = index % 2 ? .72 : 1;
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance };
});

export default function PindoStarRating({ value, onChange, moving = false }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(null);
  const [play, setPlay] = useState(null);
  const buttons = useRef([]);
  const shown = hover ?? value;
  useEffect(() => {
    if (!play || reduce) return;
    const start = play.to > play.from ? play.from + 1 : play.to;
    for (let star = start; star < play.to; star++) {
      const face = buttons.current[star - 1]?.querySelector('[data-star-face]');
      if (face) animate(face, { y: [0, -6, 0], rotate: [0, -12, 0] }, { duration: .42, ease, delay: (star - start) * stagger });
    }
    const face = buttons.current[play.to - 1]?.querySelector('[data-star-face]');
    if (face) animate(face, { scale: [.6, 1], rotate: [-20, 0] }, { type: 'spring', stiffness: 420, damping: 22, delay: Math.max(0, play.to - start) * stagger });
  }, [play, reduce]);
  const select = (next) => {
    const n = Math.max(1, Math.min(5, next));
    setPlay({ from: value, to: n, id: Date.now() });
    onChange(n);
  };
  const handleKey = (event, n) => {
    const next = { ArrowRight: n + 1, ArrowUp: n + 1, ArrowLeft: n - 1, ArrowDown: n - 1, Home: 1, End: 5 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = Math.max(1, Math.min(5, next));
    buttons.current[target - 1]?.focus();
    select(target);
  };
  return <div className="pindo-review-flow__stars pindo-beui-stars" dir="ltr" role="radiogroup" aria-label="امتیاز به تجربه خرید" onPointerLeave={() => setHover(null)}>
    {[1, 2, 3, 4, 5].map((n) => {
      const selected = n <= shown;
      const waveDelay = !reduce && hover === null && play && n > play.from && n <= play.to ? (n - play.from - 1) * stagger : 0;
      return <motion.button animate={reduce ? { y: 0 } : moving ? { y: [0, 3, -4, 0] } : { y: 0 }} transition={reduce ? { duration: 0 } : { duration: .55, delay: (n - 1) * .035, times: [0, .18, .72, 1], ease: [0.22, 1, 0.36, 1] }} ref={(node) => { buttons.current[n - 1] = node; }} key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} از ۵ ستاره`} tabIndex={n === (value || 1) ? 0 : -1} onClick={() => select(n)} onKeyDown={(event) => handleKey(event, n)} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHover(n); }}>
        {hover === n && <span className="pindo-beui-stars__hover-glow" aria-hidden="true" />}
        {play?.to === n && !reduce && <motion.span key={`glow-${play.id}`} className="pindo-beui-stars__glow" aria-hidden="true" style={{ width: 30 + n * 7, height: 30 + n * 7 }} initial={{ opacity: 0, scale: .5 }} animate={{ opacity: [0, .22 + n * .14, 0], scale: [.5, 1.12, 1.4] }} transition={{ duration: .65, times: [0, .25, 1], ease }} />}
        {play?.to === n && !reduce && <motion.span key={`ring-${play.id}`} className="pindo-beui-stars__pulse" aria-hidden="true" style={{ width: 22 + n * 3, height: 22 + n * 3, borderWidth: 1 + n * .25 }} initial={{ opacity: .25 + n * .12, scale: .45 }} animate={{ opacity: 0, scale: 1.35 + n * .09 }} transition={{ duration: .42 + n * .035, ease }} />}
        {play?.to === n && !reduce && <span key={play.id} className="pindo-beui-stars__sparks" aria-hidden="true">{sparks.map((spark, i) => <motion.i key={i} style={{ width: 2 + n * .6, height: 2 + n * .6 }} initial={{ opacity: 0, x: 0, y: 0, scale: .55 }} animate={{ opacity: [0, .35 + n * .13, 0], x: spark.x * (16 + n * 5), y: spark.y * (16 + n * 5), scale: [.55, 1, .35] }} transition={{ duration: .35 + n * .035, ease, delay: .02 }} />)}</span>}
        <motion.span className="pindo-beui-stars__lift" animate={{ scale: !reduce && hover === n ? 1.09 : 1 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}><span className="pindo-beui-stars__face" data-star-face><Star size={30} weight="regular" /><motion.span className="pindo-beui-stars__fill" initial={false} animate={{ clipPath: selected ? 'circle(75% at 50% 55%)' : 'circle(0% at 50% 55%)' }} transition={{ duration: reduce ? 0 : selected ? .28 : .18, ease, delay: waveDelay }}><Star size={30} weight="fill" /></motion.span></span></motion.span>
      </motion.button>;
    })}
  </div>;
}
