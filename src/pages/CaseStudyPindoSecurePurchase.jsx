import CaseStudyLayout, { Chapter, Interlude, P, PullQuote } from "../components/case-study/CaseStudyLayout.jsx";
import {
  PindoCheckoutFigure,
  PindoNotificationsFigure,
  PindoOriginalJourneyFigure,
  PindoReturnFigure,
  PindoShippingFigure,
} from "../components/case-study/PindoFigures.jsx";
import {
  OrderCommunicationDiagram,
  ShippingDecisionDiagram,
} from "../components/case-study/FlowDiagrams.jsx";
import { FunnelBars, HeadlineStat } from "../components/case-study/viz.jsx";
import PindoPurchaseFunnel from "../components/case-study/PindoPurchaseFunnel.jsx";

const purchaseStages = [
  { label: "Cart created", before: 100, after: 100 },
  { label: "Paid", before: 24, after: 39 },
  { label: "Delivered", before: 13, after: 34 },
  { label: "Buyer said the item was OK", before: 10, after: 23 },
];

export default function CaseStudyPindoSecurePurchase() {
  return (
    <CaseStudyLayout
      id="pindo-secure-purchase"
      eyebrow="Case Study · Pindo · 2023"
      title="Making Secure Purchase clearer for buyers"
      deck="We showed buyers when to expect their order before they paid. After payment, we told buyers and sellers what to do next."
      role="Lead Product Designer · Pindo"
      cover={{
        src: "/images/work/scenes/secure-purchase-1536.webp",
        srcSet: "/images/work/scenes/secure-purchase-384.webp 384w, /images/work/scenes/secure-purchase.webp 768w, /images/work/scenes/secure-purchase-1536.webp 1536w",
        alt: "A package and a coin kept apart until the buyer confirms the order",
        width: 1536,
        height: 864,
      }}
      meta={[
        ["Role", "Lead Product Designer"],
        ["Timeframe", "Apr – Jun 2023 · 2 months"],
        ["Team", "Product manager, two engineers, support team"],
      ]}
    >
      <Interlude>
        <P>
          We wanted people to feel safe buying from a seller they trusted. Pindo held the money until the order was resolved. This is called escrow. I placed an order myself, then worked with engineers and support to improve checkout, delivery updates, and returns.
        </P>
        <HeadlineStat
          kicker="Successful Secure Purchases"
          before="10%"
          after="23%"
          label="Percentage of carts where the buyer later confirmed the item was OK."
        />
      </Interlude>

      <Chapter title="I ordered a power strip" nav="The problem">
        <P>
          I ordered a power strip on Pindo. The seller was in Tehran, so I expected it to come by courier. It arrived by post several days later. I knew my payment had gone through. I didn’t know how the seller would send the package or when it would arrive.
        </P>
        <P>
          While I was still waiting, the app asked me to rate my purchase. Once the package arrived, I had no way to report a problem in the app. I tried to return a second order. Support had to call the seller, arrange the refund, and explain who would pay for return shipping.
        </P>
        <PindoOriginalJourneyFigure />
      </Chapter>

      <Chapter title="How we measured a successful purchase" nav="Measurement">
        <P>
          An engineer and I used order records to build a dashboard in Metabase. It showed how many orders reached each step. Support handled about 20–25 returns a day by phone, and many of those cases didn’t show up in the dashboard.
        </P>
        <P>
          I counted delivery and buyer confirmation separately. We counted a purchase as successful when the buyer said the item was OK. Looking at each step showed us where we could help more people complete a purchase.
        </P>
        <PindoPurchaseFunnel
          kicker="Before the redesign · percentage of carts"
          title="Most carts never reached payment."
          stages={purchaseStages}
          notes={{ 2: "Paid orders with no record of delivery", 3: "Delivered orders where the buyer hadn’t said the item was OK" }}
        />
      </Chapter>

      <Chapter title="Show delivery details before payment" nav="Address & checkout">
        <P>
          The old checkout asked for an address, then sent buyers to pay. In the new checkout, we used the buyer’s city to show the shipping cost and when the order might arrive. Buyers could see who would send the order, check the total, and fix their address before paying.
        </P>
        <P>
          The buyer enters the city and street first, then adds a name and phone number. They can check the details at checkout. Once they pay, the seller sees the same address and phone number in the order.
        </P>
        <PindoCheckoutFigure />
        <P>
          Sellers told us they had to pay for shipping themselves. Sending a package to another city could cost enough to make an order hard to take. We added a shipping fee at checkout: 50,000 toman within the same city and 200,000 toman between cities.
        </P>
      </Chapter>

      <Chapter title="Give buyers and sellers the updates they need" nav="Push & SMS">
        <P>
          Buyers and sellers don’t open Pindo at every step. We rewrote app notifications and text messages so each person knew what happened and what to do. The seller needed to know when to ship. The buyer needed to know when to expect the package and where to get help.
        </P>
        <OrderCommunicationDiagram />
        <PindoNotificationsFigure />
        <P>
          Both sides could check the latest update on the order page. Messages sent people there when they needed to act. If the seller hadn’t marked the order as sent within 24 hours, support called to find out why.
        </P>
        <ShippingDecisionDiagram />
      </Chapter>

      <Chapter title="Confirm delivery and handle problems" nav="Delivery & returns">
        <P>
          The seller marked the order as sent and chose courier or post. The buyer saw when to expect the package: within a day by courier or three to five days by post. After that time, the buyer could report whether it had arrived.
        </P>
        <PindoShippingFigure />
        <P>
          We asked for confirmation when the answer mattered. If the package hadn’t arrived, support could look into it. If the buyer said the item was OK, Pindo could pay the seller. If something was wrong, the buyer could ask for a return from the order page. Support used the order details to handle the request.
        </P>
        <PindoReturnFigure />
      </Chapter>

      <Chapter title="More buyers completed their purchases" nav="Results">
        <P>
          After the redesign, the share of carts where the buyer confirmed the item was OK rose from 10% to 23%. Support calls about Secure Purchase fell from about 20–25 a day to fewer than 10. We released several changes together, so we can’t tell how much each change helped.
        </P>
        <FunnelBars
          kicker="Before and after · percentage of carts"
          title="More buyers paid, got their order, and said the item was OK."
          mode="compare"
          stages={purchaseStages}
        />
        <PullQuote>
          Buyers needed a seller they could trust and a clear idea of when their order would arrive.
        </PullQuote>
        <P>
          Next, we worked on seller ratings and reviews to help buyers choose who to buy from. If I did this project again, I’d track how people use the address form and what they do after each message. That would help us see which changes help most.
        </P>
      </Chapter>
    </CaseStudyLayout>
  );
}
