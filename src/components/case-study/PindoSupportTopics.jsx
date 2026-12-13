import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Truck, MapPin, CreditCard, Package, ArrowCounterClockwise, Storefront } from "@phosphor-icons/react";
import { VizFrame } from "./viz.jsx";
import "./PindoSupportTopics.css";

// Illustrative themes and volumes; replace with verified interview notes or data.
const topics = [
  { id: "delivery", label: "Delivery status", value: 118, icon: Truck, color: "#a3e600" },
  { id: "shipping", label: "Shipping details", value: 79, icon: MapPin, color: "#3e94f6" },
  { id: "payment", label: "Payment & refunds", value: 46, icon: CreditCard, color: "#b67bf0" },
  { id: "product", label: "Product issues", value: 25, icon: Package, color: "#ef5ca6" },
  { id: "returns", label: "Returns", value: 12, icon: ArrowCounterClockwise, color: "#efbb38" },
  { id: "seller", label: "Seller follow-up", value: 4, icon: Storefront, color: "#00cc9a" },
];
const max = Math.max(...topics.map((topic) => topic.value));

export default function PindoSupportTopics() {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true, amount: 0.25 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(null);
  return <VizFrame kicker="Support interviews · call topics" title="What were buyers calling about?"
    caption="Delivery, shipping and payment were among the topics discussed with the support team.">
    <div ref={ref} className="pindo-support-topics" onMouseLeave={() => setActive(null)}>
      <div className="pindo-support-topics__chart">
      <div className="pindo-support-topics__list" role="list" aria-label="Support call topics">
        {topics.map(({ id, label, value, icon: Icon, color }, index) => <motion.div key={id} role="listitem"
          initial={reduce ? false : { opacity: 0, y: 8 }} animate={visible || reduce ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: .45, delay: reduce ? 0 : index * .07 }}>
          <button type="button" className="pindo-support-topics__row" data-active={active === id || undefined} data-dimmed={active !== null && active !== id || undefined}
            onMouseEnter={() => setActive(id)} onFocus={() => setActive(id)} onBlur={() => setActive(null)} onClick={() => setActive((current) => current === id ? null : id)} style={{ "--topic-color": color }}>
            <span className="pindo-support-topics__label">{label}</span>
            <span className="pindo-support-topics__track"><motion.span className="pindo-support-topics__bar" style={{ width: `${value / max * 100}%` }}
              initial={reduce ? false : { scaleX: 0 }} animate={visible || reduce ? { scaleX: 1 } : undefined}
              transition={{ duration: .75, delay: reduce ? 0 : index * .07, ease: [0.22, 1, 0.36, 1] }}><Icon size={14} weight="bold" aria-hidden="true" /></motion.span></span>
          </button>
        </motion.div>)}
      </div>
      </div>
      <div className="pindo-support-topics__cards" aria-label="Support call topic values">
        {topics.map(({ id, label, value, color }) => <button key={id} type="button" className="pindo-support-topics__card"
          data-active={active === id || undefined} data-dimmed={active !== null && active !== id || undefined}
          onMouseEnter={() => setActive(id)} onFocus={() => setActive(id)} onBlur={() => setActive(null)} onClick={() => setActive((current) => current === id ? null : id)}>
          <span className="pindo-support-topics__card-label"><span className="pindo-support-topics__swatch" style={{ backgroundColor: color }} />{label}</span><strong>{value}</strong>
        </button>)}
      </div>
    </div>
  </VizFrame>;
}
