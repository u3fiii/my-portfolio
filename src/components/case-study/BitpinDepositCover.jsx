import PairedCardCover from "./PairedCardCover.jsx";
import bitpinMark from "../../assets/illustrations/bitpin-mark.svg";
import "./BitpinDepositCover.css";

const title = "Deposit Redesign";
const notes = [
  { side: "source", lead: "I’m sending money", detail: "from my own card." },
  { side: "destination", lead: "Bitpin matches the transfer", detail: "and credits my wallet." },
];

export default function BitpinDepositCover() {
  return (
    <PairedCardCover
      className="bitpin-deposit-cover"
      title={title}
      description="The customer sends money from their own bank card. Bitpin matches the transfer and credits their wallet."
      notes={notes}
      cards={[
        {
          side: "source",
          content: (
            <div className="bitpin-deposit-cover__card">
                <dl className="bitpin-deposit-cover__card-details case-study-tilt-layer">
                  <div className="bitpin-deposit-cover__number">
                    <dt className="sr-only">Card number</dt>
                    <dd>0000 4821 7306 1904</dd>
                  </div>
                  <div className="bitpin-deposit-cover__card-owner">
                    <div><dt>Cardholder</dt><dd>A. Rahimi</dd></div>
                    <div><dt>Expires</dt><dd>08/28</dd></div>
                  </div>
                </dl>
            </div>
          ),
        },
        {
          side: "destination",
          glareColor: "#91ffd8",
          content: (
            <div className="bitpin-deposit-cover__card">
                <span className="bitpin-deposit-cover__card-role case-study-tilt-layer">Destination</span>
                <div className="bitpin-deposit-cover__brand">
                  <img className="bitpin-deposit-cover__mark case-study-tilt-layer" src={bitpinMark} alt="" />
                  <span className="case-study-tilt-layer">Bitpin deposit account</span>
                </div>
            </div>
          ),
        },
      ]}
    />
  );
}
