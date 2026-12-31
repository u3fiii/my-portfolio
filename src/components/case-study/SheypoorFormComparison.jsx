import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import PhoneFrame, { PhoneDragScrollContext, PhoneResetContext } from "../mockups/PhoneFrame.jsx";
import { createListingDraft, demoEstimate, SheypoorFeed } from "../mockups/sheypoor.jsx";

export default function SheypoorFormComparison() {
  const [draft, setDraft] = useState(createListingDraft);
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const visible = useInView(ref, { amount: .55 });
  const [after, setAfter] = useState(Boolean(reduce));
  const [manual, setManual] = useState(false);
  const [revision, setRevision] = useState(0);
  const [page, setPage] = useState("post");

  useEffect(() => {
    if (!visible || manual || reduce || after) return;
    const timer = setTimeout(() => setAfter(true), 1700);
    return () => clearTimeout(timer);
  }, [visible, manual, reduce, after]);

  function choose(next) {
    setManual(true);
    setAfter(next);
    setPage("post");
  }

  function reset() {
    setPage("post");
    setDraft(createListingDraft());
    setAfter(Boolean(reduce));
    setManual(false);
    setRevision(n => n + 1);
  }

  return (
    <figure ref={ref} className="case-study__ui case-study-block sp-comparison" aria-label="Listing form redesign">
      <div className="sp-comparison-inner">
        <div className="sp-compare-copy">
          <div className="sp-compare-switch" data-after={after} role="group" aria-label="Form order">
            <button type="button" aria-pressed={!after} onClick={() => choose(false)}>Before</button>
            <button type="button" aria-pressed={after} onClick={() => choose(true)}>After</button>
          </div>
          <div className="sp-compare-note" aria-live="polite">
            <h3>{after ? "Car details first" : "Price first"}</h3>
            <p>{after
              ? "With the model, year, mileage and body condition in place, we could suggest a price the seller could edit."
              : "Sellers had to name a price right after adding photos. Sheypoor didn’t yet know which cars to compare."}</p>
          </div>
          <ol className="sp-order-map" data-after={after} aria-label="Order of fields">
            {(after ? ["Photos", "Car details", "Asking price"] : ["Photos", "Asking price", "Car details"]).map((label, index) => (
              <motion.li layout={reduce ? false : "position"} transition={{ duration: .6, ease: [.42,0,.16,1] }} key={label} data-price={label === "Asking price"}>
                <span>0{index + 1}</span>{label}
                <small>{label === "Photos" ? "Gallery" : label === "Car details" ? "4 inputs" : after ? "Prefilled" : "Manual"}</small>
              </motion.li>
            ))}
          </ol>
          <p className="sp-compare-foot">{after
            ? <>Sample estimate <strong>{demoEstimate(draft) / 1e6}M toman</strong></>
            : <>Details available at pricing <strong>0 of 4</strong></>}</p>
        </div>
        <div className="sp-compare-phone" onFocusCapture={() => setManual(true)} onPointerDownCapture={() => setManual(true)}>
          <PhoneDragScrollContext.Provider value={true}>
            <PhoneResetContext.Provider value={reset}>
              <PhoneFrame label="Listing form" width={272} expandable interactive>
                <div dir="rtl" lang="fa" className="h-full">
                  <SheypoorFeed key={revision} initialPage="post" firstTest={!after}
                    comparison={{ page, setPage }} listing={draft} onChangeListing={setDraft} tags={["fair", "high", "veryHigh"]} />
                </div>
              </PhoneFrame>
            </PhoneResetContext.Provider>
          </PhoneDragScrollContext.Provider>
        </div>
      </div>
    </figure>
  );
}
