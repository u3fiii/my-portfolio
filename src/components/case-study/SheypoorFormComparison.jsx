import { Check, X } from "@phosphor-icons/react";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { SheypoorForm } from "../mockups/sheypoor.jsx";
import { useInViewOnce } from "./viz.jsx";

/** Label above, phone, then a small status pill. */
function Column({ label, status, phone }) {
  const shipped = status === "shipped";
  const badgeColors = shipped
    ? "bg-[var(--sp-blue-tint)] text-[var(--sp-blue-ink)]"
    : "bg-[var(--sp-red-tint)] text-[var(--sp-red-ink)]";
  return (
    <div className="flex w-[210px] flex-col items-start">
      <p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">{label}</p>
      {phone}
      <span
        className={`mt-5 inline-flex items-center gap-1.5 self-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeColors}`}
      >
        {shipped ? <Check size={12} weight="bold" /> : <X size={12} weight="bold" />}
        {shipped ? "Shipped" : "Tested & dropped"}
      </span>
    </div>
  );
}

export default function SheypoorFormComparison() {
  const [ref, inView] = useInViewOnce(0.2);
  return (
    <figure ref={ref} className="case-study__ui case-study-block case-study-phones">
      <div className="case-study-phones__row">
        <Column
          label="Slider concept"
          status="dropped"
          phone={
            <PhoneFrame width={210} label="Sheypoor listing form with price range slider concept">
              <SheypoorForm variant="slider" play={inView} />
            </PhoneFrame>
          }
        />
        <Column
          label="Final design"
          status="shipped"
          phone={
            <PhoneFrame width={210} label="Sheypoor listing form final design with pre-filled fair price">
              <SheypoorForm variant="suggestion" play={inView} />
            </PhoneFrame>
          }
        />
      </div>
    </figure>
  );
}
