import { useEffect, useRef, useState } from "react";
import LottieIcon, { prefersReducedMotion } from "../ui/LottieIcon.jsx";

function IconlyBuildingOffice({ active }) {
  return (
    <svg
      className={`cs-company-icon${active ? " cs-company-icon--active" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M3 19.4291H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <g className="cs-company-icon__windows">
        <path d="M8.26758 12.0776V12.0876M8.26758 8.75488V8.76488M16.0479 16.1416V16.1516M16.0479 13.1855V13.1955" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path className="cs-company-icon__tower" d="M19.8247 19.4292V10.5109C19.8247 9.61869 19.0512 8.92398 18.1638 9.01836L12.2695 9.64982" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.26758 19.4291V16.2271" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path className="cs-company-icon__main" d="M12.2596 19.4296V6.57561C12.2596 5.80502 11.6768 5.15994 10.9101 5.08307L5.9275 4.5781C5.04307 4.48859 4.27539 5.18231 4.27539 6.07064V19.4296M12.2701 8.84037V19.4292" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ICONLY_FACT_ICONS = {
  focus: function IconlyTarget() {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <g className="cs-fact-icon__target">
          <path d="M18.8873 7.22974C17.3166 5.07974 14.7648 3.67773 11.8951 3.67773C7.1195 3.67773 3.24902 7.54773 3.24902 12.3237C3.24902 15.6681 5.15412 18.5755 7.94029 20.0129" />
          <path d="M11.8955 20.9725C16.6721 20.9725 20.5426 17.0935 20.5426 12.3265C20.5426 11.8125 20.4953 11.3075 20.4017 10.8125" />
          <path d="M15.6718 9.57654C14.8397 8.39954 13.4563 7.64258 11.8949 7.64258C10.473 7.64258 9.19583 8.27848 8.33582 9.283" />
          <path d="M16.3445 13.7632C15.7459 15.6422 13.9798 17.0062 11.8949 17.0062C9.31532 17.0062 7.21191 14.9032 7.21191 12.3242" />
        </g>
        <path className="cs-fact-icon__accent" d="M11.8994 12.3208L21.2501 5.50586" />
      </svg>
    );
  },
  platform: function IconlyIPhone() {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 17.25h.01" />
        <path d="M8.5 21h7c1.38 0 2.5-1.12 2.5-2.5v-13C18 4.12 16.88 3 15.5 3h-7C7.12 3 6 4.12 6 5.5v13C6 19.88 7.12 21 8.5 21Z" />
        <path className="cs-fact-icon__scan" d="M8.8 7.4h6.4" />
      </svg>
    );
  },
  stack: function IconlyCode() {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M8.18183 5H5V18.9989H8.18183" />
        <path d="M15.8184 5H19.0002V18.9989H15.8184" />
      </svg>
    );
  },
  surfaces: function IconlyLayers() {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
      </svg>
    );
  },
  status: function IconlyFlag() {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 21V4m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0" />
      </svg>
    );
  },
};

const ANIMATIONS = {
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
  const isCompany = label.toLowerCase() === "company";
  const IconlyFact = ICONLY_FACT_ICONS[label.toLowerCase()];
  const loadAnimation = ANIMATIONS[label.toLowerCase()];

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
        ) : isCompany ? (
          <IconlyBuildingOffice active={active} />
        ) : IconlyFact ? (
          <IconlyFact />
        ) : (
          <Icon size={18} weight="duotone" />
        )}
      </span>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
