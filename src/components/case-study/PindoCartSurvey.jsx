import SurveyDonut from "./SurveyDonut.jsx";
import { VizFrame } from "./viz.jsx";
import deliveryAnimation from "../../assets/lottie/iconly/survey-delivery.json";
import platformAnimation from "../../assets/lottie/iconly/shield-done.json";
import sellerAnimation from "../../assets/lottie/iconly/survey-seller.json";
import qualityAnimation from "../../assets/lottie/iconly/survey-quality.json";
import priceAnimation from "../../assets/lottie/iconly/survey-price.json";
import otherAnimation from "../../assets/lottie/iconly/survey-other.json";

const animations = { shipping: deliveryAnimation, platform: platformAnimation, seller: sellerAnimation, quality: qualityAnimation, price: priceAnimation, other: otherAnimation };

// Illustrative placeholders; replace with the verified survey results.
const reasons = [
  { id: "shipping", name: "Unclear delivery time or method", value: 28, color: "#f2b83f", short: "Delivery" },
  { id: "platform", name: "Trust in the platform", value: 20, color: "#a989eb", short: "Platform trust" },
  { id: "seller", name: "Trust in the seller", value: 17, color: "#f0806b", short: "Seller trust" },
  { id: "quality", name: "Uncertain product quality", value: 15, color: "#57bca1", short: "Product quality" },
  { id: "price", name: "Price or overall cost", value: 12, color: "#70a4ec", short: "Price" },
  { id: "other", name: "Other reasons", value: 8, color: "#e17fad", short: "Other" },
];

const segments = reasons.map((reason) => ({ ...reason, animation: animations[reason.id] }));

export default function PindoCartSurvey() {
  return <VizFrame kicker="Cart abandonment survey" title="Why did buyers leave items in their carts?" caption="The responses cover delivery expectations, trust, product quality and price. Drag the ring to change its rotation.">
    <SurveyDonut segments={segments} label="Reasons for not completing a purchase" legendLabel="Reasons for leaving a cart" totalLabel="All responses" formatValue={(value) => `${value}%`} />
  </VizFrame>;
}
