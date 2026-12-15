import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { PindoProductScreen, PindoListingScreen, PindoAddressFlowScreen, PindoAddressConfirmScreen, PindoJourneyScreen } from "../mockups/pindo.jsx";
import { GatewayScreen } from "../mockups/bitpin.jsx";
import "./PindoCartAccess.css";

export default function PindoCartAccess() {
  const ref = useRef(null);
  const visible = useInView(ref, { amount: .35 });
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);
  const [productIndex, setProductIndex] = useState(8);
  const [manual, setManual] = useState(false);
  const [stage, setStage] = useState("product");
  const [choices, setChoices] = useState(["تهران", "تهران", "پیروزی"]);
  const [form, setForm] = useState({ address: null, title: "", building: "", postalCode: "", recipient: "self", recipientName: "", recipientPhone: "" });
  const [savedAddress, setSavedAddress] = useState(null);
  const [version, setVersion] = useState("before");
  const [resetKey, setResetKey] = useState(0);
  useEffect(() => {
    if (!visible || manual || reduce) return undefined;
    setCount(0);
    const timer = window.setTimeout(() => setCount(1), 1100);
    return () => window.clearTimeout(timer);
  }, [visible, manual, reduce]);
  const screen = stage === "listing" ? <PindoListingScreen onSelect={(index) => { setProductIndex(index); setStage("product"); }} onCart={() => setStage("checkout")} count={count} /> : stage === "product" ? <PindoProductScreen key={resetKey} dragScrollOnly basketAnimation={version === "after"} legacy={version === "before"} productIndex={productIndex} onViewAll={() => setStage("listing")} onProductSelect={setProductIndex} count={count} onAdd={() => { setManual(true); setCount(1); }} onCart={() => { setManual(true); setStage("checkout"); }} onQuantityChange={(value) => { setManual(true); setCount(value); }} /> : stage === "confirm" ? <PindoAddressConfirmScreen addressChoices={choices} form={form} setForm={setForm} active playing={false} onBack={() => setStage("map")} onEditMap={() => setStage("map")} onSave={() => { setSavedAddress(form); setStage("checkout"); }} /> : stage === "gateway" ? <GatewayScreen merchant="پیندو" amountToman={5235000} interactive onPay={() => setStage("success")} /> : stage === "success" ? <PindoJourneyScreen stage="success" onContinue={() => setStage("product")} /> : <PindoAddressFlowScreen key={stage} stage={stage} active playing={false} addressChoices={choices} savedAddress={savedAddress} onBack={() => setStage(({ checkout: "product", province: "checkout", city: "province", neighborhood: "city", map: "neighborhood" })[stage] || "checkout")} onPay={() => setStage("gateway")} onContinue={(selection) => { if (stage === "checkout") setStage("province"); else if (stage === "province") { setChoices((current) => [selection, current[1], current[2]]); setStage("city"); } else if (stage === "city") { setChoices((current) => [current[0], selection, current[2]]); setStage("neighborhood"); } else if (stage === "neighborhood") { setChoices((current) => [current[0], current[1], selection]); setStage("map"); } else if (stage === "map") setStage("confirm"); }} />;
  return <figure ref={ref} className="case-study-block pindo-cart-access">
    <div className="pindo-cart-access__copy"><div className="pindo-cart-access__toggle" role="group" aria-label="Compare product details before and after">{["before", "after"].map((item) => <button key={item} type="button" aria-pressed={version === item} onClick={() => { setVersion(item); setProductIndex(8); setStage("product"); setSavedAddress(null); setCount(0); setResetKey((key) => key + 1); setManual(true); }}>{version === item && <motion.span className="pindo-cart-access__toggle-indicator" layoutId="pindo-cart-access-toggle" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 27 }} />}<span className="pindo-cart-access__toggle-label">{item === "before" ? "Before" : "After"}</span></button>)}</div><span className="pindo-cart-access__eyebrow">01 · From adding to viewing the cart</span><h3>Bring the cart closer to the buyer</h3><div className="pindo-cart-access__metric"><strong>100%</strong><span>added an item</span><i aria-hidden="true">→</i><strong>72.5%</strong><span>opened the cart</span></div><p>The first drop happened between adding an item and opening the cart. Buyers could only reach the cart through the icon at the top, so we hypothesized that the path was easy to miss and could be contributing to the drop.</p><p>To make the next step easier to find, we turned the add button into a direct path to the cart and placed quantity controls alongside it. The cart icon and updated button both draw attention to the cart.</p></div>
    <div className="pindo-cart-access__preview pindo-cart-access__stagger"><AnimatePresence mode="wait" initial={false}><motion.div key={resetKey} initial={reduce ? false : { opacity: 0, scale: version === "after" ? 1.05 : .95 }} animate={reduce ? { opacity: 1, scale: 1 } : { opacity: [0, 1, 1], scale: version === "after" ? [1.05, .995, 1] : [.95, 1.005, 1] }} exit={reduce ? { opacity: 0 } : { opacity: [1, 1, 0], scale: version === "after" ? [1, .99, 1.05] : [1, 1.01, .95] }} transition={reduce ? { duration: 0 } : { duration: .36, times: [0, .28, 1], ease: [0.22, 1, 0.36, 1] }}><PhoneFrame screenClassName="pindo-cart-access__screen" width={260} label="Improved product details" interactive expandable onPreviewOpen={() => setManual(true)} radius={24}><div className={`pindo-cart-access__phone-screen${stage === "checkout" ? " pindo-address-checkout" : ""}${stage === "confirm" ? " pindo-address-confirm" : ""}`} data-enter={stage === "confirm" || undefined}>{screen}</div></PhoneFrame></motion.div></AnimatePresence></div>
  </figure>;
}
