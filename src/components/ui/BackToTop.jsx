import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLenis } from "../../hooks/useLenis.jsx";

export default function BackToTop() {
  const lenis = useLenis();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 420);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);

  function scrollToTop() {
    if (lenis) lenis.scrollTo(0, { immediate: !!reduceMotion, duration: .85 });
    else window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <AnimatePresence>
      {visible && <motion.button
        type="button"
        aria-label="Back to top"
        title="Back to top"
        onClick={scrollToTop}
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        whileHover={reduceMotion ? undefined : "hover"}
        variants={{
          hidden: { opacity: 0, y: 7, scale: .96 },
          visible: { opacity: 1, y: 0, scale: 1 },
        }}
        exit={reduceMotion ? undefined : { opacity: 0, y: 5, scale: .97 }}
        transition={{ duration: reduceMotion ? 0 : .25, ease: [.22, 1, .36, 1] }}
        className="group fixed bottom-6 right-6 z-[90] grid h-12 w-12 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-500/10 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:text-zinc-400 dark:hover:text-white"
      >
        {/* Iconly Light ArrowUp geometry, from react-iconly. */}
        <motion.svg width="19" height="19" viewBox="0 0 24 24" fill="none"
          className="transition-[filter] group-hover:drop-shadow-[0_0_4px_currentColor]"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          variants={{
            hidden: { y: 2 },
            visible: { y: 0, transition: { duration: .28 } },
            hover: { y: [0, -2.5, -1], transition: { duration: .32, ease: [.22, 1, .36, 1] } },
          }}>
          <path d="M.5 15V0" transform="translate(18.5 20) rotate(180) translate(6.274 .75)" />
          <path d="M12.049 0 6.025 6.05 0 0" transform="translate(18.5 20) rotate(180) translate(.75 9.7)" />
        </motion.svg>
      </motion.button>}
    </AnimatePresence>
  );
}
