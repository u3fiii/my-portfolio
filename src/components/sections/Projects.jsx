import { GameController } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import allAnimation from "../../assets/lottie/all.json";
import articlesAnimation from "../../assets/lottie/articles.json";
import caseStudiesAnimation from "../../assets/lottie/case-study-analysis.json";
import Section from "../layout/Section.jsx";
import JellyRadio from "../ui/JellyRadio.jsx";
import LottieIcon, { prefersReducedMotion } from "../ui/LottieIcon.jsx";
import BitpinDepositThumbnail from "../work/BitpinDepositThumbnail.jsx";
import PindoStackThumbnail from "../work/PindoStackThumbnail.jsx";
import PriceSignalThumbnail from "../work/PriceSignalThumbnail.jsx";
import WorkCard from "../work/WorkCard.jsx";
import { WORK_CARDS } from "../../content/workCards.js";
import useDesktopScroll from "../../hooks/useDesktopScroll.js";
import useSectionParallax, { useDepth } from "../../hooks/useSectionParallax.js";

const FONT_SERIF = '"Source Serif 4", Georgia, serif';
const FONT_UI = '"DM Sans", ui-sans-serif, system-ui, sans-serif';

const SECTION_TOKENS = {
  "--color-background-primary": "var(--color-white)",
  "--color-background-secondary": "var(--color-zinc-100)",
  "--color-text-tertiary": "var(--color-zinc-400)",
  "--color-border-tertiary": "var(--color-zinc-200)",
  "--color-border-secondary": "var(--color-zinc-500)",
};

const TABS = [
  { id: "all", label: "All", animation: allAnimation },
  { id: "game", label: "Games" },
  { id: "article", label: "Articles", animation: articlesAnimation },
  { id: "case-study", label: "Case studies", animation: caseStudiesAnimation },
];

/** Lottie filter icon — plays once each time its chip becomes selected. */
function FilterIcon({ animation, active }) {
  const lottieRef = useRef(null);
  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (active && !prefersReducedMotion())
      lottieRef.current?.goToAndPlay(0, true);
  }, [active]);
  return (
    <LottieIcon
      animationData={animation}
      lottieRef={lottieRef}
      className="h-[1.125rem] w-[1.125rem]"
    />
  );
}

function GameFilterIcon({ active }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className="inline-flex h-[1.125rem] w-[1.125rem] shrink-0"
      initial={false}
      animate={active && !reduce ? { rotate: [0, -13, 9, 0] } : { rotate: 0 }}
      transition={{ duration: 0.38, ease: "easeInOut" }}
    >
      <GameController size="100%" weight="bold" />
    </motion.span>
  );
}

const DESKTOP_ITEMS = TABS.map(({ id, label, animation }) => ({
  value: id,
  label,
  icon: (active) => id === "game"
    ? <GameFilterIcon active={active} />
    : <FilterIcon animation={animation} active={active} />,
}));

/** Phones skip "All": tapping the selected chip again clears the filter. */
const MOBILE_ITEMS = TABS.filter((tab) => tab.id !== "all").map(
  ({ id, label }) => ({ value: id, label }),
);

const layoutTransition = { duration: 0.35, ease: [0.4, 0, 0.2, 1] };
const itemTransition = { duration: 0.25, ease: [0.4, 0, 0.2, 1] };

const cardWidth =
  "w-full min-[600px]:w-[calc(50%-0.375rem)] lg:w-[calc(25%-0.5625rem)]";

/**
 * On desktop, covers shrink with viewport height so two rows of cards plus
 * the header fit one screen on short laptops; more rows simply scroll.
 */
const projectThumbnails = {
  "price-signal": PriceSignalThumbnail,
  "pindo-secure-purchase": PindoStackThumbnail,
  "bitpin-deposit": BitpinDepositThumbnail,
};

const COVER_CLASS =
  "aspect-[16/10] lg:aspect-auto lg:h-[clamp(6.5rem,16vh,11rem)]";

const REVEAL_EASE = [0.22, 1, 0.36, 1];

/** Header lines: title, subtitle, filters — a short cascade. */
function headerReveal(hasEntered, step, reduce, desktopScroll) {
  if (!desktopScroll) return { initial: false };
  return {
    initial: { opacity: 0, y: reduce ? 0 : 14 },
    animate: hasEntered ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.6, delay: step * 0.08, ease: REVEAL_EASE },
  };
}

/**
 * Cards rise in a wave. The first reveal waits for the header; later ones
 * (after filtering) follow quickly.
 */
const cardVariants = {
  hidden: ({ reduce }) => ({
    opacity: 0,
    y: reduce ? 0 : 40,
    scale: reduce ? 1 : 0.96,
  }),
  shown: ({ index, intro }) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.75,
      ease: REVEAL_EASE,
      delay: (intro ? 0.22 : 0.04) + index * (intro ? 0.07 : 0.045),
    },
  }),
};

function mixWorkCards(cards) {
  const featured = cards.find((card) => card.id === "price-signal");
  const groups = new Map();
  for (const card of cards) {
    if (card === featured) continue;
    if (!groups.has(card.filter)) groups.set(card.filter, []);
    groups.get(card.filter).push(card);
  }

  const remaining = [...groups.values()];
  // Pick from the largest eligible group so larger categories stay spread out.
  const mixed = featured ? [featured] : [];
  while (mixed.length < cards.length) {
    const previous = mixed.at(-1);
    const eligible = remaining.filter(([first]) => first && first.filter !== previous?.filter);
    const candidates = eligible.length ? eligible : remaining;
    const maxSize = Math.max(...candidates.map((group) => group.length));
    const largest = candidates.filter((group) => group.length === maxSize);
    const group = largest[Math.floor(Math.random() * largest.length)];
    const published = group.filter((card) => !card.comingSoon);
    const pool = !previous && published.length ? published : group;
    const card = pool[Math.floor(Math.random() * pool.length)];
    mixed.push(card);
    group.splice(group.indexOf(card), 1);
  }

  return mixed;
}

// Keep the same positions when filtering or returning from a detail page.
const mixedWorkCards = mixWorkCards(WORK_CARDS);

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState("all");
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  // Header is the far plane, cards the near one.
  const parallax = useSectionParallax(sectionRef);
  const headerY = useDepth(parallax, 44);
  const cardsY = useDepth(parallax, 110);
  const hasEntered = useInView(contentRef, { once: true, amount: 0.25 });
  const reduce = useReducedMotion();
  const desktopScroll = useDesktopScroll();
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    if (!hasEntered) return;
    const id = window.setTimeout(() => setIntroDone(true), 1600);
    return () => window.clearTimeout(id);
  }, [hasEntered]);

  const filteredCards = activeFilter === "all"
    ? mixedWorkCards
    : mixedWorkCards.filter((card) => card.filter === activeFilter);

  return (
    <Section
      id="projects"
      sectionRef={sectionRef}
      className="bg-transparent pt-8 pb-12 md:scroll-mt-[-5rem] md:min-h-[100dvh] md:pb-6 md:pt-[clamp(6rem,15vh,9rem)]"
      align="center"
      contentMaxWidth="max-w-xl min-[600px]:max-w-2xl lg:max-w-[62rem]"
      tallOnMobile={false}
    >
      <div
        ref={contentRef}
        className="flex w-full flex-col gap-7 md:gap-6"
        style={SECTION_TOKENS}
      >
        <motion.header
          style={{ y: headerY }}
          className="flex w-full flex-col items-center gap-4 text-center md:flex-row md:items-end md:justify-between md:text-left"
        >
          <div>
            <motion.h2
              {...headerReveal(hasEntered, 0, reduce, desktopScroll)}
              className="text-[1.375rem] font-bold tracking-[-0.02em] text-zinc-900 md:text-2xl lg:text-3xl"
              style={{ fontFamily: FONT_SERIF }}
            >
              Selected work
            </motion.h2>
            <motion.p
              {...headerReveal(hasEntered, 1, reduce, desktopScroll)}
              className="mt-1 text-zinc-500"
              style={{ fontFamily: FONT_UI, fontSize: "14px" }}
            >
              Case studies, articles and playable worlds.
            </motion.p>
          </div>

          <motion.div
            {...headerReveal(hasEntered, 2, reduce, desktopScroll)}
            className="flex justify-center md:hidden"
          >
            <JellyRadio
              items={MOBILE_ITEMS}
              value={activeFilter === "all" ? null : activeFilter}
              onChange={(id) => setActiveFilter(id ?? "all")}
              allowDeselect
              size="sm"
              gap={4}
              swell={0.1}
              ariaLabel="Filter work by type"
            />
          </motion.div>

          <motion.div
            {...headerReveal(hasEntered, 2, reduce, desktopScroll)}
            className="hidden md:flex"
          >
            <JellyRadio
              items={DESKTOP_ITEMS}
              value={activeFilter}
              onChange={setActiveFilter}
              size="sm"
              gap={4}
              ariaLabel="Filter work by type"
            />
          </motion.div>
        </motion.header>

        <motion.div style={{ y: cardsY }}>
          <motion.ul
            layout
            className="flex w-full flex-wrap gap-3"
            transition={{ layout: layoutTransition }}
          >
            <AnimatePresence mode="popLayout">
              {filteredCards.map((card, index) => (
                <motion.li
                  key={card.id}
                  layout
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={itemTransition}
                  className={`relative min-h-0 min-w-0 hover:z-30 focus-within:z-30 ${cardWidth}`}
                >
                  <motion.div
                    className="h-full"
                    variants={cardVariants}
                    custom={{ index, intro: !introDone, reduce }}
                    initial={desktopScroll ? "hidden" : false}
                    animate={hasEntered || !desktopScroll ? "shown" : "hidden"}
                  >
                    <WorkCard {...card} Thumbnail={projectThumbnails[card.id]} imageClassName={COVER_CLASS} imageSizes="(min-width: 1200px) 268px, (min-width: 1024px) 23vw, (min-width: 600px) 46vw, calc(100vw - 62px)" />
                  </motion.div>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </motion.div>

        {filteredCards.length === 0 ? (
          <p
            className="text-center text-zinc-500"
            style={{ fontFamily: FONT_UI, fontSize: "13px" }}
          >
            Nothing in this category yet.
          </p>
        ) : null}
      </div>
    </Section>
  );
}
