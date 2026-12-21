import { ArrowUpRight, DeviceMobile } from "@phosphor-icons/react";
import CaseStudyLayout, { Chapter, P } from "../components/case-study/CaseStudyLayout.jsx";
import AsanVehicle from "../components/case-study/AsanVehicle.jsx";
import PairedCardCover from "../components/case-study/PairedCardCover.jsx";
import asanLogo from "../assets/illustrations/asan-bime-mark.svg";
import PindoPurchaseFunnel from "../components/case-study/PindoPurchaseFunnel.jsx";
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

const hypotheticalStages = [
  { label: "Start quote", before: 100 },
  { label: "Plate & vehicle details", before: 48 },
  { label: "Compare offers", before: 42 },
  { label: "Checkout", before: 37 },
  { label: "Purchase", before: 15 },
];
const funnelNotes = [
  "An illustrative starting point for everyone who begins a quote.",
  "Entering a plate or an unfamiliar VIN could be a major point of friction.",
  "Dense cards and unclear trade-offs might make offers harder to compare.",
  "Unexpected payment details or a long address form could cause hesitation.",
  "The final payment could be another major drop if buyers hesitate to commit.",
];
const funnelChips = [
  ["Starting a quote", "Clear next step"],
  ["Scan vehicle card", "Manual plate entry", "Inline details"],
  ["Compare prices", "Find a local branch"],
  ["Clear first payment", "Simpler address"],
  ["Payment confidence", "Confirmation"],
];
function HypotheticalFunnel() {
  return <PindoPurchaseFunnel kicker="Illustrative hypothesis · not measured data"
    title="Where might people need a little more help?" stages={hypotheticalStages}
    notes={funnelNotes} chips={funnelChips} chartLabel="Insurance journey"
    overview="From starting a quote to purchase" period="Illustrative data"
    description="hypothetical share of people who started a quote"/>;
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
  return <ComparisonRadar className="asan-rank" kicker="Eight quotes · 100M toman coverage"
    title="What matters most to a driver?" data={shortlist} metrics={metrics}
    multiple description="Eight insurance offers. Select multiple metrics to compare them."
    caption="Compare annual prices in millions of toman, claims branches and popularity. Popularity shows an illustrative split of 100 choices."/>;
}

export default function CaseStudyAsan() {
  return <CaseStudyLayout id="asan-insurance" eyebrow="Case Study · Asan Bime"
    title="Which car insurance would you choose?"
    deck="Ten offers for the same car. I redesigned how drivers compare third-party insurance in Iran, from scanning a registration card to checking the first payment."
    role="Product designer" cover={{ node: <Cover/> }}
    meta={[["Role","Product designer"], ["Timeframe","3-day design challenge"], ["Platform","Mobile web · Persian RTL"]]}>
    <meta name="robots" content="noindex,nofollow"/>
    <title>Asan Bime · Ali Yousefi</title>
    <Chapter title="What makes an offer a good fit?" nav="The walkthrough">
      <P>The brief asked how someone unfamiliar with insurance could choose a policy. I started with three questions. What will I pay today? What does it cover? Where do I go if I have a claim?</P>
      <a className="asan-product-link" href="https://asan-bime-flow.vercel.app/ordering/thirdperson"
        target="_blank" rel="noopener noreferrer">
        <DeviceMobile size={18} aria-hidden />Try the mobile prototype<ArrowUpRight size={16} aria-hidden />
      </a>
      <Walkthrough/>
      <HypotheticalFunnel/>
    </Chapter>
    <Chapter title="Let the card do the typing" nav="Vehicle details">
      <P>Copying a VIN means getting 17 characters right. I designed a two-sided scan to capture the plate, VIN and vehicle details. Drivers can review the result or enter their plate manually.</P>
      <Explorer kicker="Vehicle and policy" title="Try both ways in" funnelStages={hypotheticalStages} funnelStage={1}
        funnelInsight="The vehicle details step may be easier with a card scan or manual plate entry." steps={[
        ["scan", "Scan both sides", "Confirm the plate, turn the card over and check the filled form."],
        ["plate", "Enter a plate", "Skip the optional ID to follow the manual route."],
        ["policy", "Set a discount", "Adjust percentages in place. Help shows where to look on the old policy."],
        ["claims", "Count past claims", "Each claim type has its own counter. The other answers stay visible."],
      ]}/>

    </Chapter>
    <Chapter title="A cheap policy can mean a long drive" nav="Local access">
      <P>In an interview, a friend pointed out that filing a claim from a small town could mean a trip to the provincial capital. That conversation changed what I put on each card. I added claims locations alongside the price and introduced sorting by both.</P>
      <Ranking/>
    </Chapter>
    <Chapter title="Keep the list easy to scan" nav="Comparison">
      <P>In this example, Taavon costs less and Asia has more claims centers nationwide. I kept both insurers in place so drivers can switch priorities without losing track of either offer.</P>
      <Explorer kicker="Inside the shortlist" title="Which offer fits better?" steps={[
        ["compare","Compare two offers", "Switch from annual price to claims centers. Close the comparison to pick another pair."],
        ["chat","Ask Asa", "Ask about Taavon and Asia by name. In the reply, tap مراکز خسارت and choose a city."],
        ["offers","Adjust coverage", "Drag the slider and release it to refresh all quotes together."],
        ["branches","Find a branch", "Browse covered cities or type تبریز to see how many branches are there."],
        ["profile","Check due dates", "Check the six dates and amounts, then return to the same list."],
      ]}/>

    </Chapter>
    <Chapter title="What’s due today?" nav="Checkout">
      <P>I moved sign-in to the point of purchase. At review, the annual premium stays visible while the amount due today changes with the payment method.</P>
      <P>The address flow keeps location selection and delivery details together, with a map and a clear confirmation step.</P>
      <Explorer kicker="Checkout" title="Follow the selected policy" funnelStages={hypotheticalStages} funnelStage={3}
        funnelInsight="A clearer first payment and a simpler address flow may reduce hesitation at checkout." steps={[
        ["offers","Choose an offer","Select a policy and try signing in with fictional details."],
        ["documents","Add documents","Try two sample images or choose to upload them later."],
        ["address","Add an address","Tap + to add an address, place the pin and confirm the details."],
        ["review","Choose how to pay","Switch to installments to see what’s due today."],
      ]}/>
    </Chapter>
    <Chapter title="How I’d test the choice" nav="Validation">
      <P>I’d ask drivers in two towns to shop with the same budget. Can they pick an affordable offer, find a nearby branch and explain the first payment? I’d compare task completion, time to choose and payment mistakes against the original flow.</P>
    </Chapter>
  </CaseStudyLayout>;
}
