import { useRef } from "react";
import Lottie from "lottie-react";
import shieldAnimation from "../../assets/lottie/iconly/shield-done.json";
import buyerPortrait from "../../assets/illustrations/pindo-cover-buyer.jpg";
import sellerPortrait from "../../assets/illustrations/pindo-cover-profiles.jpg";
import { ShieldCheck } from "@phosphor-icons/react";
import "./PindoStackThumbnail.css";

const layers = [
  { title: "Seller", name: "Arash Naderi", portrait: sellerPortrait },
  { title: "Protected by", name: "Pindo", Icon: ShieldCheck },
  { title: "Buyer", name: "Sara K.", portrait: buyerPortrait },
];

export default function PindoStackThumbnail() {
  const shield = useRef(null);
  return (
    <div className="pindo-stack-thumb" aria-hidden="true">
      <div className="pindo-stack-thumb__deck">
        {layers.map(({ title, name, portrait, Icon }, index) => (
          <div className="pindo-stack-thumb__card" key={title} style={{ "--layer": index }}>
            {portrait ? <>
              <div className="pindo-stack-thumb__profile">
                <span className={`pindo-stack-thumb__avatar${index === 0 ? " pindo-stack-thumb__avatar--seller" : ""}`} style={{ backgroundImage: `url(${portrait})` }} />
                <div className="pindo-stack-thumb__identity"><span className="pindo-stack-thumb__badge">{title}</span><strong>{name}</strong></div>
              </div>
              {index === 2 && <Lottie lottieRef={shield} animationData={shieldAnimation} autoplay={false} loop={false}
                className="pindo-stack-thumb__shield" onDOMLoaded={() => shield.current?.goToAndStop(0, true)} />}
              <span className="pindo-stack-thumb__product" onAnimationStart={index !== 2 ? undefined : (event) => {
                if (event.animationName === "pindo-stack-title-pulse") shield.current?.goToAndPlay(0, true);
              }}><small>{index === 2 ? "PURCHASING" : "SELLING"}</small>Retro instant camera</span>
            </> : <><Icon weight="regular" /><span><small className="pindo-stack-thumb__role">{title}</small>{name}</span></>}
          </div>
        ))}
      </div>
    </div>
  );
}
