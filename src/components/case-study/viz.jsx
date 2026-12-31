/**
 * Case-study figures: one shared frame and a set of small, animated
 * explanations. Every figure leads with its takeaway as a title, animates
 * once when it scrolls into view, and stays still for reduced motion.
 */
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];
export const BLUE = "#0099CC";
export const BLUE_INK = "#0077A3";
// Sheypoor's brand blue and the warm neutrals of its rebuilt screens, so the
// Price Signal figures read as one family with the phone mockups.
const SP = { blue: "#2481ED", ink: "var(--sp-blue-ink)", tint: "var(--sp-blue-tint)", track: "var(--sp-track)", muted: "var(--sp-muted)" };

/** True once the element has been at least `threshold` visible. */
export function useInViewOnce(threshold = 0.35) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, inView];
}

/** Figure shell: kicker, takeaway title, body, caption. */
export function VizFrame({ kicker, title, caption, captionStyle, children, frameRef, className = "", headerActions }) {
  return (
    <figure ref={frameRef} className={`case-study__ui case-study-block ${className}`}>
      {kicker || title ? (
        <header className="mb-6">
          <div className="cs-viz__heading">
            {kicker ? <p className="cs-viz__kicker">{kicker}</p> : null}
            {title ? <p className="cs-viz__title">{title}</p> : null}
          </div>
          {headerActions}
        </header>
      ) : null}
      {children}
      {caption ? (
        <figcaption className="cs-viz__caption" style={captionStyle}>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Animates the number inside a value like "23%", "+10%" or "1.5×". */
export function CountUp({ value, active, duration = 1.1 }) {
  const reduce = useReducedMotion();
  const match = /^([^\d]*)([\d.]+)(.*)$/.exec(String(value));
  const target = match ? parseFloat(match[2]) : null;
  const decimals = match && match[2].includes(".") ? match[2].split(".")[1].length : 0;
  const [shown, setShown] = useState(reduce || target === null ? target : 0);

  useEffect(() => {
    if (target === null || !active) return;
    if (reduce) {
      setShown(target);
      return;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      setShown(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, target, duration, reduce]);

  if (!match) return value;
  return (
    <span className="tabular-nums">
      {match[1]}
      {shown.toFixed(decimals)}
      {match[3]}
    </span>
  );
}

/** A bar that grows from zero to `value`% once `active`. */
function Bar({ value, color, active, delay = 0, height = "h-2.5", track }) {
  const reduce = useReducedMotion();
  return (
    <div className={`${height} w-full overflow-hidden rounded-full ${track ? "" : "bg-zinc-100"}`} style={track ? { background: track } : undefined}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color, originX: 0 }}
        initial={{ scaleX: reduce ? value / 100 : 0 }}
        animate={active ? { scaleX: value / 100 } : undefined}
        transition={{ duration: 1, delay, ease: EASE }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* Stat cards                                                                */
/* ------------------------------------------------------------------------ */

/**
 * Counting numbers with a short label, each with a small visual underneath:
 * a share gets a bar, a "+N%" lift gets two bars compared.
 */
export function StatCards({ items, title, kicker }) {
  const [ref, inView] = useInViewOnce();
  return (
    <VizFrame frameRef={ref} kicker={kicker} title={title}>
      <div className="grid gap-3 min-[600px]:grid-cols-3">
        {items.map(({ value, label }, index) => {
          const share = /^\d+%$/.test(value) ? parseFloat(value) : null;
          const lift = /^\+\d+%$/.test(value) ? parseFloat(value.slice(1)) : null;
          return (
            <div
              key={label}
              className="flex flex-col p-5"
            >
              <p className="text-[2.25rem] font-semibold leading-none tracking-[-0.03em]" style={{ color: SP.ink }}>
                <CountUp value={value} active={inView} />
              </p>
              <p className="mt-3 flex-1 text-[13px] leading-snug text-zinc-600">{label}</p>
              <div className="mt-5">
                {share !== null ? (
                  <Bar value={share} color={SP.blue} track={SP.track} active={inView} delay={index * 0.12} height="h-2" />
                ) : lift !== null ? (
                  <div className="flex flex-col gap-1.5">
                    {[
                      { name: "Others", v: 100 / (1 + lift / 100), color: SP.muted },
                      { name: "Fair price", v: 100, color: SP.blue },
                    ].map((row, i) => (
                      <div key={row.name} className="flex items-center gap-2">
                        <span className="w-14 shrink-0 text-[10.5px] font-medium text-zinc-400">{row.name}</span>
                        <Bar value={row.v} color={row.color} track={SP.track} active={inView} delay={index * 0.12 + i * 0.15} height="h-2" />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </VizFrame>
  );
}

/* ------------------------------------------------------------------------ */
/* Before → after shift (a single share)                                     */
/* ------------------------------------------------------------------------ */

/** Two bars for one metric, with the change called out. */
export function ShareShift({ kicker, title, rows, delta, footer = [], caption }) {
  const [ref, inView] = useInViewOnce();
  return (
    <VizFrame frameRef={ref} kicker={kicker} title={title} caption={caption}>
      <div className="flex flex-col gap-5">
        {rows.map((row, index) => (
          <div key={row.label}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <p className="text-[13px] text-zinc-600">
                <span className="font-semibold text-zinc-900">{row.label}</span>
                {row.note ? <span> · {row.note}</span> : null}
              </p>
              <p
                className="text-[1.875rem] font-semibold leading-none tracking-[-0.03em]"
                style={{ color: row.highlight ? SP.ink : "var(--color-zinc-400)" }}
              >
                <CountUp value={`${row.value}%`} active={inView} />
              </p>
            </div>
            <Bar value={row.value} color={row.highlight ? SP.blue : SP.muted} track={SP.track} active={inView} delay={index * 0.25} height="h-2.5" />
          </div>
        ))}
      </div>
      {delta ? (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.4, delay: 1.1, ease: EASE }}
          className="mt-5 inline-flex rounded-full px-3 py-1 text-[12px] font-semibold"
          style={{ background: SP.tint, color: SP.ink }}
        >
          {delta}
        </motion.p>
      ) : null}
      {footer.length ? (
        <dl className="mt-6 grid gap-3 min-[520px]:grid-cols-3">
          {footer.map(({ value, label }) => (
            <div key={label} className="rounded-[16px] bg-white p-4 dark:bg-[var(--case-study-metric-card)]">
              <dt className="text-[1.375rem] font-semibold leading-none tracking-[-0.02em]" style={{ color: SP.ink }}>
                <CountUp value={value} active={inView} />
              </dt>
              <dd className="mt-1.5 text-[12px] leading-snug text-zinc-500">{label}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </VizFrame>
  );
}

/** One headline number pair, e.g. "10% → 23%". */
export function HeadlineStat({ before, after, label, kicker, afterColor = BLUE_INK }) {
  const [ref, inView] = useInViewOnce();
  return (
    <VizFrame frameRef={ref} kicker={kicker}>
      <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
        <p className="text-[2.75rem] font-semibold leading-none tracking-tight text-zinc-400">
          <CountUp value={before} active={inView} />
        </p>
        <motion.span
          aria-hidden
          initial={{ opacity: 0, x: -6 }}
          animate={inView ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 0.4, delay: 0.3, ease: EASE }}
          className="pb-2 text-2xl text-zinc-300"
        >
          →
        </motion.span>
        <p className="text-[2.75rem] font-semibold leading-none tracking-tight" style={{ color: afterColor }}>
          <CountUp value={after} active={inView} duration={1.4} />
        </p>
      </div>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-zinc-600">{label}</p>
    </VizFrame>
  );
}

/* ------------------------------------------------------------------------ */
/* Funnel bars (Pindo)                                                       */
/* ------------------------------------------------------------------------ */

/**
 * Funnel stages as bars. "before" mode annotates the drops between stages;
 * "compare" mode overlays before/after with the gain per stage.
 */
export function FunnelBars({ stages, mode = "before", notes = {}, kicker, title, caption }) {
  const [ref, inView] = useInViewOnce();
  const compare = mode === "compare";
  const accent = "var(--pindo-chart-accent)";

  return (
    <VizFrame frameRef={ref} kicker={kicker} title={title} caption={caption} className="pindo-funnel">
      {compare ? (
        <div className="mb-5 flex flex-wrap gap-5 text-[12px] text-zinc-500">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--case-study-chart-baseline)]" aria-hidden />
            Before
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: accent }} aria-hidden />
            After the redesign
          </span>
        </div>
      ) : null}

      <ol className="flex flex-col">
        {stages.map((stage, index) => {
          const delay = index * 0.18;
          const prev = stages[index - 1];
          const drop = prev ? prev.before - stage.before : 0;
          const note = notes[index];
          return (
            <li key={stage.label}>
              {index > 0 && !compare ? (
                <div className="flex items-center gap-3 py-2 pl-1">
                  <span className="h-6 w-px bg-zinc-200" aria-hidden />
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={inView ? { opacity: 1 } : undefined}
                    transition={{ duration: 0.4, delay: delay + 0.3 }}
                    className="text-[11px] text-zinc-500"
                  >
                    −{drop} pts{note ? ` · ${note}` : ""}
                  </motion.p>
                </div>
              ) : null}
              <div className={`grid gap-2 sm:grid-cols-[9rem_minmax(0,1fr)_4.5rem] sm:items-center sm:gap-4 ${compare && index > 0 ? "mt-5" : ""}`}>
                <p className="text-[13px] font-semibold text-zinc-800">{stage.label}</p>
                <div className="flex flex-col gap-1.5">
                  <Bar value={stage.before} color={compare ? "var(--case-study-chart-baseline)" : accent} active={inView} delay={delay} height="h-1.5" />
                  {compare ? <Bar value={stage.after} color={accent} active={inView} delay={delay + 0.12} height="h-1.5" /> : null}
                </div>
                <p className="text-[13px] tabular-nums sm:text-right">
                  {compare ? (
                    <>
                      <span className="text-zinc-400">{stage.before}%</span>{" "}
                      <span className="font-semibold pindo-funnel__after">
                        {stage.after}%
                      </span>
                    </>
                  ) : (
                    <span className="font-semibold text-zinc-900">{stage.before}%</span>
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </VizFrame>
  );
}

/* ------------------------------------------------------------------------ */
/* Journey line (Bitpin)                                                     */
/* ------------------------------------------------------------------------ */

/** Steps on a line that draws up to the stop where users hesitated. */
export function JourneyLine({ steps, stopAt, stopLabel, kicker, title, caption }) {
  const reduce = useReducedMotion();
  const [ref, inView] = useInViewOnce();
  const stopIndex = steps.indexOf(stopAt);
  const reach = steps.length > 1 ? (stopIndex / (steps.length - 1)) * 100 : 0;

  return (
    <VizFrame frameRef={ref} kicker={kicker} title={title} caption={caption} className="case-study-journey">
      <div className="relative mt-8 pt-1 md:mt-16">
        {/* Runs from the centre of the first step to the centre of the last one (centres sit at 1/2n of each column). */}
        <div
          className="case-study-journey__track absolute top-[16.5px] h-[3px] rounded-full bg-zinc-200"
          aria-hidden
          style={{
            "--journey-edge": `${50 / steps.length}%`,
            "--journey-segment": `${100 / Math.max(1, steps.length - 1)}%`,
          }}
        >
          <motion.div
            className="h-full rounded-full bg-[#00b86b]"
            style={{ originX: 0 }}
            initial={{ scaleX: reduce ? reach / 100 : 0 }}
            animate={inView ? { scaleX: reach / 100 } : undefined}
            transition={{ duration: 1.4, ease: EASE }}
          />
        </div>
        <ol className="relative grid md:block md:h-24" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
          {steps.map((step, index) => {
            const isStop = index === stopIndex;
            const passed = index < stopIndex;
            const delay = (index / Math.max(1, stopIndex)) * 1.2;
            return (
              <li
                key={step}
                className={`case-study-journey__step flex min-w-0 flex-col items-center text-center md:absolute md:top-0 md:w-max ${
                  index === 0
                    ? "md:items-start md:text-left"
                    : index === steps.length - 1
                      ? "md:items-end md:text-right"
                      : "md:items-center md:text-center"
                }`}
                style={
                  steps.length > 1
                    ? {
                        "--step-left":
                          index === 0
                            ? "0%"
                            : index === steps.length - 1
                              ? "100%"
                              : (() => {
                                  const fraction = index / (steps.length - 1);
                                  return `calc(${fraction * 100}% + ${16 - fraction * 32}px)`;
                                })(),
                        "--step-transform": index === 0 ? "translateX(0)" : index === steps.length - 1 ? "translateX(-100%)" : "translateX(-50%)",
                      }
                    : undefined
                }
              >
                <span className="case-study-journey__hover-circle">
                <motion.span
                  data-state={isStop ? "stop" : passed ? "passed" : "upcoming"}
                  data-pulsing={inView && !reduce && (passed || isStop) ? true : undefined}
                  style={{ "--journey-pulse-delay": `${delay + 0.35}s` }}
                  initial={{ scale: reduce || isStop ? 1 : 0.6, opacity: reduce || isStop ? 1 : 0.4 }}
                  animate={inView ? { scale: 1, opacity: 1 } : undefined}
                  transition={{ duration: 0.35, delay: index <= stopIndex ? delay : 1.5 }}
                  className="case-study-journey__marker relative flex h-8 w-8 -translate-y-[2px] items-center justify-center rounded-full border-[3px] text-[11px] font-bold"
                >
                  {passed ? "✓" : index + 1}
                </motion.span>
                </span>
                {isStop ? (
                  <motion.span
                    initial={reduce ? false : { opacity: 0, y: 4 }}
                    animate={inView ? { opacity: 1, y: 0 } : undefined}
                    transition={{ duration: 0.4, delay: 1.5 }}
                    className="case-study-journey__stop-label mt-[18px] rounded-full px-2 py-0.5 text-[11px] leading-tight font-semibold md:text-[12px]"
                  >
                    {step}
                  </motion.span>
                ) : (
                  <span className={`mt-[18px] px-0.5 text-[11px] leading-tight font-semibold md:px-0 md:text-[12px] ${index > stopIndex ? "text-zinc-500" : "text-zinc-900"}`}>
                    {step}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </VizFrame>
  );
}
