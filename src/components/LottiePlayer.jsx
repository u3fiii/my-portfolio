import { useEffect, useRef } from "react";
import lottie from "lottie-web";

/**
 * @param {object} props
 * @param {object} props.animationData - Lottie JSON (import in Vite: `import anim from '...json'`)
 * @param {string} [props.ariaLabel] - accessible label; omit for decorative animation
 */
export default function LottiePlayer({
  animationData,
  className = "",
  ariaLabel,
}) {
  const containerRef = useRef(null);
  useEffect(() => {
    if (!animationData || !containerRef.current) return undefined;
    // Lottie modifies its input while preparing paths; each player needs a fresh copy.
    const player = lottie.loadAnimation({
      container: containerRef.current,
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData: structuredClone(animationData),
      rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
    });
    return () => player.destroy();
  }, [animationData]);

  if (!animationData) return null;

  const width = animationData.w ?? 1;
  const height = animationData.h ?? 1;

  return (
    <div
      className={`w-full ${className}`.trim()}
      style={{ aspectRatio: `${width} / ${height}` }}
      {...(ariaLabel
        ? { role: "img", "aria-label": ariaLabel }
        : { "aria-hidden": true })}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
