import CaseStudyLayout, {
  Chapter,
  P,
} from "../components/case-study/CaseStudyLayout.jsx";
import SheypoorFinalFormScreen from "../components/case-study/SheypoorFinalFormScreen.jsx";
import SheypoorFeedComparison from "../components/case-study/SheypoorFeedComparison.jsx";
import SheypoorFormComparison from "../components/case-study/SheypoorFormComparison.jsx";
import PriceSignalCover from "../components/case-study/PriceSignalCover.jsx";
import {
  FormReorder,
  PriceSignalPlayground,
  ShareShift,
  StatCards,
} from "../components/case-study/viz.jsx";

export default function CaseStudyPriceSignal() {
  return (
    <CaseStudyLayout
      id="price-signal"
      eyebrow="Case Study · Sheypoor · 2020"
      title="Designing Price Signal: helping buyers and sellers find fair ground"
      deck="Moving price feedback before publishing helped more sellers list at a fair price."
      role="Product Designer · Sheypoor"
      cover={{ node: <PriceSignalCover /> }}
      meta={[
        ["Role", "Product Designer"],
        ["Team", "PM, Eng, Support, Sales"],
        ["Timeline", "~2 months, idea to results"],
      ]}
    >
      <Chapter title="Could buyers trust the asking price?" nav="The problem">
        <P>
          We interviewed 20 buyers who had browsed listings without contacting a seller.
          They told us high prices made them give up. Sheypoor already had a model
          that estimated a fair price, but buyers never saw that estimate.
        </P>
      </Chapter>

      <Chapter title="A two-day test" nav="First test">
        <P>
          We showed 20% of users a badge under each approved listing’s price,
          based on how it compared with similar cars.
        </P>
        <PriceSignalPlayground
          captionStyle={{ marginTop: 4, fontSize: 11 }}
          caption={
            <>
              3D model: “Low Poly Small car” by{" "}
              <a href="https://sketchfab.com/scailman" target="_blank" rel="noopener noreferrer" className="underline">
                scailman
              </a>
              , CC BY 4.0.
            </>
          }
          states={[
            { label: "Good deal", variant: "green", from: -100, hint: "Priced below market" },
            { label: "Fair price", variant: "blue", from: -8, hint: "In line with market" },
            { label: "High price", variant: "yellow", from: 8, hint: "Priced above market" },
            { label: "Too high", variant: "red", from: 20, hint: "Far above market" },
          ]}
        />
        <P>
          The badge had to be readable in a scrolling feed. A short label and
          color let buyers compare prices without opening every listing.
        </P>
        <SheypoorFeedComparison />
        <P>
          Seller complaints ended the test after two days. Even in that short
          window, fair-priced listings drew more contact clicks, and some
          sellers lowered their prices after speaking with support.
        </P>
        <StatCards
          kicker="Two-day test · 20% of users"
          title="What we learned in two days"
          items={[
            { value: "23%", label: "of listings were fairly priced — our starting point" },
            { value: "6%", label: "of sellers who complained lowered their price after a support call" },
            { value: "+10%", label: "more contact clicks on fair-price listings" },
          ]}
        />
      </Chapter>

      <Chapter title="The feedback came too late" nav="The real issue">
        <P>
          Sellers only saw the badge after publishing. I moved the price field
          below the car details so Sheypoor could suggest a price while sellers
          were still filling out the form.
        </P>
        <FormReorder />
        <P>
          People in a prototype test didn’t understand the price slider, so
          we dropped it. We also dropped the “Good deal” badge because few listings qualified.
        </P>
        <SheypoorFormComparison />
      </Chapter>

      <Chapter title="A fair price by default" nav="Smart default">
        <P>
          We prefilled the price with Sheypoor’s estimate. Sellers could change
          it and see the badge buyers would see before publishing.
        </P>
        <PriceSignalPlayground
          states={[
            { label: "Fair price", variant: "green", from: -100, hint: "In line with market" },
            { label: "High price", variant: "yellow", from: 8, hint: "Priced above market" },
            { label: "Too high", variant: "red", from: 20, hint: "Far above market" },
          ]}
        />
        <P>
          The estimate gave sellers a starting point. If they entered a
          higher price, the badge preview showed how their listing would
          appear in the feed.
        </P>
        <SheypoorFinalFormScreen />
      </Chapter>

      <Chapter title="Fair prices almost doubled" nav="Results">
        <P>
          Two weeks after launch, 41% of listings were fairly priced, up from
          23% in the initial test.
        </P>
        <ShareShift
          kicker="Fair-priced listings"
          title="Earlier feedback nearly doubled fair pricing."
          rows={[
            { label: "First test", note: "2 days · 20% of users", value: 23 },
            { label: "After the redesign", note: "2 weeks after launch", value: 41, highlight: true },
          ]}
          delta="+18 pts · nearly 2×"
          footer={[
            { value: "6%", label: "of complaining sellers lowered their price" },
            { value: "+10%", label: "more contact clicks on fair-price listings" },
            { value: "~2 months", label: "from idea to launch" },
          ]}
        />
      </Chapter>

      <Chapter title="What I learned" nav="Learnings">
        <P>
          Put feedback where people can still act on it. If I ran the test again,
          I’d score existing listings offline first to establish a stronger baseline.
        </P>
      </Chapter>
    </CaseStudyLayout>
  );
}
