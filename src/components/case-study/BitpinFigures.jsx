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
  WalletSuccessScreen,
} from "../mockups/bitpin.jsx";
import PhoneSequence, { useMobilePhoneLayout } from "./PhoneSequence.jsx";
import { useInViewOnce } from "./viz.jsx";


function Column({ label, phone, tone, width, className = "" }) {
  return (
    <div className={`flex flex-col items-start ${className}`} style={width ? { width } : undefined}>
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

function Tray({ frameRef, children, series = false, threeStep = false, title }) {
  return (
    <figure ref={frameRef} className="case-study-block case-study__ui case-study-phones">
      {title ? <p className="case-study-phones__title">{title}</p> : null}
      <div className={`case-study-phones__row case-study-phones__row--labeled${series ? " case-study-phones__row--series" : ""}${threeStep ? " case-study-phones__row--three-step" : ""}`}>{children}</div>
    </figure>
  );
}

/** The familiar pre-shutdown route, played as one sequence across three screens. */
const GATEWAY_FLOW_TIMES = [
  0, 480, 1050,                             // Open the menu and choose Bitcoin.
  1550, 1750, 1950, 2150, 2350, 2550, 3000, // Enter the amount and tap Pay.
  3420, 3960, 4380, 4800, 5280, 5980,       // Fill the gateway form and submit.
  6750,                                     // Show payment confirmation.
];
const GATEWAY_FLOW_LENGTH = 11500;

export function BitpinGatewayFigure() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduce = useReducedMotion();
  const mobile = useMobilePhoneLayout();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (reduce) {
      setStage(16);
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

  const gatewayActive = stage >= 10 && stage < 16;
  const walletActive = stage >= 16;
  const title = "From purchase to payment confirmation";
  if (mobile) {
    return (
      <Tray frameRef={ref} title={title}>
        <PhoneSequence activeStep={reduce ? undefined : walletActive ? 2 : gatewayActive ? 1 : 0} steps={[
          { label: "Easy buy", screen: <EasyBuyScreen flowStage={reduce ? undefined : stage} /> },
          { label: "Shaparak gateway", screen: <GatewayScreen flowStage={reduce ? undefined : stage} /> },
          { label: "Wallet confirmation", screen: <WalletSuccessScreen flowStage={reduce ? undefined : stage} /> },
        ]} />
      </Tray>
    );
  }
  return (
    <Tray frameRef={ref} threeStep title={title}>
      <Column label="Easy buy" phone={
        <motion.div initial={false} animate={{ opacity: reduce || stage < 10 ? 1 : 0.32, filter: reduce || stage < 10 ? "grayscale(0%)" : "grayscale(100%)" }} transition={{ duration: 0.36, ease: "easeOut" }}>
          <PhoneFrame width={210} label="Animated Bitpin easy buy flow"><EasyBuyScreen flowStage={reduce ? undefined : stage} /></PhoneFrame>
        </motion.div>
      } />
      <div className="case-study-phones__connector case-study-phones__arrow" aria-hidden>
        <motion.span
          className="text-2xl leading-none"
          initial={false}
          animate={{ color: gatewayActive ? "#00A86B" : "#D4D4D8", opacity: gatewayActive ? 1 : 0.38, scale: gatewayActive ? 1.1 : 1 }}
          transition={{ duration: 0.32 }}
        >→</motion.span>
      </div>
      <Column label="Shaparak gateway" phone={
        <motion.div
          initial={false}
          animate={{ opacity: reduce || gatewayActive ? 1 : 0.32, filter: reduce || gatewayActive ? "grayscale(0%)" : "grayscale(100%)" }}
          transition={{ duration: 0.38, ease: "easeOut" }}
        >
          <PhoneFrame width={210} label="Animated Shaparak payment page"><GatewayScreen flowStage={reduce ? undefined : stage} /></PhoneFrame>
        </motion.div>
      } />
      <div className="case-study-phones__connector case-study-phones__arrow" aria-hidden>
        <motion.span className="text-2xl leading-none" initial={false} animate={{ color: walletActive ? "#00A86B" : "#D4D4D8", opacity: walletActive ? 1 : 0.38, scale: walletActive ? 1.1 : 1 }} transition={{ duration: 0.32 }}>→</motion.span>
      </div>
      <Column label="Wallet confirmation" phone={
        <motion.div initial={false} animate={{ opacity: walletActive ? 1 : 0.32, filter: walletActive ? "grayscale(0%)" : "grayscale(100%)" }} transition={{ duration: 0.38, ease: "easeOut" }}>
          <PhoneFrame width={210} label="Bitpin wallet with successful payment message" interactive><WalletSuccessScreen flowStage={reduce ? undefined : stage} /></PhoneFrame>
        </motion.div>
      } />
    </Tray>
  );
}

/** The workaround: pick a method, then follow manual transfer instructions. */
export function BitpinWorkaroundFigure() {
  const ref = useRef(null);
  const transferRef = useRef(null);
  const inView = useInView(ref, { amount: 0.2 });
  const transferVisible = useInView(transferRef, { amount: 0.4 });
  const mobile = useMobilePhoneLayout();
  if (mobile) {
    return (
      <Tray frameRef={ref}>
        <PhoneSequence inView={inView} steps={[
          { label: "Easy buy", screen: <EasyBuyScreen /> },
          { label: "Choose a method", screen: <MethodSheetScreen /> },
          { label: "Transfer instructions", screen: <ShebaScreen copyFeedback play={inView} />, duration: 6200 },
        ]} />
      </Tray>
    );
  }
  return (
    <Tray frameRef={ref} threeStep>
      <Column label="Easy buy" phone={<PhoneFrame width={210} label="Bitpin easy buy screen"><EasyBuyScreen /></PhoneFrame>} />
      <Arrow />
      <Column label="Choose a method" phone={<PhoneFrame width={210} label="Deposit method sheet"><MethodSheetScreen play={inView} /></PhoneFrame>} />
      <Arrow />
      <Column label="Transfer instructions" phone={<PhoneFrame width={210} label="SHEBA transfer instructions"><div ref={transferRef} className="h-full"><ShebaScreen copyFeedback play={inView && transferVisible} /></div></PhoneFrame>} />
    </Tray>
  );
}

/** Four explorations made before the study, in a row. */
export function BitpinIterationsFigure() {
  const [ref, inView] = useInViewOnce(0.2);
  const items = [
    { label: "Source card", screen: <SourceCardScreen play={inView} /> },
    { label: "Grouped methods", screen: <MethodSheetScreen variant="grouped" play={inView} /> },
    { label: "Same-bank match", screen: <BankMatchScreen play={inView} /> },
  ];
  return (
    <Tray
      frameRef={ref}
      series
    >
      {items.map(({ label, screen }) => (
      <Column key={label} width={222} label={label} phone={<PhoneFrame radius={16} width={222} label={label}>{screen}</PhoneFrame>} />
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
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.2 });
  const mobile = useMobilePhoneLayout();
  if (mobile) {
    return (
      <Tray frameRef={ref}>
        <PhoneSequence inView={inView} steps={[
          { label: "Deposit status notice", screen: <BridgeSheetScreen />, duration: 4900 },
          { label: "SHEBA transfer details", screen: <BankAppChooserScreen /> },
          { label: "Select a bank app", screen: <BankAppChooserScreen initialOpen />, duration: 4600 },
        ]} />
      </Tray>
    );
  }
  return (
    <Tray frameRef={ref} threeStep>
      <Column label="Deposit status notice" phone={<PhoneFrame width={210} label="Updated deposit status notice"><BridgeSheetScreen version="v2" play={inView} /></PhoneFrame>} />
      <Column className="case-study-bridge__middle" label="SHEBA transfer details" phone={<PhoneFrame width={210} label="SHEBA transfer with bank app action"><BankAppChooserScreen /></PhoneFrame>} />
      <Arrow />
      <Column label="Select a bank app" phone={<PhoneFrame width={210} label="Bank app selection sheet"><BankAppChooserScreen initialOpen play={inView} /></PhoneFrame>} />
    </Tray>
  );
}
