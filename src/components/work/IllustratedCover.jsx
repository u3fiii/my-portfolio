import { useEffect, useId, useRef } from "react";
import { gsap } from "gsap";
import { scenes } from "./coverScenes.jsx";

// The poster and the SVG use the same crop and the same responsive image.
// Each card owns its timeline, including when a second copy appears in Related.
export default function IllustratedCover({ illustration, card, className = "h-full w-full", ...poster }) {
  const id = useId();
  const root = useRef(null);
  const scene = scenes[illustration];
  useEffect(() => {
    if (!scene) return;
    const container = root.current;
    const target = card ? container.closest("a, article") : container;
    const layer = container.querySelector("svg");
    const photo = container.querySelector("img");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timeline, hovered = false, focused = false;
    function sync() {
      if (reduce.matches || !(hovered || focused)) {
        if (!timeline) return;
        // A short exit crossfade avoids playing a story backwards on leave.
        gsap.to(layer, { opacity: 0, duration: reduce.matches ? 0 : .32, overwrite: true,
          onComplete: () => timeline.pause(0) });
        return;
      }
      if (!photo.naturalWidth) return;
      if (!timeline) {
        layer.querySelector("image").setAttribute("href", photo.currentSrc);
        timeline = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
        scene.animate(timeline, gsap.utils.selector(layer));
      }
      gsap.to(layer, { opacity: 1, duration: .16, overwrite: true });
      timeline.play();
    }
    function enter(event) {
      if (event.pointerType === "touch") return;
      hovered = true;
      sync();
    }
    function leave() { hovered = false; sync(); }
    function focus() { focused = target.matches(":focus-visible"); sync(); }
    function blur() { focused = false; sync(); }
    function reset() { focused = hovered = false; sync(); }
    const events = { pointerenter: enter, pointerleave: leave, pointercancel: leave, focus, blur };
    for (const [type, handler] of Object.entries(events)) target.addEventListener(type, handler);
    window.addEventListener("blur", reset);
    reduce.addEventListener("change", sync);
    photo.addEventListener("load", sync);
    return () => {
      for (const [type, handler] of Object.entries(events)) target.removeEventListener(type, handler);
      window.removeEventListener("blur", reset);
      reduce.removeEventListener("change", sync);
      photo.removeEventListener("load", sync);
      gsap.killTweensOf(layer);
      timeline?.revert();
    };
  }, [card, scene]);

  return (
    <div ref={root} data-cover={illustration} className={"relative overflow-hidden " + className}>
      <img {...poster} loading={card ? "lazy" : undefined} decoding="async" draggable={false}
        className="block h-full w-full object-cover" />
      {scene && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
          aria-hidden="true" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice">
          <defs>
            <image id={id} width="960" height="540" />
            <linearGradient id={id + "-shine"}>
              <stop stopColor="white" stopOpacity="0" />
              <stop offset=".54" stopColor="white" stopOpacity=".52" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
          </defs>
          <scene.Art id={id} photo={"#" + id} url={key => "url(#" + id + "-" + key + ")"} />
        </svg>
      )}
    </div>
  );
}
