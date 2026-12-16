import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { GatewayScreen } from "../mockups/bitpin.jsx";
import { PindoAddressFlowScreen, PindoAddressConfirmScreen, PindoJourneyScreen, PindoShipmentCartScreen } from "../mockups/pindo.jsx";
import PindoMiniFunnel from "./PindoMiniFunnel.jsx";
import "./PindoCartAccess.css";

const emptyForm = () => ({ address: null, title: "", building: "", postalCode: "", recipient: "self", recipientName: "", recipientPhone: "" });
export default function PindoShipmentSolution({ onPurchase, stages }) {
  const reduce = useReducedMotion();
  const [dispatchSlots, setDispatchSlots] = useState({});
  const saveDispatch = (id, slot) => setDispatchSlots((current) => ({ ...current, [id]: slot }));
  const [version, setVersion] = useState("before");
  const [revision, setRevision] = useState(0);
  const [stage, setStage] = useState("checkout");
  const [form, setForm] = useState(emptyForm);
  const [saved, setSaved] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState(5150000);
  const [checkoutShipments, setCheckoutShipments] = useState([]);
  const choices = ["تهران", "تهران", "پیروزی"];
  const reset = (next) => { setVersion(next); setRevision((n) => n + 1); setStage("checkout"); setForm(emptyForm()); setSaved(null); setDispatchSlots({}); };
  const screen = stage === "gateway" ? <GatewayScreen merchant="پیندو" amountToman={paymentAmount} interactive onPay={() => { if (version === "after") onPurchase?.(checkoutShipments); setStage("success"); }} /> : stage === "success" ? <PindoJourneyScreen stage="success" onContinue={() => setStage("checkout")} /> : stage === "confirm" ? <PindoAddressConfirmScreen addressChoices={choices} form={form} setForm={setForm} active playing={false} onBack={() => setStage("map")} onEditMap={() => setStage("map")} onSave={() => { setSaved({ ...form, address: form.address ?? "تهران، پیروزی، خیابان پیروزی، کوچه نیلوفر" }); setStage("checkout"); }} /> : stage === "map" ? <PindoAddressFlowScreen stage="map" active playing={false} interactiveInline addressChoices={choices} onContinue={() => setStage("confirm")} onBack={() => setStage("checkout")} /> : version === "before" ? <PindoAddressFlowScreen stage="checkout" active playing={false} savedAddress={saved} onContinue={() => setStage("map")} onPay={() => setStage("gateway")} /> : <PindoShipmentCartScreen savedAddress={saved} dispatchSlots={dispatchSlots} onDispatchChange={saveDispatch} onAddress={() => setStage("map")} onPay={(amount, shipments) => { setCheckoutShipments(shipments); setPaymentAmount(amount); setStage("gateway"); }} />;
  return <figure className="case-study-block pindo-cart-access pindo-shipment-solution">
    <div className="pindo-cart-access__copy"><div className="pindo-cart-access__toggle" role="group" aria-label="Compare cart before and after">{["before", "after"].map((item) => <button key={item} type="button" aria-pressed={version === item} onClick={() => reset(item)}>{version === item && <motion.span className="pindo-cart-access__toggle-indicator" layoutId="pindo-shipment-solution-toggle" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 27 }} />}<span className="pindo-cart-access__toggle-label">{item === "before" ? "Before" : "After"}</span></button>)}</div><span className="pindo-cart-access__eyebrow">03 · Delivery expectations</span><h3>Make each shipment clearer</h3><div className="pindo-cart-access__metric"><strong>{stages[2].before}%</strong><span>entered a delivery address</span><i aria-hidden="true">→</i><strong>{stages[3].before}%</strong><span>clicked purchase</span></div>
      <PindoMiniFunnel stages={stages} activeIndex={2} reduce={reduce} />
      <p>Fewer buyers clicked purchase than entered an address. We explored whether showing when each shipment might arrive would make that decision easier.</p><p>We redesigned the cart around shipments, so products from different sellers have their own delivery method and approximate window. After dispatch, same-city courier deliveries could arrive within 48 hours. Postal deliveries from another city could take 2–7 business days. Buyers can choose a dispatch day and time window for each shipment.</p></div>
    <div className="pindo-cart-access__preview"><AnimatePresence mode="wait" initial={false}><motion.div key={revision} initial={reduce ? false : { opacity: 0, scale: version === "after" ? 1.05 : .95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: version === "after" ? 1.05 : .95 }} transition={{ duration: reduce ? 0 : .3, ease: [0.22, 1, 0.36, 1] }}><PhoneFrame width={260} label="Compare cart designs" interactive expandable radius={24}><div className={`pindo-cart-access__phone-screen${version === "before" && stage === "checkout" ? " pindo-address-checkout" : ""}${stage === "confirm" ? " pindo-address-confirm" : ""}`} data-enter={stage === "confirm" || undefined}>{screen}</div></PhoneFrame></motion.div></AnimatePresence></div>
  </figure>;
}
