import SurveyDonut from "./SurveyDonut.jsx";
import { VizFrame } from "./viz.jsx";
import userAnimation from "../../assets/lottie/iconly/user.json";
import calendarAnimation from "../../assets/lottie/iconly/calendar.json";
import targetAnimation from "../../assets/lottie/iconly/target.json";
import globeAnimation from "../../assets/lottie/iconly/globe.json";

const groups = [
  { id: "new", name: "New to Bitpin", value: 6, color: "#15ae83", detail: "Used other exchanges before", short: "New users", animation: userAnimation },
  { id: "older", name: "New users over 50", value: 2, color: "#6598e8", detail: "Also new to Bitpin", short: "Over 50", animation: calendarAnimation },
  { id: "experienced", name: "Experienced user", value: 1, color: "#e7ae4b", detail: "Familiar with crypto trading", short: "Experienced", animation: targetAnimation },
  { id: "professional", name: "Professional trader", value: 1, color: "#aa85e7", detail: "Used international exchanges", short: "Pro trader", animation: globeAnimation },
];

export default function BitpinParticipants() {
  return (
    <VizFrame kicker="Usability study" title="Ten participants, different experiences with crypto.">
      <SurveyDonut segments={groups} label="Usability study participants" totalLabel="Participants" />
    </VizFrame>
  );
}
