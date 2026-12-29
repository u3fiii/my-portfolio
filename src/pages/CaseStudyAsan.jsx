import { usePageDefaultTheme } from "../hooks/useTheme.js";
import { ArrowUpRight, DeviceMobile } from "@phosphor-icons/react";
import CaseStudyLayout, { Chapter, P } from "../components/case-study/CaseStudyLayout.jsx";
import AsanVehicle from "../components/case-study/AsanVehicle.jsx";
import PairedCardCover from "../components/case-study/PairedCardCover.jsx";
import asanLogo from "../assets/illustrations/asan-bime-mark.svg";
import { JourneyFunnel } from "../components/case-study/BitpinFunnel";
import "../components/mockups/pindo.css";
import "../components/case-study/PindoCartAccess.css";
import { ComparisonRadar } from "../components/case-study/PindoCategoryRadar.jsx";
import { Explorer, Walkthrough } from "../components/case-study/AsanPhone.jsx";
import offers from "./asan-offers.json";
import "./CaseStudyAsan.css";

function Cover() {
  return <PairedCardCover stacked className="asan-cover" title="Car insurance"
    description="A vehicle registration card and a third-party insurance policy."
    notes={[
      { side: "source", lead: "Can I pay", detail: "monthly?" },
      { side: "destination", lead: "Where can I", detail: "file a claim?" },
    ]}
    cards={[
      { side: "source", content: <AsanVehicle/> },
      { side: "destination", content: <div className="asan-pass asan-policy">
        <span className="asan-card-brand"><img src={asanLogo} alt=""/><b lang="fa" dir="rtl">آسان بیمه<small dir="ltr">ASAN BIME</small></b></span>
        <div><b>Third-party</b><span>Annual policy</span></div>
      </div> },
    ]} />;
}

// Keep the eight lowest quotes on stable axes. Popularity is an illustrative
// distribution of 100 choices for the prototype, not insurer market share.
const insurers = {
  a:"Taavon", c:"Razi", f:"Dana", b:"Saman", j:"Moallem", e:"Asia", d:"Iran", i:"Mellat",
};
const shortlist = offers.filter(o => insurers[o.id]).sort((a,b) => a.price - b.price).map(offer => ({
  ...offer, name:insurers[offer.id], logo:"/demos/asan/assets/insurers/" + offer.logo,
}));
const millions = value => (value / 1e6).toFixed(3) + "M";
const metrics = [
  { id:"price", label:"Price", color:"var(--price)", ceiling:6500000, format:millions },
  { id:"branches", label:"Branches", color:"var(--branches)", dashes:"5 2", ceiling:100, format:Math.round },
  { id:"popularity", label:"Popularity", color:"var(--popularity)", dashes:"2 2", ceiling:25, format:value => Math.round(value) + "%" },
];
function Ranking() {
  return <ComparisonRadar className="asan-rank" kicker="8 lowest quotes · 100M toman coverage"
    title="Compare the same cover across insurers" data={shortlist} metrics={metrics}
    multiple description="Eight insurance offers. Select multiple metrics to compare them."
    caption="Prices in millions of toman. Popularity simulates 100 choices across these eight quotes."/>;
}

// A design hypothesis, not analytics. Each percentage uses the same starting cohort.
const stages = [
  { label:"Start", value:100, detail:"Started a quote", question:"Asking for an account up front could put off drivers who just want a price.", chips:["Quote first", "Sign in at checkout"] },
  { label:"Vehicle", value:72, detail:"Entered vehicle details", question:"Typing a 17-character VIN can slow down the first quote.", chips:["Two-sided scan", "Manual plate entry", "Review before submitting"] },
  { label:"Compare", value:54, detail:"Compared offers", question:"A low annual price says little about the first payment or local service.", chips:["Side-by-side costs", "Insurer reviews", "Search by city", "Ask Asa"] },
  { label:"Checkout", value:32, detail:"Reached checkout", question:"Drivers may have picked a policy without having their documents handy.", chips:["Upload later", "Save an address"] },
  { label:"Purchase", value:21, detail:"Bought a policy", question:"A buyer may hesitate if the amount due today only appears at the last tap.", chips:["First payment upfront", "Six due dates"] },
];

export default function CaseStudyAsan() {
  usePageDefaultTheme("light");
  return <CaseStudyLayout id="asan-insurance" eyebrow="Case Study · Asan Bime"
    title="Which car insurance would you choose?"
    deck="One car, ten quotes. I redesigned how drivers in Iran choose third-party insurance."
    role="Product designer" cover={{ node: <Cover/> }}
    meta={[["Role","Product designer"], ["Timeframe","3-day design challenge"], ["Platform","Mobile web · Persian RTL"]]}>
    <meta name="robots" content="noindex,nofollow"/>
    <title>Asan Bime · Ali Yousefi</title>
    <Chapter title="What makes an offer a good fit?" nav="The brief">
      <P>How can a first-time buyer tell what’s covered, what’s due today and where to file a claim?</P>
      <a className="asan-product-link" href="https://asan-bime-flow.vercel.app/ordering/thirdperson"
        target="_blank" rel="noopener noreferrer">
        <DeviceMobile size={18} aria-hidden />Try the mobile prototype<ArrowUpRight size={16} aria-hidden />
      </a>
      <Walkthrough/>
      <JourneyFunnel className="asan-funnel" stages={stages} title="From quote to purchase"
        label="Share of drivers reaching each step"
        caption="Illustrative percentages of drivers who started a quote. These figures represent a design hypothesis."/>
    </Chapter>
    <Chapter title="Let the card do the typing" nav="Vehicle details">
      <P>A VIN takes 17 characters to type. I gave drivers a two-sided scan with a chance to correct every field.</P>
      <Explorer title="From registration to quote" funnelStages={stages} funnelStage={1}
        funnelInsight="Let drivers check a scan or type their plate." steps={[
        ["scan", "Scan the card", "Check the plate before flipping the card."],
        ["plate", "Manual entry", "Enter a plate and skip the optional ID."],
        ["policy", "Discount", "Match the percentages on the old policy."],
        ["claims", "Past claims", "Count each type without leaving the form."],
      ]}/>
    </Chapter>
    <Chapter title="A cheap policy can mean a long drive" nav="Local access">
      <P>A friend pointed out that filing a claim could mean driving to the provincial capital. I put claims centers beside price and added a city search.</P>
      <Ranking/>
    </Chapter>
    <Chapter title="Keep the list easy to scan" nav="Comparison">
      <P>I kept each insurer in the same column so drivers can switch between cost, payment and local access without losing their place.</P>
      <Explorer title="Try the shortlist" funnelStages={stages} funnelStage={2}
        funnelInsight="Show the trade-offs without leaving the list." steps={[
        ["compare","Side by side", "Tap a row for details or close to pick another pair."],
        ["offers","Coverage", "Release the slider to update every quote."],
        ["sort","Sort offers", "Sort by price or by the number of claims centers."],
      ]}/>
    </Chapter>
    <Chapter title="Ask Asa" nav="Ask Asa">
      <P>Some drivers know the question before they know which filter to use. Asa answers in Persian using the offers on screen.</P>
      <Explorer assistant title="Three ways to ask" funnelStages={stages} funnelStage={2}
        funnelInsight="Turn a question into a shortlist." steps={[
        ["chat", "Compare", "“Taavon or Asia?” Compare both in the reply."],
        ["match", "Monthly cost", "Ask which offer has the lowest monthly payment."],
        ["city", "My city", "“Who has the most centers in Mashhad?” Tap to open the quote."],
      ]}/>
    </Chapter>
    <Chapter title="A closer look at one insurer" nav="Insurer details">
      <P>Drivers might like the price but struggle to file a claim. Tapping the rating on a quote shows how buyers scored each part of the experience.</P>
      <Explorer title="Explore Taavon’s offer" funnelStages={stages} funnelStage={2}
        funnelInsight="Keep the annual price in view while drivers check the details." steps={[
        ["reviews","Reviews", "Compare the four scores, then sort the sample reviews by rating."],
        ["branches","Local help", "Search for تبریز to see how many claims centers are in Tabriz."],
        ["profile","Due dates", "Check the first installment and the next five due dates."],
      ]}/>
    </Chapter>
    <Chapter title="What’s due today?" nav="Checkout">
      <P>Drivers can compare before signing in. The annual total stays visible as the first payment changes.</P>
      <Explorer title="From choice to first payment" funnelStages={stages} funnelStage={3}
        funnelInsight="Let drivers continue without their documents." steps={[
        ["signin","Sign in","Choose a quote. Use fictional details only."],
        ["documents","Documents","Add both sides now or come back later."],
        ["address","Address","Drop a pin, then confirm the address."],
        ["review","Payment","Switch plans to see what’s due today.", { stage:4, insight:"Keep the first payment in view." }],
      ]}/>
    </Chapter>
    <Chapter title="Could drivers explain their choice?" nav="Next test">
      <P>I’d compare the original and redesigned flows in two towns. How fast can drivers choose, find a local center and name the correct first payment?</P>
    </Chapter>
  </CaseStudyLayout>;
}
