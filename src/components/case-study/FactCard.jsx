import { useEffect, useRef, useState } from "react";
import LottieIcon, { prefersReducedMotion } from "../ui/LottieIcon.jsx";

const ANIMATIONS = {
  company: () => import("../../assets/lottie/iconly/company.json"),
  status: () => import("../../assets/lottie/iconly/status.json"),
  surfaces: () => import("../../assets/lottie/iconly/surfaces.json"),
  stack: () => import("../../assets/lottie/iconly/stack.json"),
  platform: () => import("../../assets/lottie/iconly/platform.json"),
  focus: () => import("../../assets/lottie/iconly/target.json"),
  trust: () => import("../../assets/lottie/iconly/shield-done.json"),
  role: () => import("../../assets/lottie/iconly/user.json"),
  team: () => import("../../assets/lottie/iconly/users-group.json"),
  timeline: () => import("../../assets/lottie/iconly/calendar.json"),
  timeframe: () => import("../../assets/lottie/iconly/calendar.json"),
};

export default function FactCard({ label, value, Icon }) {
  const [active, setActive] = useState(false);
  const [animation, setAnimation] = useState(null);
  const animationRef = useRef(null);
  const reduceMotion = prefersReducedMotion();
  const isTrustFocus = label.toLowerCase() === "focus" && value === "Trust in first-time use";
  const loadAnimation = isTrustFocus ? ANIMATIONS.trust : ANIMATIONS[label.toLowerCase()];

  useEffect(() => {
    if (!loadAnimation) return undefined;
    let cancelled = false;
    loadAnimation().then((module) => {
      if (!cancelled) setAnimation(module.default);
    });
    return () => {
      cancelled = true;
    };
  }, [loadAnimation]);

  useEffect(() => {
    if (!active || !animation || reduceMotion) {
      animationRef.current?.goToAndStop(0, true);
      return;
    }

    const frame = requestAnimationFrame(() => animationRef.current?.goToAndPlay(0, true));
    return () => cancelAnimationFrame(frame);
  }, [active, animation, reduceMotion]);

  const start = () => {
    if (reduceMotion) return;
    setActive(true);
  };

  const stop = () => setActive(false);
  const showAnimation = Boolean(animation && loadAnimation);

  return (
    <div
      className="cs-fact-card"
      onMouseEnter={start}
      onMouseLeave={stop}
      onFocusCapture={start}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) stop();
      }}
    >
      <span className="cs-facts__icon cs-facts__icon--bare" aria-hidden>
        {showAnimation ? (
          <LottieIcon
            animationData={animation}
            lottieRef={animationRef}
            className="cs-facts__lottie"
          />
        ) : (
          <Icon size={18} weight="duotone" />
        )}
      </span>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
