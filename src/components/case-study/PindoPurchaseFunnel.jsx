import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { VizFrame } from "./viz.jsx";

function slicePath(value, nextValue) {
  const top = 100 - value;
  const nextTop = 100 - nextValue;
  return `M0 100 V${top} L100 ${nextTop} V100 Z`;
}

export default function PindoPurchaseFunnel({ stages, notes, kicker, title }) {
  const id = useId();
  const list = useRef(null);
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const [pinned, setPinned] = useState(null);
  const active = hovered ?? focused ?? pinned;

  useEffect(() => {
    if (pinned === null) return;
    function dismiss(event) {
      if (event.type === "keydown" ? event.key !== "Escape" : list.current?.contains(event.target)) return;
      setHovered(null);
      setFocused(null);
      setPinned(null);
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [pinned]);

  return (
    <VizFrame kicker={kicker} title={title} className="pindo-funnel">
      <ol ref={list} className="pindo-funnel__stages" data-inspecting={active !== null}>
        {stages.map(({ label, before }, index) => {
          const previous = stages[index - 1]?.before;
          const next = stages[index + 1]?.before ?? before;
          const selected = index === active;
          const expanded = index === pinned;
          const detailsId = `${id}-${index}`;
          return (
            <li
              key={label}
              className="pindo-funnel__stage"
              data-active={selected}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHovered(index);
              }}
              onPointerLeave={() => setHovered((value) => value === index ? null : value)}
            >
              <button
                type="button"
                className="pindo-funnel__stage-button"
                aria-expanded={expanded}
                aria-controls={detailsId}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) setFocused(index);
                }}
                onBlur={() => setFocused(null)}
                onClick={() => setPinned((value) => value === index ? null : index)}
              >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pindo-funnel__slice">
                  <path d={slicePath(before, next)} />
                </svg>
                <span className="pindo-funnel__info">
                <span className="pindo-funnel__value">{before}%</span>
                <span className="pindo-funnel__label">{label}</span>
                <span className="pindo-funnel__hint" data-visible={selected && !expanded}>More details</span>
              <AnimatePresence>
                {expanded ? (
                  <motion.span
                    id={detailsId}
                    className="pindo-funnel__detail"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
                  >
                    <span className="pindo-funnel__detail-content">
                    <span>{before}% of all carts</span>
                    {previous === undefined ? (
                      <span>All carts start here.</span>
                    ) : (
                      <>
                        <span>{Math.round(before / previous * 100)}% made it from the previous step. The share of all carts fell by {previous - before} percentage points.</span>
                        {notes[index] ? <span>{notes[index]}.</span> : null}
                      </>
                    )}
                    </span>
                  </motion.span>
                ) : null}
              </AnimatePresence>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </VizFrame>
  );
}
