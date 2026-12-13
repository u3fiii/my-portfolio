"use client";

/* The ring sweeps in once it scrolls into view: it turns from -90deg and
 * grows while segments fade in clockwise, 60ms apart. Hovering a segment, or
 * focusing its legend item, pops it outward from the ring's centre and fades
 * the rest. Everything animates transform and opacity. Hover is read from
 * static hit arcs, so a popping segment never slides out from under the
 * pointer and toggles itself. Reduced motion: the ring appears in place and
 * emphasis changes without easing. */

import { motion, useInView, useMotionValue } from "framer-motion";
import { type PointerEvent as ReactPointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { EASE_OUT, SPRING_LAYOUT } from "../../../lib/ease";
import { cn } from "../../../lib/utils";
import { useDonutChart } from "./context";
import { DONUT_SIZE } from "./model";

const CENTER = DONUT_SIZE / 2;
/** Scale around the ring's centre rather than each arc's own box. */
const RING_ORIGIN = {
  transformBox: "view-box",
  transformOrigin: `${CENTER}px ${CENTER}px`,
} as const;

export type DonutChartPlotProps = {
  /** Centered overlay, usually `DonutChartCenter`. */
  children?: ReactNode;
  className?: string;
  focusEffect?: boolean;
};

export function DonutChartPlot({ children, className, focusEffect = false }: DonutChartPlotProps) {
  const { placed, radius, thickness, active, setActive, label, reduce, canHover } =
    useDonutChart();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const visible = useInView(ref, { amount: 0.1 });
  const shown = reduce || inView;
  // Stagger segments only for the first sweep, not when emphasis clears.
  const [entered, setEntered] = useState(false);
  const rotation = useMotionValue(0);
  const velocity = useRef(360 / 90000);
  const drag = useRef<{ pointerId: number; angle: number; time: number; target: number } | null>(null);

  useEffect(() => {
    if (!focusEffect || reduce || !visible || !shown) return undefined;
    let frame = 0;
    let previous = 0;
    const tick = (time: number) => {
      const dt = previous ? Math.min(time - previous, 40) : 0;
      previous = time;
      const held = drag.current;
      const target = held ? (time - held.time > 120 ? 0 : held.target) : 360 / 90000;
      const smoothing = held ? 150 : 1800;
      velocity.current += (target - velocity.current) * Math.min(dt / smoothing, 1);
      rotation.set(rotation.get() + velocity.current * dt);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [focusEffect, reduce, rotation, shown, visible]);

  const pointerAngle = (event: ReactPointerEvent<SVGPathElement>) => {
    const box = event.currentTarget.ownerSVGElement?.getBoundingClientRect();
    if (!box) return 0;
    return Math.atan2(event.clientY - (box.top + box.height / 2), event.clientX - (box.left + box.width / 2)) * 180 / Math.PI;
  };
  const startDrag = (event: ReactPointerEvent<SVGPathElement>, id: string) => {
    if (!focusEffect || reduce || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, angle: pointerAngle(event), time: performance.now(), target: 0 };
    setActive(id);
  };
  const moveDrag = (event: ReactPointerEvent<SVGPathElement>) => {
    const held = drag.current;
    if (!held || held.pointerId !== event.pointerId) return;
    const angle = pointerAngle(event);
    const delta = ((angle - held.angle + 540) % 360) - 180;
    const now = performance.now();
    const speed = Math.max(-.08, Math.min(.08, delta / Math.max(12, now - held.time)));
    held.target = held.target * .55 + speed * .45;
    held.angle = angle;
    held.time = now;
  };
  const endDrag = (event: ReactPointerEvent<SVGPathElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (event.pointerType !== "mouse") setActive(null);
  };

  return (
    <div ref={ref} className={cn("relative mx-auto aspect-square w-full max-w-64", className)}>
      <svg
        viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`}
        role="img"
        aria-label={label}
        className="size-full overflow-visible"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={radius}
          fill="none"
          strokeWidth={thickness}
          className="stroke-muted"
          opacity={0.6}
        />
        <motion.g style={{ ...RING_ORIGIN, rotate: focusEffect ? rotation : 0 }}>
        <motion.g
          style={RING_ORIGIN}
          initial={reduce ? false : { rotate: -90, scale: 0.88, opacity: 0 }}
          animate={shown ? { rotate: 0, scale: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.9, ease: EASE_OUT }}
          onAnimationComplete={() => setEntered(true)}
        >
          {placed.map((segment, index) => {
            const focused = active === segment.id;
            const dimmed = active !== null && !focused;
            return (
              <motion.g
                key={segment.id}
                className={focusEffect ? "pindo-donut-segment" : undefined}
                data-dimmed={focusEffect && dimmed || undefined}
                style={RING_ORIGIN}
                initial={reduce ? false : { opacity: 0 }}
                animate={
                  shown
                    ? { opacity: dimmed ? (focusEffect ? 0.12 : 0.3) : 1, scale: focused && !focusEffect ? 1.05 : 1 }
                    : undefined
                }
                transition={
                  reduce
                    ? { duration: 0 }
                    : {
                        opacity: {
                          duration: focusEffect && entered ? 0.65 : 0.4,
                          ease: EASE_OUT,
                          delay: entered ? 0 : 0.15 + index * 0.06,
                        },
                        scale: SPRING_LAYOUT,
                      }
                }
                pointerEvents="none"
                aria-hidden="true"
              >
                {focusEffect && !reduce && <path className="pindo-donut-glow" data-focused={focused || active === null || undefined}
                  d={segment.path} fill="none" stroke={segment.color} strokeWidth={thickness}
                  strokeLinecap="round" />}
                <path d={segment.path} fill="none" stroke={segment.color}
                  strokeWidth={thickness} strokeLinecap="round" />
              </motion.g>
            );
          })}
        </motion.g>
        {/* Static, slightly wider hit arcs own hover. They never scale, so the
            pointer stays on the same segment while its visual pops. The svg's
            img role already hides them; the legend carries keyboard access. */}
        <g>
          {placed.map((segment) => (
            <path
              key={segment.id}
              d={segment.path}
              fill="none"
              stroke="transparent"
              strokeWidth={thickness + 8}
              strokeLinecap="round"
              pointerEvents={shown ? "stroke" : "none"}
              className={focusEffect && !reduce ? "pindo-donut-hit" : "cursor-pointer"}
              onPointerDown={(event) => startDrag(event, segment.id)}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={endDrag}
              onPointerEnter={canHover ? () => { if (!drag.current) setActive(segment.id); } : undefined}
              onPointerLeave={canHover ? () => { if (!drag.current) setActive(null); } : undefined}
            />
          ))}
        </g>
        </motion.g>
      </svg>
      {children ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center">
          {children}
        </div>
      ) : null}
    </div>
  );
}
