import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { SheypoorFeed, SheypoorForm } from "../mockups/sheypoor.jsx";
import { PhoneColumn } from "./sheypoorListingFormMockup.jsx";

export default function SheypoorFinalFormScreen() {
  return (
    <figure className="case-study__ui case-study-block case-study-phones">
      <div className="case-study-phones__row">
        <PhoneColumn
          label="Seller — posting an ad"
          labelColor="var(--color-zinc-600)"
          phone={
            <PhoneFrame width={210} label="Sheypoor listing form showing very high price warning before submit">
              <SheypoorForm variant="warning" />
            </PhoneFrame>
          }
        />
        <PhoneColumn
          label="Buyer — browsing listings"
          labelColor="var(--color-zinc-600)"
          phone={
            <PhoneFrame width={210} label="Sheypoor listing feed with fair price and high price tags on car ads">
              <SheypoorFeed tags={["fair", null, "veryHigh", "high", null, "fair", null, "veryHigh"]} />
            </PhoneFrame>
          }
        />
      </div>
    </figure>
  );
}
