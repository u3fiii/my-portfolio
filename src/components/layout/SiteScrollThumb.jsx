import { useEffect, useRef } from "react";
import { useLenis } from "../../hooks/useLenis.jsx";

const desktopQuery = "(min-width: 768px) and (hover: hover) and (pointer: fine)";
const edge = 8;

function metrics() {
  const viewport = document.documentElement.clientHeight;
  const content = document.documentElement.scrollHeight;
  const track = Math.max(0, viewport - 2 * edge);
  const height = Math.min(track, Math.max(40, track * viewport / content));
  return { height, travel: track - height, maxScroll: content - viewport };
}

export default function SiteScrollThumb() {
  const lenis = useLenis();
  const ref = useRef(null);
  const drag = useRef(null);

  useEffect(() => {
    const thumb = ref.current;
    const desktop = window.matchMedia(desktopQuery);
    const update = () => {
      const { height, travel, maxScroll } = metrics();
      thumb.hidden = !desktop.matches || maxScroll <= 0;
      if (thumb.hidden) return;
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      thumb.style.height = `${height}px`;
      thumb.style.transform = `translateY(${edge + progress * travel}px)`;
    };
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    desktop.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      desktop.removeEventListener("change", update);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="site-scroll-thumb"
      hidden
      aria-hidden="true"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { y: event.clientY, scroll: window.scrollY };
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        const { travel, maxScroll } = metrics();
        if (travel <= 0) return;
        const top = drag.current.scroll + (event.clientY - drag.current.y) * maxScroll / travel;
        if (lenis) lenis.scrollTo(top, { immediate: true });
        else window.scrollTo({ top, behavior: "instant" });
      }}
      onLostPointerCapture={() => { drag.current = null; }}
    />
  );
}
