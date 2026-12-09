import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import PhoneFrame from "../mockups/PhoneFrame.jsx";

const mobileQuery = "(max-width: 767px)";
const subscribe = (notify) => {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};

export function useMobilePhoneLayout() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(mobileQuery).matches, () => false);
}

export default function PhoneSequence({ steps, inView, activeStep, radius = 23, replayDelayKey = 0, pauseAuto = false, stepRequest, highlightActiveLabel = false, expandable = false }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const controlled = activeStep !== undefined;
  const index = activeStep ?? step;
  const { label, screen, duration = 3400 } = steps[index];

  useEffect(() => {
    if (!stepRequest) return;
    setStep(stepRequest.index);
    setPaused(true);
  }, [stepRequest]);

  useEffect(() => {
    if (controlled || paused || pauseAuto || reduce || !inView) return;
    const timer = window.setTimeout(() => setStep((current) => (current + 1) % steps.length), duration);
    return () => window.clearTimeout(timer);
  }, [controlled, paused, pauseAuto, reduce, inView, duration, index, steps.length, replayDelayKey]);

  return (
    <div className="case-study-phone-sequence">
      <p
        key={highlightActiveLabel ? index : undefined}
        className={`case-study-phone-sequence__label${highlightActiveLabel ? " bitpin-figure-label" : ""}`}
        data-active={highlightActiveLabel || undefined}
        data-pulse={highlightActiveLabel && !reduce || undefined}
      >{label}</p>
      <PhoneFrame width={232} radius={radius} expandable={expandable} label={expandable ? label : undefined} interactive={expandable}>
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0, x: reduce ? 0 : 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.23, ease: "easeOut" }}
          >
            {screen}
          </motion.div>
        </AnimatePresence>
      </PhoneFrame>
      <div className="case-study-phone-sequence__steps" aria-label="Flow steps">
        {steps.map(({ label: stepLabel }, i) => controlled ? (
          <span key={stepLabel} className="case-study-phone-sequence__dot" data-active={index === i} aria-hidden="true" />
        ) : (
          <button key={stepLabel} type="button" className="case-study-phone-sequence__dot" data-active={index === i} aria-label={stepLabel} aria-pressed={index === i} onClick={() => { setPaused(true); setStep(i); }} />
        ))}
      </div>
    </div>
  );
}
