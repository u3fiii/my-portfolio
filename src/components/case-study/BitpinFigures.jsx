/** Bitpin deposit flow figures: screens rebuilt in code, paired to tell the flow. */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { bitpinPurchase, bitpinPurchaseLoop, bitpinPurchaseTimeline } from "../mockups/bitpinPurchase.js";
import {
  BankMatchScreen,
  BankAppChooserScreen,
  CardTransferScreen,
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
          className="bitpin-figure-label mb-4 self-stretch text-center text-[10px] font-medium uppercase leading-4 tracking-[0.065em]"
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

function Tray({ frameRef, children, series = false, threeStep = false, title, rowClassName = "" }) {
  return (
    <figure ref={frameRef} className="case-study-block case-study__ui case-study-phones">
      {title ? <p className="case-study-phones__title">{title}</p> : null}
      <div className={`case-study-phones__row case-study-phones__row--labeled${series ? " case-study-phones__row--series" : ""}${threeStep ? " case-study-phones__row--three-step" : ""} ${rowClassName}`}>{children}</div>
    </figure>
  );
}

export function BitpinCardTransferFigure() {
  const [amount, setAmount] = useState("5000000");
  const [method, setMethod] = useState("card");
  const directActive = false;

  function setInitialAmount(nextAmount) {
    setAmount(nextAmount);
    const value = Number(nextAmount);
    setMethod(value > 0 ? (value <= 10_000_000 ? (directActive ? "direct" : "card") : "sheba") : null);
  }

  return (
    <figure className="case-study-block case-study__ui case-study-phones">
      <p className="case-study-phones__title">Choose an amount and explore the transfer</p>
      <div className="case-study-phones__row case-study-phones__row--labeled">
        <Column label="Wallet" phone={<PhoneFrame expandable width={240} label="Wallet"><WalletScreen /></PhoneFrame>} />
        <Column label="Enter an amount" phone={<PhoneFrame expandable width={240} label="Deposit amount" interactive><CardTransferScreen stage="amount" amount={amount} setAmount={setInitialAmount} method={method} setMethod={setMethod} directActive={directActive} /></PhoneFrame>} />
        <Column label="Choose a method" phone={<PhoneFrame expandable width={240} label="Deposit methods" interactive><CardTransferScreen stage="transfer" amount={amount} setAmount={setAmount} method={method} setMethod={setMethod} directActive={directActive} /></PhoneFrame>} />
      </div>
    </figure>
  );
}

const FOCUS_TRANSITION = { duration: 0.36, ease: [0.22, 1, 0.36, 1] };
const PHONE_ENTER_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] };

function PurchaseStep({ label, screenLabel, active, inView, reduce, children }) {
  const playing = active && inView && !reduce;

  return (
    <Column label={label} active={active || reduce} pulse={playing} phone={
      <motion.div
        className="bitpin-purchase-step"
        initial={false}
        animate={{
          opacity: active || reduce ? 1 : 0.32,
          filter: active || reduce ? "grayscale(0%)" : "grayscale(100%)",
          scale: playing ? 1.05 : 1,
        }}
        transition={reduce ? { duration: 0 } : {
          ...FOCUS_TRANSITION,
          scale: playing ? PHONE_ENTER_TRANSITION : FOCUS_TRANSITION,
        }}
      >
        <PhoneFrame width={210} label={screenLabel}>{children}</PhoneFrame>
      </motion.div>
    } />
  );
}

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
      <PurchaseStep label="Easy buy" screenLabel="Animated Bitpin easy buy flow" active={buyActive} inView={inView} reduce={reduce}>
        <EasyBuyScreen purchaseExample flowStage={reduce ? undefined : stage} />
      </PurchaseStep>
      <FlowArrow active={gatewayActive} reduce={reduce} />
      <PurchaseStep label="Shaparak gateway" screenLabel="Animated Shaparak payment page" active={gatewayActive} inView={inView} reduce={reduce}>
        <GatewayScreen purchaseExample flowStage={reduce ? undefined : stage} />
      </PurchaseStep>
      <FlowArrow active={walletActive} reduce={reduce} />
      <PurchaseStep label="Wallet confirmation" screenLabel="Bitpin wallet with successful payment message" active={walletActive} inView={inView} reduce={reduce}>
        <WalletSuccessScreen flowStage={reduce ? undefined : stage} />
      </PurchaseStep>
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
        <PhoneSequence expandable inView={inView} pauseAuto={mobileEditing} stepRequest={stepRequest} replayDelayKey={replayDelayKey} steps={[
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
        <PhoneFrame expandable width={210} label="Bitpin wallet deposit screen" interactive>
          <WalletScreen onDeposit={openMethodSheet} depositExpanded={methodOpen} />
        </PhoneFrame>
      } />
      <Arrow />
      <Column label="Choose a method" phone={<PhoneFrame expandable width={210} label="Deposit method sheet" interactive><MethodSheetScreen open={methodOpen} animateOnMount={false} onMethodSelect={chooseMethod} selectedMethod={selectedMethod?.title} /></PhoneFrame>} />
      <Arrow />
      <Column label={transferLabel} phone={<PhoneFrame expandable width={210} label={transferLabel} interactive><div ref={transferRef} className="h-full"><ShebaScreen copyFeedback play={inView && transferVisible} revealKey={transferRevealKey} screenTitle={selectedMethod?.title} /></div></PhoneFrame>} />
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
      <Column key={label} width={222} label={label} phone={<PhoneFrame expandable radius={16} width={222} label={label}>{screen}</PhoneFrame>} />
      ))}
    </Tray>
  );
}

/** What first-time users expected next to what they got. */
export function BitpinExpectationFigure() {
  return (
    <Tray>
      <Column label="What they expected" tone="#1A9E5C" phone={<PhoneFrame expandable width={210} label="Expected: Shaparak payment gateway"><GatewayScreen /></PhoneFrame>} />
      <span aria-hidden className="case-study-phones__connector text-[13px] font-medium text-zinc-400">vs</span>
      <Column label="What they got" tone="#D0425E" phone={<PhoneFrame expandable width={210} label="Got: manual SHEBA transfer details"><ShebaScreen /></PhoneFrame>} />
    </Tray>
  );
}

/** The revised journey from the deposit notice to the bank app. */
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
  const [width, setWidth] = useState(170);

  useEffect(() => () => window.clearTimeout(reopenTimer.current), []);

  useLayoutEffect(() => {
    if (mobile) return;
    const figure = ref.current;
    const fitPhones = () => {
      // Leave room for the three 12px gaps between the four frames.
      const availableWidth = figure.clientWidth - 36;
      if (availableWidth > 48) setWidth(Math.min(210, Math.floor(availableWidth / 4)));
    };
    fitPhones();
    const observer = new ResizeObserver(fitPhones);
    observer.observe(figure);
    return () => observer.disconnect();
  }, [mobile]);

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
      setStepRequest({ index: 3 });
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
  const methods = <MethodSheetScreen selectedMethod="واریز با شبا" animateOnMount={false} />;

  if (mobile) {
    return (
      <Tray frameRef={ref} rowClassName="bitpin-bridge-sequence">
        <PhoneSequence expandable inView={inView} pauseAuto={mobileEditing} stepRequest={stepRequest} steps={[
          { label: "Deposit notice", screen: <BridgeSheetScreen />, duration: 4900 },
          { label: "Deposit methods", screen: methods },
          { label: "SHEBA details", screen: <BankAppChooserScreen {...transferProps} onInteraction={pauseMobile} /> },
          { label: "Bank apps", screen: <BankAppChooserScreen {...chooserProps} onInteraction={pauseMobile} />, duration: 4600 },
        ]} />
      </Tray>
    );
  }
  return (
    <Tray frameRef={ref} rowClassName="bitpin-bridge-sequence">
      <Column width={width} label="Deposit notice" phone={<PhoneFrame expandable width={width} label="Updated deposit status notice"><BridgeSheetScreen version="v2" play={inView} /></PhoneFrame>} />
      <Column width={width} label="Deposit methods" phone={<PhoneFrame expandable width={width} label="Choose a deposit method">{methods}</PhoneFrame>} />
      <Column width={width} label="SHEBA details" phone={
        <PhoneFrame expandable width={width} label="SHEBA transfer with bank app action" interactive>
          <BankAppChooserScreen {...transferProps} />
        </PhoneFrame>
      } />
      <Column width={width} label="Bank apps" phone={
        <PhoneFrame expandable width={width} label="Bank app selection sheet" interactive>
          <BankAppChooserScreen {...chooserProps} open={chooserOpen} play={inView} />
        </PhoneFrame>
      } />
    </Tray>
  );
}
