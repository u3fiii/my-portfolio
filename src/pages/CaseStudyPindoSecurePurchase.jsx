import CaseStudyLayout, { Chapter, Interlude, P, PullQuote } from "../components/case-study/CaseStudyLayout.jsx";
import {
  PindoCheckoutFigure,
  PindoDiscoveryFigure,
  PindoNotificationsFigure,
  PindoOriginalJourneyFigure,
  PindoReturnFigure,
  PindoReviewsFigure,
  PindoShippingFigure,
} from "../components/case-study/PindoFigures.jsx";
import {
  OrderCommunicationDiagram,
  ShippingDecisionDiagram,
} from "../components/case-study/FlowDiagrams.jsx";
import { FunnelBars, HeadlineStat } from "../components/case-study/viz.jsx";
import PindoPurchaseFunnel from "../components/case-study/PindoPurchaseFunnel.jsx";
import PindoCartSurvey from "../components/case-study/PindoCartSurvey.jsx";
import PindoCategoryRadar from "../components/case-study/PindoCategoryRadar.jsx";
import PindoSupportTopics from "../components/case-study/PindoSupportTopics.jsx";

const purchaseStages = [
  { label: "Cart created", before: 100, after: 100 },
  { label: "Paid", before: 17, after: 39 },
  { label: "Delivered", before: 13, after: 34 },
  { label: "Buyer said the item was OK", before: 10, after: 23 },
];
const checkoutStages = [
  { label: "Cart viewed", before: 100 },
  { label: "Continue from cart", before: 72.5 },
  { label: "Continue from shipping", before: 16.2 },
  { label: "Purchase clicked", before: 9.9 },
  { label: "Paid", before: 7.6 },
];

export default function CaseStudyPindoSecurePurchase() {
  return (
    <CaseStudyLayout
      id="pindo-secure-purchase"
      eyebrow="Case Study · Pindo · 2023"
      title="Making Secure Purchase clearer for buyers"
      deck="A purchase funnel revealed where orders stalled. We used each gap to guide improvements to checkout, shipping, returns, and seller reviews."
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
          After placing my order, I worked with an engineer to build a Metabase dashboard from order records. We followed carts through payment, delivery and buyer confirmation to see where the journey stalled. Support estimated handling around 10–15 related cases a day; the estimate may include cases beyond returns and was not a precise count.
        </P>
        <P>
          Among people who viewed their cart, 72.5% continued from the cart, 16.2% continued from shipping, 9.9% clicked purchase and 7.6% paid. The largest drop between consecutive steps was at shipping, raising questions about delivery expectations and checkout clarity.
        </P>
        <PindoPurchaseFunnel
          kicker="Before the redesign · share of cart viewers"
          title="Where did buyers leave checkout?"
          stages={checkoutStages}
          notes={{ 2: "Review shipping information and delivery expectations.", 4: "Investigate barriers to completing payment." }}
        />
        <P>
          We also looked at the funnel by category, including busy areas such as electronics and clothing. Comparing categories helped us explore whether the overall funnel told the same story across different kinds of products.
        </P>
        <PindoCategoryRadar />
      </Chapter>

      <Chapter title="Ask why buyers left their carts" nav="Cart survey">
        <P>
          The largest drop was at the shipping step. After identifying it in the funnel, we sent a survey to people who had added a product to their cart but had not purchased it. We wanted to understand the reasons behind that decision, alongside our lightweight review of the checkout experience.
        </P>
        <P>
          Our hypotheses included unclear delivery timing or method, trust in Pindo and in the seller, uncertainty about product quality, and whether the price was right.
        </P>
        <PindoCartSurvey />
        <P>
          The survey helped us explore checkout clarity alongside broader questions of price, product quality and trust.
        </P>
      </Chapter>

      <Chapter title="Listen to the support team" nav="Support interviews">
        <P>
          Before moving into design, we spoke with the support team about the issues buyers and sellers brought to them. Contact reasons were not consistently recorded in enough detail to quantify, so these conversations gave us a qualitative view rather than a reliable breakdown of call volume.
        </P>
        <P>
          The team described feeling overwhelmed by the number of calls and saw many recurring questions and problems that might be resolved more easily with clearer information and better ways to act in the product.
        </P>
        <PindoSupportTopics />
      </Chapter>

      <Chapter title="Show delivery details before payment" nav="Address & checkout">
        <P>
          Before checkout, buyers browse listings, open a product and add it to their cart. This example shows that entry point to the purchase journey.
        </P>
        <PindoDiscoveryFigure />
        <P>
          The checkout funnel showed its largest drop at shipping: 16.2% of cart viewers continued from that step, and 7.6% paid. A lightweight heuristic review suggested possible causes, including an unclear checkout and no clear delivery expectation. These were hypotheses, not confirmed reasons for abandonment. The old checkout asked for an address, then sent buyers to pay. In the new checkout, we used the buyer’s city to show the shipping cost and when the order might arrive. Buyers could see who would send the order, check the total, and fix their address before paying.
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
          We also asked whether sellers noticed paid orders and knew when to ship. Buyers and sellers don’t open Pindo at every step. We rewrote app notifications and text messages so each person knew what happened and what to do. The seller needed to know when to ship. The buyer needed to know when to expect the package and where to get help.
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
          Support described a heavy workload around problem orders, so we looked at how buyers could report an issue and request a return after delivery.
        </P>
        <P>
          The seller marked the order as sent and chose courier or post. The buyer saw when to expect the package: within a day by courier or three to five days by post. After that time, the buyer could report whether it had arrived.
        </P>
        <PindoShippingFigure />
        <P>
          We asked for confirmation when the answer mattered. If the package hadn’t arrived, support could look into it. If the buyer said the item was OK, Pindo could pay the seller. If something was wrong, the buyer could ask for a return from the order page. Support used the order details to handle the request.
        </P>
        <PindoReturnFigure />
      </Chapter>

      <Chapter title="Make every purchase experience visible" nav="Ratings & reviews">
        <P>
          As the final stage of the project, we worked on seller ratings and reviews after an order was resolved. Buyers could share experiences of successful delivery, non-delivery or a return. These accounts help later buyers make informed choices and give sellers public feedback that can encourage better service.
        </P>
        <PindoReviewsFigure />
        <P>
          The examples show a buyer recording what happened, sharing an experience, and browsing reviews by order outcome. A review complements the support process when an order needs attention.
        </P>
      </Chapter>

      <Chapter title="More buyers completed their purchases" nav="Results">
        <P>
          After the redesign, the share of carts where the buyer confirmed the item was OK rose from 10% to 23%. Support reported a substantial workload around problem orders, though its informal estimate was not a precise before-and-after measure. We released several changes together, so we can’t tell how much each change helped.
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
          If I did this project again, I’d track how people use the address form and what they do after each message. That would help us see which changes help most.
        </P>
      </Chapter>
    </CaseStudyLayout>
  );
}
