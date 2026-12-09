import PhoneFrame from "../mockups/PhoneFrame.jsx";
import {
  CheckoutScreen,
  ConditionScreen,
  DeliveryAddressScreen,
  InTransitScreen,
  LegacyPaidOrderScreen,
  LegacyPurchaseRatingScreen,
  LegacyPurchaseSmsScreen,
  OrderNotificationsScreen,
  ReceivedPromptScreen,
  ReturnRequestScreen,
  SellerShipScreen,
} from "../mockups/pindo.jsx";

function Storyboard({ scenes, caption }) {
  const fourScreens = scenes.length === 4;
  return (
    <figure className="case-study-block case-study__ui case-study-phones pindo-storyboard">
      <div className={`case-study-phones__row case-study-phones__row--labeled case-study-phones__row--series${fourScreens ? " pindo-storyboard__row--four" : ""}`}>
        {scenes.map(([label, screen]) => (
          <div className="flex flex-col items-start" key={label}>
            <p className="mb-4 self-stretch text-center text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-zinc-500">{label}</p>
            <PhoneFrame width={fourScreens ? 190 : 210} radius={22} label={label} interactive expandable>
              {screen}
            </PhoneFrame>
          </div>
        ))}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function PindoOriginalJourneyFigure() {
  return (
    <Storyboard
      scenes={[
        ["Checkout before payment", <CheckoutScreen variant="before" />],
        ["Payment text message", <LegacyPurchaseSmsScreen />],
        ["Order page while waiting", <LegacyPaidOrderScreen />],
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
