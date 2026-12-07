/** Bitpin deposit flow figures: screens rebuilt in code, paired to tell the flow. */
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import {
  BankMatchScreen,
  BankAppChooserScreen,
  BridgeSheetScreen,
  EasyBuyScreen,
  GatewayScreen,
  MethodSheetScreen,
  ShebaScreen,
  SourceCardScreen,
} from "../mockups/bitpin.jsx";
import { useInViewOnce } from "./viz.jsx";


function Column({ label, phone, tone, width }) {
  return (
    <div className="flex flex-col items-start" style={width ? { width } : undefined}>
      {label ? (
        <p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em]" style={{ color: tone ?? "var(--color-zinc-400)" }}>
          {label}
        </p>
      ) : null}
      {phone}
    </div>
  );
}

function Arrow() {
  return (
    <span aria-hidden className="case-study-phones__connector case-study-phones__arrow text-xl text-zinc-400">
      →
    </span>
  );
}

function Tray({ frameRef, children, series = false, threeStep = false }) {
  return (
    <figure ref={frameRef} className="case-study-block case-study__ui case-study-phones">
      <div className={`case-study-phones__row case-study-phones__row--labeled${series ? " case-study-phones__row--series" : ""}${threeStep ? " case-study-phones__row--three-step" : ""}`}>{children}</div>
    </figure>
  );
}

/** The familiar pre-shutdown route, played as one sequence across both phones. */
const GATEWAY_FLOW_TIMES = [0, 850, 1120, 1390, 1660, 1930, 2200, 2800, 3200, 3700, 4150, 4600, 5050, 5650, 6400, 7100];
const GATEWAY_FLOW_LENGTH = 9000;

export function BitpinGatewayFigure() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduce = useReducedMotion();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (reduce) {
      setStage(15);
      return;
    }
    if (!inView) {
      setStage(0);
      return;
    }

    const timers = new Set();
    const later = (callback, delay) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        callback();
      }, delay);
      timers.add(id);
    };
    const play = () => {
      setStage(0);
      GATEWAY_FLOW_TIMES.forEach((time, nextStage) => {
        if (nextStage > 0) later(() => setStage(nextStage), time);
      });
      later(play, GATEWAY_FLOW_LENGTH);
    };
    play();
    return () => timers.forEach(window.clearTimeout);
  }, [inView, reduce]);

  const gatewayActive = stage >= 8;
  return (
    <Tray frameRef={ref}>
      <Column label="Easy buy" phone={<PhoneFrame width={210} label="Animated Bitpin easy buy flow"><EasyBuyScreen flowStage={stage} /></PhoneFrame>} />
      <div className="case-study-phones__connector case-study-phones__arrow" aria-hidden>
        <motion.span
          className="text-2xl leading-none"
          initial={false}
          animate={{ color: gatewayActive ? "#00A86B" : "#D4D4D8", opacity: gatewayActive ? 1 : 0.55, scale: gatewayActive && stage < 15 ? 1.14 : 1 }}
          transition={{ duration: 0.45 }}
        >{stage >= 15 ? "←" : "→"}</motion.span>
      </div>
      <Column label="Shaparak gateway" phone={
        <motion.div
          initial={false}
          animate={{ opacity: gatewayActive ? 1 : 0.32, filter: gatewayActive ? "grayscale(0%)" : "grayscale(100%)" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <PhoneFrame width={210} label="Animated Shaparak payment page"><GatewayScreen flowStage={stage} /></PhoneFrame>
        </motion.div>
      } />
    </Tray>
  );
}

/** The workaround: pick a method, then follow manual transfer instructions. */
export function BitpinWorkaroundFigure() {
  const [ref, inView] = useInViewOnce(0.2);
  return (
    <Tray frameRef={ref} threeStep>
      <Column label="Easy buy" phone={<PhoneFrame width={210} label="Bitpin easy buy screen"><EasyBuyScreen /></PhoneFrame>} />
      <Arrow />
      <Column label="Choose a method" phone={<PhoneFrame width={210} label="Deposit method sheet"><MethodSheetScreen play={inView} /></PhoneFrame>} />
      <Arrow />
      <Column label="Transfer instructions" phone={<PhoneFrame width={210} label="SHEBA transfer instructions"><ShebaScreen /></PhoneFrame>} />
    </Tray>
  );
}

/** Four explorations made before the study, in a row. */
export function BitpinIterationsFigure() {
  const [ref, inView] = useInViewOnce(0.2);
  const items = [
    { label: "Source card", screen: <SourceCardScreen play={inView} /> },
    { label: "Grouped methods", screen: <MethodSheetScreen variant="grouped" play={inView} /> },
    { label: "Granular methods", screen: <MethodSheetScreen play={inView} /> },
    { label: "Same-bank match", screen: <BankMatchScreen play={inView} /> },
  ];
  return (
    <Tray
      frameRef={ref}
      series
    >
      {items.map(({ label, screen }) => (
      <Column key={label} width={188} label={label} phone={<PhoneFrame radius={16} width={188} label={label}>{screen}</PhoneFrame>} />
      ))}
    </Tray>
  );
}

/** What first-time users expected next to what they got. */
export function BitpinExpectationFigure() {
  return (
    <Tray>
      <Column label="What they expected" tone="#1A9E5C" phone={<PhoneFrame width={210} label="Expected: Shaparak payment gateway"><GatewayScreen /></PhoneFrame>} />
      <span aria-hidden className="case-study-phones__connector text-[13px] font-medium text-zinc-400">vs</span>
      <Column label="What they got" tone="#D0425E" phone={<PhoneFrame width={210} label="Got: manual SHEBA transfer details"><ShebaScreen /></PhoneFrame>} />
    </Tray>
  );
}

/** The bottom sheet before and after the revision. */
export function BitpinBridgeFigure() {
  const [ref, inView] = useInViewOnce(0.2);
  return (
    <figure ref={ref} className="case-study-block case-study__ui grid gap-7 lg:grid-cols-[minmax(0,1fr)_210px]">
      <div className="case-study-phones">
        <div className="case-study-phones__row case-study-phones__row--labeled">
          <Column label="First version" phone={<PhoneFrame width={210} label="Bottom sheet, first version"><BridgeSheetScreen version="v1" play={inView} /></PhoneFrame>} />
          <Arrow />
          <Column label="Revision" tone="#00A86B" phone={<PhoneFrame width={210} label="Bottom sheet, revised"><BridgeSheetScreen version="v2" play={inView} /></PhoneFrame>} />
        </div>
      </div>
      <Column label="Solution" tone="#00A86B" phone={<PhoneFrame width={210} label="Choose an installed banking app"><BankAppChooserScreen play={inView} /></PhoneFrame>} />
    </figure>
  );
}
