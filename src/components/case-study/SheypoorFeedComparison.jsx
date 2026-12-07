import { useInViewOnce } from "./viz.jsx";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { SheypoorFeed } from "../mockups/sheypoor.jsx";

/** The same feed before and after the badge; tags pop in once in view. */
export default function SheypoorFeedComparison() {
  const [ref, inView] = useInViewOnce(0.2);
  return (
    <figure ref={ref} className="case-study-block case-study__ui case-study-phones">
      <div className="case-study-phones__row">
        <PhoneFrame width={210} label="Sheypoor listing feed before the price badge">
          <SheypoorFeed mono />
        </PhoneFrame>
        <span aria-hidden className="case-study-phones__connector case-study-phones__arrow text-xl text-zinc-400">
          →
        </span>
        <PhoneFrame width={210} label="The same feed with price badges on each listing">
          <SheypoorFeed tags={[null, null, "fairBlue", null, null, null, "veryHigh", null, null, "great", null, null, "high", null]} showTags={inView} autoplay />
        </PhoneFrame>
      </div>
    </figure>
  );
}
