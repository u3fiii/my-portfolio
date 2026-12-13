import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import Lottie from "lottie-react";
import { DonutChart, DonutChartCenter, DonutChartPlot, useDonutChart } from "../../beui/components/charts/donut-chart";
import { VizFrame } from "./viz.jsx";
import "./BitpinParticipants.css";
import deliveryAnimation from "../../assets/lottie/iconly/survey-delivery.json";
import platformAnimation from "../../assets/lottie/iconly/shield-done.json";
import sellerAnimation from "../../assets/lottie/iconly/survey-seller.json";
import qualityAnimation from "../../assets/lottie/iconly/survey-quality.json";
import priceAnimation from "../../assets/lottie/iconly/survey-price.json";
import otherAnimation from "../../assets/lottie/iconly/survey-other.json";

const animations = { shipping: deliveryAnimation, platform: platformAnimation, seller: sellerAnimation, quality: qualityAnimation, price: priceAnimation, other: otherAnimation };

function SurveyIcon({ id, active }) {
  const animation = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (active && !reduce) animation.current?.goToAndPlay(0, true);
    else animation.current?.goToAndStop(0, true);
  }, [active, reduce]);
  return <Lottie lottieRef={animation} animationData={animations[id]} autoplay={false} loop={false} className="pindo-survey__icon" aria-hidden="true" />;
}

// Illustrative placeholders; replace with the verified survey results.
const reasons = [
  { id: "shipping", name: "Unclear delivery time or method", value: 28, color: "#f2b83f", short: "Delivery" },
  { id: "platform", name: "Trust in the platform", value: 20, color: "#a989eb", short: "Platform trust" },
  { id: "seller", name: "Trust in the seller", value: 17, color: "#f0806b", short: "Seller trust" },
  { id: "quality", name: "Uncertain product quality", value: 15, color: "#57bca1", short: "Product quality" },
  { id: "price", name: "Price or overall cost", value: 12, color: "#70a4ec", short: "Price" },
  { id: "other", name: "Other reasons", value: 8, color: "#e17fad", short: "Other" },
];

function SurveyLegend({ selected, setSelected }) {
  const { active, setActive } = useDonutChart();
  function select(id) { const next = selected === id ? null : id; setSelected(next); setActive(next); }
  return <ul className="pindo-survey__items" aria-label="Reasons for leaving a cart">
    {reasons.map(({ id, name, value, color }) => <li key={id}>
      <button type="button" className="pindo-survey__item" style={{ "--survey-color": color }} data-active={active === id || undefined} aria-pressed={selected === id}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(id); }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") setActive(selected); }}
        onFocus={() => setActive(id)} onBlur={() => setActive(selected)} onClick={() => select(id)}>
        <SurveyIcon id={id} active={active === id} />
        <span className="pindo-survey__copy"><span>{name}</span><strong>{value}%</strong></span>
      </button>
    </li>)}
  </ul>;
}

function SurveyContent() {
  const { setActive } = useDonutChart();
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState(null);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const next = useRef(0);
  const interacted = useRef(false);

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!inView || !pageVisible || reduce || hovering || focused || selected) return undefined;
    const delay = interacted.current ? 4000 : 5000;
    let timer;
    const advance = () => {
      const step = next.current;
      setActive(step === reasons.length ? null : reasons[step].id);
      next.current = (step + 1) % (reasons.length + 1);
      timer = window.setTimeout(advance, 5000);
    };
    timer = window.setTimeout(advance, delay);
    return () => window.clearTimeout(timer);
  }, [inView, pageVisible, reduce, hovering, focused, selected, setActive]);

  return <div ref={ref} className="pindo-survey__layout"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") { interacted.current = true; setHovering(true); setActive(null); } }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") { setHovering(false); if (!focused) { setSelected(null); setActive(null); } } }}
        onPointerDown={(event) => { interacted.current = true; if (event.pointerType !== "mouse") setHovering(true); }}
        onPointerUp={(event) => { if (event.pointerType !== "mouse") setHovering(false); }}
        onPointerCancel={(event) => { if (event.pointerType !== "mouse") setHovering(false); }}
        onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) { interacted.current = true; setFocused(true); } }}
        onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
        <DonutChartPlot className="pindo-survey__plot" focusEffect><DonutChartCenter softTransition totalLabel="All responses" formatCaption={(segment) => segment.short} /></DonutChartPlot>
        <SurveyLegend selected={selected} setSelected={setSelected} />
      </div>
}

export default function PindoCartSurvey() {
  return <VizFrame kicker="Cart abandonment survey" title="Why did buyers leave items in their carts?" caption="The responses cover delivery expectations, trust, product quality and price. Drag the ring to change its rotation.">
    <DonutChart segments={reasons} thickness={7.5} label="Reasons for not completing a purchase" className="bitpin-participants pindo-cart-survey" formatValue={(value) => `${value}%`}>
      <SurveyContent />
    </DonutChart>
  </VizFrame>;
}
