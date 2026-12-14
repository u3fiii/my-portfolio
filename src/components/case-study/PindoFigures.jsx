import "./PindoCarouselInteraction.css";
import { playUiSound } from "../../lib/uiSounds.js";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { GatewayScreen } from "../mockups/bitpin.jsx";
import { bitpinPurchase } from "../mockups/bitpinPurchase.js";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import useAnimateUICarousel from "@animate-ui/react/primitives/carousel";
import { StepPlayer } from "../ui/bencho-step-player/StepPlayer";
import { Tilt, TiltContent } from "@animate-ui/react/primitives/effects/tilt";
import {
  CheckoutScreen,
  ConditionScreen,
  DeliveryAddressScreen,
  InTransitScreen,
  LegacyPurchaseRatingScreen,
  LegacyPurchaseSmsScreen,
  OrderNotificationsScreen,
  ReceivedPromptScreen,
  ReturnRequestScreen,
  ReviewOutcomeScreen,
  WriteSellerReviewScreen,
  SellerReviewsScreen,
  PindoListingScreen,
  PindoProductScreen,
  PindoExampleCartScreen,
  PindoJourneyScreen,
  PindoAddressFlowScreen,
  PindoAddressConfirmScreen,
  SellerShipScreen,
} from "../mockups/pindo.jsx";

export function PindoAddressJourneyFigure() {
  const ref = useRef(null);
  const visible = useInView(ref, { amount: .2 });
  const reduce = useReducedMotion();
  const [viewportRef, carousel] = useAnimateUICarousel({ align: "center", containScroll: false, loop: true, slidesToScroll: 1, scale: .9, visible: 2 });
  const [active, setActive] = useState(0);
  const [placeStep, setPlaceStep] = useState(0);
  const [addressChoices, setAddressChoices] = useState(["تهران", "تهران", "پیروزی"]);
  const [addressForm, setAddressForm] = useState({ address: null, title: "", building: "", postalCode: "", recipient: "self", recipientName: "", recipientPhone: "" });
  const [savedAddress, setSavedAddress] = useState(null);
  const addressFormRef = useRef(addressForm);
  addressFormRef.current = addressForm;
  const saveAddress = () => setSavedAddress({ ...addressFormRef.current, address: addressFormRef.current.address ?? addressChoices.filter((value, index) => index === 0 || value !== addressChoices[index - 1]).join("، ") + "، خیابان پیروزی، کوچه نیلوفر" });
  const [cue, setCue] = useState(0);
  const [targetPosition, setTargetPosition] = useState(null);
  const confirmRef = useRef(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [manual, setManual] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [zoomOwner, setZoomOwner] = useState(null);
  const [run, setRun] = useState(0);
  const stages = ["province", "city", "neighborhood"];
  useEffect(() => {
    // Start each automatic demonstration with fresh fields, while keeping manual edits intact.
    if (playing && !reduce && (active === 1 || active === 3)) {
      setAddressForm((current) => ({ ...current, title: "", building: "", postalCode: "" }));
    }
  }, [active]);
  useEffect(() => {
    if (!carousel) return undefined;
    const update = () => { setActive(carousel.selectedScrollSnap()); setPlaceStep(0); setCue(0); setTargetPosition(null); setManual(false); setRun((value) => value + 1); };
    update(); carousel.on("select", update); carousel.on("reInit", update);
    return () => { carousel.off("select", update); carousel.off("reInit", update); };
  }, [carousel]);
  useEffect(() => {
    if (!carousel || !visible || reduce || manual || !playing) return undefined;
    const listActions = [0, 1, 2].flatMap((step) => {
      const start = step * 2600;
      return [[start + 180, () => setCue(1)], [start + 480, () => setCue(2)], [start + 900, () => setCue(3)], [start + 1130, () => setCue(4)], [start + 1550, () => setCue(5)], [start + 1960, () => setCue(6)], [start + 2550, () => { setCue(0); setTargetPosition(null); if (step < 2) setPlaceStep(step + 1); else carousel.scrollNext(); }]];
    });
    const actions = active === 0 ? [[250, () => setCue(1)], [650, () => setCue(2)], [1050, () => setCue(3)], [1400, () => setCue(4)], [1650, () => setCue(5)], [2150, () => setCue(6)], [2600, () => carousel.scrollNext()]] : active === 1 ? listActions : active === 2 ? [[250, () => setCue(1)], [2750, () => setCue(2)], [3300, () => setCue(3)], [3650, () => setCue(4)], [4450, () => setCue(5)], [5000, () => carousel.scrollNext()]] : [[450, () => setCue(1)], [1050, () => setCue(2)], [1750, () => setCue(3)], [2250, () => setCue(4)], [2850, () => setCue(5)], [3300, () => setCue(6)], [4050, () => setCue(7)], [4600, () => setCue(8)], [5100, () => { saveAddress(); carousel.scrollNext(); }]];
    const timers = actions.map(([delay, action]) => window.setTimeout(action, delay));
    return () => timers.forEach(window.clearTimeout);
  }, [active, carousel, visible, reduce, run, manual, playing]);
  useEffect(() => {
    if (active !== 3 || !visible || !playing || manual || reduce || cue === 0) return undefined;
    const field = cue <= 2 ? "title" : cue <= 4 ? "building" : cue <= 6 ? "postalCode" : "save";
    let frame;
    const measure = () => {
      const container = confirmRef.current;
      const input = container?.querySelector(`[data-demo-target="${field}"]`);
      if (!container || !input) return;
      const bounds = container.getBoundingClientRect();
      const target = input.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      setConfirmTarget({ left: `${(target.left + target.width / 2 - bounds.left) / bounds.width * 100}%`, top: `${(target.top + target.height / 2 - bounds.top) / bounds.height * 100}%` });
    };
    frame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", measure); };
  }, [active, cue, visible, playing, manual, reduce]);
  const next = () => { playUiSound("glide"); carousel?.scrollNext(); };
  const previous = () => { playUiSound("whisk"); carousel?.scrollPrev(); };
  const choosePlace = (item) => { playUiSound("tick"); setAddressChoices((previous) => previous.map((value, index) => index === placeStep ? item : value)); setManual(true); if (placeStep < 2) setPlaceStep((value) => value + 1); else next(); };
  const steps = [
    { label: "Add a new address", screen: <div className="pindo-journey-demo pindo-address-checkout" data-playing={active === 0 && visible && playing && zoomOwner === null && !reduce || undefined}><PindoAddressFlowScreen stage="checkout" savedAddress={savedAddress} cue={active === 0 && playing && !manual ? cue : 0} onContinue={next} /><AddressPointer slide={0} cue={cue} visible={active === 0 && visible && playing && !manual && !reduce} /></div> },
    { label: placeStep === 0 ? "Choose a province" : placeStep === 1 ? "Choose a city" : "Choose a neighborhood", screen: <div className="pindo-journey-demo"><AnimatePresence mode="sync" initial={false}><motion.div key={`${placeStep}-${active === 1 ? run : "preview"}`} className="pindo-journey-demo__screen" initial={false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .15, ease: "easeOut" }}><PindoAddressFlowScreen stage={stages[placeStep]} addressChoices={addressChoices} cue={active === 1 && playing && zoomOwner === null ? cue : 0} onTargetPosition={setTargetPosition} onContinue={choosePlace} /></motion.div></AnimatePresence><AddressPointer slide={1} cue={cue} targetPosition={targetPosition} visible={active === 1 && visible && playing && !manual && !reduce} /></div> },
    { label: "Pin the location", screen: <div className="pindo-journey-demo"><PindoAddressFlowScreen stage="map" addressChoices={addressChoices} cue={active === 2 && playing && zoomOwner === null ? cue : 0} active={active === 2 && visible} playing={playing && !manual} onContinue={next} /><AddressPointer slide={2} cue={cue} visible={active === 2 && visible && playing && !manual && !reduce} /></div> },
    { label: "Confirm the address", screen: <div ref={confirmRef} className="pindo-journey-demo pindo-address-confirm" data-enter={active === 3 && visible && playing && zoomOwner === null && !reduce || undefined}><PindoAddressConfirmScreen addressChoices={addressChoices} form={addressForm} setForm={setAddressForm} active={active === 3 && visible} playing={playing && !manual} cue={active === 3 && playing && zoomOwner === null ? cue : 0} onEditMap={previous} onSave={() => { saveAddress(); next(); }} /><AddressPointer slide={3} cue={cue} targetPosition={confirmTarget} visible={active === 3 && visible && playing && !manual && !reduce} /></div> },
  ];
  return <figure ref={ref} className="case-study-block case-study__ui case-study-phones bitpin-gateway-carousel pindo-journey-carousel pindo-address-journey">
    <div className="bitpin-gateway-carousel__root" role="region" aria-roledescription="carousel" aria-label="Adding a delivery address">
      <div className="pindo-address-journey__title bitpin-gateway-carousel__current" aria-live="polite">{steps[active]?.label}</div>
      <div className="bitpin-gateway-carousel__viewport" ref={viewportRef}><div className="bitpin-gateway-carousel__track">{steps.map(({ label, screen }, index) => <div key={index} className="bitpin-gateway-carousel__slide" data-active={index === active ? "true" : "false"} data-distant={Math.abs(index - active) === 2 || undefined} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${steps.length}: ${label}`}><motion.div className="bitpin-gateway-carousel__motion" initial={false} animate={{ y: index === active || reduce ? 0 : 20, scale: index === active || reduce ? 1 : .96 }} transition={{ duration: reduce ? 0 : .7, ease: [0.22, 1, 0.36, 1] }}><Tilt maxTilt={2.2} perspective={1000} className="bitpin-gateway-carousel__tilt"><TiltContent className="bitpin-gateway-carousel__tilt-content"><PhoneFrame width={232} label={label} interactive expandable={(index === active && (!playing || reduce)) || zoomOwner === index} expandedChildren={zoomOwner === index ? steps[active]?.screen : undefined} onPreviewOpen={() => { setPlaying(false); setZoomOwner(index); }} onPreviewClose={() => setZoomOwner(null)} radius={20}>{screen}</PhoneFrame></TiltContent></Tilt></motion.div></div>)}</div></div>
      <button className="bitpin-gateway-carousel__arrow bitpin-gateway-carousel__arrow--prev" type="button" aria-label="Previous step" onClick={previous}><CaretLeft size={17} weight="regular" aria-hidden="true" /></button><button className="bitpin-gateway-carousel__arrow bitpin-gateway-carousel__arrow--next" type="button" aria-label="Next step" onClick={next}><CaretRight size={17} weight="regular" aria-hidden="true" /></button>
      <div className="bitpin-gateway-carousel__controls"><StepPlayer steps={steps.length} activeStep={active} pace={[2.6, 7.75, 5, 5.1][active]} isPlaying={playing && visible && !reduce && !manual} showPlay={!reduce} onPlayingChange={(nextPlaying) => { setManual(false); setPlaying(nextPlaying); }} onStepChange={(index) => carousel?.scrollTo(index)} /></div>
    </div><figcaption>From checkout to province, city, neighborhood and a pinned location.</figcaption>
  </figure>;
}

function AddressPointer({ slide, cue, visible, targetPosition }) {
  if (!visible) return null;
  const positions = [
    [{ left: "68%", top: "72%" }, { left: ["68%", "48%", "20%"], top: ["72%", "78%", "43%"] }, { left: "20%", top: "43%" }, { left: "29%", top: "47%" }, { left: "31%", top: "43%" }, { left: "48%", top: "35%" }, { left: "62%", top: "29%" }],
    [{ left: "68%", top: "68%" }, { left: "68%", top: "68%" }, { left: "68%", top: "43%" }, { left: "68%", top: "68%" }, { left: "68%", top: "43%" }, targetPosition || { left: "76%", top: "47%" }, targetPosition || { left: "76%", top: "47%" }],
    [{ left: "66%", top: "65%" }, { left: ["66%", "42%", "42%", "36%", "36%", "36%", "76%", "76%", "58%", "50%"], top: ["65%", "57%", "57%", "63%", "63%", "63%", "35%", "35%", "44%", "49%"] }, { left: "50%", top: "49%" }, { left: "50%", top: "49%" }, { left: "50%", top: "94%" }, { left: "50%", top: "94%" }],
    [{ left: "65%", top: "33%" }, { left: "65%", top: "47%" }, { left: "65%", top: "47%" }, { left: "76%", top: "58%" }, { left: "76%", top: "58%" }, { left: "32%", top: "58%" }, { left: "32%", top: "58%" }, { left: "50%", top: "94%" }, { left: "50%", top: "94%" }],
  ];
  const target = slide === 3 && cue > 0 && targetPosition ? targetPosition : positions[slide][Math.min(cue, positions[slide].length - 1)];
  const clicking = slide === 0 ? cue === 2 || cue === 4 || cue === 6 : slide === 1 ? cue === 6 : slide === 2 ? cue === 2 || cue === 5 : cue === 2 || cue === 4 || cue === 6 || cue === 8;
  return <motion.div className="pindo-journey-pointer" data-scrolling={slide === 1 && (cue === 2 || cue === 4) || undefined} aria-hidden="true" initial={{ ...positions[slide][0], opacity: 0, scale: .85 }} animate={{ ...target, opacity: 1, scale: clicking ? [1, .87, 1.4, .94, 1.06, 1] : 1 }} transition={{ left: { duration: slide === 0 ? .35 : slide === 1 ? .32 : slide === 3 ? .36 : slide === 2 && cue === 1 ? 2.45 : slide === 2 && cue === 4 ? .48 : .9, ...(slide === 2 && cue === 1 ? { times: [.22, .31, .40, .49, .55, .65, .77, .87, .94, 1] } : {}), ease: [0.22, .75, .25, 1] }, top: { duration: slide === 0 ? .35 : slide === 1 ? .32 : slide === 3 ? .36 : slide === 2 && cue === 1 ? 2.45 : slide === 2 && cue === 4 ? .48 : .9, ...(slide === 2 && cue === 1 ? { times: [.22, .31, .40, .49, .55, .65, .77, .87, .94, 1] } : {}), ease: [0.16, .86, .32, 1] }, opacity: { duration: .35 }, scale: { duration: .6, times: [0, .16, .43, .66, .82, 1], ease: "easeInOut" } }}><span className="pindo-journey-pointer__core" />{clicking && <motion.span key={`${slide}-${cue}`} className="pindo-journey-pointer__ripple" initial={{ scale: 1.08, opacity: 0 }} animate={{ scale: [1.08, 1.55, 2.1], opacity: [0, .8, 0] }} transition={{ duration: .62, delay: .07, times: [0, .3, 1], ease: "easeOut" }} />}</motion.div>;
}

function JourneyPointer({ slide, phase, visible, targetPosition }) {
  if (!visible) return null;
  const positions = [
    [
      { left: "68%", top: "68%" }, { left: "70%", top: "44%" },
      { left: "70%", top: "44%" }, { left: ["55%", "72%", "30%", "72%", "30%", "65%", "65%", "65%", "65%", "52%"], top: ["44%", "27%", "27%", "27%", "27%", "64%", "40%", "40%", "64%", "94%"] },
      { left: "52%", top: "94%" }, { left: "10%", top: "9%" }, { left: "10%", top: "9%" },
    ],
    [
      { left: "74%", top: "24%" }, { left: "72%", top: "25%" },
      { left: "20%", top: "49%" }, { left: "28%", top: "49%" }, { left: "32%", top: "49%" }, { left: "50%", top: "94%" },
    ],
    [
      { left: "60%", top: "42%" }, { left: "60%", top: "42%" },
      { left: "60%", top: "53%" }, { left: "38%", top: "62%" },
      { left: "68%", top: "62%" }, { left: "55%", top: "94%" }, { left: "55%", top: "94%" },
    ],
  ];
  if (slide === 2 && phase === 7) return null;
  const target = (slide === 0 && phase === 2 || slide === 1 && phase >= 1 || slide === 2 && phase >= 1) && targetPosition ? targetPosition : positions[slide][Math.min(phase, positions[slide].length - 1)];
  const clicking = slide === 0 ? phase === 2 || phase === 4 || phase === 6 : slide === 1 ? phase === 2 || phase === 4 || phase === 6 : phase >= 2 && phase <= 6 || phase === 9;
  return <motion.div className="pindo-journey-pointer" data-scrolling={slide === 0 && (phase === 1 || phase === 3) || undefined} aria-hidden="true" initial={{ ...positions[slide][0], opacity: 0, scale: .85 }}
    animate={{ ...target, opacity: 1, scale: clicking ? [1, .87, 1.4, .94, 1.06, 1] : 1 }}
    transition={{ left: { duration: slide === 0 && phase === 2 ? .4 : slide === 0 && phase === 3 ? 4.7 : slide === 1 ? .46 : slide === 2 ? .3 : .95, ...(slide === 0 && phase === 3 ? { times: [0, .19, .27, .40, .49, .60, .70, .82, .91, 1] } : {}), ease: [0.22, 0.75, 0.25, 1] }, top: { duration: slide === 0 && phase === 2 ? .4 : slide === 0 && phase === 3 ? 4.7 : slide === 1 ? .46 : slide === 2 ? .3 : 1.05, ...(slide === 0 && phase === 3 ? { times: [0, .19, .27, .40, .49, .60, .70, .82, .91, 1] } : {}), ease: [0.16, 0.86, 0.32, 1] }, opacity: { duration: .4 }, scale: { duration: .6, delay: slide === 0 && phase === 2 ? .4 : slide === 2 && phase >= 2 ? .3 : 0, times: [0, .16, .43, .66, .82, 1], ease: "easeInOut" } }}>
    <span className="pindo-journey-pointer__core" />
    {clicking && <motion.span key={`${slide}-${phase}`} className="pindo-journey-pointer__ripple" initial={{ scale: 1.08, opacity: 0 }} animate={{ scale: [1.08, 1.55, 2.1], opacity: [0, .8, 0] }} transition={{ duration: .62, delay: slide === 0 && phase === 2 ? .47 : slide === 2 && phase >= 2 ? .37 : .07, times: [0, .3, 1], ease: "easeOut" }} />}
  </motion.div>;
}

export function PindoPurchaseJourneyFigure() {
  const figure = useRef(null);
  const visible = useInView(figure, { amount: .2 });
  const reduce = useReducedMotion();
  const [viewportRef, carousel] = useAnimateUICarousel({ align: "center", containScroll: false, loop: true, slidesToScroll: 1, scale: .9, visible: 2 });
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [zoomOwner, setZoomOwner] = useState(null);
  const [productIndex, setProductIndex] = useState(8);
  const [demoQuantity, setDemoQuantity] = useState(1);
  const [listingTarget, setListingTarget] = useState(null);
  const cartRef = useRef(null);
  const [cartTarget, setCartTarget] = useState(null);
  const gatewayRef = useRef(null);
  const [gatewayTarget, setGatewayTarget] = useState(null);
  const [gatewayVisualPhase, setGatewayVisualPhase] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!carousel) return undefined;
    const update = () => { setActive(carousel.selectedScrollSnap()); setPhase(0); setRun((value) => value + 1); };
    update();
    carousel.on("select", update);
    carousel.on("reInit", update);
    return () => { carousel.off("select", update); carousel.off("reInit", update); };
  }, [carousel]);
  useEffect(() => {
    if (!carousel || !visible || reduce || !playing) return undefined;
    setPhase(0);
    const schedules = [
      [[700, 1], [2300, 2], [3300, 3], [8300, 4], [9200, 5], [10200, 6], [10800, 7]],
      [[250, 1], [850, 1.5], [1350, 2], [2050, 3], [2650, 4], [3350, 5], [3950, 6], [4550, 7]],
      [[500, 1], [1150, 2], [1750, 3], [2350, 4], [3000, 5], [4200, 6], [5000, 7], [6600, 8], [7300, 9], [7900, 10]],
    ];
    const timers = schedules[active].map(([delay, value]) => window.setTimeout(() => {
      if (value === (active === 2 ? 10 : 7)) carousel.scrollNext();
      else setPhase(value);
    }, delay));
    return () => timers.forEach(window.clearTimeout);
  }, [active, carousel, visible, reduce, run, playing]);
  useEffect(() => {
    if (active !== 1 || phase < 1 || !visible || !playing || reduce) return undefined;
    const selector = phase === 1 ? '.pindo-address-flow__selected' : phase <= 2 ? '.pindo-checkout-products > :first-child [aria-label="افزایش تعداد"]' : phase <= 4 ? '.pindo-checkout-products > :first-child [aria-label="کاهش تعداد"]' : '.pindo-paybar button';
    const frame = requestAnimationFrame(() => {
      const container = cartRef.current;
      const target = container?.querySelector(selector);
      if (!container || !target) return;
      const box = target.getBoundingClientRect();
      const bounds = container.getBoundingClientRect();
      if (bounds.width && bounds.height) {
        const x = (box.left + box.width / 2 - bounds.left) / bounds.width * 100;
        const y = (box.top + box.height / 2 - bounds.top) / bounds.height * 100;
        setCartTarget(phase === 1 ? { left: [`${x + 8}%`, `${x - 6}%`, `${x}%`], top: [`${y + 3}%`, `${y - 2}%`, `${y}%`] } : { left: `${x}%`, top: `${y}%` });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [active, phase, visible, playing, reduce]);
  useEffect(() => {
    if (active !== 2 || phase < 1 || phase === 7 || phase > 9 || !visible || !playing || reduce) return undefined;
    const labels = [null, "شماره کارت", "شماره کارت", "کد امنیتی (CVV2)", "تاریخ انقضا", "رمز پویا"];
    const selector = phase >= 8 ? ".pindo-journey-success__return" : phase === 6 ? ".bitpin-gateway__pay" : `[data-gateway-field="${labels[phase]}"] .bitpin-gateway__field`;
    const frame = requestAnimationFrame(() => {
      const container = gatewayRef.current;
      const target = container?.querySelector(selector);
      if (!container || !target) return;
      const box = target.getBoundingClientRect();
      const bounds = container.getBoundingClientRect();
      if (bounds.width && bounds.height) setGatewayTarget({ left: `${(box.left + box.width / 2 - bounds.left) / bounds.width * 100}%`, top: `${(box.top + box.height / 2 - bounds.top) / bounds.height * 100}%` });
    });
    return () => cancelAnimationFrame(frame);
  }, [active, phase, visible, playing, reduce]);
  const next = () => { playUiSound("glide"); carousel?.scrollNext(); };
  const previous = () => { playUiSound("whisk"); carousel?.scrollPrev(); };
  useEffect(() => {
    if (active !== 2 || phase < 2 || phase > 6) { setGatewayVisualPhase(phase); return undefined; }
    const timer = window.setTimeout(() => setGatewayVisualPhase(phase), 370);
    return () => window.clearTimeout(timer);
  }, [active, phase]);
  const currentPhase = (index) => index === active && visible ? phase : 0;
  const firstPhase = currentPhase(0);
  const gatewayPhase = currentPhase(2);
  const gatewayStages = bitpinPurchase.stages;
  const gatewayStage = [gatewayStages.gateway, gatewayStages.gateway, gatewayStages.card, gatewayStages.cvv, gatewayStages.expiry, gatewayStages.password, gatewayStages.pay][Math.min(gatewayVisualPhase, 6)];
  const steps = [
    { label: firstPhase < 3 ? "Browse products" : "Product details", screen: <div className="pindo-journey-demo" data-phase={zoomOwner === null ? firstPhase : undefined} data-playing={active === 0 && visible && playing && zoomOwner === null && !reduce || undefined}>
      <AnimatePresence mode="sync" initial={false}>{firstPhase < 3 ?
        <motion.div key="browse" className="pindo-journey-demo__screen" initial={false} animate={{ opacity: 1 }} exit={{ opacity: reduce ? 1 : 0 }} transition={{ duration: reduce ? 0 : .18 }}><PindoListingScreen journeyPhase={firstPhase} autoplay={playing && zoomOwner === null} onTargetPosition={setListingTarget} onSelect={(index) => { setProductIndex(index); setPhase(3); }} /></motion.div> :
        <motion.div key="product" className="pindo-journey-demo__screen" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: reduce ? 1 : 0 }} transition={{ duration: reduce ? 0 : .22, ease: [0.22, 1, 0.36, 1] }}><PindoProductScreen legacy productIndex={productIndex} onProductSelect={setProductIndex} onQuantityChange={setDemoQuantity} demoPhase={playing && zoomOwner === null ? firstPhase : undefined} count={firstPhase >= 4 ? demoQuantity : 0} onAdd={() => { setDemoQuantity(1); setPhase(4); }} onCart={next} onBack={() => setPhase(0)} /></motion.div>}
      </AnimatePresence><JourneyPointer slide={0} phase={firstPhase} targetPosition={listingTarget} visible={active === 0 && visible && playing && !reduce} /></div> },
    { label: "Review the cart", screen: <div key={`cart-${run}`} ref={cartRef} className="pindo-journey-demo pindo-journey-demo--cart pindo-address-checkout" data-playing={active === 1 && visible && playing && zoomOwner === null && !reduce || undefined} data-phase={zoomOwner === null ? currentPhase(1) : undefined}><PindoAddressFlowScreen stage="checkout" cue={playing && zoomOwner === null ? currentPhase(1) : 0} onPay={next} /><JourneyPointer slide={1} phase={currentPhase(1)} targetPosition={cartTarget} visible={active === 1 && visible && playing && !reduce} /></div> },
    { label: gatewayPhase < 7 ? "Payment gateway" : "Payment successful", screen: <div ref={gatewayRef} className="pindo-journey-demo pindo-journey-demo--gateway" data-playing={active === 2 && visible && playing && zoomOwner === null && !reduce || undefined}><AnimatePresence mode="sync" initial={false}>{gatewayPhase < 7 ?
      <motion.div key="gateway" className="pindo-journey-demo__screen" initial={false} animate={{ y: 0 }} exit={{ y: reduce ? 0 : -10 }} transition={{ duration: reduce ? 0 : .35 }}><GatewayScreen merchant="پیندو" amountToman={2450000} flowStage={reduce || active !== 2 || zoomOwner !== null ? undefined : gatewayStage} interactive={zoomOwner !== null} onPay={!playing || reduce || zoomOwner !== null ? () => setPhase(7) : undefined} /></motion.div> :
      <motion.div key="success" className="pindo-journey-demo__screen pindo-journey-demo--success" initial={reduce ? false : { y: 18 }} animate={{ y: 0 }} exit={{ y: reduce ? 0 : -10 }} transition={{ duration: reduce ? 0 : .4, ease: [0.22, 1, 0.36, 1] }}><PindoJourneyScreen stage="success" cue={playing && zoomOwner === null ? gatewayPhase : 0} onContinue={next} /></motion.div>}
      </AnimatePresence><JourneyPointer slide={2} phase={gatewayPhase} targetPosition={gatewayTarget} visible={active === 2 && visible && playing && !reduce} /></div> },
  ];
  return <figure ref={figure} className="case-study-block case-study__ui case-study-phones bitpin-gateway-carousel pindo-journey-carousel">
    <div className="bitpin-gateway-carousel__root" role="region" aria-roledescription="carousel" aria-label="Purchase journey">
      <div className="bitpin-gateway-carousel__viewport" ref={viewportRef}><div className="bitpin-gateway-carousel__track">
        {steps.map(({ label, screen }, index) => <div key={index} className="bitpin-gateway-carousel__slide pindo-journey-carousel__slide" data-active={index === active ? "true" : "false"} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${steps.length}: ${label}`}>
          <span className="pindo-journey-carousel__slide-label">{label}</span>
          <motion.div className="bitpin-gateway-carousel__motion" initial={false} animate={{ y: index === active || reduce ? 0 : 20, scale: index === active || reduce ? 1 : .96 }} transition={{ duration: reduce ? 0 : .7, ease: [0.22, 1, 0.36, 1] }}>
            <Tilt maxTilt={2.2} perspective={1000} className="bitpin-gateway-carousel__tilt"><TiltContent className="bitpin-gateway-carousel__tilt-content"><PhoneFrame width={232} label={label} interactive expandable={(index === active && (!playing || reduce)) || zoomOwner === index} expandedChildren={zoomOwner === index ? steps[active]?.screen : undefined} onPreviewOpen={() => { setPlaying(false); setZoomOwner(index); }} onPreviewClose={() => setZoomOwner(null)} radius={20}>{screen}</PhoneFrame></TiltContent></Tilt>
          </motion.div>
        </div>)}
      </div></div>
      <button className="bitpin-gateway-carousel__arrow bitpin-gateway-carousel__arrow--prev" type="button" aria-label="Previous step" onClick={previous}><CaretLeft size={17} weight="regular" aria-hidden="true" /></button>
      <button className="bitpin-gateway-carousel__arrow bitpin-gateway-carousel__arrow--next" type="button" aria-label="Next step" onClick={next}><CaretRight size={17} weight="regular" aria-hidden="true" /></button>
      <div className="bitpin-gateway-carousel__controls"><StepPlayer steps={steps.length} activeStep={active} pace={[10.8, 4.55, 7.9][active]} isPlaying={playing && visible && !reduce} showPlay={!reduce} onPlayingChange={setPlaying} onStepChange={(index) => { playUiSound("glide"); carousel?.scrollTo(index); }} /></div>
    </div>
    <figcaption>The purchase journey, from browsing a product to a successful payment.</figcaption>
  </figure>;
}

function Storyboard({ scenes, caption, original = false }) {
  return (
    <figure className="case-study-block case-study__ui case-study-phones pindo-storyboard">
      <div className={`case-study-phones__row case-study-phones__row--labeled case-study-phones__row--series${original ? " pindo-storyboard__row--original" : ""}`}>
        {scenes.map(([label, screen]) => (
          <div className="flex flex-col items-start" key={label}>
            <p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-zinc-500">{label}</p>
            <PhoneFrame width={210} label={label} interactive expandable radius={20}>
              {screen}
            </PhoneFrame>
          </div>
        ))}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function PindoDiscoveryFigure() {
  const [screen, setScreen] = useState("listing");
  const [product, setProduct] = useState(0);
  const [count, setCount] = useState(0);
  const select = (index) => { playUiSound("glide"); setProduct(index); setScreen("product"); };
  const cart = () => { if (count) { playUiSound("glide"); setScreen("cart"); } };
  const listing = <PindoListingScreen count={count} onSelect={select} onCart={cart} />;
  const detail = <PindoProductScreen productIndex={product} onProductSelect={setProduct} onQuantityChange={setCount} count={count} onAdd={() => { if (!count) playUiSound("glint"); setCount(1); }} onCart={cart} onBack={() => { playUiSound("whisk"); setScreen("listing"); }} />;
  const expanded = screen === "listing" ? listing : screen === "product" ? detail : <PindoExampleCartScreen productIndex={product} onBack={() => { playUiSound("whisk"); setScreen("product"); }} />;
  return <figure className="case-study-block case-study__ui case-study-phones pindo-storyboard">
    <div className="case-study-phones__row case-study-phones__row--labeled case-study-phones__row--series">
      <div className="flex flex-col items-start"><p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-zinc-500">Browse listings</p><PhoneFrame width={210} label="Browse listings" interactive expandable expandedChildren={expanded} radius={20} onPreviewOpen={() => setScreen("listing")}>{listing}</PhoneFrame></div>
      <div className="flex flex-col items-start"><p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-zinc-500">Product details</p><PhoneFrame width={210} label="Product details" interactive expandable expandedChildren={expanded} radius={20} onPreviewOpen={() => setScreen("product")}>{detail}</PhoneFrame></div>
    </div>
    <figcaption>Explore a sample listing, add it to the cart, and open the cart. Product details and prices are illustrative. Photos by Birgith Roosipuu and VCOM on Unsplash.</figcaption>
  </figure>;
}

export function PindoReviewsFigure() {
  return <Storyboard scenes={[
    ["Order outcome", <ReviewOutcomeScreen />],
    ["Share an experience", <WriteSellerReviewScreen />],
    ["Buyer reviews", <SellerReviewsScreen />],
  ]} caption="Illustrative examples: buyers can share experiences after delivery, non-delivery, or a return. Names and reviews are fictional." />;
}

export function PindoOriginalJourneyFigure() {
  return (
    <Storyboard
      original
      scenes={[
        ["Checkout before payment", <CheckoutScreen variant="before" />],
        ["Payment text message", <LegacyPurchaseSmsScreen />],
        ["Rating before delivery", <LegacyPurchaseRatingScreen />],
      ]}
      caption="These screens show the old flow. The buyer got a payment text and was asked for a rating before the package arrived."
    />
  );
}

export function PindoCheckoutFigure() {
  return (
    <Storyboard
      scenes={[
        ["Enter delivery address", <DeliveryAddressScreen />],
        ["Review before paying", <CheckoutScreen />],
      ]}
      caption="The address, name, and order details are examples."
    />
  );
}

export function PindoNotificationsFigure() {
  return (
    <Storyboard
      scenes={[
        ["Seller · order paid", <OrderNotificationsScreen audience="seller" />],
        ["Buyer · delivery updates", <OrderNotificationsScreen audience="buyer" />],
      ]}
      caption="Example app alerts and text messages for buyers and sellers."
    />
  );
}

export function PindoShippingFigure() {
  return (
    <Storyboard
      scenes={[
        ["Seller marks order as sent", <SellerShipScreen />],
        ["Buyer tracks delivery", <InTransitScreen />],
        ["Buyer checks if it arrived", <ReceivedPromptScreen />],
      ]}
      caption="The seller chooses how to send it. The buyer sees when to expect it and can report if it hasn’t arrived."
    />
  );
}

export function PindoReturnFigure() {
  return (
    <Storyboard
      scenes={[
        ["Confirm the item is OK", <ConditionScreen />],
        ["Request a return", <ReturnRequestScreen />],
      ]}
      caption="The buyer can say the item is OK or ask for a return from the order page."
    />
  );
}
