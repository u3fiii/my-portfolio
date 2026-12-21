import { useState } from "react";
import { VizFrame } from "../components/case-study/viz.jsx";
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

// Each step is a subset of the previous one, using the same car and coverage.
const monthly = offers.filter(o => o.installments);
const budget = monthly.filter(o => o.price < 6e6);
const local = budget.filter(o => o.cities["تبریز"] >= 2).sort((a,b) => a.price - b.price);
const example = [
  ["All quotes", offers, "The same car, with 100 million toman in cover."],
  ["Monthly", monthly, "Pay in six installments."],
  ["Under 6M", budget, "Spend under six million toman a year."],
  ["Tabriz", local, "Require two or more claims centers in Tabriz."],
  ["Lowest price", local.slice(0, 1), "Taavon has the lower annual price."],
];
const stages = example.map(([label, rows]) => ({ label, before: Math.round(100 * rows.length / offers.length) }));
function ShortlistFunnel() {
  const names = { ...insurers, g:"Alborz", h:"Pasargad" };
  return <PindoPurchaseFunnel stageControls kicker="One driver in Tabriz · prototype data"
    title="How ten quotes become one choice" stages={stages}
    notes={example.map(([,rows,note]) => note + " " + rows.length + (rows.length === 1 ? " offer left." : " offers left."))}
    chips={example.map(([,rows]) => rows.map(o => names[o.id]))}
    chartLabel="Share of quotes remaining" overview="Monthly payments, local help" period="10 offers"
    description="share of the original ten offers"/>;
}

const cities = [["Nationwide",""], ["Mashhad","مشهد"], ["Tabriz","تبریز"], ["Maragheh","مراغه"]];
const pair = ["a","e"].map(id => shortlist.find(o => o.id === id));
function ClaimsNetwork() {
  const [selected, select] = useState(2);
  const [label, city] = cities[selected];
  const counts = pair.map(o => city ? o.cities[city] ?? 0 : o.branches);
  const diff = counts[0] - counts[1];
  const location = city ? "in " + label : "nationwide";
  const delta = Math.abs(pair[0].price - pair[1].price).toLocaleString("en-US");
  return <VizFrame className="asan-network" kicker="Claims centers · prototype data"
    title="Which insurer has more centers near you?">
    <div className="asan-places" role="group" aria-label="Location">
      {cities.map(([name],i) => <button key={name} type="button" aria-pressed={i === selected} onClick={() => select(i)}>{name}</button>)}
    </div>
    <div className="asan-networks">
      {pair.map((offer,i) => <div key={offer.id}>
        <div className="asan-network-head"><img alt="" src={offer.logo}/>{offer.name}</div>
        <div className="asan-network-count"><strong>{counts[i]}</strong> / {offer.branches}</div>
        <div className="asan-dots" aria-hidden="true">
          {Array.from({ length:offer.branches }, (_,n) => <i key={n} data-lit={n < counts[i]}
            style={{ transitionDelay: Math.min(n, 30) * 9 + "ms" }}/>)}
        </div>
      </div>)}
    </div>
    <figcaption className="cs-viz__caption" aria-live="polite">
      {diff ? pair[diff > 0 ? 0 : 1].name + " lists " + Math.abs(diff) + " more " + (Math.abs(diff) === 1 ? "center" : "centers") : "Both list the same number of centers"} {location}. Taavon saves {delta} toman a year.
    </figcaption>
  </VizFrame>;
}

export default function CaseStudyAsan() {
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
    </Chapter>
    <Chapter title="Let the card do the typing" nav="Vehicle details">
      <P>A VIN takes 17 characters to type. I gave drivers a two-sided scan with a chance to correct every field.</P>
      <Explorer title="From registration to quote" steps={[
        ["scan", "Scan the card", "Check the plate before flipping the card."],
        ["plate", "Manual entry", "Enter a plate and skip the optional ID."],
        ["policy", "Discount", "Match the percentages on the old policy."],
        ["claims", "Past claims", "Count each type without leaving the form."],
      ]}/>
    </Chapter>
    <Chapter title="A cheap policy can mean a long drive" nav="Local access">
      <P>A friend pointed out that filing a claim could mean driving to the provincial capital. I put claims centers beside price and added a city search.</P>
      <ClaimsNetwork/>
      <Ranking/>
    </Chapter>
    <Chapter title="Keep the list easy to scan" nav="Comparison">
      <P>I kept each insurer in the same column so drivers can switch between cost, payment and local access without losing their place.</P>
      <ShortlistFunnel/>
      <Explorer title="Try the shortlist" funnelStages={stages} funnelStage={3}
        funnelInsight="Two offers fit the driver’s criteria." steps={[
        ["compare","Side by side", "Tap a row for details or close to pick another pair."],
        ["offers","Coverage", "Release the slider to update every quote."],
        ["empty","No match", "Clear the filters and keep the vehicle details."],
        ["branches","Local help", "Search for تبریز to check Tabriz."],
        ["profile","Due dates", "See all six payments before buying."],
      ]}/>
    </Chapter>
    <Chapter title="Ask Asa" nav="Ask Asa">
      <P>Some drivers know the question before they know which filter to use. Asa answers in Persian using the offers on screen.</P>
      <Explorer assistant title="Three ways to ask" steps={[
        ["chat", "Compare", "“Taavon or Asia?” Compare both in the reply."],
        ["match", "Help me choose", "Two questions about payment and priorities lead to a quote."],
        ["city", "My city", "“Who has the most centers in Mashhad?” Tap to open the quote."],
      ]}/>
    </Chapter>
    <Chapter title="What’s due today?" nav="Checkout">
      <P>Drivers can compare before signing in. The annual total stays visible as the first payment changes.</P>
      <Explorer title="From choice to first payment" funnelStages={stages} funnelStage={4}
        funnelInsight="One policy, paid in full or over six months." steps={[
        ["signin","Sign in","Choose a quote. Use fictional details only."],
        ["documents","Documents","Add both sides now or come back later."],
        ["address","Address","Drop a pin, then confirm the address."],
        ["review","Payment","Switch plans to see what’s due today."],
      ]}/>
    </Chapter>
    <Chapter title="Could drivers explain their choice?" nav="Next test">
      <P>I’d compare the original and redesigned flows in two towns. How fast can drivers choose, find a local center and name the correct first payment?</P>
    </Chapter>
  </CaseStudyLayout>;
}
