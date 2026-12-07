/** Pindo Secure Purchase figures: screens rebuilt in code, paired to tell the flow. */
import { useRef } from "react";
import { useInView } from "framer-motion";
import PhoneSequence, { useMobilePhoneLayout } from "./PhoneSequence.jsx";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import {
  CheckoutScreen,
  ConditionScreen,
  InTransitScreen,
  ReceivedPromptScreen,
  ReturnRequestScreen,
  SellerShipScreen,
} from "../mockups/pindo.jsx";
import { useInViewOnce } from "./viz.jsx";

function PindoPhone({ width, ...props }) {
  return <PhoneFrame {...props} width={width} radius={width / 10} />;
}

function Column({ label, phone, tone, width }) {
  return (
    <div className="flex flex-col items-start" style={width ? { width } : undefined}>
      {label ? (
        <p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em]" style={{ color: tone ?? "var(--color-zinc-400)" }}>
          {label}
        </p>
      ) : null}
      {phone}
    </div>
  );
}

function Arrow() {
  return (
    <span aria-hidden className="case-study-phones__connector case-study-phones__arrow text-xl text-zinc-400">
      →
    </span>
  );
}

function Tray({ frameRef, children, series = false }) {
  return (
    <figure ref={frameRef} className="case-study-block case-study__ui case-study-phones">
      <div className={`case-study-phones__row case-study-phones__row--labeled${series ? " case-study-phones__row--series" : ""}`}>{children}</div>
    </figure>
  );
}

/** Checkout before and after; the new address, seller and shipping rows light up in order. */
export function PindoCheckoutFigure() {
  const [ref, inView] = useInViewOnce(0.2);
  return (
    <Tray
      frameRef={ref}
    >
      <Column label="Before" phone={<PindoPhone width={210} label="Checkout before: items and a single total, nothing about shipping"><CheckoutScreen variant="before" /></PindoPhone>} />
      <Arrow />
      <Column
        label="After"
        tone="#C98F00"
        phone={
          <PindoPhone width={210} label="Checkout after: address, seller, shipping time and shipping cost itemized">
            <CheckoutScreen variant="after" play={inView} />
          </PindoPhone>
        }
      />
    </Tray>
  );
}

/** After payment: the seller picks a method and window, the buyer tracks it, then resolves the order. */
export function PindoShippingFigure() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.2 });
  const mobile = useMobilePhoneLayout();
  const items = [
    { label: "Seller ships", screen: <SellerShipScreen /> },
    { label: "Buyer waits", screen: <InTransitScreen /> },
    { label: "Buyer resolves", screen: <ReceivedPromptScreen play={inView} /> },
  ];
  if (mobile) return <Tray frameRef={ref}><PhoneSequence steps={items} inView={inView} /></Tray>;
  return (
    <Tray frameRef={ref} series>
      {items.map(({ label, screen }) => (
        <Column key={label} width={180} label={label} phone={<PindoPhone width={180} label={label}>{screen}</PindoPhone>} />
      ))}
    </Tray>
  );
}

/** The new end of the funnel: confirm the item's condition, or open a return request. */
export function PindoReturnFigure() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.2 });
  const mobile = useMobilePhoneLayout();
  if (mobile) {
    return (
      <Tray frameRef={ref}>
        <PhoneSequence inView={inView} steps={[
          { label: "Confirm condition", screen: <ConditionScreen /> },
          { label: "Return request", screen: <ReturnRequestScreen /> },
        ]} />
      </Tray>
    );
  }
  return (
    <Tray>
      <Column label="Confirm condition" phone={<PindoPhone width={210} label="Is the item as described? Confirm or report an issue"><ConditionScreen /></PindoPhone>} />
      <Arrow />
      <Column label="Return request" phone={<PindoPhone width={210} label="Return request with reason and details"><ReturnRequestScreen /></PindoPhone>} />
    </Tray>
  );
}
