import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { CursorClick, PencilSimple, Tag } from "@phosphor-icons/react";
import { CountUp, useInViewOnce, VizFrame } from "./viz.jsx";
import "./SheypoorResults.css";

const baseline = 23;
const afterLaunch = 41;
const measures = [
  { icon: Tag, title: "Fair prices", value: baseline + "%", note: "of tagged listings fell in the fair price range." },
  { icon: CursorClick, title: "Buyer interest", value: "≈10%", note: "more contact clicks on fair-priced listings. We couldn’t track calls." },
  { icon: PencilSimple, title: "Price edits", value: "6%", note: "of sellers who called to complain lowered their price after the call." },
];

export function FirstTestResults() {
  const [ref, visible] = useInViewOnce();
  return (
    <VizFrame frameRef={ref} kicker="First test · Two days · 20% of users" className="sp-metrics">
      <dl>
        {measures.map(({ icon: Icon, title, value, note }) => (
          <div key={title}>
            <dt><Icon size={18} weight="duotone" />{title}</dt>
            <dd><strong><CountUp value={value} active={visible} /></strong>{note}</dd>
          </div>
        ))}
      </dl>
    </VizFrame>
  );
}

export function PricingOutcome() {
  const [ref, visible] = useInViewOnce();
  const reduce = useReducedMotion();
  const [after, setAfter] = useState(true);
  const share = after ? afterLaunch : baseline;
  return (
    <VizFrame frameRef={ref} className="sp-outcome"
      caption="Each square represents one percentage point of tagged listings. The two periods used different sets of labels.">
      <div className="sp-outcome-body">
        <div>
          <div className="sp-period" role="group" aria-label="Measurement period">
            {["First test", "After launch"].map((name, i) => (
              <button type="button" key={name} onClick={() => setAfter(i === 1)} aria-pressed={after === (i === 1)}>{name}</button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <p className="sp-share">{share}%</p>
            <p className="sp-period-note">{after ? "Fair price · Two weeks after launch" : "Fair price · Two-day test"}</p>
          </div>
          <p className="sp-delta">+{afterLaunch - baseline} percentage points</p>
        </div>
        <div className="sp-grid" aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => (
            <i key={i} data-filled={(visible || reduce) && i < share}
              style={{ transitionDelay: Math.max(0, i - baseline) * 13 + "ms" }} />
          ))}
        </div>
      </div>
    </VizFrame>
  );
}
