import { useCallback, useEffect, useRef, useState } from "react";
import { ResponsiveFunnel } from "@nivo/funnel";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { playUiSound } from "../../lib/uiSounds.js";
import { VizFrame } from "./viz.jsx";

const colors = ["#f4cd42", "#f2b63d", "#ef963f", "#eb754b", "#e85b55"];
const stageNotes = [
  "The funnel starts with everyone who added an item to their cart.",
  "Some buyers added an item and stopped before opening the cart.",
  "This was the largest drop between consecutive steps.",
  "Some buyers entered an address and stopped before clicking purchase.",
  "This is the share of the starting group that completed payment.",
];

const stageChips = [
  ["Cart visibility", "Add-to-cart feedback", "Direct link to cart"],
  ["Simpler address entry", "Pin location first", "Single address form"],
  ["Delivery estimates", "Cart grouped by shipment"],
  ["Payment errors", "Payment gateway feedback"],
  ["Order confirmation", "Next steps after payment"],
];

export default function PindoPurchaseFunnel({ stages, kicker, title, stageControls = false,
  notes = stageNotes, chips = stageChips, chartLabel = "Checkout funnel",
  overview = "From add to cart to payment", period = "Before redesign",
  description = "share of buyers who added an item" }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const insightRef = useRef(null);
  const hoverTimer = useRef(null);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  const [insightSize, setInsightSize] = useState({ height: null, shrinking: false });
  useEffect(() => {
    const element = insightRef.current;
    if (!element) return undefined;
    const updateSize = () => {
      const height = element.offsetHeight;
      setInsightSize((previous) => previous.height === height ? previous : { height, shrinking: previous.height !== null && height < previous.height });
    };
    const observer = new ResizeObserver(updateSize);
    observer.observe(element);
    updateSize();
    return () => observer.disconnect();
  }, []);
  const active = hovered ?? selected;
  const data = stages.map(({ label, before }, index) => ({ id: String(index), label, value: before }));

  const FunnelLayer = useCallback(({ parts, areaGenerator, borderGenerator }) => <g>
    {parts.map((part, index) => <g key={part.data.id} className="pindo-flow-funnel__shape" data-stage-index={index} data-dimmed={active !== null && active !== index || undefined}>
      <path d={borderGenerator(part.borderPoints)} fill="none" stroke={colors[index]} strokeWidth="14" opacity=".15" strokeLinejoin="round" />
      <path d={borderGenerator(part.borderPoints)} fill="none" stroke={colors[index]} strokeWidth="6" opacity=".25" strokeLinejoin="round" />
      <path d={areaGenerator(part.areaPoints)} fill={colors[index]} />
      <motion.g style={{ transformBox: "fill-box", transformOrigin: "center" }}
        animate={{ scale: active === index ? 1.08 : 1 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 20 }}>
        <rect x={part.x - 28} y={part.y - 10} width="56" height="20" rx="10" fill="#181819" />
        <text x={part.x} y={part.y + 4} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="600" fontFamily="inherit">{part.data.value}%</text>
      </motion.g>
      <AnimatePresence>{active === index && <motion.text key={`label-${part.data.id}`}
        x={part.x} y={index < 2 ? part.y + 25 : part.y + part.height / 2 + 24}
        textAnchor="middle" fill={index < 2 ? "#241b08" : "var(--pindo-funnel-label-color, #fff)"} fontSize="10" fontWeight="600" fontFamily="inherit" pointerEvents="none"
        initial={reduce ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : 3 }}
        transition={reduce ? { duration: 0 } : { duration: .32, delay: .06, ease: [0.22, 1, 0.36, 1] }}>
        {part.data.label}
      </motion.text>}</AnimatePresence>
    </g>)}
  </g>, [active, reduce]);

  return <VizFrame kicker={kicker} title={title} className="pindo-funnel">
    <div className="pindo-flow-funnel" onPointerLeave={(event) => { if (event.pointerType === "mouse") { clearTimeout(hoverTimer.current); setHovered(null); } }}>
      <div className="pindo-flow-funnel__head"><div><span>{chartLabel}</span><strong className="pindo-flow-funnel__animated-title">{reduce ? (active === null ? overview : stages[active].label) : <AnimatePresence initial={false} mode="popLayout"><motion.span key={active ?? "overview"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: .3, ease: [0.22, 1, 0.36, 1] }}>{active === null ? overview : stages[active].label}</motion.span></AnimatePresence>}</strong></div><span className="pindo-flow-funnel__period">{period}</span></div>
      <div className="pindo-flow-funnel__chart" role="img" aria-label={`${chartLabel}, ${description}: ${stages.map(({ label, before }) => `${label} ${before}%`).join(", ")}.`}
        onPointerMove={(event) => {
          if (event.pointerType === "touch") return;
          const stage = event.target.closest?.("[data-stage-index]");
          if (!stage) { clearTimeout(hoverTimer.current); return; }
          const index = Number(stage.dataset.stageIndex);
          clearTimeout(hoverTimer.current);
          if (hovered !== null && index !== hovered && event.movementY > 0) {
            hoverTimer.current = setTimeout(() => setHovered(index), 300);
          } else {
            setHovered(index);
          }
        }}
        onPointerLeave={() => clearTimeout(hoverTimer.current)}
        onClick={event => {
          const index = event.target.closest("[data-stage-index]")?.dataset.stageIndex;
          if (index == null) return;
          playUiSound("tick");
          setSelected(value => value === Number(index) ? null : Number(index));
        }}>
        <ResponsiveFunnel data={data} direction="horizontal" margin={{ top: 14, right: 10, bottom: 14, left: 10 }}
          interpolation="linear" shapeBlending={0} spacing={0} colors={colors} borderWidth={0}
          enableLabel={false} layers={[FunnelLayer]} isInteractive={false} animate={!reduce} />
      </div>
      {stageControls && <div className="funnel-stage-controls" role="group" aria-label={chartLabel}
        onPointerEnter={() => { clearTimeout(hoverTimer.current); setHovered(null); }}>
        {stages.map(({ label }, i) => <button key={label} type="button" aria-pressed={i === active}
          onClick={() => { setHovered(null); setSelected(selected === i ? null : i); }}>{label}</button>)}
      </div>}
      <motion.div className="pindo-flow-funnel__insight" aria-live="polite" initial={false}
        animate={{ height: insightSize.height ?? "auto" }} transition={reduce ? { duration: 0 } : { duration: insightSize.shrinking ? 1.05 : .7, ease: [0.33, 1, 0.68, 1] }}>
        <div ref={insightRef} className="pindo-flow-funnel__insight-measure">
        <AnimatePresence mode="wait" initial={false}>
          {active === null ? <motion.div key="hint" className="pindo-flow-funnel__insight-content" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .18 }}><span>{stageControls ? "Select a step to see which offers remain." : "Hover over a stage to explore questions worth investigating."}</span></motion.div> :
            <motion.div key={active} className="pindo-flow-funnel__insight-content" initial={reduce ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -3 }} transition={{ duration: reduce ? 0 : .2 }}>
              <span>{notes[active]}</span>
              <div className="pindo-flow-funnel__questions" aria-label={stageControls ? "Remaining offers" : "Hypotheses and design ideas"}>
                {chips[active].map((chip, index) => <motion.span key={chip} className="pindo-flow-funnel__question"
                  initial={reduce ? false : { opacity: 0, y: 7, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: reduce ? 0 : .34, delay: reduce ? 0 : .08 + index * .06, ease: [0.22, 1, 0.36, 1] }}>{chip}</motion.span>)}
              </div>
            </motion.div>}
        </AnimatePresence>
        </div>
      </motion.div>
    </div>
  </VizFrame>;
}
