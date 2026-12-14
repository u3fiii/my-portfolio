import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { GatewayScreen } from "../mockups/bitpin.jsx";
import { PindoAddressFlowScreen, PindoAddressConfirmScreen, PindoJourneyScreen } from "../mockups/pindo.jsx";
import "./PindoCartAccess.css";

const emptyForm = () => ({ address: null, title: "", building: "", postalCode: "", recipient: "self", recipientName: "", recipientPhone: "" });
export default function PindoAddressSolution() {
  const reduce = useReducedMotion();
  const [version, setVersion] = useState("after");
  const [revision, setRevision] = useState(0);
  const [stage, setStage] = useState("checkout");
  const [choices, setChoices] = useState(["تهران", "تهران", "پیروزی"]);
  const [form, setForm] = useState(emptyForm);
  const [saved, setSaved] = useState(null);
  const reset = (next) => { setVersion(next); setRevision((value) => value + 1); setStage("checkout"); setChoices(["تهران", "تهران", "پیروزی"]); setForm(emptyForm()); setSaved(null); };
  const advance = (value) => {
    if (stage === "checkout") setStage(version === "before" ? "province" : "map");
    else if (stage === "province") { setChoices((c) => [value, c[1], c[2]]); setStage("city"); }
    else if (stage === "city") { setChoices((c) => [c[0], value, c[2]]); setStage("neighborhood"); }
    else if (stage === "neighborhood") { setChoices((c) => [c[0], c[1], value]); setStage("map"); }
    else if (stage === "map") setStage("confirm");
  };
  const goBack = () => setStage((current) => ({ province: "checkout", city: "province", neighborhood: "city", map: version === "before" ? "neighborhood" : "checkout", confirm: "map", gateway: "checkout" }[current] || "checkout"));
  const screen = stage === "gateway" ? <GatewayScreen merchant="پیندو" amountToman={5235000} interactive onPay={() => setStage("success")} /> : stage === "success" ? <PindoJourneyScreen stage="success" onContinue={() => setStage("checkout")} /> : stage === "confirm" ? <PindoAddressConfirmScreen addressChoices={choices} form={form} setForm={setForm} active playing={false} onBack={goBack} onEditMap={() => setStage("map")} onSave={() => { const address = form.address ?? choices.filter((v, i) => i === 0 || v !== choices[i - 1]).join("، ") + "، خیابان پیروزی، کوچه نیلوفر"; setSaved({ ...form, address }); setStage("checkout"); }} /> : <PindoAddressFlowScreen key={stage} stage={stage} active playing={false} interactiveInline addressChoices={choices} savedAddress={saved} onContinue={advance} onBack={goBack} onPay={() => setStage("gateway")} />;
  return <figure className="case-study-block pindo-cart-access pindo-address-solution">
    <div className="pindo-cart-access__copy"><div className="pindo-cart-access__toggle" role="group" aria-label="Compare address flow before and after">{["before", "after"].map((item) => <button key={item} type="button" aria-pressed={version === item} onClick={() => reset(item)}>{version === item && <motion.span className="pindo-cart-access__toggle-indicator" layoutId="pindo-address-solution-toggle" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 27 }} />}<span className="pindo-cart-access__toggle-label">{item === "before" ? "Before" : "After"}</span></button>)}</div><span className="pindo-cart-access__eyebrow">02 · Address and shipping</span><h3>Make adding an address simpler</h3><div className="pindo-cart-access__metric"><strong>72.5%</strong><span>continued from cart</span><i aria-hidden="true">→</i><strong>16.2%</strong><span>continued from shipping</span></div><p>The second drop appeared after the cart, and relatively few buyers went on to set a location. We hypothesized that adding a new address was too long and demanding: buyers had to navigate three separate lists before reaching the map.</p><p>We removed the province, city and neighborhood steps. Buyers can pin a location immediately, then enter the address title, building number, postal code and recipient details on one screen.</p></div>
    <div className="pindo-cart-access__preview"><AnimatePresence mode="wait" initial={false}><motion.div key={revision} initial={reduce ? false : { opacity: 0, scale: version === "after" ? 1.05 : .95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: version === "after" ? 1.05 : .95 }} transition={{ duration: reduce ? 0 : .3, ease: [0.22, 1, 0.36, 1] }}><PhoneFrame width={260} label="Compare address flows" interactive expandable radius={24}><div className={`pindo-cart-access__phone-screen pindo-address-solution__screen${stage === "checkout" ? " pindo-address-checkout" : ""}${stage === "confirm" ? " pindo-address-confirm" : ""}`} data-stage={stage} data-enter={stage === "confirm" || undefined} data-playing={stage === "checkout" || undefined}>{screen}</div></PhoneFrame></motion.div></AnimatePresence></div>
  </figure>;
}
