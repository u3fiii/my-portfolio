import { PriceTargetFan, PriceTargetFanPlot } from "../../beui/components/charts/price-target-fan";
import { VizFrame, useInViewOnce } from "./viz.jsx";

const history = [
  { date: "2024-01-01", price: 8 },
  { date: "2024-02-01", price: 8.2 },
  { date: "2024-03-01", price: 7.9 },
  { date: "2024-04-01", price: 8.7 },
  { date: "2024-05-01", price: 9.4 },
  { date: "2024-06-01", price: 10 },
];
const targets = [
  { key: "Goal", price: 13, analysts: 0, color: "#15ae83" },
  { key: "Measured", price: 10, analysts: 0, color: "#6598e8" },
  { key: "Before", price: 8, analysts: 0, color: "#e7ae4b" },
];

export default function BitpinDepositScenarios() {
  const [chartRef, inView] = useInViewOnce(0.25);
  return (
    <VizFrame kicker="First deposit rate" title="From our starting point to the next goal.">
      <p className="mb-5 text-sm text-zinc-500">The rate rose from 8% to 10%. The monthly trend and the 13% goal are examples for now and will be replaced with verified figures.</p>
      <div ref={chartRef} className="bitpin-scenarios-slot">
      {inView ? <PriceTargetFan
        current={10}
        history={history}
        targets={targets}
        label="First deposit rate and example goal"
        dates={{ start: "Before", mid: "During", horizon: "Next goal" }}
        labels={{
          chart: "{label}. Measured rate {current}. Reference {mean}.",
          target: "{key}",
          targetButton: "{key} {price}",
          history: "Illustrative monthly first deposit rate",
          price: "First deposit rate",
          vsNow: "Change",
          now: "After",
          horizon: "Reference",
        }}
        className="bitpin-scenarios"
      >
        <PriceTargetFanPlot />
      </PriceTargetFan> : null}
      </div>
      <p className="mt-3 text-xs text-zinc-500">Share of new users who deposited within their first month. Yellow: before · Blue: measured after · Green: example goal.</p>
    </VizFrame>
  );
}
