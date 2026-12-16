import { useEffect, useRef, useState } from "react";
import Lottie from "lottie-react";
import amountIcon from "../../assets/lottie/iconly/survey-price.json";
import transferIcon from "../../assets/lottie/iconly/support/payment-card.json";
import bankMatchIcon from "../../assets/lottie/iconly/shield-done.json";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import CardSwap, { Card } from "./vendor/card-swap/CardSwap.jsx";
import "./BitpinDepositThumbnail.css";

const receipts = [
  { title: "Deposit amount", detail: "5,000,000 toman", expanded: "Deposit 5,000,000 toman", animation: amountIcon },
  { title: "Suggested method", detail: "Card to card", expanded: "Transfer directly from your card", animation: transferIcon },
  { title: "Bank match", detail: "Same bank", expanded: "Use a matching bank card", animation: bankMatchIcon },
];

export default function BitpinDepositThumbnail() {
  const root = useRef(null);
  const players = useRef(receipts.map(() => ({ current: null })));
  const [frontIndex, setFrontIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(false);

  useEffect(() => {
    const link = root.current.closest("a");
    if (!link) return;
    const enter = (event) => { if (event.pointerType === "mouse") setActive(true); };
    const leave = () => setActive(false);
    const focus = () => setActive(true);
    link.addEventListener("pointerenter", enter);
    link.addEventListener("pointerleave", leave);
    link.addEventListener("focus", focus);
    link.addEventListener("blur", leave);
    return () => {
      link.removeEventListener("pointerenter", enter);
      link.removeEventListener("pointerleave", leave);
      link.removeEventListener("focus", focus);
      link.removeEventListener("blur", leave);
    };
  }, []);

  useEffect(() => {
    if (active && !reduceMotion) players.current[frontIndex]?.current?.goToAndPlay(0, true);
  }, [active, frontIndex, reduceMotion]);


  return (
    <div ref={root} className="bitpin-deposit-thumb" data-active={active || undefined} aria-hidden="true">
      <CardSwap decorative stableFit width={198} height={88}
        skewAmount={0} cardDistance={0} verticalDistance={active && !reduceMotion ? 43 : 16} depth={active && !reduceMotion ? 220 : 125}
        visibleCards={3} delay={1500} autoplay={active && !reduceMotion}
        pauseOnHover={false} draggable={false} intro={false} parallax={0}
        hoverSpread={0} cardRadius={13} onChange={setFrontIndex}>
        {receipts.map(({ title, detail, expanded, animation }, index) => (
          <Card key={title} className="bitpin-deposit-thumb__receipt" lang="en" dir="ltr">
            <span className="bitpin-deposit-thumb__icon">
              <Lottie lottieRef={players.current[index]} animationData={animation}
                autoplay={false} loop={false} className="bitpin-deposit-thumb__lottie" />
            </span>
            <div className="bitpin-deposit-thumb__copy">
              <span>{title}</span>
              <strong className="bitpin-deposit-thumb__swapping">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={active ? "expanded" : "compact"}
                    initial={reduceMotion ? false : { opacity: 0, y: active ? 5 : -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: active ? -5 : 5 }}
                    transition={{ duration: reduceMotion ? 0 : .18, ease: [.22, 1, .36, 1] }}>
                    {active ? expanded : detail}
                  </motion.span>
                </AnimatePresence>
              </strong>
            </div>
          </Card>
        ))}
      </CardSwap>
    </div>
  );
}
