import { DonutChart, DonutChartCenter, DonutChartLegend, DonutChartPlot } from "../../beui/components/charts/donut-chart";
import { VizFrame } from "./viz.jsx";
import "./BitpinParticipants.css";

const groups = [
  { id: "new", name: "New to Bitpin", value: 6, color: "#15ae83", detail: "Used other exchanges before" },
  { id: "older", name: "New users over 50", value: 2, color: "#6598e8", detail: "Also new to Bitpin" },
  { id: "experienced", name: "More experienced", value: 2, color: "#e7ae4b", detail: "Professional users" },
];

export default function BitpinParticipants() {
  return (
    <VizFrame kicker="Usability study" title="Ten participants, different experiences with crypto.">
      <DonutChart segments={groups} thickness={15} label="Usability study participants" className="bitpin-participants">
        <div className="bitpin-participants__layout">
          <DonutChartPlot><DonutChartCenter totalLabel="Participants" formatCaption={(segment) => ({ new: "New users", older: "Over 50", experienced: "Experienced" })[segment.id]} /></DonutChartPlot>
          <DonutChartLegend renderDetail={(segment) => segment.detail} renderValue={(segment) => <strong>{segment.value}</strong>} />
        </div>
      </DonutChart>
    </VizFrame>
  );
}
