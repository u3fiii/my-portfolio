import { useReducedMotion } from "framer-motion";
import TiltedCard from "./vendor/react-bits/TiltedCard.jsx";
import "./CaseStudyTilt.css";

export default function CaseStudyTilt({ children, className, glareColor, radius = "1.8cqw", onPointerMove, onPointerLeave }) {
  const reduce = useReducedMotion();
  return (
    <TiltedCard
      className={className}
      containerHeight="auto"
      imageWidth="100%"
      imageHeight="100%"
      radius={radius}
      rotateAmplitude={reduce ? 0 : 11}
      scaleOnHover={reduce ? 1 : 1.035}
      glare={reduce ? 0 : .42}
      glareColor={glareColor}
      shadow={reduce ? 0 : .24}
      intro={false}
      gyroscope={false}
      showTooltip={false}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <div className="h-full">{children}</div>
    </TiltedCard>
  );
}
