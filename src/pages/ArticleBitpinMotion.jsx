import { useState } from "react";
import { DownloadSimple } from "@phosphor-icons/react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import CaseStudyLayout, { Chapter, P } from "../components/case-study/CaseStudyLayout";
import { Destination } from "../components/motion/Destination";
import { EdunigoLogo } from "../components/motion/EdunigoLogo";
import { Player } from "../components/motion/MotionPlayer";
import { BitpinRunner } from "../components/motion/runner/BitpinRunner";
import "./motion-design.css";

const illustrations = [
  ["get-admitted", "Admission", "The files lift and settle in sequence. One checkmark lands at a time."],
  ["find-a-course", "Course search", "The front card slides away just long enough to reveal the next course."],
  ["check-eligibility", "Eligibility", "The pointer leads the eye to Apply. The figures change just after the click."],
  ["accept-offer", "Offer acceptance", "The weight of the coins makes the little button feel solid."],
  ["budget", "Budgeting", "The display changes with each key press. The receipt gives the numbers a home."],
  ["payments", "Payments", "A coin turns edge-on and catches the light as it spins."],
  ["housing", "Housing", "The keys pivot around the ring, like a set swinging from a finger."],
  ["travel", "Travel", "The ticket trails the suitcase. A few speed lines give the wheels a direction."],
].map(([id, title, note]) => ({ id, title, note, path: `/motion/edunigo/${id}.json` }));

const films = [
  ["hero", "Homepage reveal", "Web", "wide"],
  ["feature-loop", "Market map", "Web", "wide"],
  ["app-banner", "App download", "Mobile", "portrait"],
  ["enquiry", "Account enquiry", "Mobile", "portrait"],
  ["splash-comp", "Offline screen", "Mobile", "portrait"],
  ["btc-campaign", "Bitcoin campaign", "Campaign", "square"],
].map(([id, title, group, shape]) => ({ id, title, group, shape, videoId: id }));

function Illustrations() {
  const [clip, select] = useState(illustrations[0]);
  const reduce = useReducedMotion();
  return (
    <div className="motion-collection case-study__ui">
      <Player clip={clip} layout="illustration">
        <p className="motion-caption" aria-live="polite" aria-atomic="true">
          <strong>{clip.title}</strong>
          {clip.note}
        </p>
      </Player>
      <LayoutGroup id="edunigo">
        <div className="motion-grid" role="group" aria-label="Edunigo illustrations">
          {illustrations.map(item => (
            <button key={item.id} type="button" aria-pressed={clip === item}
              aria-label={item.title} title={item.title} onClick={() => select(item)}>
              {clip === item && (
                <motion.span className="motion-selection" layoutId="selected-clip" aria-hidden
                  transition={{ duration: reduce ? 0 : .32, ease: [.22, 1, .36, 1] }} />
              )}
              <img data-preserve-background="" src={item.path.replace(".json", ".webp")} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}

const studies = [
  { id: "short-splash", title: "Short splash", videoId: "splash" },
  { id: "splash", title: "Candles", videoId: "splash-full" },
  { id: "offline", title: "Offline", videoId: "splash-comp", crop: [0, 130, 390, 260] },
  { id: "enquiry", title: "Enquiry", videoId: "enquiry", crop: [84, 599, 192, 82] },
  { id: "nowruz", title: "Nowruz", videoId: "nowruz-logo" },
].map(clip => ({ ...clip, path: `/motion/bitpin-${clip.id}.json` }));

function MotionStudies() {
  const [clip, select] = useState(studies[0]);
  return (
    <div className="motion-studies case-study__ui">
      <div className="motion-switch" role="group" aria-label="Bitpin Lottie comparisons">
        {studies.map(item => (
          <button key={item.id} type="button" aria-pressed={clip === item} onClick={() => select(item)}>
            {item.title}
          </button>
        ))}
      </div>
      <Player clip={clip} layout="pair" />
      <div className="motion-study-footer">
        <span>{clip.crop ? "Detail from the app" : clip.id === "nowruz" ? "Nowruz greeting" : "Full splash screen"}</span>
        <a href={clip.path} download aria-label={`Download ${clip.title} Lottie JSON`}>
          <DownloadSimple size={16} aria-hidden /> Lottie JSON
        </a>
      </div>
    </div>
  );
}

function FilmLibrary() {
  const [clip, select] = useState(films[0]);
  return (
    <div className="motion-library case-study__ui">
      <Player clip={clip} layout={clip.shape} />
      <div className="motion-index" role="group" aria-label="Bitpin films">
        {["Web", "Mobile", "Campaign"].map(group => (
          <div key={group}>
            <h3>{group}</h3>
            {films.filter(item => item.group === group).map(item =>
              <button type="button" key={item.id} aria-pressed={clip === item}
                onClick={() => select(item)}>{item.title}</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MotionDesign() {
  return (
    <CaseStudyLayout
      projectHeader={false}
      id="bitpin-motion"
      eyebrow="Motion design · Edunigo & Bitpin"
      title="Motion in the interface"
      deck="A stack of applications, a spark and four trading candles. Here’s how I used timing to give each one a different feel."
      role="Motion designer"
    >
      <Chapter title="Bitpin Run" nav="Bitpin Run">
        <P>
          I turned the dinosaur from Bitpin’s offline screen into a playable runner.
          Follow the coins. Tap for a short jump, hold to jump higher or duck to let a bird fly past.
        </P>
        <BitpinRunner />
      </Chapter>
      <Chapter title="Putting a trip together" nav="Edunigo">
        <P>
          I made short Lottie loops for Edunigo to show each step of studying abroad, from finding a course
          to packing a suitcase. Pick a thumbnail to explore the timing of each one.
        </P>
        <Illustrations />
      </Chapter>
      <Chapter title="A wave on hover" nav="Interaction">
        <P>
          I wanted the destination links to respond to a passing pointer. Each flag stays
          anchored at the left edge while a ripple travels across it in 680 milliseconds.
          Hover or tap to try it.
        </P>
        <div className="motion-destinations case-study__ui" role="group" aria-label="Edunigo destination links">
          <Destination code="gb" country="United Kingdom" />
          <Destination code="ca" country="Canada" />
          <Destination code="de" country="Germany" />
          <Destination code="nl" country="Netherlands" />
        </div>
      </Chapter>
      <Chapter title="A spark in the logo" nav="Logo motion">
        <div className="motion-logo-story">
          <P>
            The spark in Edunigo’s logo is a cutout. I animated the edge of the disc so it stretches
            as the spark leaves and gives a little on its return. That second impact sets off the
            letters, starting in the middle of the name.
          </P>
          <EdunigoLogo />
        </div>
      </Chapter>
      <Chapter title="Bitpin in motion" nav="Lottie studies">
        <P>
          I tried two openings for Bitpin. One cycles through five currencies. In the other,
          a single bar splits into four trading candles. Both resolve into the same mark.
        </P>
        <P>
          I rebuilt both splashes, the offline runner, the account check and a Nowruz greeting in Lottie.
          Drag the playhead to compare each animation with the original, or use the arrow keys
          to step through it.
        </P>
        <MotionStudies />
      </Chapter>
      <Chapter title="How much movement fits?" nav="Bitpin films">
        <P>
          Bitpin’s homepage needed room for someone to read the headline. I kept the light low
          on the horizon and let the map flicker in the margins. For a Bitcoin campaign, the
          coins and flashes could take the whole frame.
        </P>
        <FilmLibrary />
      </Chapter>
    </CaseStudyLayout>
  );
}
