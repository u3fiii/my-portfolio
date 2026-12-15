import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { VizFrame } from "./viz.jsx";
import "./PindoReviewThemes.css";
import reviewAvatars from "../../assets/illustrations/pindo-review-avatars.png";
import bazaarMark from "../../assets/illustrations/pindo-bazaar-mark.svg";
import myketMark from "../../assets/illustrations/pindo-myket-mark.svg";

// Illustrative cards express research questions, not verbatim customer reviews.
const themes = [
  { name: "Sara Mohammadi", title: "Seller trust", question: "I almost ordered a few times, but I wasn’t sure what to do if the seller never shipped. Clearer terms before payment would make it easier to decide.", rating: 3 },
  { name: "Mehdi Rezaei", title: "Order not shipped", question: "It’s been a few days and the seller still hasn’t shipped my order. The status hasn’t changed, so I don’t know how long to wait or who to ask.", rating: 3 },
  { name: "Negar Ahmadi", title: "Refunds", question: "My order was canceled, but I couldn’t tell when I’d get my money back. I’d like to track the refund and see when it’s expected.", rating: 2 },
  { name: "Ali Karimi", title: "Support", question: "Something went wrong with my order. It took me a while to find support, and I didn’t know when I’d hear back.", rating: 3 },
  { name: "Maryam Hosseini", title: "Checkout", question: "After paying, I wasn’t sure my order had gone through. Clearer next steps would help me know what to do and whether everything went through.", rating: 3 },
  { name: "Reza Zamani", title: "Order tracking", question: "I placed an order but don’t know if the seller still has it or if it’s on its way. A tracking page with an estimated shipping date would help.", rating: 4 },
  { name: "Elham Moradi", title: "Notifications", question: "The buyer had paid, but I didn’t notice until later. A clearer order alert and shipping deadline would help me get the package ready sooner.", rating: 3 },
  { name: "Amir Mousavi", title: "Shipping cost", question: "I picked an item but didn’t know the shipping cost until the last step. Seeing the full price before payment would help me decide sooner.", rating: 2 },
  { name: "Leila Amiri", title: "Item condition", question: "The item I received was different from what I expected. A clearer listing would help me know exactly what I’m buying.", rating: 3 },
  { name: "Parisa Salehi", title: "Reporting an issue", question: "Something went wrong with my order and I didn’t know where to report it. I’d like to contact support from the order page and track my request.", rating: 3 },
];

export default function PindoReviewThemes() {
  const ref = useRef(null);
  const [draggingIndex, setDraggingIndex] = useState(null);
  const visible = useInView(ref, { once: !import.meta.env.DEV, amount: .2 });
  const reduce = useReducedMotion();
  const delays = [0, .28, .54, .77, .98, 1.17, 1.34, 1.49, 1.62, 1.73];
  const avatarOrder = [1, 0, 3, 2, 5, 4, 7, 6, 9, 8];
  const restingAngles = [-5, 3, -2, 5, -4, 2, -3, 5, -5, 3];
  return <VizFrame className="pindo-reviews-figure" kicker="App store reviews · Myket & Café Bazaar" title="What could reviews tell us about the purchase experience?"
    headerActions={<div className="pindo-review-themes__store-avatars" aria-label="Café Bazaar and Myket"><span tabIndex={0} role="img" aria-label="Café Bazaar" className="pindo-review-themes__store-avatar pindo-review-themes__store-avatar--bazaar" ><img src={bazaarMark} alt="" /></span><span tabIndex={0} role="img" aria-label="Myket" className="pindo-review-themes__store-avatar pindo-review-themes__store-avatar--myket" ><img src={myketMark} alt="" /></span></div>}
    >
    <div ref={ref} className="pindo-review-themes">
      <div className="pindo-review-themes__pile" aria-label="Questions inspired by app store review themes">
        {themes.slice(0, 10).map(({ name, title, question, rating }, index) => <motion.article key={title}
          className={`pindo-review-themes__card pindo-review-themes__card--${index + 1}`} data-dragging={draggingIndex === index || undefined} dir="ltr" lang="en"
          custom={restingAngles[index]}
          initial={reduce ? false : { opacity: 0, y: -190, x: index % 2 ? 18 : -18, rotate: restingAngles[index] + (index % 2 ? 8 : -8), scale: .98 }}
          animate={visible || reduce ? (reduce ? { opacity: 1, y: 0, x: 0, rotate: restingAngles[index], scale: 1 } : { opacity: [0, 1, 1, 1, 1, 1], y: [-190, 5, -17 - (index % 3) * 2, 2, -3, 0], x: [index % 2 ? 18 : -18, index % 2 ? -3 : 3, index % 2 ? 2 : -2, 0, 0, 0], rotate: [restingAngles[index] + (index % 2 ? 8 : -8), restingAngles[index] + (index % 2 ? -4 : 4), restingAngles[index] + (index % 2 ? 3 : -3), restingAngles[index] + (index % 2 ? -1 : 1), restingAngles[index], restingAngles[index]], scale: [.98, 1.025, .99, 1.008, .998, 1] }) : { opacity: 0, y: -190, x: index % 2 ? 18 : -18, rotate: restingAngles[index] + (index % 2 ? 8 : -8), scale: .98 }}
          transition={reduce ? { duration: 0 } : { duration: 1.02, delay: delays[index] / 2, times: [0, .48, .64, .79, .9, 1], ease: [[.55, 0, .9, .48], [.12, .68, .25, 1], [.55, 0, .85, .55], [.2, .7, .3, 1], [.4, 0, .6, 1]] }}>
          <motion.div className="pindo-review-themes__surface"
          drag={visible && !reduce}
          dragConstraints={{ left: -12, right: 12, top: -12, bottom: 12 }}
          dragElastic={0.14}
          dragSnapToOrigin
          dragTransition={{ bounceStiffness: 420, bounceDamping: 28 }}
          onDragStart={() => setDraggingIndex(index)}
          onDragEnd={() => setDraggingIndex(null)}
          whileHover={reduce ? undefined : { scale: 1.025, transition: { type: "spring", stiffness: 430, damping: 20 } }}
          whileDrag={{ scale: 1.025, cursor: "grabbing" }}
          >
          <div className="pindo-review-themes__identity">
            <span className="pindo-review-themes__avatar" aria-hidden="true"><motion.span className="pindo-review-themes__avatar-reaction" initial={false} animate={visible && !reduce ? { y: [0, 0, 3, -4, 1, 0], rotate: [0, 0, -7, 7, -3, 0] } : { y: 0, rotate: 0 }} transition={{ duration: 1.02, delay: delays[index] / 2, times: [0, .45, .52, .66, .82, 1], ease: "easeOut" }}><span className="pindo-review-themes__avatar-portrait" style={{ backgroundImage: `url(${reviewAvatars})`, backgroundPosition: `${(avatarOrder[index] % 5) * 25}% ${avatarOrder[index] < 5 ? 0 : 100}%` }} /></motion.span></span>
            <motion.div initial={false} animate={visible && !reduce ? { y: [0, 2, -1, 0] } : { y: 0 }} transition={{ duration: .32, delay: delays[index] / 2 + .49, ease: "easeOut" }}><strong>{name}</strong><motion.div className="pindo-review-themes__stars" role="img" aria-label={`${rating} out of 5 stars`} dir="ltr" initial={false} animate={visible && !reduce ? { y: [0, 2, -1, 0] } : { y: 0 }} transition={{ duration: .32, delay: delays[index] / 2 + .53, ease: "easeOut" }}>{Array.from({ length: 5 }, (_, star) => <span key={star} data-filled={star < rating || undefined}>★</span>)}</motion.div></motion.div>
            <motion.span className={`pindo-review-themes__tag pindo-review-themes__tag--${index % 5}`} initial={false} animate={visible && !reduce ? { y: [0, 2, -1, 0] } : { y: 0 }} transition={{ duration: .32, delay: delays[index] / 2 + .55, ease: "easeOut" }}>{title}</motion.span>
          </div>
          <motion.div className="pindo-review-themes__copy" initial={false} animate={visible && !reduce ? { y: [0, 2, -1, 0] } : { y: 0 }} transition={{ duration: .32, delay: delays[index] / 2 + .59, ease: "easeOut" }}><p>{question}</p></motion.div>
          </motion.div>
        </motion.article>)}
      </div>
    </div>
  </VizFrame>;
}
