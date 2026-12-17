import { useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import CaseStudyLayout, { Chapter, P } from "../components/case-study/CaseStudyLayout.jsx";

const HERO_PIECES = [
  {
    id: "hero",
    title: "Hero motion",
    body: "A looping hero for Bitpin's marketing pages. It had to feel premium without making the page slow.",
    src: "/videos/bitpin-motion/hero.mp4",
    aspectRatio: "1280 / 826",
  },
  {
    id: "feature-loop",
    title: "Feature loop",
    body: "A second idea for the website hero: a short loop about a product feature, small enough to sit next to text.",
    src: "/videos/bitpin-motion/feature-loop.mp4",
    aspectRatio: "1440 / 900",
  },
];

const MOBILE_PIECES = [
  {
    id: "app-banner",
    title: "App download banner",
    src: "/videos/bitpin-motion/app-banner.mp4",
  },
  {
    id: "enquiry",
    title: "Enquiry animation",
    src: "/videos/bitpin-motion/enquiry.mp4",
  },
];

const CAMPAIGN_PIECES = [
  {
    id: "btc-campaign",
    title: "BTC campaign",
    src: "/videos/bitpin-motion/btc-campaign.mp4",
  },
  {
    id: "nowruz",
    title: "Nowruz logomotion",
    src: "/videos/bitpin-motion/nowruz-logo.mp4",
  },
];

const SPLASH_PIECES = [
  {
    id: "splash",
    title: "Splash",
    src: "/videos/bitpin-motion/splash.mp4",
    startOffset: 0,
  },
  {
    id: "splash-full",
    title: "Splash full",
    src: "/videos/bitpin-motion/splash-full.mp4",
    startOffset: 1.4,
  },
  {
    id: "offline",
    title: "No connection",
    src: "/videos/bitpin-motion/splash-comp.mp4",
    startOffset: 0,
  },
];

function ViewportVideo({ src, title, className, startOffset = 0 }) {
  const videoRef = useRef(null);
  const requested = useInView(videoRef, { margin: "240px 0px", once: true });
  const visible = useInView(videoRef);

  useEffect(() => {
    const video = videoRef.current;
    if (!requested || !video) return;

    const syncPlayback = () => {
      if (visible && !document.hidden) video.play().catch(() => {});
      else video.pause();
    };
    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => document.removeEventListener("visibilitychange", syncPlayback);
  }, [requested, visible]);

  return (
    <video
      ref={videoRef}
      src={requested ? src : undefined}
      title={title}
      className={className}
      onLoadedMetadata={startOffset ? (event) => {
        const video = event.currentTarget;
        if (Number.isFinite(video.duration) && video.duration > 0) {
          video.currentTime = startOffset % video.duration;
        }
      } : undefined}
      muted
      loop
      playsInline
      preload="metadata"
    />
  );
}

function DesktopFrame({ src, title, aspectRatio }) {
  return (
    <div className="w-full max-w-[700px] overflow-hidden rounded-[clamp(10px,1.5vw,18px)] bg-[var(--mockup-phone-bezel)] p-[clamp(4px,0.8vw,7px)]">
      <div className="overflow-hidden rounded-[clamp(6px,1vw,12px)]" style={{ aspectRatio }}>
        <ViewportVideo src={src} title={title} className="block h-full w-full" />
      </div>
    </div>
  );
}

function MobileFrame({ src, title, startOffset, radius = "phone" }) {
  const softerRadius = radius === "softer";
  return (
    <div className={`aspect-[387/824] w-full overflow-hidden bg-[var(--mockup-phone-bezel)] p-[6px] ${softerRadius ? "rounded-[clamp(16px,2.2vw,26px)]" : "rounded-[clamp(20px,2.7vw,32px)]"}`}>
      <ViewportVideo src={src} title={title} startOffset={startOffset} className={`block h-full w-full object-cover object-top ${softerRadius ? "rounded-[clamp(10px,calc(2.2vw-6px),20px)]" : "rounded-[clamp(14px,calc(2.7vw-6px),26px)]"}`} />
    </div>
  );
}

function SquareFrame({ src, title }) {
  return (
    <div className="aspect-square w-full overflow-hidden rounded-[clamp(10px,2vw,18px)]">
      <ViewportVideo src={src} title={title} className="block h-full w-full object-cover" />
    </div>
  );
}

export default function ArticleBitpinMotion() {
  return (
    <CaseStudyLayout
      projectHeader={false}
      id="bitpin-motion"
      eyebrow="Article · Bitpin · 2024"
      title="Motion at Bitpin: product and campaign loops"
      deck="Motion pieces I designed and shipped at Bitpin — from splash and hero to campaigns and seasonal identity."
      role="Motion Design · Bitpin"
      cover={{
        src: "/images/work/scenes/motion-loops-1536.webp",
        srcSet: "/images/work/scenes/motion-loops-384.webp 384w, /images/work/scenes/motion-loops.webp 768w, /images/work/scenes/motion-loops-1536.webp 1536w",
        alt: "A motion design workstation showing keyframes and a green splash animation on a phone",
        width: 1536,
        height: 864,
      }}
      meta={[
        ["Role", "Motion design"],
        ["Company", "Bitpin"],
        ["Timeframe", "2023 – 2024 (placeholder)"],
      ]}
    >
      <Chapter title="Motion at Bitpin" nav="Overview">
        <P>
          Besides product flows, a big part of my work at Bitpin was motion:
          short loops that carried the brand through the app, the website and
          seasonal campaigns. Here are a few of them. Some titles and dates are
          still placeholders.
        </P>
      </Chapter>

      <Chapter title="Website hero" nav="Website hero">
        <P>
          Two hero loops for the Bitpin website. Same place on the page, two
          different ideas.
        </P>
        {HERO_PIECES.map((piece) => (
          <div key={piece.id} className="flex flex-col gap-3">
            <p className="case-study__body font-semibold text-zinc-900">{piece.title}</p>
            <P>{piece.body}</P>
            <figure className="my-2">
              <DesktopFrame src={piece.src} title={piece.title} aspectRatio={piece.aspectRatio} />
            </figure>
          </div>
        ))}
      </Chapter>

      <Chapter title="Motion in the app" nav="In the app">
        <P>
          A banner that invites people to download the app, and a small
          animation that makes support and deposit screens feel alive while
          people wait.
        </P>
        <div className="case-study__ui my-6 grid max-w-[420px] grid-cols-2 gap-8 sm:gap-12">
          {MOBILE_PIECES.map((piece) => (
            <figure key={piece.id} className="flex min-w-0 flex-col gap-2">
              <figcaption className="text-center text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
                {piece.title}
              </figcaption>
              <MobileFrame src={piece.src} title={piece.title} radius="softer" />
            </figure>
          ))}
        </div>
      </Chapter>

      <Chapter title="Campaigns and holidays" nav="Campaigns">
        <P>
          Square loops for campaigns and holidays: a Bitcoin campaign, and an
          animated logo for Nowruz, the Persian new year.
        </P>
        <div className="case-study__ui my-6 grid max-w-[632px] grid-cols-2 gap-3 sm:gap-8">
          {CAMPAIGN_PIECES.map((piece) => (
            <figure key={piece.id} className="flex w-full max-w-[300px] flex-col gap-2">
              <figcaption className="text-center text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
                {piece.title}
              </figcaption>
              <SquareFrame src={piece.src} title={piece.title} />
            </figure>
          ))}
        </div>
      </Chapter>

      <Chapter title="Opening the app, and going offline" nav="Splash screens">
        <P>
          What people see when the app opens, and the screen they see when
          there is no internet, with a button to try again. The videos here
          start at slightly different times, so they don&apos;t all reach the
          logo together.
        </P>
        <div className="case-study__ui my-6 grid w-full max-w-[600px] grid-cols-3 gap-6 sm:gap-8">
          {SPLASH_PIECES.map((piece) => (
            <figure key={piece.id} className="flex min-w-0 flex-col gap-2">
              <figcaption className="text-center text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
                {piece.title}
              </figcaption>
              <MobileFrame src={piece.src} title={piece.title} startOffset={piece.startOffset} radius="softer" />
            </figure>
          ))}
        </div>
        <P>
          Together, these screens cover three small but important moments:
          opening Bitpin, waiting for it to load, and getting disconnected. I
          kept the transitions focused on the logo and the next useful action,
          so even a brief pause or an error feels clear and intentional while
          carrying the same visual identity.
        </P>
      </Chapter>
    </CaseStudyLayout>
  );
}
