import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { CaretLeft, CaretRight, Pause, Play } from "@phosphor-icons/react";
import useAnimateUICarousel from "@animate-ui/react/primitives/carousel";
import PhoneFrame, { PhoneResetContext } from "../mockups/PhoneFrame.jsx";
import { StepPlayer } from "../ui/bencho-step-player/StepPlayer";
import { VizFrame } from "./viz.jsx";
import { createGuidePointer } from "./asan/guidePointer.js";
import { askAsa, attachAsaPreview } from "./asan/asaTour.js";
import asaPreview from "./asan/AsaPreview.css?inline";
import pointerStyle from "./asan/GuidePointer.css?inline";
import comparisonPreview from "./asan/Comparison.css?inline";
import inquiryPreview from "./asan/InquiryPreview.css?inline";
import scanPreview from "./asan/ScanPreview.css?inline";
import { AsaPortrait } from "./asan/Asa.jsx";
import { funnelShareAt } from "./funnelShareAt";
import PindoMiniFunnel from "./PindoMiniFunnel.jsx";

// Click time, selector, optional arc and travel time.
const scanDemo = {
  duration: 10900,
  actions: [[2520, ".camera-confirm"], [5800, ".camera-confirm"], [6750, ".quote-next button"]],
};

function compareMetrics(start) {
  return [
    [start, '.pair-stat[data-metric="annual"]', { bend:35 }],
    [start + 1310, '.pair-stat[data-metric="today"]', { bend:18, travel:420 }],
    [start + 2630, '.pair-stat[data-metric="centers"]', { bend:14, travel:420 }],
  ];
}

const comparison = [
  [820, ".pair-open", { bend:19 }],
  [1920, '[data-insurer="d"]', { bend:-23 }],
  [2810, '[data-insurer="g"]', { bend:-39 }],
  [3700, ".pair-submit", { bend:24 }],
  ...compareMetrics(5070),
];

// A visitor can reach the same screens through any embedded entry point.
const phoneStyles = [pointerStyle, scanPreview, inquiryPreview, comparisonPreview, asaPreview].join("\n");

// Each action uses the same controls as the visitor. No page navigation,
// camera permission or credentials are needed to play the walkthrough.
const scenes = [
  // Keep the completed inquiry visible before handing off to the offers.
  { scene: "scan", label: "Scan the vehicle card", ...scanDemo },
  { scene: "offers", label: "Compare offers", duration: 9400, actions: comparison },
  { scene: "offers", label: "Ask Asa", duration: 9900, actions: askAsa },
];

// Inside the iframe, allow the same grab-to-scroll gesture as the Pindo phones.
// Leave native touch, text editing, the map and all sliders to the app.
function dragToScroll(doc, onSwipe) {
  const events = new AbortController();
  const options = { capture: true, signal: events.signal };
  let start, dragged, swipe, suppressClick;
  function reset() {
    start = null;
    dragged = swipe = false;
  }
  doc.addEventListener("pointerdown", event => {
    reset();
    suppressClick = false;
    if (event.pointerType !== "mouse" || event.button ||
        event.target.closest("input,textarea,select,[role=slider],.address-map,.sheet-title,[data-wheel-picker]")) return;
    start = { node:event.target, x:event.clientX, y:event.clientY, id:event.pointerId };
  }, options);
  doc.addEventListener("pointermove", event => {
    if (!start || start.id !== event.pointerId) return;
    if (!(event.buttons & 1)) return reset();
    if (swipe) return;
    const dx = start.x - event.clientX, dy = start.y - event.clientY;
    if (!dragged && Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
    if (!dragged) {
      // Keep the release inside the demo even when the mouse crosses the iframe.
      if (onSwipe) doc.documentElement.setPointerCapture(event.pointerId);
      const horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal && onSwipe) { swipe = true; event.preventDefault(); return; }
      const axis = horizontal ? "X" : "Y";
      const size = horizontal ? "Width" : "Height";
      let node = start.node;
      while (node && node !== doc.scrollingElement) {
        const overflow = doc.defaultView.getComputedStyle(node)["overflow" + axis];
        if (/auto|scroll/.test(overflow) && node["scroll" + size] > node["client" + size]) break;
        node = node.parentElement;
      }
      if (!node || node["scroll" + size] <= node["client" + size]) { start = null; return; }
      const prop = horizontal ? "scrollLeft" : "scrollTop";
      dragged = { node, prop, horizontal, initial:node[prop] };
      doc.getSelection()?.removeAllRanges();
    }
    dragged.node[dragged.prop] = dragged.initial + (dragged.horizontal ? dx : dy);
    event.preventDefault();
  }, options);
  doc.addEventListener("pointerup", event => {
    if (!start || start.id !== event.pointerId) return;
    const dx = start.x - event.clientX;
    const advance = swipe && Math.abs(dx) > 40;
    suppressClick = !!(dragged || swipe);
    reset();
    if (advance) onSwipe(dx > 0 ? 1 : -1);
  }, options);
  for (const type of ["pointercancel", "lostpointercapture"]) {
    doc.addEventListener(type, event => {
      if (start?.id === event.pointerId) reset();
    }, options);
  }
  doc.defaultView.addEventListener("blur", reset, { signal: events.signal });
  doc.addEventListener("dragstart", event => { if (start) event.preventDefault(); }, options);
  doc.addEventListener("click", event => {
    if (suppressClick && event.detail) { event.preventDefault(); event.stopPropagation(); }
    suppressClick = false;
  }, options);
  return () => events.abort();
}

// An explicit pause stays paused. Hands-on exploration only delays the next step.
const idleDelay = 10000;
function usePlayback(ref, index, duration, next) {
  const visible = useInView(ref, { amount: .2 });
  const reduce = useReducedMotion();
  const [foreground, setForeground] = useState(!document.hidden);
  const [enabled, setEnabled] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const lastInput = useRef(0);
  const advance = useEffectEvent(next);
  const available = enabled && visible && foreground && !expanded && !reduce;
  const interact = useCallback(() => {
    lastInput.current = performance.now();
    setWaiting(true);
  }, []);
  const zoom = useCallback(open => {
    setExpanded(open);
    interact();
  }, [interact]);
  useEffect(() => {
    const update = () => setForeground(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (!available) return;
    let timer;
    function tick() {
      const remaining = idleDelay - (performance.now() - lastInput.current);
      if (waiting && remaining > 0) { timer = setTimeout(tick, remaining); return; }
      setWaiting(false);
      advance();
    }
    timer = setTimeout(tick, waiting ? idleDelay : duration);
    return () => clearTimeout(timer);
  }, [available, waiting, index, duration]);
  function play(value) {
    setEnabled(value);
    setWaiting(false);
  }
  return { running:available && !waiting, inView:visible && foreground, enabled, play, zoom, interact };
}

function Phone({ scene, label, width, guide, onInteract, onSwipe, onZoom, onReady, previewControls, active = true }) {
  const iframe = useRef(null);
  const [reset, setReset] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const activity = useEffectEvent(() => onInteract?.());
  const swipe = useEffectEvent(direction => onSwipe?.(direction));
  const ready = useEffectEvent(() => onReady?.());
  const canSwipe = !!onSwipe;
  useEffect(() => {
    if (!active || !loaded) return;
    // Keep the previous display in place through the new iframe's first paint.
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(ready); });
    return () => cancelAnimationFrame(frame);
  }, [active, loaded]);
  const restart = () => { onInteract?.(); setLoaded(false); setReset(n => n + 1); };

  useEffect(() => {
    if (!loaded) return;
    const frame = iframe.current;
    const doc = frame.contentDocument;
    function interrupt(e) {
      if (active && e.isTrusted && (e.type !== "pointermove" || e.buttons)) activity();
    }
    const detachDrag = dragToScroll(doc, canSwipe ? swipe : null);
    // Keep the mockup in place when the page is scrolled with a wheel.
    const wheel = event => {
      // The enlarged phone handles its own scrolling, including nested lists.
      if (frame.closest('.mockup-zoom__overlay[open]')) return;
      // Scroll long insurer details and checkout inside the phone until they reach an edge.
      const scroller = event.target.closest?.(".asa-log, .address-fields, .address-results, .checkout-scroll, .sheet")
        || (doc.querySelector(".insurer-profile") && doc.scrollingElement);
      if (scroller && (event.deltaY > 0
        ? scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1
        : event.deltaY < 0 && scroller.scrollTop > 0)) {
        if (active) activity();
        return;
      }
      event.preventDefault();
      window.scrollBy({ top: event.deltaY, left: event.deltaX, behavior: "instant" });
    };
    doc.addEventListener("wheel", wheel, { passive: false });
    const style = doc.createElement("style");
    style.textContent = `html, body { overscroll-behavior: contain; }
      ${canSwipe ? `
        body, body *:not(input, textarea, [contenteditable=true]) {
          -webkit-user-select:none !important;
          user-select:none !important;
        }
      ` : ""}
      ${phoneStyles}
      * { scrollbar-width: none !important; } *::-webkit-scrollbar { display: none !important; }`;
    const detachAsa = attachAsaPreview(doc);
    doc.head.appendChild(style);
    const syncTheme = () => doc.documentElement.classList.toggle("theme-dark", document.documentElement.classList.contains("dark"));
    syncTheme();
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const events = ["pointerdown", "pointermove", "pointerup", "keydown", "input", "touchmove"];
    events.forEach(name => doc.addEventListener(name, interrupt, true));
    return () => { detachAsa(); detachDrag(); themeObserver.disconnect(); style.remove(); doc.removeEventListener("wheel", wheel); events.forEach(name => doc.removeEventListener(name, interrupt, true)); };
  }, [loaded, active, canSwipe]);

  useEffect(() => {
    if (!loaded || !guide) return;
    const doc = iframe.current.contentDocument;
    if (guide === comparison) doc.querySelector(".pair-sheet .close")?.click();
    if (guide === askAsa) {
      doc.querySelector('.asa-chat [aria-label="بستن گفتگو"]')?.click();
      doc.defaultView.scrollTo({ top:0, behavior:"instant" });
    }
    const pointer = createGuidePointer(doc);
    const timers = [];
    for (const [index, action] of guide.entries()) {
      const [at, selector, steps] = action;
      const travel = steps?.travel ?? 575;
      const get = () => doc.querySelector(selector);
      if (steps === "scroll") {
        timers.push(setTimeout(() => doc.defaultView.scrollTo({ top:140, behavior:"smooth" }), at));
        continue;
      }
      if (steps?.text) {
        // Update the controlled field without focusing the phone or opening a mobile keyboard.
        const view = doc.defaultView;
        const setValue = Object.getOwnPropertyDescriptor(view.HTMLTextAreaElement.prototype, "value").set;
        for (let i = 1; i <= steps.text.length; i++) {
          timers.push(setTimeout(() => {
            const field = get();
            if (!field) return;
            setValue.call(field, steps.text.slice(0, i));
            field.dispatchEvent(new view.Event("input", { bubbles:true }));
          }, at + i * 28));
        }
        continue;
      }
      const slider = typeof steps === "number";
      const target = () => slider ? get()?.querySelector(".amount-thumb-position") : get();
      const hold = slider ? steps * 300 : 0;
      const next = guide[index+1];
      const continuous = next && !next[2]?.text && (next[0] - at < 1150 || next[1].startsWith(".pair-stat"));
      timers.push(setTimeout(() => {
        const node = target();
        if (node) pointer.approach(node, travel, steps?.bend);
      }, at - travel - 80));
      timers.push(setTimeout(() => {
        const node = target();
        if (node) pointer.press(node, hold);
      }, at - 95));
      if (slider) {
        for (let i = 0; i < steps; i++) {
          timers.push(setTimeout(() => get()?.dispatchEvent(
            new KeyboardEvent("keydown", { key:"ArrowLeft", bubbles:true })
          ), at + i * 300));
        }
      }
      timers.push(setTimeout(() => {
        const node = target();
        if (!node) return;
        pointer.release(node, continuous);
        if (slider || node.disabled) return;
        if (node.matches(".pair-open, .pair-sheet button, .pair-stat, .asa-trigger, .asa-chat button")) {
          node.animate([{scale:1}, {scale:.95,offset:.21}, {scale:1.018,offset:.65}, {scale:1}],
            {duration:320, easing:"ease-out"});
        }
        node.click();
        if (guide === askAsa && node.matches(".asa-trigger")) {
          timers.push(setTimeout(() => {
            doc.querySelector('.asa-chat [aria-label="گفت‌وگوی تازه"]')?.click();
            doc.querySelector(".asa-chat")?.classList.add("asa-scripted");
          }, 40));
        }
      }, at + hold));
    }
    return () => {
      timers.forEach(clearTimeout);
      pointer.destroy();
    };
  }, [guide, loaded]);

  return <PhoneResetContext.Provider value={restart}>
    <PhoneFrame label={label} width={width} interactive expandable radius={20} previewControls={previewControls} onPreviewOpen={() => onZoom(true)} onPreviewClose={() => onZoom(false)}>
      <iframe ref={iframe} key={reset} title={label} tabIndex={active ? 0 : -1}
        className="asan-app" src={`/demos/asan/index.html?scene=${scene}`}
        allow="camera 'none'; microphone 'none'; geolocation 'none'" onLoad={() => setLoaded(true)} />
    </PhoneFrame>
  </PhoneResetContext.Provider>;
}

function usePhoneSize(ref) {
  const [width, setWidth] = useState(232);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.min(232, Math.floor(entry.contentRect.width))));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

export function Walkthrough() {
  const ref = useRef(null);

  const nearby = useInView(ref, { once:true, margin:"400px" });
  const width = usePhoneSize(ref);
  const still = useReducedMotion();
  const [viewport, api] = useAnimateUICarousel({ align:"center", containScroll:false, loop:true, slidesToScroll:1, scale:.9, visible:2, watchFocus:false });
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [touched, setTouched] = useState({});
  const { running:autoplay, inView, interact:pause, zoom, play, enabled } = usePlayback(ref, index, scenes[index].duration, () => {
    if (index === scenes.length - 1) setRun(n => n + 1);
    api?.scrollNext();
  });
  const takeOver = () => {
    pause();
    // The scanner is a one-shot sequence. Only retain the other interactive
    // phones across visits, so a swipe cannot disable future scans.
    if (scenes[index].scene !== "scan") {
      setTouched(current => index in current ? current : { ...current, [index]: run });
    }
  };
  // The scanner starts timing on mount, even in a preloaded side slide.
  const scanPreviewOnly = scenes[index].scene !== "scan" || (!inView && enabled && !still);
  useEffect(() => {
    if (!api) return;
    const change = () => setIndex(api.selectedScrollSnap());
    change();
    api.on("select", change).on("reInit", change);
    return () => { api.off("select", change).off("reInit", change); };
  }, [api]);
  const choose = i => { play(enabled); api?.scrollTo(i, !!still); };
  const move = direction => { play(enabled); if (direction > 0) api?.scrollNext(!!still); else api?.scrollPrev(!!still); };
  return <figure ref={ref} className="case-study-block case-study__ui case-study-phones pindo-journey-carousel asan-tour">
    <div className="bitpin-gateway-carousel__root" role="region" aria-label="Interactive insurance walkthrough" aria-roledescription="carousel">
      <div className="asan-window bitpin-gateway-carousel__viewport" ref={viewport}
        onPointerDownCapture={event => {
          // Keep the outer carousel drag alive across embedded phone boundaries.
          if (event.pointerType === "mouse" && event.button === 0) {
            event.target.setPointerCapture(event.pointerId);
          }
        }}>
        <div className="bitpin-gateway-carousel__track">
          {scenes.map(({ scene, label, actions }, i) => <div key={label} className="asan-slide"
            data-active={index === i} role="group" aria-label={label} aria-roledescription="slide">
            <div className="asan-slide__content">
              <span>{label}</span>
              <motion.div className="asan-slide__phone" initial={false}
                animate={{ y: i === index || still ? 0 : 20, scale: i === index || still ? 1 : .96 }}
                transition={{ duration: still ? 0 : .7, ease:[.22,1,.36,1] }}>
                <div inert={i !== index} style={{width, minHeight:(width - 12) * 812 / 375 + 12}}>
                  {nearby && <Phone key={scene === "scan" && scanPreviewOnly ? "preview" : touched[i] ?? run}
                    {...{width, scene, label}} active={index === i}
                    guide={autoplay && i === index && !(i in touched) ? actions : null} onZoom={zoom} onInteract={takeOver} onSwipe={move}/>}
                </div>
                {i !== index && <button className="asan-side" tabIndex={-1} aria-label={`Show slide: ${label}`} onClick={() => choose(i)}/>}
              </motion.div>
            </div>
          </div>)}
        </div>
      </div>
      <button className="bitpin-gateway-carousel__arrow bitpin-gateway-carousel__arrow--prev" type="button"
        aria-label="Previous step" onClick={() => move(-1)}><CaretLeft size={17} aria-hidden="true"/></button>
      <button className="bitpin-gateway-carousel__arrow bitpin-gateway-carousel__arrow--next" type="button"
        aria-label="Next step" onClick={() => move(1)}><CaretRight size={17} aria-hidden="true"/></button>
      <div className="bitpin-gateway-carousel__controls">
        <StepPlayer activeStep={index} steps={scenes.length} pace={scenes[index].duration / 1000}
          isPlaying={autoplay} showPlay={!still} onPlayingChange={value => {
            if (value) { setTouched({}); setRun(n => n + 1); }
            play(value);
          }} onStepChange={choose}/>
      </div>
    </div>
    <figcaption>Tap a phone to take over. The card, quotes, reviews and claims networks are illustrative.</figcaption>
  </figure>;
}

const demos = {
  scan: scanDemo,
  offers: { actions:[[1250, ".amount-slider", 4]] },
  reviews: { duration:8200 },
  signin: { scene:"offers", actions:[[2350, ".offer-select"]] },
  compare: { duration:6200, actions:compareMetrics(1850) },
  chat: { duration:7300, actions:compareMetrics(2950) },
  match: { duration:6800, actions:[[2600, '.asa-prompts [data-topic="monthly"]', { bend:18 }]] },
  city: { duration:8800, actions:[[5200, ".asa-result"]] },
  address: { duration:9900, actions:[[2300, ".checkout-add"], [6100, ".address-map-actions .primary"]] },
  review: { duration:8200, actions:[[2400, ".checkout-choice:nth-child(2)"], [5400, ".checkout-schedule button"]] },
};

export function Explorer({ title, steps, kicker, funnelStages, funnelStage, funnelInsight, assistant = false }) {
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const [shown, setShown] = useState(0);
  const ref = useRef(null);
  const nearby = useInView(ref, { once:true, margin:"240px" });
  const width = usePhoneSize(ref);
  const [scene,,, focus] = steps[selected];
  const stage = focus?.stage ?? funnelStage;
  const duration = demos[scene]?.duration ?? 6500;
  const { running, enabled, play, zoom, interact, inView } = usePlayback(ref, selected, duration,
    () => setSelected(i => (i + 1) % steps.length));
  // Keep the visitor’s forms, messages and scroll position across rotations.
  const [retained, setRetained] = useState({});
  const takeOver = () => {
    interact();
    setRetained(current => current[scene] ? current : { ...current, [scene]:true });
  };
  function selectDemo(i) {
    if (i === selected) return;
    const next = steps[i][0];
    // Selecting a guided example starts it. Input inside a phone still takes over.
    if ((next === "scan" || next === "compare" || assistant) && !retained[next]) play(enabled);
    else interact();
    setSelected(i);
  }
  const playback = !reduce && <button className="mockup-zoom__trigger asan-play" type="button"
    aria-label={enabled ? "Pause autoplay" : "Start autoplay"} onClick={() => play(!enabled)}>
    {enabled ? <Pause size={14} weight="light" aria-hidden/> : <Play size={14} weight="light" aria-hidden/>}
  </button>;
  return <VizFrame title={title} kicker={kicker} className={assistant ? "asan-explorer asan-assistant" : "asan-explorer"}>
    <div className="asan-lab">
      <div className="asan-explorer__copy">
        {assistant && <AsaPortrait className="asan-portrait" label="Say hi to Asa"/>}
        {funnelStages && <div className="asan-explorer__funnel">
          <span>Hypothesis · {funnelStages[stage].label}</span>
          <PindoMiniFunnel key={stage} label="Hypothetical purchase funnel" stages={funnelStages.map(({ label, value }) => ({ label, before:value }))}
            shareAt={position => funnelShareAt(funnelStages, position)} activeIndex={stage} reduce={reduce}/>
          <p>{focus?.insight ?? funnelInsight}</p>
        </div>}
      <div className="asan-choices" role="group" aria-label={title}>
        {steps.map(([key, name, hint], i) => <button type="button" key={key} aria-label={name} aria-pressed={selected === i} onClick={() => selectDemo(i)}>
          <span>{name}</span><small>{hint}</small>
          {selected === i && running && <i className="asan-progress" aria-hidden style={{ animationDuration:duration + "ms" }}/>}
        </button>)}
        <div className="asan-hint">
          {steps.map(([key,,hint],i) => <p key={key} aria-hidden={i !== selected}>{hint}</p>)}
        </div>
      </div>
      </div>
      <div ref={ref} className="asan-handset">
        <AnimatePresence initial={false}>
          {nearby && steps.map(([key,label],i) => (selected === i || shown === i || retained[key]) &&
            <motion.div className="asan-scene" key={key} inert={selected !== i}
              data-active={selected === i} data-shown={shown === i}
              initial={{ opacity:0, y:reduce ? 0 : 5 }}
              animate={{ opacity:shown === i ? 1 : 0, y:shown === i || reduce ? 0 : 5 }}
              exit={{ opacity:0, y:reduce ? 0 : -4 }}
              transition={{ duration:reduce ? 0 : .32, ease:[.22,.72,.28,1] }}>
              <Phone key={key === "scan" && !inView && enabled && !reduce && !retained[key] ? "preview" : key}
                scene={demos[key]?.scene ?? key} label={label} width={width} active={selected === i}
                guide={running && selected === i && !retained[key] ? demos[key]?.actions : null}
                previewControls={selected === i ? playback : null} onReady={() => setShown(i)} onInteract={takeOver} onZoom={zoom}/>
            </motion.div>)}
        </AnimatePresence>
      </div>
    </div>
  </VizFrame>;
}
