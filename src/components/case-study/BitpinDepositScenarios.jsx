import { PriceTargetFan, PriceTargetFanPlot, PriceTargetFanSvg, PriceTargetFanTooltip } from "../../beui/components/charts/price-target-fan";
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
    <VizFrame kicker="First deposit rate" title="First deposits over time">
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
        <PriceTargetFanPlot>
          <PriceTargetFanSvg />
          <PriceTargetFanTooltip className="bitpin-chart-tooltip">
            {(overlay) => (
              <span className="bitpin-chart-tooltip__content">
                <span className="bitpin-chart-tooltip__title">{overlay.title}</span>
                {overlay.metrics.map((metric) => (
                  <span className="bitpin-chart-tooltip__metric" key={metric.label}>
                    <span className="bitpin-chart-tooltip__label">{metric.label}</span>
                    <strong className="bitpin-chart-tooltip__value">{metric.value}</strong>
                  </span>
                ))}
                {overlay.accent && (
                  <span className="bitpin-chart-tooltip__change">
                    <span>{overlay.accent.label}</span>
                    <strong style={{ color: overlay.accent.color }}>{overlay.accent.value}</strong>
                  </span>
                )}
              </span>
            )}
          </PriceTargetFanTooltip>
        </PriceTargetFanPlot>
      </PriceTargetFan> : null}
      </div>
      <p className="mt-3 text-xs text-zinc-500">The 8% baseline and 10% result were measured. The monthly trend and 13% goal are illustrative.</p>
    </VizFrame>
  );
}
