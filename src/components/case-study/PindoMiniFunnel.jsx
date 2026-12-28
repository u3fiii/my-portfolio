import { useId, useRef } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

const pointSpring = { stiffness: 240, damping: 24 };

function FunnelEdge({ curve, points, centerY, direction, glow, reduce, activeIndex }) {
  const x = useSpring(0, pointSpring);
  const y = useSpring(0, pointSpring);
  const pointer = useRef(null);
  const focus = points[activeIndex];
  const delay = direction === -1 ? 0 : .065;
  const anchorY = centerY + direction * focus.halfHeight;
  const hitTop = direction === -1 ? anchorY - 15 : centerY;
  const hitBottom = direction === -1 ? centerY : anchorY + 15;
  const path = useTransform(() => {
    if (curve) {
      const dx = x.get();
      const dy = y.get();
      return "M " + curve.map(point => {
        const weight = Math.max(0, 1 - Math.abs(point.x - focus.x) / 30) ** 2;
        return [point.x + dx * weight, centerY + direction * point.halfHeight + dy * weight].join(",");
      }).join(" L ");
    }
    const vertices = points.map(({ x: pointX, halfHeight }, index) => {
      const pointY = centerY + direction * halfHeight;
      return index === activeIndex ? `${pointX + x.get()},${pointY + y.get()}` : `${pointX},${pointY}`;
    });
    return `M ${vertices.join(" L ")}`;
  });

  function pull(event, strength, limit) {
    const svg = event.currentTarget.ownerSVGElement;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const position = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const dx = (position.x - focus.x) * strength;
    const dy = (position.y - anchorY) * strength;
    const scale = Math.min(1, limit / (Math.hypot(dx, dy) || 1));
    x.set(dx * scale);
    y.set(dy * scale);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return <>
    <motion.path d={path} className="pindo-cart-access__funnel-track"
      initial={reduce ? false : { pathLength: 0 }}
      whileInView={{ pathLength: 1 }} viewport={{ once: true }}
      transition={{ duration: reduce ? 0 : .24, delay: reduce ? 0 : delay, ease: "easeOut" }} />
    {points.map(({ x: pointX, halfHeight }, index) => index !== activeIndex &&
      <circle key={pointX} cx={pointX} cy={centerY + direction * halfHeight} r="1.55" className="pindo-cart-access__funnel-marker" />)}
    <motion.g className="pindo-cart-access__funnel-highlight"
      initial={reduce ? false : { opacity: .25 }}
      whileInView={{ opacity: 1 }} viewport={{ once: true, amount: .8 }}
      transition={{ duration: reduce ? 0 : .22, delay: reduce ? 0 : delay + .12, ease: [.22, 1, .36, 1] }}>
      <motion.path d={path} stroke={glow} className="pindo-cart-access__funnel-line" />
      <motion.g style={{ x, y }} fill="currentColor" className="pindo-cart-access__funnel-point">
        <circle cx={focus.x} cy={anchorY} r="2" />
      </motion.g>
    </motion.g>
    {!reduce && <rect x={focus.x - 15} y={hitTop} width="30" height={hitBottom - hitTop}
      fill="transparent" className="pindo-cart-access__funnel-handle"
      onPointerMove={(event) => {
        if (pointer.current === event.pointerId) pull(event, .7, 9);
        else if (pointer.current === null && event.pointerType === "mouse") pull(event, .35, 4);
      }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || pointer.current !== null) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pointer.current = event.pointerId;
        pull(event, .7, 9);
      }}
      onPointerLeave={() => { if (pointer.current === null) reset(); }}
      onLostPointerCapture={(event) => {
        if (pointer.current !== event.pointerId) return;
        pointer.current = null;
        reset();
      }} />}
  </>;
}

export default function PindoMiniFunnel({ stages, activeIndex, reduce, shareAt, label = "Baseline checkout funnel" }) {
  const glowId = useId();
  const centerY = 32;
  const curve = shareAt && Array.from({length:201}, (_, i) => ({
    x:14 + 300 * i / 200,
    halfHeight:21 * shareAt(i / 200) / 100,
  }));
  // The dots mark interval boundaries, not additional data stages.
  const points = curve
    ? Array.from({length:stages.length + 1}, (_, i) => curve[Math.round(i * 200 / stages.length)])
    : stages.map(({ before }, index) => ({
        x: 14 + (index * 300) / Math.max(1, stages.length - 1),
        halfHeight: 4 + before * .17,
      }));
  const focus = points[activeIndex];
  const summary = stages.map(({ label, before }) => `${label} ${before}%`).join(", ");
  const glow = `url(#${glowId})`;
  const startsAtFirstStage = activeIndex === 0;

  return (
    <svg className="pindo-cart-access__funnel" viewBox="0 0 328 64" role="img"
      aria-label={`${label}. ${summary}. Highlighted stage: ${stages[activeIndex].label}.`}>
      <defs>
        <linearGradient id={glowId} gradientUnits="userSpaceOnUse" x1={startsAtFirstStage ? focus.x : focus.x - 58} x2={focus.x + 58} y1="0" y2="0">
          <stop offset="0" stopColor="var(--pindo-funnel-line-glow)" stopOpacity={startsAtFirstStage ? 1 : 0} />
          {!startsAtFirstStage && <stop offset=".5" stopColor="var(--pindo-funnel-line-glow)" />}
          <stop offset="1" stopColor="var(--pindo-funnel-line-glow)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="pindo-cart-access__funnel-guides">
        {points.map(({ x }, index) => (
          <motion.line key={x} x1={x} x2={x} y1={centerY - points[0].halfHeight} y2={centerY + points[0].halfHeight}
            initial={reduce ? false : { opacity: 0, scaleY: .15 }}
            whileInView={{ opacity: 1, scaleY: 1 }} viewport={{ once: true }}
            transition={{ duration: reduce ? 0 : .18, delay: reduce ? 0 : .09 + index * .035, ease: "easeOut" }}
            style={{ transformBox: "fill-box", transformOrigin: "top" }} />
        ))}
      </g>
      {[-1, 1].map((direction) => (
        <FunnelEdge curve={curve} key={direction} points={points} centerY={centerY} direction={direction} glow={glow} reduce={reduce} activeIndex={activeIndex} />
      ))}
    </svg>
  );
}

