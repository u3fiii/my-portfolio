import { playUiSound } from "../../lib/uiSounds.js";
/** Bitpin deposit flow figures: screens rebuilt in code, paired to tell the flow. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import useAnimateUICarousel from "@animate-ui/react/primitives/carousel";
import { StepPlayer } from "../ui/bencho-step-player/StepPlayer";
import { Tilt, TiltContent } from "@animate-ui/react/primitives/effects/tilt";
import PhoneFrame, { PhoneResetContext } from "../mockups/PhoneFrame.jsx";
import { bitpinPurchase, bitpinPurchaseLoop, bitpinPurchaseTimeline } from "../mockups/bitpinPurchase.js";
import {
  AddCardScreen,
  BankMatchScreen,
  BankAppChooserScreen,
  CardTransferScreen,
  BridgeSheetScreen,
  EasyBuyScreen,
  GatewayScreen,
  MethodSheetScreen,
  ShebaScreen,
  shebaCopyPreviewInterval,
  RecommendedCardScreen,
  SourceCardScreen,
  WalletScreen,
  WalletSuccessScreen,
} from "../mockups/bitpin.jsx";
import PhoneSequence, { useMobilePhoneLayout } from "./PhoneSequence.jsx";
import { useInViewOnce } from "./viz.jsx";
import "./PindoCartAccess.css";
import PindoMiniFunnel from "./PindoMiniFunnel.jsx";


function Column({ label, phone, tone, width, className = "", active, pulse }) {
  return (
    <div
      className={`flex flex-col items-start ${className}`}
      style={width ? { width } : undefined}
    >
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

/** The familiar pre-shutdown route, played as one sequence across three screens. */
export function BitpinGatewayFigure() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduce = useReducedMotion();
  const mobile = useMobilePhoneLayout();
  const [flowState, setFlowState] = useState({ activeIndex: 0, stage: 0 });
  const { activeIndex, stage } = flowState;
  const [viewportRef, carousel] = useAnimateUICarousel({ align: "center", containScroll: false, loop: true, slidesToScroll: 1, scale: 0.9, visible: 2 });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [playbackKey, setPlaybackKey] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [walletApproaching, setWalletApproaching] = useState(false);
  const playbackTimers = useRef([]);
  const carouselSlides = [0, 1, 2];
  const playbackSpeed = 1;

  useEffect(() => {
    if (!carousel || mobile || reduce) return;
    const updateApproach = () => {
      const progress = carousel.scrollProgress();
      const target = carousel.scrollSnapList()[2];
      if (target === undefined) return;
      const raw = Math.abs(progress - target);
      const distance = Math.min(raw, Math.abs(raw - 1));
      setWalletApproaching(distance < 0.22);
    };
    carousel.on("scroll", updateApproach);
    carousel.on("reInit", updateApproach);
    updateApproach();
    return () => { carousel.off("scroll", updateApproach); carousel.off("reInit", updateApproach); };
  }, [carousel, mobile, reduce]);

  useEffect(() => {
    if (!carousel) return;
    const update = () => {
      playbackTimers.current.forEach(window.clearTimeout);
      playbackTimers.current = [];
      const snap = carousel.selectedScrollSnap();
      const nextActive = carouselSlides[snap] ?? 0;
      setSelectedIndex(snap);
      const starts = [0, bitpinPurchase.stages.gateway, bitpinPurchase.stages.confirmation];
      setFlowState({ activeIndex: nextActive, stage: starts[nextActive] });
    };
    carousel.scrollTo(0, true);
    update();
    carousel.on("select", update);
    carousel.on("reInit", update);
    return () => {
      carousel.off("select", update);
      carousel.off("reInit", update);
    };
  }, [carousel]);

  useEffect(() => {
    if (!playing && !reduce) return undefined;
    if (mobile) {
      if (reduce) {
        setFlowState((current) => ({ ...current, stage: bitpinPurchase.stages.credited }));
        return;
      }
      if (!inView) {
        setFlowState((current) => ({ ...current, stage: 0 }));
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
        setFlowState((current) => ({ ...current, stage: 0 }));
        bitpinPurchaseTimeline.forEach((time, nextStage) => {
          if (nextStage > 0) later(() => setFlowState((current) => ({ ...current, stage: nextStage })), time);
        });
        later(play, bitpinPurchaseLoop);
      };
      play();
      return () => timers.forEach(window.clearTimeout);
    }

    if (reduce) {
      setFlowState((current) => ({ ...current, stage: bitpinPurchase.stages.credited }));
      return;
    }
    if (!inView || !carousel) {
      setFlowState((current) => ({ ...current, stage: 0 }));
      return;
    }

    const ranges = [
      [0, bitpinPurchase.stages.gateway],
      [bitpinPurchase.stages.gateway, bitpinPurchase.stages.wallet],
      [bitpinPurchase.stages.wallet, bitpinPurchase.stages.credited + 1],
    ];
    const [start, end] = ranges[activeIndex];
    const timers = [];
    bitpinPurchaseTimeline.forEach((time, nextStage) => {
      if (nextStage > start && nextStage < end) {
        const isWalletConfirmation = activeIndex === 2 && nextStage === bitpinPurchase.stages.confirmation;
        const delay = isWalletConfirmation ? 420 : activeIndex === 2 && nextStage === bitpinPurchase.stages.credited ? 2100 : Math.round((time - bitpinPurchaseTimeline[start]) * (activeIndex === 1 ? 1 : playbackSpeed));
        timers.push(window.setTimeout(() => setFlowState((current) => ({ ...current, stage: nextStage })), delay));
      }
    });
    const lastTime = bitpinPurchaseTimeline[Math.min(end - 1, bitpinPurchaseTimeline.length - 1)];
    const segmentDuration = lastTime - bitpinPurchaseTimeline[start];
    timers.push(window.setTimeout(() => carousel.scrollNext(), activeIndex === 2 ? 4600 : activeIndex === 1 ? 2000 : Math.max(3600, segmentDuration * playbackSpeed + 900)));
    playbackTimers.current = timers;
    return () => {
      timers.forEach(window.clearTimeout);
      playbackTimers.current = [];
    };
  }, [activeIndex, carousel, inView, mobile, playbackKey, playbackSpeed, reduce, playing]);

  const stepIndex = mobile ? (stage >= bitpinPurchase.stages.wallet ? 2 : stage >= bitpinPurchase.stages.gateway ? 1 : 0) : activeIndex;
  const title = "From purchase to payment confirmation";
  if (mobile) {
    return (
      <Tray frameRef={ref} title={title}>
        <PhoneSequence highlightActiveLabel activeStep={reduce ? undefined : stepIndex} steps={[
          { label: "Easy buy", screen: <EasyBuyScreen purchaseExample flowStage={reduce ? undefined : stage} /> },
          { label: "Shaparak gateway", screen: <GatewayScreen purchaseExample flowStage={reduce ? undefined : stage} /> },
          { label: "Wallet confirmation", screen: <WalletSuccessScreen flowStage={reduce ? bitpinPurchase.stages.credited : stage} /> },
        ]} />
      </Tray>
    );
  }
  const steps = [
    { label: "Easy buy", screenLabel: "Animated Bitpin easy buy flow", render: (flowStage) => <EasyBuyScreen purchaseExample flowStage={flowStage} /> },
    { label: "Shaparak gateway", screenLabel: "Animated Shaparak payment page", render: (flowStage) => <GatewayScreen purchaseExample flowStage={flowStage} /> },
    { label: "Wallet confirmation", screenLabel: "Bitpin wallet with successful payment message", render: (flowStage) => <WalletSuccessScreen flowStage={Number.isInteger(flowStage) ? flowStage : reduce ? bitpinPurchase.stages.credited : bitpinPurchase.stages.wallet} /> },
  ];
  const goToStep = (step) => {
    if (!carousel) return;
    playbackTimers.current.forEach(window.clearTimeout);
    const current = carousel.selectedScrollSnap();
    const candidates = carouselSlides.map((value, index) => value === step ? index : -1).filter((index) => index >= 0);
    const target = candidates.reduce((nearest, index) => Math.abs(index - current) < Math.abs(nearest - current) ? index : nearest, candidates[0]);
    if (target === current) {
      const starts = [0, bitpinPurchase.stages.gateway, bitpinPurchase.stages.confirmation];
      setFlowState({ activeIndex: step, stage: starts[step] });
      setPlaybackKey((currentKey) => currentKey + 1);
    } else {
      carousel.scrollTo(target);
    }
  };
  return (
    <figure ref={ref} className="case-study-block case-study__ui case-study-phones bitpin-gateway-carousel">
      <p className="case-study-phones__title">{title}</p>
      <div className="bitpin-gateway-carousel__root" data-slot="carousel">
        <div className="bitpin-gateway-carousel__viewport" ref={viewportRef}>
          <div className="bitpin-gateway-carousel__track">
            {carouselSlides.map((stepIndex, index) => {
              const { label, screenLabel, render } = steps[stepIndex];
              const active = index === selectedIndex;
              return (
                <div className="bitpin-gateway-carousel__slide" key={`${label}-${index}`} data-active={active ? "true" : "false"} role="group" aria-roledescription="slide" aria-label={`${label}${active ? ", active" : ""}`}>
                  <Column label={null} active={active} pulse={active && inView && !reduce} width={232} phone={
                    <motion.div className="bitpin-gateway-carousel__motion" initial={false}
                      animate={{ y: active || reduce ? 0 : 20, scale: active || reduce ? 1 : 0.96 }}
                      transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : active ? 0.16 : 0, ease: [0.22, 1, 0.36, 1] }}>
                      <Tilt maxTilt={2.2} perspective={1000} className="bitpin-gateway-carousel__tilt">
                        <TiltContent className="bitpin-gateway-carousel__tilt-content">
                          <PhoneFrame width={232} label={screenLabel}>{render(active && stepIndex === activeIndex && !reduce ? stage : stepIndex === 2 && walletApproaching && !reduce ? bitpinPurchase.stages.confirmation : undefined)}</PhoneFrame>
                        </TiltContent>
                      </Tilt>
                    </motion.div>
                  } />
                </div>
              );
            })}
          </div>
        </div>
        <button className="bitpin-gateway-carousel__arrow bitpin-gateway-carousel__arrow--prev" type="button" aria-label="اسلاید قبلی" onClick={() => { playUiSound("whisk"); carousel?.scrollPrev(); }}><span aria-hidden="true">‹</span></button>
        <button className="bitpin-gateway-carousel__arrow bitpin-gateway-carousel__arrow--next" type="button" aria-label="اسلاید بعدی" onClick={() => { playUiSound("glide"); carousel?.scrollNext(); }}><span aria-hidden="true">›</span></button>
        <div className="bitpin-gateway-carousel__controls" aria-label="انتخاب مرحله">
          <StepPlayer steps={steps.length} activeStep={activeIndex} pace={[3.6, 2, 4.6][activeIndex]} isPlaying={playing && inView && !reduce} showPlay={!reduce} onPlayingChange={setPlaying} onStepChange={(index) => { if (index !== activeIndex) playUiSound("glide"); goToStep(index); }} />
          <span className="bitpin-gateway-carousel__current" aria-live="polite">{steps[activeIndex]?.label}</span>
        </div>
      </div>
    </figure>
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
  const [previewStep, setPreviewStep] = useState(0);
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

  const openMethodSheet = useCallback(() => {
    setPreviewStep(1);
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
  }, [mobile, reduce]);

  const chooseMethod = useCallback((method) => {
    setSelectedMethod(method);
    setTransferRevealKey((key) => key + 1);
    setPreviewStep(2);
    if (!mobile) return;
    setMobileEditing(true);
    window.clearTimeout(methodSelectTimer.current);
    methodSelectTimer.current = window.setTimeout(() => setStepRequest({ index: 2 }), reduce ? 0 : 185);
  }, [mobile, reduce]);

  const backToWallet = useCallback(() => {
    setPreviewStep(0);
    setMethodOpen(false);
  }, []);
  const backToMethods = useCallback(() => {
    setPreviewStep(1);
    setMethodOpen(true);
  }, []);
  const previewWallet = useCallback(() => setPreviewStep(0), []);
  const previewMethods = useCallback(() => { setPreviewStep(1); setMethodOpen(true); }, []);
  const previewTransfer = useCallback(() => setPreviewStep(2), []);
  const expandedScreen = previewStep === 0
    ? <WalletScreen onDeposit={openMethodSheet} depositExpanded={false} />
    : previewStep === 1
      ? <MethodSheetScreen open onMethodSelect={chooseMethod} onBack={backToWallet} selectedMethod={selectedMethod?.title} />
      : <ShebaScreen copyFeedback play={false} revealKey={transferRevealKey} revealOnMount screenTitle={selectedMethod?.title ?? transferLabel} onBack={backToMethods} />;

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
          { label: transferLabel, screen: <ShebaScreen copyFeedback play={inView} revealKey={transferRevealKey} screenTitle={selectedMethod?.title} revealOnMount onBack={() => setStepRequest({ index: 1 })} onManualCopy={() => setReplayDelayKey((key) => key + 1)} />, duration: shebaCopyPreviewInterval + 3000 },
        ]} />
      </Tray>
    );
  }
  return (
    <Tray frameRef={ref} threeStep>
      <Column label="Wallet" phone={
        <PhoneFrame expandable width={210} label="Bitpin wallet deposit screen" interactive expandedChildren={expandedScreen} onPreviewOpen={previewWallet}>
          <WalletScreen onDeposit={openMethodSheet} depositExpanded={methodOpen} />
        </PhoneFrame>
      } />
      <Arrow />
      <Column label="Choose a method" phone={<PhoneFrame expandable width={210} label="Deposit method sheet" interactive expandedChildren={expandedScreen} onPreviewOpen={previewMethods}><MethodSheetScreen open={methodOpen} animateOnMount={false} onMethodSelect={chooseMethod} selectedMethod={selectedMethod?.title} onBack={backToWallet} /></PhoneFrame>} />
      <Arrow />
      <Column label={transferLabel} phone={<PhoneFrame expandable width={210} label={transferLabel} interactive expandedChildren={expandedScreen} onPreviewOpen={previewTransfer}><div ref={transferRef} className="h-full"><ShebaScreen copyFeedback play={inView && transferVisible} revealKey={transferRevealKey} screenTitle={selectedMethod?.title} onBack={backToMethods} /></div></PhoneFrame>} />
    </Tray>
  );
}

/** Early transfer-flow explorations, shown together for direct comparison. */
export function BitpinIterationsFigure() {
  const [ref, inView] = useInViewOnce(0.2);
  const items = [
    { label: "Source card", screen: <SourceCardScreen play={inView} /> },
    { label: "Recommended card", interactive: true, screen: <RecommendedCardScreen play={inView} /> },
    { label: "Same-bank match", screen: <BankMatchScreen play={inView} /> },
  ];

  return (
    <Tray frameRef={ref} series>
      {items.map(({ label, screen, interactive }) => (
        <Column key={label} width={222} label={label} phone={<PhoneFrame interactive={interactive} expandable radius={16} width={222} label={label}>{screen}</PhoneFrame>} />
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

const depositStages = [
  { label: "Signed up", before: 100 },
  { label: "completed KYC", before: 60 },
  { label: "added a card", before: 20 },
  { label: "made a deposit", before: 8 },
];

function DepositStory({ id, eyebrow, title, stage, phoneLabel, phone: Screen, comparison, children }) {
  const [resetKey, setResetKey] = useState(0);
  const reduce = useReducedMotion();
  return (
    <figure id={id} className="case-study-block pindo-cart-access bitpin-add-card-story">
      <div className="pindo-cart-access__copy">
        {comparison}
        <span className="pindo-cart-access__eyebrow">{eyebrow}</span>
        <h3>{title}</h3>
        <div className="pindo-cart-access__metric">
          <strong>{depositStages[stage - 1].before}%</strong><span>{depositStages[stage - 1].label}</span>
          <i aria-hidden="true">→</i>
          <strong>{depositStages[stage].before}%</strong><span>{depositStages[stage].label}</span>
        </div>
        <PindoMiniFunnel endBoundary stages={depositStages} activeIndex={stage === depositStages.length - 1 ? stage + 1 : stage} reduce={reduce} label="Illustrative deposit funnel" />
        {children}
      </div>
      <div className="pindo-cart-access__preview">
        <PhoneResetContext.Provider value={() => setResetKey(key => key + 1)}>
          <PhoneFrame interactive expandable radius={24} width={260} label={phoneLabel}>
            <Screen key={resetKey} />
          </PhoneFrame>
        </PhoneResetContext.Provider>
      </div>
    </figure>
  );
}

export function BitpinAddCardFigure() {
  return (
    <DepositStory id="link-bank-account" eyebrow="03 · Linking a bank account" title="Add a card in one step"
      stage={2} phoneLabel="Bank account flow" phone={AddCardScreen}>
      <p>One field accepts a card number or an IBAN. Try either to see how the prototype identifies the bank and simulates an ownership check.</p>
    </DepositStory>
  );
}

export function BitpinCardTransferFigure() {
  return (
    <DepositStory id="first-deposit" eyebrow="04 · First deposit" title="Choose how to deposit"
      stage={3} phoneLabel="First deposit flow" phone={CardTransferScreen}>
      <p>Start with the amount. Bitpin suggests a card and shows the source and destination together so people can check where their money will go.</p>
    </DepositStory>
  );
}

function GuidePreview() {
  return <CardTransferScreen guidePreview />;
}

export function BitpinDepositGuideFigure() {
  return (
    <DepositStory id="deposit-guide" eyebrow="05 · Deposit guide" title="Show what happens next"
      stage={3} phoneLabel="Interactive deposit guide" phone={GuidePreview}>
      <p>Tap the question mark to explore each method step by step. The guide keeps the amount and account details in place when you return.</p>
    </DepositStory>
  );
}

function CopyShebaPreview() {
  return <ShebaScreen screenTitle="واریز بانکی" copyFeedback play={false} />;
}

function BankHandoffPreview() {
  return <CardTransferScreen bankHandoff />;
}

export function BitpinBankHandoffFigure() {
  const [after, setAfter] = useState(false);
  const reduce = useReducedMotion();
  const comparison = (
    <div className="pindo-cart-access__toggle" role="group" aria-label="Compare the bank transfer experience">
      {["Before", "After"].map((label, index) => {
        const active = after === Boolean(index);
        return <button key={label} type="button" aria-pressed={active} onClick={() => setAfter(Boolean(index))}>
          {active && <motion.span className="pindo-cart-access__toggle-indicator" layoutId="bitpin-handoff-toggle"
            transition={reduce ? {duration:0} : {type:"spring", stiffness:440, damping:27}} />}
          <span className="pindo-cart-access__toggle-label">{label}</span>
        </button>;
      })}
    </div>
  );
  return (
    <DepositStory id="bank-handoff" eyebrow="06 · Banking apps" title="Continue in the banking app"
      stage={3} comparison={comparison} phoneLabel="Banking app comparison" phone={after ? BankHandoffPreview : CopyShebaPreview}>
      <p>Switch to After to try the app picker. It lists the source bank first and keeps the IBAN available to copy. The demo stops at app selection.</p>
    </DepositStory>
  );
}
