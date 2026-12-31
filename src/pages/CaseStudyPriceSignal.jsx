import CaseStudyLayout, {
  Chapter,
  P,
} from "../components/case-study/CaseStudyLayout.jsx";
import SheypoorFinalFormScreen from "../components/case-study/SheypoorFinalFormScreen.jsx";
import SheypoorFeedComparison from "../components/case-study/SheypoorFeedComparison.jsx";
import SheypoorFormComparison from "../components/case-study/SheypoorFormComparison.jsx";
import PriceSignalCover from "../components/case-study/PriceSignalCover.jsx";
import { FirstTestResults, PricingOutcome } from "../components/case-study/SheypoorResults.jsx";

export default function CaseStudyPriceSignal() {
  return (
    <CaseStudyLayout
      id="price-signal"
      eyebrow="Case Study · Sheypoor · 2020"
      title="Price Signal: when should sellers see a price label?"
      deck="At Sheypoor, we gave buyers a way to judge an asking price. Sellers needed to see the same label while they could still change it."
      role="Product Designer · Sheypoor"
      cover={{ node: <PriceSignalCover /> }}
      meta={[
        ["Role", "Product Designer"],
        ["Focus", "Used car pricing"],
        ["Timeline", "About two months"],
      ]}
    >
      <Chapter title="Is this car worth the asking price?" nav="Buyer experience">
        <P>
          We interviewed 20 buyers who browsed cars without contacting a seller.
          They told us high prices put them off. Sheypoor already estimated what
          similar cars were worth, so we turned that estimate into four labels.
        </P>
        <SheypoorFeedComparison />
      </Chapter>

      <Chapter title="The label came too late for sellers" nav="First test">
        <P>
          A seller could post a car for 250 million toman without seeing a
          warning. Once we approved the listing, buyers saw “Too high” next
          to that same price. Sellers complained, and we stopped the test after two days.
        </P>
        <SheypoorFinalFormScreen firstTest />
        <FirstTestResults />
        <P>
          Some sellers lowered their prices once they knew how buyers saw
          the listing. What if we showed them the label before they posted?
        </P>
      </Chapter>

      <Chapter title="Getting the estimate into the form" nav="Form design">
        <P>
          We needed four details to estimate a price. The form asked for the price
          before sellers had entered any of them.
        </P>
        <SheypoorFormComparison />
        <P>
          Sellers struggled with a slider in the prototype, so I put the estimate
          directly in the price field. We also dropped “Good deal” because so few
          cars qualified.
        </P>
      </Chapter>

      <Chapter title="One price, two perspectives" nav="Try the redesign">
        <P>
          Sellers could keep our suggestion or set their own price. Try raising
          the price, then check the preview and the buyer’s feed. All three
          screens show the same example listing. The demo uses sample estimates.
        </P>
        <SheypoorFinalFormScreen />
      </Chapter>

      <Chapter title="More listings in the fair range" nav="Results">
        <P>
          Two weeks after launch, 41% of tagged listings carried the fair price
          label, up from 23% in the first test.
        </P>
        <PricingOutcome />
        <P>
          Next time, I’d score the same listings under both sets of labels.
          That would help us tell how much of the change came from dropping
          the “Good deal” category.
        </P>
      </Chapter>

      <footer className="case-study__ui text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
        Car photos from <a className="underline underline-offset-2" href="https://www.sheypoor.com/s/tehran/car" target="_blank" rel="noopener noreferrer">Sheypoor listings</a>. Prices and specifications are illustrative.
      </footer>
    </CaseStudyLayout>
  );
}
