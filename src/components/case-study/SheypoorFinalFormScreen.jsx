import { useState } from "react";
import { createListingDraft, SheypoorFeed } from "../mockups/sheypoor.jsx";
import SheypoorScreens from "./SheypoorScreens.jsx";

const first = [
  ["Seller’s form", "Seller", "post"],
  ["Published ad", "My ads", "manage"],
  ["Buyer’s view", "Buyer", "detail"],
];
const redesigned = [
  ["Set the price", "Price", "post"],
  ["Preview the label", "Preview", "preview"],
  ["Buyer’s feed", "Feed", "list"],
];

export default function SheypoorFinalFormScreen({ firstTest = false }) {
  const [listing, setListing] = useState(() => createListingDraft());
  const [reset, setReset] = useState(0);
  const examples = (firstTest ? first : redesigned).map(([label, shortLabel, page]) => ({
    label, shortLabel, interactive: true,
    render: () => (
      <SheypoorFeed key={reset} initialPage={page} firstTest={firstTest}
        tags={[firstTest ? "fairBlue" : "fair", "high", null, "veryHigh"]}
        listing={listing} onChangeListing={setListing} />
    ),
  }));
  return (
    <SheypoorScreens label={firstTest ? "Feedback after publication" : "Feedback before publication"}
      examples={examples} onReset={() => {
        setListing(createListingDraft());
        setReset(value => value + 1);
      }} />
  );
}
