import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import "./PindoPurchaseCover.css";

const spring = { stiffness: 105, damping: 22 };
const ease = [.22, 1, .36, 1];
const cards = [
  { id: "back", role: "Seller", name: "Arash Naderi", detail: "Retro instant camera", depth: .8, spread: -140, tilt: -12 },
  { id: "front", role: "Buyer", name: "Sara K.", detail: "Payment protected", depth: 1.15, spread: 140, tilt: 8 },
];
const notes = [
  { id: "payment", lines: ["I want to ship", "and get paid safely."] },
  { id: "delivery", lines: ["I want to check it", "before payment is released."] },
];

function CoverCard({ card, index, pointerX, pointerY, progress, reduce }) {
  const x = useTransform(() => pointerX.get() * card.depth + progress.get() * card.spread);
  const y = useTransform(() => pointerY.get() * card.depth - progress.get() * (12 + index * 6));

  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);
  const scale = useSpring(1, spring);
  const neckTurn = useSpring(0, { stiffness: 185, damping: 22 });
  const headTurn = useSpring(0, { stiffness: 125, damping: 16 });
  const neckRotation = useTransform(() => neckTurn.get() * .45);


  function tilt(event) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    rotateX.set((.5 - (event.clientY - rect.top) / rect.height) * 14);
    const horizontal = (event.clientX - rect.left) / rect.width - .5;
    rotateY.set(horizontal * 14);
    neckTurn.set(horizontal * 3);
    headTurn.set(horizontal * 9);
    scale.set(1.04);
  }

  return (
    <motion.div className={`pindo-purchase-cover__position pindo-purchase-cover__position--${card.id}`}
      style={reduce ? undefined : { x, y }}>
      <motion.div className="pindo-purchase-cover__glass"
        initial={reduce ? false : { y: 30, scale: .86, rotate: 0 }}
        whileInView={{ y: 0, scale: 1, rotate: card.tilt }}
        viewport={{ once: true }} transition={{ duration: reduce ? 0 : .72, delay: reduce ? 0 : .07 * index, ease }}
        style={{ rotate: card.tilt }}>
        <motion.div className="pindo-purchase-cover__card"
          style={reduce ? undefined : { rotateX, rotateY, scale, transformPerspective: 800 }}
          onPointerMove={tilt} onPointerLeave={() => { rotateX.set(0); rotateY.set(0); scale.set(1); neckTurn.set(0); headTurn.set(0); }}>
          <motion.span className="pindo-purchase-cover__avatar"
            initial={reduce ? false : "rest"} whileInView="settled" viewport={{ once: true }}>
            <span className="pindo-purchase-cover__avatar-part pindo-purchase-cover__avatar-part--torso" />
            <motion.span className="pindo-purchase-cover__avatar-part pindo-purchase-cover__avatar-part--neck"
              style={reduce ? undefined : { x: neckTurn, rotate: neckRotation }}>
              <motion.span className="pindo-purchase-cover__avatar-image"
                variants={{ rest: { y: 2 }, settled: { y: 0 } }}
                transition={{ duration: reduce ? 0 : .38, delay: reduce ? 0 : .16 + index * .07, ease }} />
            </motion.span>
            <motion.span className="pindo-purchase-cover__avatar-part pindo-purchase-cover__avatar-part--head"
              style={reduce ? undefined : { rotate: headTurn }}>
              <motion.span className="pindo-purchase-cover__avatar-image"
                variants={{ rest: { y: 4, rotate: -4 }, settled: reduce ? { y: 0, rotate: 0 } : { y: [4, -1.5, 0], rotate: [-4, 1.7, 0] } }}
                transition={{ duration: reduce ? 0 : .6, delay: reduce ? 0 : .22 + index * .07, ease }} />
            </motion.span>
          </motion.span>
          <div className="pindo-purchase-cover__profile">
            <span className="pindo-purchase-cover__role">{card.role}</span>
            <strong>{card.name}</strong>
            <span>{card.detail}</span>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function PindoPurchaseCover() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const pointerX = useSpring(0, spring);
  const pointerY = useSpring(0, spring);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["center 80%", "end start"] });

  function move(event) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width - .5) * 44);
    pointerY.set(((event.clientY - rect.top) / rect.height - .5) * 32);
  }

  return (
    <div ref={ref} className="pindo-purchase-cover" role="img"
      aria-label="Secure Purchase. Arash Naderi, seller of a retro instant camera. Sara K., buyer. Pindo holds payment until delivery is confirmed."
      onPointerMove={move} onPointerLeave={() => { pointerX.set(0); pointerY.set(0); }}>
      <div aria-hidden="true" className="pindo-purchase-cover__art">
        <motion.span className="pindo-purchase-cover__title"
          initial={reduce ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : .65, ease }}>
          {[..."Secure Purchase"].map((letter, index) => (
            <motion.span key={index} initial={reduce ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: reduce ? 0 : .65, delay: reduce ? 0 : .2 + index * .05, ease }}>{letter === " " ? "\u00a0" : letter}</motion.span>
          ))}
        </motion.span>
        {notes.map((note, index) => (
          <motion.div key={note.id} className={`pindo-purchase-cover__note pindo-purchase-cover__note--${note.id}`}
            initial={reduce ? false : { opacity: 0, y: 12, scale: .94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }}
            transition={{ duration: reduce ? 0 : .55, delay: reduce ? 0 : index * .08, ease }}>
            <span>{note.lines[0]}<strong>{note.lines[1]}</strong></span>
          </motion.div>
        ))}
        {cards.map((card, index) => <CoverCard key={card.id} {...{ card, index, pointerX, pointerY, progress: scrollYProgress, reduce }} />)}
      </div>
    </div>
  );
}
