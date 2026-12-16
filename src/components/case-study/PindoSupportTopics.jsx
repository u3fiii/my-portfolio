import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import Lottie from "lottie-react";
import deliveryAnimation from "../../assets/lottie/iconly/support/delivery-truck.json";
import returnsAnimation from "../../assets/lottie/iconly/support/return-parcel.json";
import dispatchAnimation from "../../assets/lottie/iconly/support/dispatch-hourglass.json";
import shippingAnimation from "../../assets/lottie/iconly/support/shipping-clock.json";
import paymentAnimation from "../../assets/lottie/iconly/support/payment-card.json";
import packageAnimation from "../../assets/lottie/iconly/survey-quality.json";
import { VizFrame } from "./viz.jsx";
import "./PindoSupportTopics.css";

// Illustrative themes and volumes; replace with verified interview notes or data.
const topics = [
  { id: "delivery", label: "Delivery status", value: 118, animation: deliveryAnimation, color: "#a3e600" },
  { id: "returns", label: "Returns", value: 79, animation: returnsAnimation, color: "#efbb38" },
  { id: "seller", label: "Awaiting dispatch", value: 46, animation: dispatchAnimation, color: "#00cc9a" },
  { id: "shipping", label: "Shipping info", value: 25, animation: shippingAnimation, color: "#3e94f6" },
  { id: "payment", label: "Payment & refunds", value: 19, animation: paymentAnimation, color: "#b67bf0" },
  { id: "product", label: "Product issues", value: 13, animation: packageAnimation, color: "#ef5ca6" },
];
const max = Math.max(...topics.map((topic) => topic.value));

function TopicIcon({ animation, active, reduce }) {
  const player = useRef(null);
  useEffect(() => {
    if (reduce) player.current?.goToAndStop(0, true);
    else if (active) player.current?.goToAndPlay(0, true);
  }, [active, reduce]);

  return <span className="pindo-support-topics__icon" aria-hidden="true">
    <Lottie lottieRef={player} animationData={animation} autoplay={false} loop={false}
      onComplete={() => player.current?.goToAndStop(0, true)} />
  </span>;
}

export default function PindoSupportTopics() {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true, amount: 0.25 });
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const [selected, setSelected] = useState(null);
  const active = hovered ?? focused ?? selected;

  function topicButtonProps(id, feedback) {
    return {
      "aria-pressed": selected === id,
      "data-active": active === id || undefined,
      onPointerEnter: (event) => {
        if (event.pointerType === "mouse") setHovered(id);
      },
      onPointerLeave: () => setHovered(null),
      onFocus: (event) => {
        if (event.currentTarget.matches(":focus-visible")) setFocused(id);
      },
      onBlur: () => setFocused(null),
      onClick: (event) => {
        setSelected((current) => current === id ? null : id);
        feedback?.(event.currentTarget);
      },
    };
  }

  function playSheen(button) {
    if (reduce) return;
    const sheen = button.querySelector(".pindo-support-topics__sheen");
    sheen.getAnimations().forEach((animation) => animation.cancel());
    sheen.animate([
      { transform: "translateX(-104%)", opacity: 0 },
      { opacity: .44, offset: .24 },
      { transform: "translateX(104%)", opacity: 0 },
    ], { duration: 620, easing: "cubic-bezier(.22,.65,.32,1)" });
    const icon = button.querySelector(".pindo-support-topics__icon");
    icon.getAnimations().forEach((animation) => animation.cancel());
    icon.animate([
      { transform: "translateY(0) scale(1)" },
      { transform: "translateY(1px) scale(.93)", offset: .24 },
      { transform: "translateY(-1px) scale(1.05)", offset: .56 },
      { transform: "translateY(0) scale(1)" },
    ], { duration: 440, easing: "ease-in-out" });
  }

  return <VizFrame kicker="Support interviews · call topics" title="What were buyers calling about?"
    caption="The support team often heard from buyers checking delivery status, asking about returns, or waiting for sellers to ship.">
    <div ref={ref} className="pindo-support-topics">
      <div className="pindo-support-topics__chart">
      <div className="pindo-support-topics__list" role="list" aria-label="Support call topics">
        {topics.map(({ id, label, value, animation, color }, index) => <motion.div key={id} role="listitem"
          initial={reduce ? false : { opacity: 0, y: 8 }} animate={visible || reduce ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: .45, delay: reduce ? 0 : index * .07 }}>
          <button type="button" className="pindo-support-topics__row" {...topicButtonProps(id, playSheen)} style={{ "--topic-color": color }}>
            <span className="pindo-support-topics__label">{label}</span>
            <span className="pindo-support-topics__track"><motion.span className="pindo-support-topics__bar" style={{ width: `${value / max * 100}%` }}
              initial={reduce ? false : { scaleX: 0 }} animate={visible || reduce ? { scaleX: 1 } : undefined}
              transition={{ duration: .75, delay: reduce ? 0 : index * .07, ease: [0.22, 1, 0.36, 1] }}>
              <span className="pindo-support-topics__sheen" aria-hidden="true" />
              <TopicIcon animation={animation} active={active === id} reduce={reduce} />
            </motion.span></span>
          </button>
        </motion.div>)}
      </div>
      </div>
      <div className="pindo-support-topics__cards" aria-label="Support call topics">
        {topics.map(({ id, label, color }) => <button key={id} type="button" className="pindo-support-topics__card" {...topicButtonProps(id)}>
          <span className="pindo-support-topics__card-label"><span className="pindo-support-topics__swatch" style={{ backgroundColor: color }} />{label}</span>
        </button>)}
      </div>
    </div>
  </VizFrame>;
}
