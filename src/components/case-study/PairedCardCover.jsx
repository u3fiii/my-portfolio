import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import CaseStudyTilt from "./CaseStudyTilt.jsx";
import "./PairedCardCover.css";
import "./CoverNoteMotion.css";

const ease = [.22, 1, .36, 1];
const spring = { stiffness: 105, damping: 22 };
function CoverCard({ destination, progress, pointerX, pointerY, reduce, glareColor, stacked, children }) {
  const direction = destination ? 1 : -1;
  const depth = destination ? 1.15 : .8;
  const x = useTransform(() => {
    const spread = stacked ? "min(140px, 20cqw)" : "16cqw";
    return `calc(${direction * progress.get()} * ${spread} + ${pointerX.get() * depth}px)`;
  });
  const y = useTransform(() => pointerY.get() * depth - progress.get() * (destination ? 18 : 12));
  const angle = destination ? 8 : -12;

  return (
    <motion.div
      className="paired-card-cover__position"
      data-side={destination ? "destination" : "source"}
      style={reduce ? undefined : { x, y }}
    >
      <motion.div
        className="paired-card-cover__entry"
        initial={reduce ? false : { opacity: 0, y: 20, scale: .92, rotate: 0 }}
        whileInView={{ opacity: 1, y: 0, scale: 1, rotate: angle }}
        viewport={{ once: true }}
        transition={{ duration: reduce ? 0 : .68, delay: reduce || !destination ? 0 : .09, ease }}
        style={{ rotate: angle }}
      >
        <CaseStudyTilt className="paired-card-cover__tilt" glareColor={glareColor} radius={stacked ? "min(22px, 3cqw)" : undefined}>
          {children}
        </CaseStudyTilt>
      </motion.div>
    </motion.div>
  );
}

export default function PairedCardCover({ title, description, notes, cards, className, stacked = false }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const pointerX = useSpring(0, spring);
  const pointerY = useSpring(0, spring);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["center 80%", "end start"] });
  const progress = useSpring(scrollYProgress, spring);

  function move(event) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width - .5) * (stacked ? 44 : 22));
    pointerY.set(((event.clientY - rect.top) / rect.height - .5) * (stacked ? 32 : 16));
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div ref={ref} className={`paired-card-cover ${className}`} role="img"
      aria-label={`${title}. ${description}`}
      onPointerMove={move} onPointerLeave={resetPointer}
    >
      <div className="paired-card-cover__art" aria-hidden="true">
        <span className="paired-card-cover__title">
          {[...title].map((letter, index) => (
            <motion.span key={index}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: reduce ? 0 : .48, delay: reduce ? 0 : .08 + index * .035, ease }}
            >{letter === " " ? "\u00a0" : letter}</motion.span>
          ))}
        </span>
        {notes.map(({ side, lead, detail }, index) => (
          <motion.div key={side} className="paired-card-cover__note cover-note-float" data-side={side}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: reduce ? 0 : .5, delay: reduce ? 0 : index * .09, ease }}
          >
            {lead}<strong>{detail}</strong>
          </motion.div>
        ))}
        {cards.map(({ side, content, glareColor }) => (
          <CoverCard key={side} destination={side === "destination"}
            {...{ progress: stacked ? scrollYProgress : progress, pointerX, pointerY, reduce, glareColor, stacked }}>
            {content}
          </CoverCard>
        ))}
      </div>
    </div>
  );
}
