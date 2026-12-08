/** Bitpin deposit flow figures: screens rebuilt in code, paired to tell the flow. */
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { bitpinPurchase, bitpinPurchaseLoop, bitpinPurchaseTimeline } from "../mockups/bitpinPurchase.js";
import {
  BankMatchScreen,
  BankAppChooserScreen,
  BridgeSheetScreen,
  EasyBuyScreen,
  GatewayScreen,
  MethodSheetScreen,
  ShebaScreen,
  shebaCopyPreviewInterval,
  SourceCardScreen,
  WalletScreen,
  WalletSuccessScreen,
} from "../mockups/bitpin.jsx";
import PhoneSequence, { useMobilePhoneLayout } from "./PhoneSequence.jsx";
import { useInViewOnce } from "./viz.jsx";


function Column({ label, phone, tone, width, className = "", active, pulse }) {
  return (
    <div className={`flex flex-col items-start ${className}`} style={width ? { width } : undefined}>
      {label ? (
        <p
          className="bitpin-figure-label mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em]"
          style={tone ? { "--bitpin-figure-label-tone": tone } : undefined}
          data-active={active || undefined}
          data-pulse={pulse || undefined}
        >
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

const FOCUS_TRANSITION = { duration: 0.36, ease: [0.22, 1, 0.36, 1] };

function FlowArrow({ active, reduce }) {
  return (
    <span className="case-study-phones__connector case-study-phones__arrow" aria-hidden>
      <motion.span
        className="text-2xl leading-none"
        initial={false}
        animate={{
          color: active ? "#00A86B" : "var(--color-zinc-400)",
          opacity: active ? 1 : 0.55,
          x: active && !reduce ? 3 : 0,
        }}
        transition={reduce ? { duration: 0 } : FOCUS_TRANSITION}
      >→</motion.span>
    </span>
  );
}


/** The familiar pre-shutdown route, played as one sequence across three screens. */
export function BitpinGatewayFigure() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduce = useReducedMotion();
  const mobile = useMobilePhoneLayout();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (reduce) {
      setStage(bitpinPurchase.stages.confirmation);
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
      bitpinPurchaseTimeline.forEach((time, nextStage) => {
        if (nextStage > 0) later(() => setStage(nextStage), time);
      });
      later(play, bitpinPurchaseLoop);
    };
    play();
    return () => timers.forEach(window.clearTimeout);
  }, [inView, reduce]);

  const buyActive = stage < bitpinPurchase.stages.gateway;
  const gatewayActive = stage >= bitpinPurchase.stages.gateway && stage < bitpinPurchase.stages.wallet;
  const walletActive = stage >= bitpinPurchase.stages.wallet;
  const title = "From purchase to payment confirmation";
  if (mobile) {
    return (
      <Tray frameRef={ref} title={title}>
        <PhoneSequence highlightActiveLabel activeStep={reduce ? undefined : walletActive ? 2 : gatewayActive ? 1 : 0} steps={[
          { label: "Easy buy", screen: <EasyBuyScreen purchaseExample flowStage={reduce ? undefined : stage} /> },
          { label: "Shaparak gateway", screen: <GatewayScreen purchaseExample flowStage={reduce ? undefined : stage} /> },
          { label: "Wallet confirmation", screen: <WalletSuccessScreen flowStage={reduce ? undefined : stage} /> },
        ]} />
      </Tray>
    );
  }
  return (
    <Tray frameRef={ref} threeStep title={title}>
      <Column label="Easy buy" active={reduce || buyActive} pulse={inView && !reduce && buyActive} phone={
        <motion.div initial={false} animate={{ opacity: reduce || buyActive ? 1 : 0.32, filter: reduce || buyActive ? "grayscale(0%)" : "grayscale(100%)" }} transition={reduce ? { duration: 0 } : FOCUS_TRANSITION}>
          <PhoneFrame width={210} label="Animated Bitpin easy buy flow"><EasyBuyScreen purchaseExample flowStage={reduce ? undefined : stage} /></PhoneFrame>
        </motion.div>
      } />
      <FlowArrow active={gatewayActive} reduce={reduce} />
      <Column label="Shaparak gateway" active={reduce || gatewayActive} pulse={inView && !reduce && gatewayActive} phone={
        <motion.div
          initial={false}
          animate={{ opacity: reduce || gatewayActive ? 1 : 0.32, filter: reduce || gatewayActive ? "grayscale(0%)" : "grayscale(100%)" }}
          transition={reduce ? { duration: 0 } : FOCUS_TRANSITION}
        >
          <PhoneFrame width={210} label="Animated Shaparak payment page"><GatewayScreen purchaseExample flowStage={reduce ? undefined : stage} /></PhoneFrame>
        </motion.div>
      } />
      <FlowArrow active={walletActive} reduce={reduce} />
      <Column label="Wallet confirmation" active={walletActive} pulse={inView && !reduce && walletActive} phone={
        <motion.div initial={false} animate={{ opacity: walletActive ? 1 : 0.32, filter: walletActive ? "grayscale(0%)" : "grayscale(100%)" }} transition={reduce ? { duration: 0 } : FOCUS_TRANSITION}>
          <PhoneFrame width={210} label="Bitpin wallet with successful payment message"><WalletSuccessScreen flowStage={reduce ? undefined : stage} /></PhoneFrame>
        </motion.div>
      } />
    </Tray>
  );
}

/** The workaround: pick a method, then follow manual transfer instructions. */
export function BitpinWorkaroundFigure() {
  const ref = useRef(null);
  const transferRef = useRef(null);
  const reopenTimer = useRef(null);
  const methodSelectTimer = useRef(null);
  const [replayDelayKey, setReplayDelayKey] = useState(0);
  const [mobileEditing, setMobileEditing] = useState(false);
  const [stepRequest, setStepRequest] = useState(null);
  const [methodOpen, setMethodOpen] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [transferRevealKey, setTransferRevealKey] = useState(0);
  const transferLabel = selectedMethod?.screenLabel ?? "Transfer instructions";
  const inView = useInView(ref, { amount: 0.2 });
  const transferVisible = useInView(transferRef, { amount: 0.4 });
  const mobile = useMobilePhoneLayout();
  const reduce = useReducedMotion();
  useEffect(() => () => {
    window.clearTimeout(reopenTimer.current);
    window.clearTimeout(methodSelectTimer.current);
  }, []);

  function openMethodSheet() {
    if (mobile) {
      setStepRequest({ index: 1 });
      return;
    }
    if (!methodOpen || reduce) {
      window.clearTimeout(reopenTimer.current);
      setMethodOpen(true);
      return;
    }
    setMethodOpen(false);
    reopenTimer.current = window.setTimeout(() => setMethodOpen(true), 265);
  }

  function chooseMethod(method) {
    setSelectedMethod(method);
    setTransferRevealKey((key) => key + 1);
    if (!mobile) return;
    setMobileEditing(true);
    window.clearTimeout(methodSelectTimer.current);
    methodSelectTimer.current = window.setTimeout(() => setStepRequest({ index: 2 }), reduce ? 0 : 185);
  }

  if (mobile) {
    return (
      <Tray frameRef={ref}>
        <PhoneSequence inView={inView} pauseAuto={mobileEditing} stepRequest={stepRequest} replayDelayKey={replayDelayKey} steps={[
          {
            label: "Wallet",
            screen: <WalletScreen onDeposit={openMethodSheet} />,
            duration: 4600,
          },
          { label: "Choose a method", screen: <MethodSheetScreen onMethodSelect={chooseMethod} selectedMethod={selectedMethod?.title} /> },
          { label: transferLabel, screen: <ShebaScreen copyFeedback play={inView} revealKey={transferRevealKey} screenTitle={selectedMethod?.title} revealOnMount onManualCopy={() => setReplayDelayKey((key) => key + 1)} />, duration: shebaCopyPreviewInterval + 3000 },
        ]} />
      </Tray>
    );
  }
  return (
    <Tray frameRef={ref} threeStep>
      <Column label="Wallet" phone={
        <PhoneFrame width={210} label="Bitpin wallet deposit screen" interactive>
          <WalletScreen onDeposit={openMethodSheet} depositExpanded={methodOpen} />
        </PhoneFrame>
      } />
      <Arrow />
      <Column label="Choose a method" phone={<PhoneFrame width={210} label="Deposit method sheet" interactive><MethodSheetScreen open={methodOpen} animateOnMount={false} onMethodSelect={chooseMethod} selectedMethod={selectedMethod?.title} /></PhoneFrame>} />
      <Arrow />
      <Column label={transferLabel} phone={<PhoneFrame width={210} label={transferLabel} interactive><div ref={transferRef} className="h-full"><ShebaScreen copyFeedback play={inView && transferVisible} revealKey={transferRevealKey} screenTitle={selectedMethod?.title} /></div></PhoneFrame>} />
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
  const reopenTimer = useRef(null);
  const inView = useInView(ref, { amount: 0.2 });
  const mobile = useMobilePhoneLayout();
  const reduce = useReducedMotion();
  const [chooserOpen, setChooserOpen] = useState(true);
  const [sourceAccount, setSourceAccount] = useState();
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [mobileEditing, setMobileEditing] = useState(false);
  const [stepRequest, setStepRequest] = useState(null);

  useEffect(() => () => window.clearTimeout(reopenTimer.current), []);

  function pauseMobile() {
    setMobileEditing(true);
  }

  function changeSourceAccount(account) {
    setSourceAccount(account);
    setSelectedAppId(null);
  }

  function showBankApps() {
    setSelectedAppId(null);
    if (mobile) {
      setStepRequest({ index: 2 });
      return;
    }
    if (reduce) {
      setChooserOpen(true);
      return;
    }
    window.clearTimeout(reopenTimer.current);
    setChooserOpen(false);
    reopenTimer.current = window.setTimeout(() => setChooserOpen(true), 265);
  }

  const transferProps = { sourceAccount, onSourceAccountChange: changeSourceAccount, onTransfer: showBankApps };
  const chooserProps = { showChooser: true, sourceAccount, selectedAppId, onBankAppChange: setSelectedAppId };

  if (mobile) {
    return (
      <Tray frameRef={ref}>
        <PhoneSequence inView={inView} pauseAuto={mobileEditing} stepRequest={stepRequest} steps={[
          { label: "Deposit status notice", screen: <BridgeSheetScreen />, duration: 4900 },
          { label: "SHEBA transfer details", screen: <BankAppChooserScreen {...transferProps} onInteraction={pauseMobile} /> },
          { label: "Select a bank app", screen: <BankAppChooserScreen {...chooserProps} onInteraction={pauseMobile} />, duration: 4600 },
        ]} />
      </Tray>
    );
  }
  return (
    <Tray frameRef={ref} threeStep>
      <Column label="Deposit status notice" phone={<PhoneFrame width={210} label="Updated deposit status notice"><BridgeSheetScreen version="v2" play={inView} /></PhoneFrame>} />
      <Column className="case-study-bridge__middle" label="SHEBA transfer details" phone={
        <PhoneFrame width={210} label="SHEBA transfer with bank app action" interactive>
          <BankAppChooserScreen {...transferProps} />
        </PhoneFrame>
      } />
      <Arrow />
      <Column label="Select a bank app" phone={
        <PhoneFrame width={210} label="Bank app selection sheet" interactive>
          <BankAppChooserScreen {...chooserProps} open={chooserOpen} play={inView} />
        </PhoneFrame>
      } />
    </Tray>
  );
}
