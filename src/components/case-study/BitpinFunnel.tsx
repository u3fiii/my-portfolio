"use client";

/**
 * GrowthStream, from https://motion-brew.com/components/growth-stream
 *
 * MIT License, Copyright (c) 2026 Md Eftakher. Free for personal and
 * commercial use: copy it, change it, ship it.
 *
 * The animated icons are adapted from lucide-animated (https://lucide-animated.com),
 * MIT License, Copyright (c) 2024-2026 pqoqubbw. Icon shapes from Lucide
 * (https://lucide.dev), ISC License. Permission is hereby granted, free of
 * charge, to any person obtaining a copy of this software, to deal in it
 * without restriction, provided the above copyright notice and this
 * permission notice are included in all copies or substantial portions.
 */

import * as React from "react";
import { animate, AnimatePresence, motion, type MotionValue, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, useVelocity } from "framer-motion";
import { VizFrame } from "./viz";
import "./BitpinFunnel.css";
import { stages as depositStages } from "./bitpinDepositData";
import { funnelShareAt } from "./funnelShareAt";

const GLIDE = [0.22, 1, 0.36, 1] as const;
// The reveal and the count share this gentler ease-out so they finish together.
const FILL = [0.5, 1, 0.89, 1] as const;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
// Cap for the odometer's motion blur, in px.
const MAX_BLUR = 0.5;

/**
 * One odometer wheel for a decimal place. The lowest wheel turns continuously;
 * every higher wheel holds still and only ticks over while all the wheels below
 * it read 9 and the lowest is turning, like a mechanical counter. Eleven cells (0 to 9, then 0)
 * let 9 roll smoothly into 0.
 */
function Wheel({
  amount,
  rate,
  place,
  unit,
}: {
  amount: MotionValue<number>;
  rate: MotionValue<number>;
  place: number;
  unit: number;
}) {
  // Wheel position in digits (2.5 means halfway from 2 to 3).
  const position = useTransform(amount, (a) => {
    // Count in units of the lowest wheel to keep the math exact.
    const ticks = Math.max(0, a) / unit + 1e-6;
    const whole = Math.floor(ticks);
    const turning = ticks - whole; // how far the lowest wheel is into its next step
    const span = Math.round(place / unit); // lowest-wheel steps per step of this wheel
    const digit = Math.floor(whole / span) % 10;
    // Roll toward the next digit only while every wheel below reads 9 and the lowest is turning.
    const turn = span === 1 ? turning : whole % span === span - 1 ? turning : 0;
    return digit + turn;
  });
  const y = useTransform(position, (p) => `${(-p * 100) / 11}%`);
  // Motion blur from how fast this wheel's digit changes: the amount's rate over its place value.
  // (Reading the wheel's own position would wrap at 9 to 0 and misjudge fast wheels.)
  const filter = useTransform(rate, (v) => {
    const px = Math.min(MAX_BLUR, (Math.abs(v) / place) * 0.015);
    return px < 0.1 ? "none" : `blur(${px.toFixed(2)}px)`;
  });
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden">
      <motion.span className="absolute inset-x-0 top-0 flex flex-col" style={{ y, filter }}>
        {[...DIGITS, 0].map((d, i) => (
          <span key={i} className="flex h-[1em] items-center justify-center">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/**
 * The amount as an odometer that counts up through every value from zero,
 * driven by the same motion value as the arc. Whole-number wheels are added as
 * the number grows, so it starts at 0.00 rather than a row of zeros.
 */
function Odometer({
  amount,
  format,
  label,
}: {
  amount: MotionValue<number>;
  format: Intl.NumberFormat;
  label: string;
}) {
  const parts = React.useMemo(() => format.formatToParts(1234.5), [format]);
  const before = parts
    .slice(
      0,
      parts.findIndex((p) => p.type === "integer"),
    )
    .map((p) => p.value)
    .join("");
  // End of the number is its last numeric part (whole numbers have no fraction part).
  const numeric = ["integer", "group", "decimal", "fraction"];
  const lastNum = parts.reduce((last, p, i) => (numeric.includes(p.type) ? i : last), -1);
  const after = parts
    .slice(lastNum + 1)
    .map((p) => p.value)
    .join("");
  const group = parts.find((p) => p.type === "group")?.value ?? ",";
  const decimal = parts.find((p) => p.type === "decimal")?.value ?? ".";
  const fractionDigits = parts.find((p) => p.type === "fraction")?.value.length ?? 0;

  const rate = useVelocity(amount);
  const wholeDigits = (a: number) => Math.max(1, String(Math.floor(Math.max(0, a) + 1e-6)).length);
  const [count, setCount] = React.useState(() => wholeDigits(amount.get()));
  useMotionValueEvent(amount, "change", (a) => {
    const next = wholeDigits(a);
    if (next !== count) setCount(next);
  });

  const cells: React.ReactNode[] = [];
  for (let k = count - 1; k >= 0; k--) {
    cells.push(
      <motion.span
        key={`w${k}`}
        className="inline-flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        <Wheel amount={amount} rate={rate} place={10 ** k} unit={10 ** -fractionDigits} />
      </motion.span>,
    );
    if (k > 0 && k % 3 === 0) cells.push(<span key={`g${k}`}>{group}</span>);
  }
  if (fractionDigits > 0) cells.push(<span key="dec">{decimal}</span>);
  for (let f = 1; f <= fractionDigits; f++) {
    cells.push(<Wheel key={`f${f}`} amount={amount} rate={rate} place={10 ** -f} unit={10 ** -fractionDigits} />);
  }

  return (
    <span className="inline-flex leading-none tabular-nums">
      <span className="sr-only">{label}</span>
      <span aria-hidden className="inline-flex">
        {before}
        {cells}
        {after}
      </span>
    </span>
  );
}
const W = 800;
const H = 240;
const MID = H / 2;
const MAX_HALF = 110;

// Each band's share of the full thickness, outer to inner.
const BANDS = [
  { scale: 1, alpha: 0.22 },
  { scale: 0.68, alpha: 0.45 },
  { scale: 0.36, alpha: 1 },
] as const;

const format = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

type FunnelStage = {
  label: string;
  value: number;
  detail: string;
  question: string;
  chips: string[];
};

function bandPath(stages: FunnelStage[], scale: number) {
  const top = [], bottom = [];
  for (let x = 0; x <= W; x += 4) {
    const share = funnelShareAt(stages, x / W);
    const h = MAX_HALF * share / 100 * scale;
    top.push(`${x} ${MID - h}`);
    bottom.unshift(`${x} ${MID + h}`);
  }
  return `M ${top.join(" L ")} L ${bottom.join(" L ")} Z`;
}

export default function BitpinFunnel() {
  return <JourneyFunnel stages={depositStages} title="First deposit funnel"
    label="Share of new sign-ups"
    caption="Share of all new sign-ups before the redesign. KYC and card figures are illustrative." />;
}

export function JourneyFunnel({ stages, title, caption, label, className = "" }: {
  stages: FunnelStage[];
  title: string;
  caption: string;
  label: string;
  className?: string;
}) {
  const paths = React.useMemo(() => BANDS.map(b => bandPath(stages, b.scale)), [stages]);
  const ref = React.useRef<HTMLDivElement>(null);
  const id = React.useId().replace(/:/g, "");
  const visible = useInView(ref, { once: true, amount: .3 });
  const reduce = useReducedMotion();
  const [picked, pick] = React.useState<number | null>(null);
  const [hover, preview] = React.useState<number | null>(null);
  const active = hover ?? picked;
  const insight = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number>();
  // Keep the surrounding article in flow while exiting chips fade out of layout.
  React.useLayoutEffect(() => {
    const content = insight.current!;
    setHeight(content.getBoundingClientRect().height);
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(content);
    return () => observer.disconnect();
  }, []);
  const { value, detail } = stages[active ?? stages.length - 1];
  const shown = useMotionValue(0);
  React.useEffect(() => {
    if (reduce) { shown.set(value); return; }
    if (!visible) return;
    const animation = animate(shown, value, { duration: active === null ? .6 : .38, ease: GLIDE });
    return () => animation.stop();
  }, [value, active, visible, reduce, shown]);

  return <VizFrame caption={caption}>
    <div className={`bp-flow ${className}`} ref={ref}>
      <div className="bp-flow-head">
        <span>{title}</span>
        <div><strong>{reduce ? value : <Odometer amount={shown} format={format} label={String(value)} />}%</strong>
          <motion.span key={detail} initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }}>{detail}</motion.span>
        </div>
      </div>
      <div className="bp-flow-plot" role="group" aria-label={label}
        style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }} onPointerLeave={() => preview(null)}>
        <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <defs>
            {stages.map(({ label }, i) => (
              <clipPath key={label} id={id + i}>
                <rect x={i * W / stages.length} width={W / stages.length} height={H} />
              </clipPath>
            ))}
          </defs>
          {stages.map(({ label }, index) => (
            <motion.g key={label} clipPath={`url(#${id}${index})`}
              animate={{ opacity: active === null || active === index ? 1 : .24 }}
              transition={{ duration: reduce ? 0 : .28, ease: GLIDE }}>
              {BANDS.map(({ alpha }, i) => <motion.path key={i} d={paths[i]} fill="currentColor" fillOpacity={alpha}
                initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
                animate={{ clipPath: visible || reduce ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
                transition={{ duration: reduce ? 0 : 1.1, delay: reduce ? 0 : i * .08, ease: FILL }} />)}
            </motion.g>
          ))}
          {stages.slice(1).map(({ label }, i) => {
            const x = (i + 1) * W / stages.length;
            return <line key={label} x1={x} x2={x} y1={0} y2={H} />;
          })}
        </svg>
        {stages.map((stage, i) => <button key={stage.label} type="button" aria-pressed={picked === i}
          data-dimmed={active !== null && active !== i} data-active={active === i} onPointerEnter={e => { if (e.pointerType === "mouse") preview(i); }}
          onFocus={e => { if (e.target.matches(":focus-visible")) preview(i); }} onBlur={() => preview(null)}
          onClick={() => pick(picked === i ? null : i)} onKeyDown={e => { if (e.key === "Escape") { pick(null); preview(null); } }}>
          <motion.b initial={reduce ? false : { opacity: 0, scale: .85 }} animate={{ opacity: visible || reduce ? 1 : 0, scale: 1 }}
            transition={{ duration: reduce ? 0 : .25, delay: reduce ? 0 : .15 + i * .24 }}>{stage.value}%</motion.b>
          <span>{stage.label}</span>
        </button>)}
      </div>
      <motion.div className="bp-flow-insight" aria-live="polite" initial={false}
        style={{ overflow: "hidden" }}
        animate={{ height: height ?? "auto" }}
        transition={reduce ? { duration: 0 } : active === null
          ? { duration: .46, ease: [.4, 0, .2, 1] }
          : { duration: .52, ease: GLIDE }}>
        <div ref={insight} style={{ position: "relative" }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={active ?? "hint"}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -3, transition: { duration: reduce ? 0 : .16 } }}
              transition={{ duration: reduce ? 0 : .2, delay: reduce ? 0 : .14 }}>
              {active === null ? "Hover or tap a stage to explore what might have held users back." : stages[active].question}
            </motion.div>
            {active !== null && <motion.div key={`chips-${active}`} className="bp-flow-chips"
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -5 }} transition={{ duration: reduce ? 0 : .2 }}>
              {stages[active].chips.map((chip, i) => (
                <motion.span key={chip} initial={reduce ? false : { opacity: 0, y: 7, scale: .97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: reduce ? 0 : .34, delay: reduce ? 0 : .08 + i * .06, ease: GLIDE }}>
                  {chip}
                </motion.span>
              ))}
            </motion.div>}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  </VizFrame>;
}
