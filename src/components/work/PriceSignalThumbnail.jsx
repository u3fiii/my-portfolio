import { useEffect, useRef, useState } from "react";
import { QuotaGauge } from "./vendor/motion-brew/QuotaGauge.tsx";
import "./PriceSignalThumbnail.css";

export default function PriceSignalThumbnail() {
  const root = useRef(null);
  const [active, setActive] = useState(false);
  const [value, setValue] = useState(950);

  useEffect(() => {
    const link = root.current?.closest("a");
    if (!link) return;
    const enter = () => setActive(true);
    const leave = () => setActive(false);
    link.addEventListener("pointerenter", enter);
    link.addEventListener("pointerleave", leave);
    link.addEventListener("focus", enter);
    link.addEventListener("blur", leave);
    return () => {
      link.removeEventListener("pointerenter", enter);
      link.removeEventListener("pointerleave", leave);
      link.removeEventListener("focus", enter);
      link.removeEventListener("blur", leave);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(active ? 2100 : 950);
      return;
    }
    const values = active ? [2100, 2290, 1960, 2180] : [950, 1130, 820, 1020];
    setValue(values[0]);
    let index = 0;
    const timer = window.setInterval(() => setValue(values[index++ % values.length]), 2400);
    return () => window.clearInterval(timer);
  }, [active]);

  return <div ref={root} className="price-signal-thumb" aria-hidden="true">
    <div className="price-signal-thumb__gauge">
      <QuotaGauge value={value} active={active} ticks={11} />
    </div>
  </div>;
}
