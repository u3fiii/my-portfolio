import { useState } from "react";
import CaseStudyLayout, { Chapter, P } from "../components/case-study/CaseStudyLayout";
import { Destination } from "../components/motion/Destination";
import { Player } from "../components/motion/MotionPlayer";
import "./motion-design.css";

const illustrations = [
  ["find-a-course", "Course search", "The front card slides away just long enough to reveal the next course."],
  ["check-eligibility", "Eligibility", "The pointer leads the eye to Apply. The figures change just after the click."],
  ["get-admitted", "Admission", "The files lift and settle in sequence. One checkmark lands at a time."],
  ["accept-offer", "Offer acceptance", "The weight of the coins makes the little button feel solid."],
  ["complete-enrolment", "Enrolment", "The ribbons keep moving after the cap has turned."],
  ["budget", "Budgeting", "The display changes with each key press. The receipt gives the numbers a home."],
  ["payments", "Payments", "A coin turns edge-on and catches the light as it spins."],
  ["visa", "Visa documents", "The loose papers move around a steady passport."],
  ["housing", "Housing", "The keys pivot around the ring, like a set swinging from a finger."],
  ["travel", "Travel", "The ticket trails the suitcase. A few speed lines give the wheels a direction."],
  ["agent", "Agents", "A single puzzle piece rotates to show the depth of its edges."],
  ["institutions", "Institutions", "The pieces come together around the star in the middle."],
].map(([id, title, note]) => ({ id, title, note, path: `/motion/edunigo/${id}.json` }));

const films = [
  ["hero", "Homepage reveal", "Web", "wide"],
  ["feature-loop", "Market map", "Web", "wide"],
  ["app-banner", "App download", "Mobile", "portrait"],
  ["enquiry", "Account enquiry", "Mobile", "portrait"],
  ["splash", "Short splash", "Mobile", "portrait"],
  ["splash-comp", "Offline screen", "Mobile", "portrait"],
  ["btc-campaign", "Bitcoin campaign", "Campaign", "square"],
  ["nowruz-logo", "Nowruz greeting", "Campaign", "square"],
].map(([id, title, group, shape]) => ({ id, title, group, shape, videoId: id }));

function Illustrations() {
  const [clip, select] = useState(illustrations[0]);
  return (
    <div className="motion-collection case-study__ui">
      <Player clip={clip} layout="illustration" />
      <div className="motion-grid" role="group" aria-label="Edunigo illustrations">
        {illustrations.map(item => (
          <button key={item.id} type="button" aria-pressed={clip === item}
            aria-label={item.title} title={item.title} onClick={() => select(item)}>
            <img data-preserve-background="" src={item.path.replace(".json", ".webp")} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <p className="motion-caption" aria-live="polite">
        <strong>{clip.title}</strong> {clip.note}
      </p>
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
      deck="A passport stamp, a stack of applications and four trading candles. Here’s how I used timing to give each one a different feel."
      role="Motion designer"
      cover={{ node: (
        <Player clip={{ id: "journey", title: "Edunigo homepage illustration" }} layout="hero">
          <div className="motion-slate"><span>Edunigo · Homepage</span><span>SVG + CSS</span></div>
        </Player>
      ) }}
    >
      <Chapter title="Putting a trip together" nav="Edunigo">
        <P>
          On Edunigo’s homepage, I brought the globe in first, then the boarding pass and passport.
          The seal lands like a stamp. Slow the animation down and you can see the barcode print
          across the ticket while the seat number is still coming into view.
        </P>
        <P>
          Further down the page, each illustration had a smaller job. I made twelve Lottie loops
          for the steps of applying, moving abroad and working with Edunigo. Pick a thumbnail to
          see how each one moves.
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
        <P>
          The spark in Edunigo’s logo is a cutout. I animated the edge of the disc so it stretches
          as the spark leaves and gives a little on its return. That second impact sets off the
          letters, starting in the middle of the name.
        </P>
        <Player clip={{ id: "edunigo-logo", title: "Edunigo startup logo" }} layout="logo">
          <div className="motion-slate"><span>Edunigo · Startup</span><span>SVG + Web Animations</span></div>
        </Player>
      </Chapter>
      <Chapter title="From a price chart to a logo" nav="Splash screen">
        <P>
          For Bitpin’s app launch, I split a single bar into four trading candles. They move
          independently for a moment, line up, then pull together as the screen fills with green.
        </P>
        <P>
          I rebuilt the original five-second film in Lottie for this page. Drag the playhead
          to the two-second mark to compare the reveals. With the timeline in focus, use the left and right arrow keys to step through the transition.
        </P>
        <Player clip={{ id: "splash-study", title: "Bitpin splash comparison", path: "/motion/bitpin-splash.json", videoId: "splash-full" }} layout="pair" />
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
