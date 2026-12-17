import { useRef } from "react";
import LottieIcon, { prefersReducedMotion } from "../ui/LottieIcon.jsx";
import shieldDone from "../../assets/lottie/iconly/shield-done.json";
import priceTag from "../../assets/lottie/iconly/survey-price.json";
import PairedCardCover from "./PairedCardCover.jsx";
import frontOffRoader from "../../assets/illustrations/price-signal-offroader-front.webp";
import rearOffRoader from "../../assets/illustrations/price-signal-offroader-rear.webp";
import "./PriceSignalCover.css";

const notes = [
  { side: "source", lead: "Is this listing", detail: "priced fairly?" },
  { side: "destination", lead: "Sheypoor suggests", detail: "a fair market price." },
];

function ListingCard({ fair = false }) {
  const icon = useRef(null);
  const animation = fair ? shieldDone : priceTag;

  return (
    <div className="price-signal-cover__card" data-fair={fair} onPointerEnter={(event) => {
      if (event.pointerType === "mouse" && !prefersReducedMotion()) {
        icon.current?.goToAndPlay(0, true);
      }
    }}>
      <div className="price-signal-cover__visual case-study-tilt-layer">
        <img src={fair ? rearOffRoader : frontOffRoader} alt="" decoding="async" draggable={false} />
      </div>
      <div className="price-signal-cover__details">
        <strong className="case-study-tilt-layer">{fair ? "Classic 4×4" : "Compact off-roader"}</strong>
        <span className="price-signal-cover__amount case-study-tilt-layer">{fair ? "1,850,000,000" : "2,020,000,000"} <small>toman</small></span>
        <span className="price-signal-cover__signal case-study-tilt-layer">
          <LottieIcon animationData={animation} lottieRef={icon} stillFrame={animation.op - 1}
            className="price-signal-cover__signal-icon" />
          {fair ? "Fair price" : "Above market"}
        </span>
      </div>
    </div>
  );
}

export default function PriceSignalCover() {
  return (
    <PairedCardCover
      className="price-signal-cover"
      title="Price Signal"
      description="Two illustrative listings. The compact off-roader is priced above market at 2.02 billion toman, while the classic 4×4 is fairly priced at 1.85 billion toman."
      notes={notes}
      cards={[
        { side: "source", content: <ListingCard /> },
        { side: "destination", glareColor: "#b7dcff", content: <ListingCard fair /> },
      ]}
    />
  );
}
