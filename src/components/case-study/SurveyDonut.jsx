import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import Lottie from "lottie-react";
import { DonutChart, DonutChartCenter, DonutChartPlot, useDonutChart } from "../../beui/components/charts/donut-chart";
import "./BitpinParticipants.css";

function SurveyIcon({ animationData, active }) {
  const animation = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (active && !reduce) animation.current?.goToAndPlay(0, true);
    else animation.current?.goToAndStop(0, true);
  }, [active, reduce]);
  return <Lottie lottieRef={animation} animationData={animationData} autoplay={false} loop={false} className="survey-donut__icon" aria-hidden="true" />;
}

function SurveyLegend({ segments, label, selected, setSelected }) {
  const { active, setActive, formatValue } = useDonutChart();
  function select(id) { const next = selected === id ? null : id; setSelected(next); setActive(next); }
  return <ul className="survey-donut__items" aria-label={label}>
    {segments.map(({ id, name, value, color, detail, animation }) => <li key={id}>
      <button type="button" className="survey-donut__item" style={{ "--survey-color": color }} data-active={active === id || undefined} aria-pressed={selected === id}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(id); }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") setActive(selected); }}
        onFocus={() => setActive(id)} onBlur={() => setActive(selected)} onClick={() => select(id)}>
        <SurveyIcon animationData={animation} active={active === id} />
        <span className="survey-donut__copy"><span>{name}</span>{detail && <span className="survey-donut__detail">{detail}</span>}<strong>{formatValue(value)}</strong></span>
      </button>
    </li>)}
  </ul>;
}

function SurveyContent({ segments, label, totalLabel }) {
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
      setActive(step === segments.length ? null : segments[step].id);
      next.current = (step + 1) % (segments.length + 1);
      timer = window.setTimeout(advance, 5000);
    };
    timer = window.setTimeout(advance, delay);
    return () => window.clearTimeout(timer);
  }, [inView, pageVisible, reduce, hovering, focused, selected, segments, setActive]);

  return <div ref={ref} className="survey-donut__layout"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") { interacted.current = true; setHovering(true); setActive(null); } }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") { setHovering(false); if (!focused) { setSelected(null); setActive(null); } } }}
        onPointerDown={(event) => { interacted.current = true; if (event.pointerType !== "mouse") setHovering(true); }}
        onPointerUp={(event) => { if (event.pointerType !== "mouse") setHovering(false); }}
        onPointerCancel={(event) => { if (event.pointerType !== "mouse") setHovering(false); }}
        onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) { interacted.current = true; setFocused(true); } }}
        onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
        <DonutChartPlot className="survey-donut__plot" focusEffect><DonutChartCenter softTransition totalLabel={totalLabel} formatCaption={(segment) => segment.short} /></DonutChartPlot>
        <SurveyLegend segments={segments} label={label} selected={selected} setSelected={setSelected} />
      </div>
}

export default function SurveyDonut({ segments, label, legendLabel = label, totalLabel, formatValue }) {
  return <DonutChart segments={segments} thickness={7.5} label={label} className="survey-donut" formatValue={formatValue}>
    <SurveyContent segments={segments} label={legendLabel} totalLabel={totalLabel} />
  </DonutChart>;
}
