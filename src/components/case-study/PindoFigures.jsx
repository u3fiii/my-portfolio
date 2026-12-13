import { playUiSound } from "../../lib/uiSounds.js";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { useState } from "react";
import {
  CheckoutScreen,
  ConditionScreen,
  DeliveryAddressScreen,
  InTransitScreen,
  LegacyPurchaseRatingScreen,
  LegacyPurchaseSmsScreen,
  OrderNotificationsScreen,
  ReceivedPromptScreen,
  ReturnRequestScreen,
  ReviewOutcomeScreen,
  WriteSellerReviewScreen,
  SellerReviewsScreen,
  PindoListingScreen,
  PindoProductScreen,
  PindoExampleCartScreen,
  SellerShipScreen,
} from "../mockups/pindo.jsx";

function Storyboard({ scenes, caption, original = false }) {
  return (
    <figure className="case-study-block case-study__ui case-study-phones pindo-storyboard">
      <div className={`case-study-phones__row case-study-phones__row--labeled case-study-phones__row--series${original ? " pindo-storyboard__row--original" : ""}`}>
        {scenes.map(([label, screen]) => (
          <div className="flex flex-col items-start" key={label}>
            <p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-zinc-500">{label}</p>
            <PhoneFrame width={210} radius={22} label={label} interactive expandable>
              {screen}
            </PhoneFrame>
          </div>
        ))}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function PindoDiscoveryFigure() {
  const [screen, setScreen] = useState("listing");
  const [product, setProduct] = useState(0);
  const [count, setCount] = useState(0);
  const select = (index) => { playUiSound("glide"); setProduct(index); setScreen("product"); };
  const cart = () => { if (count) { playUiSound("glide"); setScreen("cart"); } };
  const listing = <PindoListingScreen count={count} onSelect={select} onCart={cart} />;
  const detail = <PindoProductScreen productIndex={product} count={count} onAdd={() => { if (!count) playUiSound("glint"); setCount(1); }} onCart={cart} onBack={() => { playUiSound("whisk"); setScreen("listing"); }} />;
  const expanded = screen === "listing" ? listing : screen === "product" ? detail : <PindoExampleCartScreen productIndex={product} onBack={() => { playUiSound("whisk"); setScreen("product"); }} />;
  return <figure className="case-study-block case-study__ui case-study-phones pindo-storyboard">
    <div className="case-study-phones__row case-study-phones__row--labeled case-study-phones__row--series">
      <div className="flex flex-col items-start"><p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-zinc-500">Browse listings</p><PhoneFrame width={210} radius={22} label="Browse listings" interactive expandable expandedChildren={expanded} onPreviewOpen={() => setScreen("listing")}>{listing}</PhoneFrame></div>
      <div className="flex flex-col items-start"><p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-zinc-500">Product details</p><PhoneFrame width={210} radius={22} label="Product details" interactive expandable expandedChildren={expanded} onPreviewOpen={() => setScreen("product")}>{detail}</PhoneFrame></div>
    </div>
    <figcaption>Explore a sample listing, add it to the cart, and open the cart. Product details and prices are illustrative. Photos by Birgith Roosipuu and VCOM on Unsplash.</figcaption>
  </figure>;
}

export function PindoReviewsFigure() {
  return <Storyboard scenes={[
    ["Order outcome", <ReviewOutcomeScreen />],
    ["Share an experience", <WriteSellerReviewScreen />],
    ["Buyer reviews", <SellerReviewsScreen />],
  ]} caption="Illustrative examples: buyers can share experiences after delivery, non-delivery, or a return. Names and reviews are fictional." />;
}

export function PindoOriginalJourneyFigure() {
  return (
    <Storyboard
      original
      scenes={[
        ["Checkout before payment", <CheckoutScreen variant="before" />],
        ["Payment text message", <LegacyPurchaseSmsScreen />],
        ["Rating before delivery", <LegacyPurchaseRatingScreen />],
      ]}
      caption="These screens show the old flow. The buyer got a payment text and was asked for a rating before the package arrived."
    />
  );
}

export function PindoCheckoutFigure() {
  return (
    <Storyboard
      scenes={[
        ["Enter delivery address", <DeliveryAddressScreen />],
        ["Review before paying", <CheckoutScreen />],
      ]}
      caption="The address, name, and order details are examples."
    />
  );
}

export function PindoNotificationsFigure() {
  return (
    <Storyboard
      scenes={[
        ["Seller · order paid", <OrderNotificationsScreen audience="seller" />],
        ["Buyer · delivery updates", <OrderNotificationsScreen audience="buyer" />],
      ]}
      caption="Example app alerts and text messages for buyers and sellers."
    />
  );
}

export function PindoShippingFigure() {
  return (
    <Storyboard
      scenes={[
        ["Seller marks order as sent", <SellerShipScreen />],
        ["Buyer tracks delivery", <InTransitScreen />],
        ["Buyer checks if it arrived", <ReceivedPromptScreen />],
      ]}
      caption="The seller chooses how to send it. The buyer sees when to expect it and can report if it hasn’t arrived."
    />
  );
}

export function PindoReturnFigure() {
  return (
    <Storyboard
      scenes={[
        ["Confirm the item is OK", <ConditionScreen />],
        ["Request a return", <ReturnRequestScreen />],
      ]}
      caption="The buyer can say the item is OK or ask for a return from the order page."
    />
  );
}
