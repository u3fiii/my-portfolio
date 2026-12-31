import { useEffect, useRef, useState } from "react";
import { GradientCard } from "./vendor/motion-brew/GradientCard.tsx";
import "./PriceSignalThumbnail.css";

const palette = {
  young: ["#2677e9", "#37a9f4", "#716af1", "#a7d6fa"],
  even: ["#3188ee", "#5fbdf4", "#798af0", "#b3c9f3"],
  old: ["#3757b3", "#5789e1", "#8264c2", "#aab9e5"],
};

export default function PriceSignalThumbnail() {
  const root = useRef(null);
  const [scale, setScale] = useState(0.5);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const update = () => setScale(Math.min(node.clientWidth / 440, node.clientHeight / 340));
    const observer = new ResizeObserver(update);
    observer.observe(node);
    update();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const link = root.current?.closest("a");
    if (!link) return;
    const enter = (event) => { if (event.pointerType !== "touch") setHovered(true); };
    const leave = () => setHovered(false);
    link.addEventListener("pointerenter", enter);
    link.addEventListener("pointerleave", leave);
    return () => {
      link.removeEventListener("pointerenter", enter);
      link.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={root} className="price-signal-thumb" aria-hidden="true" inert>
      <div className="price-signal-thumb__card" style={{ "--thumbnail-scale": scale }}>
        <GradientCard
          label="Price signal"
          value={68}
          reference={70}
          min={40}
          max={100}
          palette={palette}
          autoMove={hovered}
          caption={(_, gap) => gap < 0 ? "A little below market" : gap > 0 ? "A little above market" : "Right on market"}
        />
      </div>
    </div>
  );
}
