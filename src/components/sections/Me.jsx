import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Lottie from "lottie-react";
import useDesktopScroll from "../../hooks/useDesktopScroll.js";
import Button from "../ui/Button.jsx";
import LottiePlayer from "../LottiePlayer.jsx";
import TypewriterText from "../TypewriterText.jsx";
import Section from "../layout/Section.jsx";
import instagramAnimation from "../../assets/lottie/Instagram_.json";
import { SOCIAL_ICONS } from "../ui/icons.js";
import characterMotion from "../../assets/lottie/characterMotion.json";
import scrollMouse from "../../assets/lottie/scroll-mouse.json";
import { INTRO, SOCIAL_LINKS, TYPEWRITER_ROLES } from "../../content/me.js";

/**
 * Tag the avatar's hair, shirt and outer ring with SVG classes (Lottie's `cl`)
 * so dark mode can recolour just those parts — see `.avatar-art` in index.css.
 */
const AVATAR_LAYER_CLASS = { torso: "av-torso", circle: "av-circle" };
const avatarAnimation = {
  ...characterMotion,
  layers: characterMotion.layers.map((layer) => {
    const cl = /^ha(ir|ri) /.test(layer.nm)
      ? "av-hair"
      : AVATAR_LAYER_CLASS[layer.nm];
    return cl ? { ...layer, cl } : layer;
  }),
};

const BASE_DELAY_S = 0.5;
const STAGGER_S = 0.1;
const REVEAL_TRANSITION = { duration: 0.45, ease: [0.4, 0, 0.2, 1] };

function revealProps(step) {
  return {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: {
      ...REVEAL_TRANSITION,
      delay: BASE_DELAY_S + step * STAGGER_S,
    },
  };
}

function stepDelayMs(step) {
  return (BASE_DELAY_S + step * STAGGER_S) * 1000;
}

/** As the page glides to Work, the hero recedes: it shrinks, lifts and fades. */
function useExitStyle(ref) {
  const reduceMotion = useReducedMotion();
  const desktopScroll = useDesktopScroll();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -64]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  return desktopScroll && !reduceMotion ? { scale, y, opacity } : undefined;
}

const SCROLL_HINT_DISMISSED = "hero-scroll-hint-dismissed";
let scrollHintDismissedInMemory = false;

function wasScrollHintDismissed() {
  try { return scrollHintDismissedInMemory || sessionStorage.getItem(SCROLL_HINT_DISMISSED) === "1"; }
  catch { return scrollHintDismissedInMemory; }
}

function dismissScrollHint() {
  scrollHintDismissedInMemory = true;
  try { sessionStorage.setItem(SCROLL_HINT_DISMISSED, "1"); } catch { /* Storage may be unavailable. */ }
}

function ScrollHint() {
  const desktop = useDesktopScroll();
  const reduceMotion = useReducedMotion();
  const [dismissed, setDismissed] = useState(wasScrollHintDismissed);
  const [visible, setVisible] = useState(false);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    if (!desktop || dismissed) return undefined;
    const dismiss = () => {
      dismissScrollHint();
      setDismissed(true);
      setVisible(false);
    };
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.4) dismiss();
    };
    const onClick = (event) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || (url.hash && url.hash !== "#me")) dismiss();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("pagehide", dismiss);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pagehide", dismiss);
    };
  }, [desktop, dismissed]);

  useEffect(() => {
    if (!desktop || reduceMotion || dismissed) {
      setVisible(false);
      return undefined;
    }
    if (visible) return undefined;
    const timer = window.setTimeout(() => {
      setPlayed(true);
      setVisible(true);
    }, played ? 5000 : 15000);
    return () => window.clearTimeout(timer);
  }, [desktop, reduceMotion, dismissed, visible, played]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
      <AnimatePresence>
        {visible && desktop && !dismissed && !reduceMotion && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="h-[34px] w-[34px] dark:invert">
            <Lottie animationData={scrollMouse} loop={false} autoplay onComplete={() => setVisible(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Me() {
  const contentRef = useRef(null);
  const exitStyle = useExitStyle(contentRef);
  const greetingStep = 0;
  const typewriterStep = 1;
  const lottieStep = 2;
  const descriptionStep = 3;
  const buttonsStartStep = 4;

  return (
    <Section id="me" className="relative justify-center overflow-visible bg-transparent pt-20 pb-12 md:py-0">
      <motion.div
        ref={contentRef}
        style={exitStyle}
        className="flex h-full w-full flex-col items-center justify-center gap-8 min-[550px]:max-[767px]:gap-6 md:max-lg:grid md:max-lg:h-auto md:max-lg:mx-auto md:max-lg:w-full md:max-lg:max-w-[720px] md:max-lg:grid-cols-[auto_minmax(0,1fr)] md:max-lg:items-center md:max-lg:gap-x-5 md:max-lg:gap-y-4 lg:grid lg:h-auto lg:w-full lg:max-w-none lg:grid-cols-2 lg:items-center lg:gap-0 lg:pr-42">
        <motion.div
          className="flex w-2/3 justify-center min-[550px]:max-[767px]:w-[52%] min-[550px]:max-[767px]:max-w-[190px] md:max-lg:w-auto md:max-lg:shrink-0 md:max-lg:justify-self-center lg:w-1/2"
          {...revealProps(lottieStep)}
        >
          <div className="flex w-full justify-center">
            <LottiePlayer
              animationData={avatarAnimation}
              className="max-w-sm min-[550px]:max-[800px]:w-[180px] min-[550px]:max-[800px]:max-w-[180px] md:max-lg:min-[801px]:w-[220px] md:max-lg:min-[801px]:max-w-[220px] md:max-lg:translate-x-0 lg:translate-x-45 avatar-art"
            />
          </div>
        </motion.div>

        <div className="flex w-full min-w-0 flex-col items-center justify-center gap-6 text-center md:max-lg:items-start md:max-lg:justify-start md:max-lg:text-left lg:items-start lg:justify-start lg:text-left">
          <div className="flex flex-col items-center gap-1 md:max-lg:items-start lg:items-start md:max-lg:gap-1">
            <h1 className="flex flex-col items-center gap-1.5 text-[clamp(1.5rem,7.5vw,1.875rem)] tracking-tight text-zinc-800 md:max-lg:items-start md:max-lg:text-4xl lg:items-start lg:text-5xl">
              <motion.span
                className="font-['Quicksand',ui-sans-serif,sans-serif] text-[1.375rem] font-medium tracking-[-0.01em] text-zinc-900 md:text-2xl lg:text-3xl"
                {...revealProps(greetingStep)}
              >
                Hi, I&apos;m {INTRO.name} a{" "}
              </motion.span>
              <motion.span
                className="flex w-full justify-center md:block md:w-max"
                {...revealProps(typewriterStep)}
              >
                <TypewriterText
                  roles={TYPEWRITER_ROLES}
                  className="typewriter-line--center-mobile text-zinc-900"
                  startDelay={stepDelayMs(typewriterStep)}
                />
              </motion.span>
            </h1>
            <motion.p
              className="max-w-lg font-['Quicksand',ui-sans-serif,sans-serif] text-lg font-medium leading-relaxed text-zinc-700 dark:text-zinc-600 md:max-lg:max-w-none md:max-lg:text-[0.9375rem] md:max-lg:leading-snug"
              {...revealProps(descriptionStep)}
            >
              {INTRO.subtitle}
            </motion.p>
          </div>

          <nav
            className="-m-1 flex w-full min-w-0 flex-nowrap items-center justify-center gap-2 overflow-visible p-1 md:max-lg:justify-start md:max-lg:gap-1.5 lg:justify-start lg:gap-1.5 xl:gap-2"
            aria-label="Social and portfolio links"
          >
            {SOCIAL_LINKS.map(({ id, label, href }, index) => (
              <motion.div
                key={id}
                className="inline-flex overflow-visible"
                {...revealProps(buttonsStartStep + index)}
              >
                <Button
                  href={href}
                  variant={id === "instagram" ? "instagram" : "secondary"}
                  external
                  icon={SOCIAL_ICONS[id]}
                  lottie={
                    id === "instagram" ? instagramAnimation : undefined
                  }
                  iconOnlyMobile
                  ariaLabel={label}
                >
                  {label}
                </Button>
              </motion.div>
            ))}
          </nav>
        </div>
      </motion.div>
      <ScrollHint />
    </Section>
  );
}
