import { useState } from "react";
import { PhoneDragScrollContext, PhoneResetContext } from "../components/mockups/PhoneFrame.jsx";
import CaseStudyLayout, { Chapter, P } from "../components/case-study/CaseStudyLayout.jsx";
import { PindoPurchaseJourneyFigure, PindoAddressJourneyFigure } from "../components/case-study/PindoFigures.jsx";
import PindoPurchaseFunnel from "../components/case-study/PindoPurchaseFunnel.jsx";
import PindoCartSurvey from "../components/case-study/PindoCartSurvey.jsx";
import PindoCategoryRadar from "../components/case-study/PindoCategoryRadar.jsx";
import PindoSupportTopics from "../components/case-study/PindoSupportTopics.jsx";
import PindoReviewThemes from "../components/case-study/PindoReviewThemes.jsx";
import PindoCartAccess from "../components/case-study/PindoCartAccess.jsx";
import PindoAddressSolution from "../components/case-study/PindoAddressSolution.jsx";
import PindoShipmentSolution from "../components/case-study/PindoShipmentSolution.jsx";
import PindoReviewFlow from "../components/case-study/PindoReviewFlow.jsx";
import PindoPurchaseCover from "../components/case-study/PindoPurchaseCover.jsx";
import PindoSellerFlow from "../components/case-study/PindoSellerFlow.jsx";

const checkoutStages = [
  { label: "Added an item", before: 100 },
  { label: "Opened the cart", before: 72.5 },
  { label: "Entered an address", before: 16.2 },
  { label: "Clicked purchase", before: 9.9 },
  { label: "Completed payment", before: 7.6 },
];

function handlePindoButtonFeedback(event) {
  const button = event.target.closest?.("button");
  if (!button || button.disabled || button.getAttribute("aria-disabled") === "true" || button.closest(".pindo-metric-chips__item, .pindo-quantity__button, .pindo-product-action__primary")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = button.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const style = window.getComputedStyle(button);
  const overlay = document.createElement("span");
  const ripple = document.createElement("span");
  Object.assign(overlay.style, { position: "fixed", left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, borderRadius: style.borderRadius, overflow: "hidden", pointerEvents: "none", zIndex: "2147483647" });
  const diameter = Math.hypot(rect.width, rect.height) * 2;
  const x = event.detail === 0 ? rect.width / 2 : event.clientX - rect.left;
  const y = event.detail === 0 ? rect.height / 2 : event.clientY - rect.top;
  Object.assign(ripple.style, { position: "absolute", left: `${x - diameter / 2}px`, top: `${y - diameter / 2}px`, width: `${diameter}px`, height: `${diameter}px`, borderRadius: "50%", background: style.color, opacity: "0" });
  overlay.appendChild(ripple);
  document.body.appendChild(overlay);
  ripple.animate([{ transform: "scale(0)", opacity: .16 }, { transform: "scale(1)", opacity: 0 }], { duration: 540, easing: "cubic-bezier(.22, 1, .36, 1)" }).finished.then(() => overlay.remove(), () => overlay.remove());
  button.animate([{ scale: "1" }, { scale: ".96", offset: .28 }, { scale: "1.015", offset: .72 }, { scale: "1" }], { duration: 380, easing: "cubic-bezier(.22, 1, .36, 1)" });
}

function ResettableDemo({ figure: Figure, ...props }) {
  const [resetKey, setResetKey] = useState(0);
  return <PhoneResetContext.Provider value={() => setResetKey((key) => key + 1)}>
    <Figure key={resetKey} {...props} />
  </PhoneResetContext.Provider>;
}

export default function CaseStudyPindoSecurePurchase() {
  const [purchases, setPurchases] = useState([]);
  function recordPurchase(shipments) {
    setPurchases((current) => [...current, ...shipments.map((item, index) => ({
      ...item,
      id: (48214 + current.length + index).toLocaleString("fa-IR", { useGrouping: false }),
      buyer: "خریدار نمونه",
      status: "preparing",
    }))]);
  }
  return (
    <PhoneDragScrollContext.Provider value={true}>
    <div className="pindo-case-study" onClickCapture={handlePindoButtonFeedback}>
    <CaseStudyLayout
      id="pindo-secure-purchase"
      eyebrow="Case Study · Pindo · 2023"
      title="Making Secure Purchase clearer for buyers"
      deck="We measured how many buyers went from adding an item to paying, investigated where they stopped, and redesigned three parts of checkout."
      role="Lead Product Designer · Pindo"
      cover={{ node: <PindoPurchaseCover /> }}
      hideByline
      groupProjectDetails
      meta={[
        ["Role", "Lead Product Designer"],
        ["Timeframe", "Apr – Jun 2023 · 2 months"],
        ["Team", "Product manager, two engineers, support team"],
      ]}
    >
      <Chapter title="The original purchase flow" nav="Purchase journey">
        <P>Secure Purchase held the buyer’s payment while the order was being fulfilled. To understand how buyers got to payment, I went through the original flow myself, from browsing listings and adding an item to checking out and paying.</P>
        <ResettableDemo figure={PindoPurchaseJourneyFigure} />
      </Chapter>

      <Chapter title="How buyers added an address" nav="Address flow">
        <P>Adding a delivery address meant choosing a province, city, and neighborhood before reaching the map and pinning a location. The second walkthrough shows that path in Tehran.</P>
        <ResettableDemo figure={PindoAddressJourneyFigure} />
      </Chapter>

      <Chapter title="Where buyers dropped off" nav="Conversion funnel">
        <P>I worked with an engineer to build a Metabase dashboard from order records. Of everyone who added an item to their cart, 72.5% opened it, 16.2% entered a delivery address, 9.9% clicked purchase, and 7.6% completed payment. All four percentages use the same starting group.</P>
        <PindoPurchaseFunnel kicker="Before the redesign · share of buyers who added an item"
          title="From adding an item to completing payment" stages={checkoutStages} />
        <P>The biggest drop was between opening the cart and entering an address. Electronics, home & kitchen, tools, and clothing were among Pindo’s successful categories. The inventory snapshot below shows one subcategory from each.</P>
        <PindoCategoryRadar />
      </Chapter>

      <Chapter title="Investigating checkout abandonment" nav="Usability & survey">
        <P>The funnel showed where buyers stopped. We ran usability tests to examine how shoppers found the cart, added an address, and understood delivery before paying. We also surveyed people who added an item and left without buying to explore how price, product quality, trust, and checkout clarity factored into their decisions.</P>
        <PindoCartSurvey />
      </Chapter>

      <Chapter title="What support and app-store reviews added" nav="Support & reviews">
        <P>We interviewed the support team and reviewed feedback on Myket and Café Bazaar. Support conversations surfaced recurring questions about shipment status and how to get help. App-store reviews gave us another way to explore those concerns. These sources informed the design alongside the measured funnel.</P>
        <PindoSupportTopics />
        <PindoReviewThemes />
      </Chapter>

      <Chapter title="Designing for the three checkout drops" nav="Checkout redesign">
        <P>Each before-and-after demo targets a specific transition in the funnel.</P>
        <ResettableDemo figure={PindoCartAccess} stages={checkoutStages} onPurchase={recordPurchase} />
        <ResettableDemo figure={PindoAddressSolution} stages={checkoutStages} onPurchase={recordPurchase} />
        <ResettableDemo figure={PindoShipmentSolution} stages={checkoutStages} onPurchase={recordPurchase} />
      </Chapter>

      <Chapter title="After payment" nav="Fulfilment & reviews">
        <P>The redesign also made the next action visible after checkout. Sellers can record dispatch, buyers can track and confirm receipt, and buyers can share an optional review once they confirm delivery.</P>
        <ResettableDemo figure={PindoSellerFlow} purchases={purchases} />
        <ResettableDemo figure={PindoReviewFlow} />
      </Chapter>

      <Chapter title="What the funnel gave us" nav="Conclusion">
        <P>Before the redesign, 7.6% of buyers who added an item completed payment. The funnel helped us prioritize the address flow, while usability tests, survey responses, and support feedback helped shape three changes. We added a direct route to the cart, a shorter way to add an address, and delivery estimates for each shipment.</P>
        <P>I’d use the same starting group to evaluate the redesign, tracking cart opens, address entry, purchase clicks, and completed payments. That would show which transitions improved and where buyers still needed help.</P>
      </Chapter>
    </CaseStudyLayout>
    </div>
    </PhoneDragScrollContext.Provider>
  );
}
