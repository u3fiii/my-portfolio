import { useEffect, useRef, useState } from "react";
import useTheme from "../../hooks/useTheme.js";
import { mountCar } from "./carRenderer.js";

// "Low Poly Small car" by scailman (Sketchfab), CC BY 4.0 — credited in the figure caption.
const MODEL_URL = "/models/low-poly-car/model.glb";

/**
 * A slowly turning 3D car, sized to its container. Drawn by the page's one
 * shared renderer (see carRenderer.js); pauses off-screen, holds still for
 * reduced motion, and shows a soft shimmer until the model is ready.
 */
export default function CarModel3D({ className = "", modelUrl = MODEL_URL, paint = null, mono = false, startAngle = -0.6 }) {
  const { isDark } = useTheme();
  const carRef = useRef(null);
  const themeRef = useRef(isDark);
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    themeRef.current = isDark;
    carRef.current?.update({ dark: isDark });
  }, [isDark]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    setReady(false);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let car;
    const measure = () => {
      const { width, height } = host.getBoundingClientRect();
      car?.update({ width, height });
    };
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !car) {
        car = mountCar({ canvas, url: modelUrl, paint, mono, startAngle, still, onReady: () => setReady(true) });
        carRef.current = car;
        car.update({ dark: themeRef.current });
        measure();
      }
      car?.update({ visible: entry.isIntersecting });
    });
    io.observe(host);

    return () => {
      io.disconnect();
      resizeObserver.disconnect();
      carRef.current = null;
      car?.destroy();
    };
  }, [modelUrl, paint, mono, startAngle]);

  return (
    <div ref={hostRef} className={`relative sp-car-tile ${className}`} aria-hidden>
      {!ready ? <span className="cs-skeleton absolute inset-[18%] rounded-full opacity-70" /> : null}
      <canvas
        ref={canvasRef}
        className={`block h-full w-full transition-opacity duration-500 ${mono ? "grayscale dark:grayscale-0" : ""}`}
        style={{ opacity: ready ? 1 : 0 }}
      />
    </div>
  );
}
