import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { ArrowClockwise, ArrowsOut, BatteryFull, CellSignalFull, WifiHigh, X } from "@phosphor-icons/react";
import "./PhoneFrame.css";
import usePhoneDragScroll from "./usePhoneDragScroll.js";
import { playUiSound } from "../../lib/uiSounds.js";
import { useLenis } from "../../hooks/useLenis.jsx";

/** Logical size the mockup screens are designed at (iPhone points). */
export const SCREEN_W = 375;
export const SCREEN_H = 812;

export const FONT_FA = '"DM Sans", ui-sans-serif, system-ui, sans-serif';

/** iOS-style status bar. `tone` "dark" draws white glyphs for dark screens. */
export function StatusBar({ tone = "light", time = "9:41", color = tone === "dark" ? "#ffffff" : "#111111", background = "transparent" }) {
  return (
    <div
      className="flex h-11 shrink-0 items-center justify-between px-7 text-[15px] font-semibold"
      style={{ color, background, direction: "ltr", fontFamily: '"DM Sans", system-ui, sans-serif' }}
    >
      <span className="w-16">{time}</span>
      <span className="flex w-16 items-center justify-end gap-1">
        <CellSignalFull size={16} weight="fill" />
        <WifiHigh size={16} weight="bold" />
        <BatteryFull size={22} weight="fill" />
      </span>
    </div>
  );
}

/**
 * A light phone bezel around a screen built at 375×812pt, scaled to `width`.
 * Children render inside the screen; layout them as a flex column.
 */
const PhoneExpandedContext = createContext(false);
export function usePhoneExpanded() { return useContext(PhoneExpandedContext); }

const bezel = 6;
let zoomObserverCount = 0;
function updateNearestZoom(event) {
  if (event.pointerType === "touch" || document.querySelector(".mockup-zoom__overlay[open]")) return;
  let nearest = null;
  let best = Infinity;
  const frames = document.querySelectorAll(".mockup-zoom");
  for (const frame of frames) {
    if (frame.closest("[inert]")) continue;
    const rect = frame.getBoundingClientRect();
    const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
    const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
    if (dx > 18 || dy > 32 || !rect.width || !rect.height) continue;
    const button = frame.querySelector(".mockup-zoom__trigger");
    if (!button) continue;
    const target = button.getBoundingClientRect();
    const score = Math.hypot(event.clientX - (target.left + target.width / 2), event.clientY - (target.top + target.height / 2));
    if (score < best) { best = score; nearest = frame; }
  }
  for (const frame of frames) frame.toggleAttribute("data-zoom-near", frame === nearest);
}

export const PhoneDragScrollContext = createContext(false);
export const PhoneResetContext = createContext(null);

export default function PhoneFrame({ expandable = false, ...props }) {
  const onReset = useContext(PhoneResetContext);
  return expandable || onReset ? <ExpandablePhoneFrame {...props} allowZoom={expandable} onReset={onReset} /> : <PhoneBezel {...props} />;
}

function ExpandablePhoneFrame({ allowZoom, onReset, width = 220, label, expandedChildren, onPreviewOpen, onPreviewClose, previewControls, children, ...props }) {
  const inline = useRef(null);
  const enlarged = useRef(null);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const animation = useRef(null);
  const placeholder = useRef(null);
  const [host] = useState(() => document.createElement("div"));
  const [previewWidth, setPreviewWidth] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const lenis = useLenis();
  useEffect(() => {
    if (!previewOpen || !lenis) return undefined;
    const wasStopped = lenis.isStopped;
    if (!wasStopped) lenis.stop();
    return () => { if (!wasStopped) lenis.start(); };
  }, [previewOpen, lenis]);

  useEffect(() => {
    if (zoomObserverCount++ === 0) document.addEventListener("pointermove", updateNearestZoom, { passive: true });
    return () => {
      if (--zoomObserverCount === 0) document.removeEventListener("pointermove", updateNearestZoom);
    };
  }, []);

  useLayoutEffect(() => {
    inline.current.append(host);
    const observer = new ResizeObserver(() => {
      if (dialog.current.open) resizePreview();
    });
    observer.observe(dialog.current);
    return () => observer.disconnect();
  }, [host]);

  function resizePreview() {
    const { clientWidth, clientHeight } = dialog.current;
    setPreviewWidth(Math.floor(Math.min(410, clientWidth - 32, (clientHeight - 48 - bezel * 2) * SCREEN_W / SCREEN_H + bezel * 2)));
  }

  // Atomic moves keep a running embedded app (including its form state) alive.
  function movePreview(container) {
    if (container.moveBefore && host.isConnected && host.querySelector("iframe")) {
      container.moveBefore(host, null);
    } else container.append(host);
  }

  function openPreview() {
    onPreviewOpen?.();
    setPreviewOpen(true);
    const start = host.getBoundingClientRect();
    const copy = host.cloneNode(true);
    copy.querySelectorAll("iframe").forEach(frame => frame.remove());
    copy.setAttribute("aria-hidden", "true");
    copy.inert = true;
    copy.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    inline.current.append(copy);
    placeholder.current = copy;
    dialog.current.showModal();
    movePreview(enlarged.current);
    flushSync(resizePreview);
    const end = host.getBoundingClientRect();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animation.current = host.animate([
        { transform: `translate(${start.left - end.left}px, ${start.top - end.top}px) scale(${start.width / end.width}, ${start.height / end.height})` },
        { transform: "translate(0, 0) scale(1)" },
      ], { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
  }

  function closePreview() {
    playUiSound("hush");
    setPreviewOpen(false);
    dialog.current.close();
  }

  function restorePreview() {
    animation.current?.cancel();
    placeholder.current?.remove();
    placeholder.current = null;
    movePreview(inline.current);
    setPreviewWidth(null);
    trigger.current.focus({ preventScroll: true });
    onPreviewClose?.();
  }

  return (
    <div className="mockup-zoom" onPointerUp={(event) => { if (previewOpen) event.stopPropagation(); }} style={{ width, height: (width - bezel * 2) * SCREEN_H / SCREEN_W + bezel * 2 }}>
      <div ref={inline} />
      {onReset && <button className="mockup-zoom__trigger mockup-zoom__reset" type="button"
        data-with-zoom={allowZoom || undefined} aria-label={`Reset ${label || "screen"}`} onClick={onReset}>
        <ArrowClockwise size={14} weight="light" aria-hidden="true" />
      </button>}
      {allowZoom && <button ref={trigger} className="mockup-zoom__trigger" type="button" aria-label={`Enlarge ${label || "screen"}`} aria-haspopup="dialog" onClick={openPreview}>
        <ArrowsOut size={14} weight="light" aria-hidden="true" />
      </button>}
      {previewControls}
      {createPortal(<dialog
        ref={dialog}
        className="mockup-zoom__overlay"
        aria-label={`Enlarged preview: ${label || "screen"}`}
        onClose={restorePreview}
        onPointerDown={(event) => event.stopPropagation()}
        onPointerMove={(event) => event.stopPropagation()}
        onPointerUp={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
        onCancel={(event) => { event.preventDefault(); closePreview(); }}
        onClick={(event) => { if (event.target === event.currentTarget) closePreview(); }}
        data-lenis-prevent
      >
        <button className="mockup-zoom__close" type="button" aria-label="Close enlarged screen" autoFocus onClick={closePreview}>
          <X size={17} aria-hidden="true" />
        </button>
        <div ref={enlarged} className="mockup-zoom__preview" />
      </dialog>, document.body)}
      {createPortal(<PhoneExpandedContext.Provider value={previewOpen}><PhoneBezel {...props} label={label} width={previewWidth ?? width} expanded={previewWidth !== null}>{previewOpen && expandedChildren ? expandedChildren : children}</PhoneBezel></PhoneExpandedContext.Provider>, host)}
    </div>
  );
}

function PhoneBezel({ width = 220, children, screenClassName = "bg-white", label, interactive = false, radius = 26, expanded = false }) {
  const dragOnly = useContext(PhoneDragScrollContext);
  const { ref, handlers } = usePhoneDragScroll(dragOnly, expanded);
  const scale = (width - bezel * 2) / SCREEN_W;
  const screenH = SCREEN_H * scale;

  return (
    <div
      ref={ref}
      {...handlers}
      className="mockup-phone__bezel relative shrink-0 bg-[var(--mockup-phone-bezel)]"
      onPointerDown={(event) => { if (expanded) event.stopPropagation(); }}
      onPointerMove={(event) => { if (expanded) event.stopPropagation(); }}
      onPointerUp={(event) => { if (expanded) event.stopPropagation(); }}
      onWheel={(event) => { if (expanded) event.stopPropagation(); }}
      style={{
        width,
        height: screenH + bezel * 2,
        padding: bezel,
        borderRadius: radius,
      }}
      role={label ? (interactive ? "group" : "img") : undefined}
      aria-label={label}
      data-mockup-expanded={expanded || undefined}
      data-phone-drag-scroll={dragOnly || undefined}
    >
      <div className="relative overflow-hidden" style={{ width: width - bezel * 2, height: screenH, borderRadius: Math.max(0, radius - bezel) }}>
        <div
          className={`mockup-phone__screen case-study-artwork absolute left-0 top-0 flex flex-col ${screenClassName}`}
          style={{
            width: SCREEN_W,
            height: SCREEN_H,
            "--mockup-scale": scale,
            fontFamily: FONT_FA,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * A rectangle cut from a source image (natural-pixel coordinates), drawn at
 * `width` — used to reuse real photos from an original screenshot.
 */
export function ImageCrop({ src, natural, x, y, w, h, width, className = "", style }) {
  const s = width / w;
  return (
    <div
      aria-hidden
      className={className}
      style={{
        width,
        height: h * s,
        backgroundImage: `url(${src})`,
        backgroundSize: `${natural[0] * s}px ${natural[1] * s}px`,
        backgroundPosition: `${-x * s}px ${-y * s}px`,
        backgroundRepeat: "no-repeat",
        ...style,
      }}
    />
  );
}
