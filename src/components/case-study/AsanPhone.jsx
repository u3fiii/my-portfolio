import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { CaretLeft, CaretRight, Pause, Play } from "@phosphor-icons/react";
import useAnimateUICarousel from "@animate-ui/react/primitives/carousel";
import PhoneFrame, { PhoneResetContext } from "../mockups/PhoneFrame.jsx";
import { StepPlayer } from "../ui/bencho-step-player/StepPlayer";
import { VizFrame } from "./viz.jsx";
import Asa from "./asan/Asa.jsx";
import PindoMiniFunnel from "./PindoMiniFunnel.jsx";

// Each action uses the same controls as the visitor. No page navigation,
// camera permission or credentials are needed to play the walkthrough.
const scenes = [
  { scene: "plate", label: "Scan the vehicle card", duration: 14100, actions: [
    [800, ".scan-icon-button"], [2500, ".camera-permission .primary"],
    [5050, ".camera-confirm"], [8300, ".camera-confirm"], [9600, ".quote-next button"],
  ] },
  { scene: "offers", label: "Compare offers", duration: 11500, actions: [
    [850, ".amount-slider", 5], [3200, ".pair-open"], [4400, '[data-insurer="a"]'],
    [5350, '[data-insurer="e"]'], [6450, ".pair-submit"], [8850, '.pair-stat[data-metric="centers"]'],
  ] },
  { scene: "offers", label: "Ask Asa", duration: 10800, actions: [
    [600, ".offer-list", "scroll"], [2050, ".asa-trigger"],
    [2650, ".asa-chat textarea", { text:"تعاون و آسیا رو مقایسه کن" }],
    [4300, '.asa-chat button[type="submit"]'],
  ] },
];

// Inside the iframe, allow the same grab-to-scroll gesture as the Pindo phones.
// Leave native touch, text editing, the map and all sliders to the app.
function dragToScroll(doc, onSwipe) {
  const events = new AbortController();
  const options = { capture: true, signal: events.signal };
  let start, dragged, swipe;
  doc.addEventListener("pointerdown", event => {
    start = null;
    dragged = false;
    swipe = false;
    if (event.pointerType !== "mouse" || event.button ||
        event.target.closest("input,textarea,select,[role=slider],.address-map,.sheet-title,[data-wheel-picker]")) return;
    start = { node:event.target, x:event.clientX, y:event.clientY };
  }, options);
  doc.addEventListener("pointermove", event => {
    if (!start || !(event.buttons & 1) || swipe) return;
    const dx = start.x - event.clientX, dy = start.y - event.clientY;
    if (!dragged && Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
    if (!dragged) {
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
    if (swipe && start && Math.abs(event.clientX - start.x) > 40) onSwipe(event.clientX < start.x ? 1 : -1);
    if (!swipe) start = null;
  }, options);
  doc.addEventListener("dragstart", event => { if (start) event.preventDefault(); }, options);
  doc.addEventListener("click", event => {
    if ((dragged || swipe) && event.detail) { event.preventDefault(); event.stopPropagation(); }
    dragged = false; swipe = false; start = null;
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
  return { running:available && !waiting, enabled, play, zoom, interact };
}

function Phone({ scene, label, width, guide, onInteract, onSwipe, onZoom, onReady, previewControls, active = true }) {
  const iframe = useRef(null);
  const [reset, setReset] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [pointer, setPointer] = useState(null);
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
      // Give checkout and the branch directory the wheel until they reach an edge.
      const scroller = event.target.closest?.(".asa-log, .address-fields, .address-results, .checkout-scroll, .sheet")
        || (doc.querySelector(".branch-cities") && doc.scrollingElement);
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
      .amount-thumb-position::after {
        content:""; position:absolute; inset:50% auto auto 50%; width:44px; height:44px;
        border:3px solid white; box-shadow:0 0 0 5px #ffffff42; border-radius:50%;
        pointer-events:none; opacity:0; transform:translate(-50%,-50%) scale(1.16);
        transition:opacity .22s ease, transform .32s ease;
      }
      html.theme-dark .amount-thumb-position::after { filter:invert(1); }
      .amount-slider[data-guided] .amount-thumb-position::after {
        opacity:1; transform:translate(-50%,-50%) scale(1);
      }
      * { scrollbar-width: none !important; } *::-webkit-scrollbar { display: none !important; }`;
    doc.head.appendChild(style);
    const syncTheme = () => doc.documentElement.classList.toggle("theme-dark", document.documentElement.classList.contains("dark"));
    syncTheme();
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const events = ["pointerdown", "pointermove", "pointerup", "keydown", "input", "touchmove"];
    events.forEach(name => doc.addEventListener(name, interrupt, true));
    return () => { detachDrag(); themeObserver.disconnect(); style.remove(); doc.removeEventListener("wheel", wheel); events.forEach(name => doc.removeEventListener(name, interrupt, true)); };
  }, [loaded, active, canSwipe]);

  useEffect(() => {
    if (!loaded || !guide) return;
    const doc = iframe.current.contentDocument;
    const timers = [];
    for (const [at, selector, steps] of guide) {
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
            if (!field || doc.querySelector(".asa-turn")) return;
            setValue.call(field, steps.text.slice(0, i));
            field.dispatchEvent(new view.Event("input", { bubbles:true }));
          }, at + i * 44));
        }
        continue;
      }
      if (steps) {
        // Attach the gesture to the live thumb so its spring and the hint never diverge.
        timers.push(setTimeout(() => get()?.setAttribute("data-guided", ""), at - 340));
        for (let i = 0; i < steps; i++) {
          timers.push(setTimeout(() => get()?.dispatchEvent(
            new KeyboardEvent("keydown", { key:"ArrowLeft", bubbles:true })
          ), at + i * 300));
        }
        timers.push(setTimeout(() => get()?.removeAttribute("data-guided"), at + steps * 300 + 240));
        continue;
      }
      timers.push(setTimeout(() => {
        const node = get();
        if (!node) return;
        const { left, top, width, height } = node.getBoundingClientRect();
        setPointer({ x: left + width / 2, y: top + height / 2, at, pressed: false });
      }, at - 620));
      timers.push(setTimeout(() => {
        const node = get();
        if (!node) return;
        setPointer(p => p ? { ...p, pressed: true } : p);
        node.click();
      }, at));
      timers.push(setTimeout(() => setPointer(p => p?.at === at ? { ...p, pressed: false } : p), at + 240));
      timers.push(setTimeout(() => setPointer(p => p?.at === at ? { ...p, hidden: true } : p), at + 370));
    }
    return () => {
      timers.forEach(clearTimeout);
      doc.querySelector("[data-guided]")?.removeAttribute("data-guided");
      setPointer(null);
    };
  }, [guide, loaded]);

  return <PhoneResetContext.Provider value={restart}>
    <PhoneFrame label={label} width={width} interactive expandable radius={20} previewControls={previewControls} onPreviewOpen={() => onZoom(true)} onPreviewClose={() => onZoom(false)}>
      <iframe ref={iframe} key={reset} title={label} tabIndex={active ? 0 : -1}
        className="asan-app" src={`/demos/asan/index.html?scene=${scene}`}
        allow="camera 'none'; microphone 'none'; geolocation 'none'" onLoad={() => setLoaded(true)} />
      {pointer && <motion.span className="asan-tap" aria-hidden initial={{ opacity:0, x:pointer.x - 28, y:pointer.y + 35 }}
        animate={{ opacity:pointer.hidden ? 0 : 1, x:pointer.x, y:pointer.y, scale:pointer.pressed ? .78 : 1 }} transition={{ duration:.48, ease:[.22,1,.36,1] }}>
        <i/>
      </motion.span>}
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
  const { running:autoplay, interact:pause, zoom, play, enabled } = usePlayback(ref, index, scenes[index].duration, () => {
    if (index === scenes.length - 1) setRun(n => n + 1);
    api?.scrollNext();
  });
  const takeOver = () => {
    pause();
    setTouched(current => index in current ? current : { ...current, [index]: run });
  };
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
      <div className="asan-window bitpin-gateway-carousel__viewport" ref={viewport}>
        <div className="bitpin-gateway-carousel__track">
          {scenes.map(({ scene, label, actions }, i) => <div key={label} className="asan-slide"
            data-active={index === i} role="group" aria-label={label} aria-roledescription="slide">
            <div className="asan-slide__content">
              <span>{label}</span>
              <motion.div className="asan-slide__phone" initial={false}
                animate={{ y: i === index || still ? 0 : 20, scale: i === index || still ? 1 : .96 }}
                transition={{ duration: still ? 0 : .7, ease:[.22,1,.36,1] }}>
                <div inert={i !== index} style={{width, minHeight:(width - 12) * 812 / 375 + 12}}>
                  {nearby && <Phone key={touched[i] ?? run} {...{width, scene, label}} active={index === i}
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
    <figcaption>Tap a phone to take over. The card, quotes and claims networks are illustrative.</figcaption>
  </figure>;
}

const demos = {
  scan: { duration:9400, actions:[[2910, ".camera-confirm"], [6450, ".camera-confirm"]] },
  offers: { actions:[[1250, ".amount-slider", 4]] },
  profile: { duration:8300, actions:[[1900, ".installment-row:nth-child(2) button"], [4950, ".installment-row:nth-child(5) button"]] },
  signin: { scene:"offers", actions:[[2350, ".offer-select"]] },
  compare: { duration:13500, actions:[
    [3600, '.pair-stat[data-metric="annual"]'],
    [6600, '.pair-stat[data-metric="today"]'],
    [9800, '.pair-stat[data-metric="centers"]'],
  ] },
  chat: { duration:10500, actions:[[4700, '.pair-stat[data-metric="today"]'], [7700, '.pair-stat[data-metric="centers"]']] },
  match: { duration:10300, actions:[[1700, ".asa-start"], [3600, '[data-choice="monthly"]'], [5450, '[data-choice="branches"]']] },
  city: { duration:8800, actions:[[5200, ".asa-result"]] },
  address: { duration:9900, actions:[[2300, ".checkout-add"], [6100, ".address-map-actions .primary"]] },
  review: { duration:8200, actions:[[2400, ".checkout-choice:nth-child(2)"], [5400, ".checkout-schedule button"]] },
};

function AsaPortrait({ scene }) {
  const ref = useRef(null);
  const visible = useInView(ref, { amount:.5 });
  const [greeting, greet] = useState(false);
  const [mood, setMood] = useState("idle");
  useEffect(() => {
    if (!visible) return;
    setMood(scene === "match" ? "listening" : "thinking");
    const answer = setTimeout(() => setMood(scene === "match" ? "welcome" : "speaking"), 730);
    const rest = setTimeout(() => setMood("idle"), 1960);
    return () => { clearTimeout(answer); clearTimeout(rest); };
  }, [scene, visible]);
  useEffect(() => {
    if (!greeting) return;
    const timer = setTimeout(() => greet(false), 880);
    return () => clearTimeout(timer);
  }, [greeting]);
  return <button type="button" className="asan-portrait" ref={ref} aria-label="Say hi to Asa" onClick={() => greet(true)}>
    <Asa mood={greeting ? "delighted" : mood}/>
  </button>;
}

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
  const { running, enabled, play, zoom, interact } = usePlayback(ref, selected, duration,
    () => setSelected(i => (i + 1) % steps.length));
  // Keep the visitor’s forms, messages and scroll position across rotations.
  const [retained, setRetained] = useState({});
  const takeOver = () => {
    interact();
    setRetained(current => current[scene] ? current : { ...current, [scene]:true });
  };
  const playback = !reduce && <button className="mockup-zoom__trigger asan-play" type="button"
    aria-label={enabled ? "Pause autoplay" : "Start autoplay"} onClick={() => play(!enabled)}>
    {enabled ? <Pause size={14} weight="light" aria-hidden/> : <Play size={14} weight="light" aria-hidden/>}
  </button>;
  return <VizFrame title={title} kicker={kicker} className={assistant ? "asan-explorer asan-assistant" : "asan-explorer"}>
    <div className="asan-lab">
      <div className="asan-explorer__copy">
        {assistant && <AsaPortrait scene={scene}/>}
        {funnelStages && <div className="asan-explorer__funnel">
          <span>Hypothesis · {funnelStages[stage].label}</span>
          <PindoMiniFunnel key={stage} label="Hypothetical purchase funnel" stages={funnelStages} activeIndex={stage} reduce={reduce}/>
          <p>{focus?.insight ?? funnelInsight}</p>
        </div>}
      <div className="asan-choices" role="group" aria-label={title}>
        {steps.map(([key, name, hint], i) => <button type="button" key={key} aria-label={name} aria-pressed={selected === i} onClick={() => { interact(); setSelected(i); }}>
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
              <Phone scene={demos[key]?.scene ?? key} label={label} width={width} active={selected === i}
                guide={running && selected === i && !retained[key] ? demos[key]?.actions : null}
                previewControls={selected === i ? playback : null} onReady={() => setShown(i)} onInteract={takeOver} onZoom={zoom}/>
            </motion.div>)}
        </AnimatePresence>
      </div>
    </div>
  </VizFrame>;
}
