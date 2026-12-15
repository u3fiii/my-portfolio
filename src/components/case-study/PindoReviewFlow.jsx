import { useContext, useEffect, useId, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Lottie from "lottie-react";
import { SwappingText } from "@animate-ui/react/primitives/texts/swapping";
import shoppingBasketAnimation from "../../assets/lottie/pindo/shopping-basket.json";
import homeIcon from "../../assets/lottie/IconlyHome.json";
import gridIcon from "../../assets/lottie/IconlyGrid.json";
import beautyIcon from "../../assets/lottie/IconlyBeauty.json";
import smartphoneIcon from "../../assets/lottie/IconlySmartphone.json";
import clothingIcon from "../../assets/lottie/IconlyClothing.json";
import sportsIcon from "../../assets/lottie/IconlySports.json";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, CaretLeft, Check, ChatCircleText, Camera, Image, MapPin, Phone, Star, Storefront, MagnifyingGlass, Basket, House, SquaresFour, Plus, User, Wrench, Handbag } from "@phosphor-icons/react";
import PindoSellerProfile from "./PindoSellerProfile.jsx";
import PindoStarRating from "./PindoStarRating.jsx";
import PhoneFrame, { PhoneDragScrollContext, StatusBar, usePhoneExpanded } from "../mockups/PhoneFrame.jsx";
import { PindoProductScreen, pindoCardArtwork } from "../mockups/pindo.jsx";
import retroCamera from "../../assets/pindo-products/retro-camera.png";
import retroConsole from "../../assets/pindo-products/retro-console.jpg";
import retroCassette from "../../assets/pindo-products/retro-cassette.jpg";
import retroRadio from "../../assets/pindo-products/retro-radio.png";
import retroPlayer from "../../assets/pindo-products/retro-player.png";
import retroTv from "../../assets/pindo-products/retro-tv.png";
import storyPortraits from "../../assets/illustrations/pindo-story-portraits.png";
import pindoWordmark from "../../assets/illustrations/pindo-wordmark.svg";
import shoppingBanner from "../../assets/illustrations/pindo-banner-shopping.png";
import retroBanner from "../../assets/illustrations/pindo-banner-retro.png";
import gamesBanner from "../../assets/illustrations/pindo-banner-games.png";
import giftsBanner from "../../assets/illustrations/pindo-banner-gifts.png";
import "./PindoReviewFlow.css";

function Screen({ title, children }) {
  return <div className="pindo-screen pindo-review-flow__screen" dir="rtl" lang="fa"><div className="pindo-review-flow__status"><StatusBar color="var(--pindo-ink)" background="var(--pindo-bg)" /></div><header className="pindo-review-flow__header"><ArrowRight size={20} /><strong>{title}</strong></header>{children}</div>;
}
function Stars({ value, onChange, small = false }) {
  return <div className={`pindo-review-flow__stars${small ? " pindo-review-flow__stars--small" : ""}`} dir="ltr" role="group" aria-label="امتیاز فروشنده">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} از ۵ ستاره`} aria-pressed={value === n} onClick={() => onChange?.(n)}><Star size={small ? 13 : 30} weight={n <= value ? "fill" : "regular"} /></button>)}</div>;
}
function HorizontalRail({ children }) {
  const sharedDrag = useContext(PhoneDragScrollContext);
  const dragRef = useRef(null);
  return <div className="pindo-home-demo__rail" data-lenis-prevent onPointerDown={(event) => {
    if (sharedDrag || event.pointerType !== "mouse" || event.button !== 0) return;
    const el = event.currentTarget;
    dragRef.current = { x: event.clientX, left: el.scrollLeft, lastX: event.clientX, lastTime: performance.now(), velocity: 0, moved: false };
    el.style.scrollBehavior = "auto";
  }} onPointerMove={(event) => {
    const drag = dragRef.current;
    if (!drag) return;
    const delta = event.clientX - drag.x;
    if (!drag.moved && Math.abs(delta) < 5) return;
    drag.moved = true;
    const el = event.currentTarget;
    if (!el.hasPointerCapture(event.pointerId)) el.setPointerCapture(event.pointerId);
    const scale = el.getBoundingClientRect().width / el.offsetWidth || 1;
    const now = performance.now();
    drag.velocity = (event.clientX - drag.lastX) / scale / Math.max(1, now - drag.lastTime);
    drag.lastX = event.clientX; drag.lastTime = now;
    el.scrollLeft = drag.left - delta / scale;
    event.preventDefault();
  }} onPointerUp={(event) => {
    const drag = dragRef.current;
    if (drag?.moved && performance.now() - drag.lastTime < 100 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const distance = Math.max(-180, Math.min(180, -drag.velocity * 120));
      if (Math.abs(distance) > 4) event.currentTarget.scrollBy({ left: distance, behavior: "smooth" });
    }
    dragRef.current = null;
  }} onPointerCancel={() => { dragRef.current = null; }}>{children}</div>;
}
export function PindoHome() {
  const sharedDrag = useContext(PhoneDragScrollContext);
  const scrollDrag = useRef(null);
  const basketRef = useRef(null);
  const [bannerRef, bannerApi] = useEmblaCarousel({ direction: "rtl", loop: true });
  const [bannerIndex, setBannerIndex] = useState(0);
  useEffect(() => {
    if (!bannerApi) return undefined;
    const update = () => setBannerIndex(bannerApi.selectedScrollSnap());
    update();
    bannerApi.on("select", update).on("reInit", update);
    return () => { bannerApi.off("select", update).off("reInit", update); };
  }, [bannerApi]);
  return <div className="pindo-home-demo" dir="rtl"><StatusBar color="currentColor" background="transparent" /><div className="pindo-home-demo__scroll" data-pindo-stagger data-lenis-prevent onPointerDown={(event) => { if (sharedDrag || event.pointerType !== "mouse" || event.button !== 0 || event.target.closest(".pindo-home-demo__rail, .pindo-home-demo__banner-viewport, button")) return; scrollDrag.current = { y: event.clientY, top: event.currentTarget.scrollTop, moved: false }; }} onPointerMove={(event) => { const drag = scrollDrag.current; if (!drag) return; const delta = event.clientY - drag.y; if (!drag.moved && Math.abs(delta) < 6) return; drag.moved = true; const el = event.currentTarget; if (!el.hasPointerCapture(event.pointerId)) el.setPointerCapture(event.pointerId); const scale = el.getBoundingClientRect().width / el.offsetWidth || 1; el.scrollTop = drag.top - delta / scale; event.preventDefault(); }} onPointerUp={() => { scrollDrag.current = null; }} onPointerCancel={() => { scrollDrag.current = null; }}><div className="pindo-home-demo__search-row"><div className="pindo-home-demo__search"><MagnifyingGlass size={17} /><span className="pindo-home-demo__placeholder">جستجو در <img src={pindoWordmark} alt="پیندو" /></span><small><MapPin size={14} /> تهران</small></div><button type="button" className="pindo-home-demo__basket" aria-label="سبد خرید" onClick={() => basketRef.current?.goToAndPlay(0, true)}><Lottie lottieRef={basketRef} animationData={shoppingBasketAnimation} autoplay={false} loop={false} onComplete={() => basketRef.current?.goToAndStop(0, true)} aria-hidden="true" /></button></div><HorizontalRail><div className="pindo-home-demo__stories">{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((avatar, index) => <div key={avatar} className="pindo-home-demo__story"><span style={{ backgroundImage: `url(${storyPortraits})`, backgroundPosition: `${avatar % 4 * (100 / 3)}% ${Math.floor(avatar / 4) * 50}%` }} />{index === 0 && <small>زنده</small>}</div>)}</div></HorizontalRail><div className="pindo-home-demo__banner-viewport" ref={bannerRef}><div className="pindo-home-demo__banner-track">{[{ title: "همه چی برای یه خرید خوب!", subtitle: "کالاهای خاص و دوست‌داشتنی", image: shoppingBanner }, { title: "حال خوبِ روزهای رترو", subtitle: "گوشه‌ای پر از خاطره", image: retroBanner }, { title: "بازی شروع می‌شه!", subtitle: "سرگرمی‌های دوست‌داشتنی", image: gamesBanner }, { title: "برای لحظه‌های خاص", subtitle: "هدیه‌ای برای عزیزانت", image: giftsBanner }].map((banner) => <div className="pindo-home-demo__banner" key={banner.title} style={{ backgroundImage: `linear-gradient(270deg, rgba(0,30,65,.4), transparent 75%), url('${banner.image}')` }}><div><strong>{banner.title}</strong><span>{banner.subtitle}</span><b>مشاهده و خرید</b></div></div>)}</div></div><div className="pindo-home-demo__dots">{[0, 1, 2, 3].map((index) => <button key={index} type="button" className={index === bannerIndex ? "active" : ""} aria-label={`بنر ${index + 1}`} aria-pressed={index === bannerIndex} onClick={() => bannerApi?.scrollTo(index)} />)}</div><HorizontalRail><div className="pindo-home-demo__categories">{[[null, "خدمات", Wrench], [beautyIcon, "آرایش و سلامت"], [gridIcon, "ابزار و اداری"], [homeIcon, "خانه و آشپزخانه"], [smartphoneIcon, "کالای دیجیتال"], [sportsIcon, "سرگرمی"], [clothingIcon, "مد و پوشاک"], [sportsIcon, "ورزش و سفر"], [beautyIcon, "کودک و نوزاد"], [gridIcon, "سایر دسته‌ها"]].map(([animation, name, Fallback]) => <span key={name}>{animation ? <Lottie className="pindo-home-demo__category-icon" animationData={animation} loop={false} aria-hidden="true" /> : <Fallback size={17} aria-hidden="true" />}{name}</span>)}</div></HorizontalRail><div className="pindo-home-demo__heading"><strong>جایگاه ویژه</strong><small>مشاهده همه <CaretLeft size={14} weight="bold" /></small></div><HorizontalRail><div className="pindo-home-demo__products">{[[retroConsole, "کنسول بازی دستی رترو", "۲٬۴۵۰٬۰۰۰"], [retroCassette, "پخش‌کننده کاست رترو", "۲٬۷۰۰٬۰۰۰"], [retroCamera, "دوربین چاپ فوری", "۳٬۲۰۰٬۰۰۰"], [retroRadio, "رادیوی قابل حمل رترو", "۱٬۸۵۰٬۰۰۰"], [retroPlayer, "پخش‌کننده موسیقی", "۲٬۱۵۰٬۰۰۰"], [retroTv, "تلویزیون رومیزی رترو", "۳٬۸۰۰٬۰۰۰"]].map(([image, name, price]) => <article className="pindo-home-demo__product" key={name}><div className="pindo-product-card__artwork" style={pindoCardArtwork(image)} aria-hidden="true" /><span><strong>{name}</strong><small>تهران · نو</small><b>{price} تومان</b></span></article>)}</div></HorizontalRail><div className="pindo-home-demo__heading pindo-home-demo__heading--newest"><strong>جدیدترین‌ها</strong><small>مشاهده همه <CaretLeft size={14} weight="bold" /></small></div><HorizontalRail><div className="pindo-home-demo__products">{[[retroRadio, "رادیوی قابل حمل رترو", "۱٬۸۵۰٬۰۰۰"], [retroPlayer, "پخش‌کننده موسیقی", "۲٬۷۰۰٬۰۰۰"], [retroCamera, "دوربین چاپ فوری", "۳٬۲۰۰٬۰۰۰"], [retroTv, "تلویزیون رومیزی رترو", "۳٬۸۰۰٬۰۰۰"], [retroConsole, "کنسول بازی دستی رترو", "۲٬۴۵۰٬۰۰۰"], [retroCassette, "پخش‌کننده کاست رترو", "۲٬۷۰۰٬۰۰۰"]].map(([image, name, price]) => <article className="pindo-home-demo__product" key={name}><div className="pindo-product-card__artwork" style={pindoCardArtwork(image)} aria-hidden="true" /><span><strong>{name}</strong><small>تهران · نو</small><b>{price} تومان</b></span></article>)}</div></HorizontalRail></div></div>;
}
function SplashWordmark() {
  const [swapping, setSwapping] = useState(false);
  const [word, setWord] = useState("PINDO");
  useEffect(() => {
    let timers = [];
    const cycle = () => {
      setSwapping(false);
      setWord("PINDO");
      timers = [
        window.setTimeout(() => setSwapping(true), 1100),
        window.setTimeout(() => setWord("CHOOSE"), 1300),
        window.setTimeout(() => setWord("BUY"), 1800),
        window.setTimeout(() => setWord("ENJOY"), 2300),
      ];
    };
    cycle();
    const interval = window.setInterval(cycle, 7000);
    return () => { window.clearInterval(interval); timers.forEach(window.clearTimeout); };
  }, []);
  return <strong className="pindo-invitation__splash-wordmark" lang="en" dir="ltr"><span className="pindo-invitation__splash-letters" aria-hidden={swapping || undefined} data-swapping={swapping || undefined}>{Array.from("PINDO", (letter, index) => <span aria-hidden="true" key={index} style={{ "--letter-index": index }}>{letter}</span>)}</span><span className="pindo-invitation__splash-swapping" data-swapping={swapping || undefined} aria-hidden={!swapping || undefined}><SwappingText text={word} stagger={.035} /></span></strong>;
}
function ReviewEntry({ onReview, reduce }) {
  const faceMaskId = useId();
  const [stage, setStage] = useState("launcher");
  const [sheetOpen, setSheetOpen] = useState(true);
  const expanded = usePhoneExpanded();
  useEffect(() => { if (expanded) { setStage("launcher"); setSheetOpen(true); } }, [expanded]);
  useEffect(() => {
    if (stage !== "splash") return undefined;
    const timer = window.setTimeout(() => setStage("home"), 2750);
    return () => window.clearTimeout(timer);
  }, [stage, reduce]);
  return <div className="pindo-invitation" dir="rtl" lang="fa"><AnimatePresence initial={false}>
    {stage === "launcher" && <motion.div key="launcher" className="pindo-invitation__launcher" exit={{ opacity: 0, scale: reduce ? 1 : 1.04 }} transition={{ duration: reduce ? 0 : .25 }}><StatusBar color="currentColor" background="transparent" /><div className="pindo-invitation__clock" dir="ltr"><strong>9:41</strong><span>Tuesday, October 22</span></div><div className="pindo-invitation__search-widget" dir="ltr"><span>G</span><small>Search</small><MagnifyingGlass size={17} /></div><div className="pindo-invitation__apps" dir="ltr"><button type="button" className="pindo-invitation__app" onClick={() => setStage("splash")} aria-label="Open Pindo"><span className="pindo-invitation__app-icon pindo-invitation__app-icon--pindo"><img src={pindoWordmark} alt="" /></span><small>Pindo</small></button>{[[Camera, "Camera"], [Image, "Gallery"], [MapPin, "Maps"], [Phone, "Phone"], [ChatCircleText, "Messages"], [MagnifyingGlass, "Google"], [SquaresFour, "Apps"]].map(([Icon, name], i) => <div className="pindo-invitation__app" key={name}><span className={`pindo-invitation__app-icon pindo-invitation__app-icon--${i}`}><Icon size={22} weight="fill" /></span><small>{name}</small></div>)}</div><div className="pindo-invitation__dock" aria-hidden="true"><span><Phone size={20} weight="fill" /></span><span><ChatCircleText size={20} weight="fill" /></span><span><Camera size={20} weight="fill" /></span></div><div className="pindo-invitation__home-indicator" /></motion.div>}
    {stage === "splash" && <motion.div key="splash" className="pindo-invitation__splash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .25 }}><div className="pindo-invitation__splash-stage"><span className="pindo-invitation__splash-shadow" aria-hidden="true" /><span className="pindo-invitation__impact" aria-hidden="true"><i className="pindo-invitation__impact-ring" />{[[-37,-17],[-28,-28],[-13,-34],[13,-34],[28,-28],[37,-17]].map(([x,y], index) => <i className="pindo-invitation__impact-dot" key={index} style={{ "--impact-x": `${x}px`, "--impact-y": `${y}px` }} />)}</span><svg key={expanded ? "splash-symbol-expanded" : "splash-symbol-inline"} className="pindo-invitation__splash-symbol" viewBox="0 0 256 330" aria-hidden="true"><defs><mask id={faceMaskId}><rect width="256" height="330" fill="white" /><g className="pindo-invitation__face-follow pindo-invitation__eyes-follow"><circle className="pindo-invitation__idle-blink" cx="74" cy="103" r="14" fill="black" /><g className="pindo-invitation__idle-blink"><circle className="pindo-invitation__splash-eye" cx="182" cy="103" r="14" fill="black" /></g></g><g className="pindo-invitation__face-follow pindo-invitation__smile-follow"><path className="pindo-invitation__splash-smile-trim" d="M62 163 Q128 222 194 163" fill="none" stroke="black" strokeWidth="28" strokeLinecap="butt" pathLength="100" /></g></mask></defs><path mask={`url(#${faceMaskId})`} fill="#161616" d="M42 0 H214 C237 0 256 19 256 42 V200 C256 213 251 225 242 233 L157 317 C141 334 115 334 99 317 L14 233 C5 225 0 213 0 200 V42 C0 19 19 0 42 0 Z"><animate attributeName="d" dur="7s" repeatCount="indefinite" keyTimes="0;0.025;0.04;0.07;0.08;0.105;0.15;1" values="M42 0 H214 C237 0 256 19 256 42 V200 C256 213 251 225 242 233 L157 317 C141 334 115 334 99 317 L14 233 C5 225 0 213 0 200 V42 C0 19 19 0 42 0 Z;M44 7 H212 C239 7 254 26 254 48 V202 C254 215 250 227 241 235 L157 317 C141 334 115 334 99 317 L15 235 C6 227 2 215 2 202 V48 C2 26 17 7 44 7 Z;M42 -5 H214 C235 -5 250 12 253 38 V197 C253 212 249 225 240 233 L157 317 C141 334 115 334 99 317 L16 233 C7 225 3 212 3 197 V38 C6 12 21 -5 42 -5 Z;M45 13 H211 C246 13 256 32 256 56 V196 C256 220 252 232 238 241 L156 317 C140 334 116 334 100 317 L18 241 C4 232 0 220 0 196 V56 C0 32 10 13 45 13 Z;M45 13 H211 C246 13 256 32 256 56 V196 C256 220 252 232 238 241 L156 317 C140 334 116 334 100 317 L18 241 C4 232 0 220 0 196 V56 C0 32 10 13 45 13 Z;M42 -5 H214 C235 -5 250 12 253 38 V197 C253 212 249 225 240 233 L157 317 C141 334 115 334 99 317 L16 233 C7 225 3 212 3 197 V38 C6 12 21 -5 42 -5 Z;M42 0 H214 C237 0 256 19 256 42 V200 C256 213 251 225 242 233 L157 317 C141 334 115 334 99 317 L14 233 C5 225 0 213 0 200 V42 C0 19 19 0 42 0 Z;M42 0 H214 C237 0 256 19 256 42 V200 C256 213 251 225 242 233 L157 317 C141 334 115 334 99 317 L14 233 C5 225 0 213 0 200 V42 C0 19 19 0 42 0 Z" /></path></svg></div><SplashWordmark key={expanded ? "splash-wordmark-expanded" : "splash-wordmark-inline"} /></motion.div>}
    {stage === "home" && <motion.div key="home" className="pindo-invitation__home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : .3 }}><PindoSellerProfile home={<PindoHome />} initialPage="home" />{sheetOpen && <><motion.div className="pindo-invitation__overlay" onClick={() => setSheetOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : .3, delay: reduce ? 0 : .25 }} /><motion.div className="pindo-invitation__sheet" initial={{ y: reduce ? 0 : "100%", opacity: reduce ? 1 : 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: reduce ? 0 : .55, delay: reduce ? 0 : .3, ease: [0.22, 1, 0.36, 1] }}><span className="pindo-invitation__handle" /><div className="pindo-invitation__sheet-product"><img src={retroCamera} alt="" /><strong>دوربین چاپ فوری رترو</strong></div><h2>برای سفارشت ثبت نظر کن</h2><div className="pindo-invitation__actions"><button type="button" className="pindo-review-flow__primary" onClick={onReview}>ثبت نظر</button><button type="button" className="pindo-invitation__later" onClick={() => setSheetOpen(false)}>بعداً</button></div></motion.div></>}</motion.div>}
  </AnimatePresence></div>;
}
export default function PindoReviewFlow() {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true, amount: .2 });
  const reduce = useReducedMotion();
  const [rating, setRating] = useState(0);
  const [reviewStage, setReviewStage] = useState("idle");
  const hasRating = rating > 0;
  const showRatingLabel = hasRating && (reviewStage === "settling" || reviewStage === "shown");
  useEffect(() => {
    if (!hasRating) { setReviewStage("idle"); return undefined; }
    if (reduce) { setReviewStage("shown"); return undefined; }
    const move = window.setTimeout(() => setReviewStage("moving"), 500);
    const showRatingFeedback = window.setTimeout(() => setReviewStage("settling"), 950);
    const reveal = window.setTimeout(() => setReviewStage("shown"), 1250);
    return () => {
      window.clearTimeout(move);
      window.clearTimeout(showRatingFeedback);
      window.clearTimeout(reveal);
    };
  }, [hasRating, reduce]);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [focusStep, setFocusStep] = useState(null);
  const [ratingScreenKey, setRatingScreenKey] = useState(0);
  const examples = [
    <ReviewEntry reduce={reduce} onReview={() => { setRating(0); setMessage(""); setSubmitted(false); setRatingScreenKey((key) => key + 1); setFocusStep(1); }} />,
    <Screen key={ratingScreenKey} title="ثبت تجربه خرید"><motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : .35 }} className="pindo-review-flow__body pindo-review-flow__body--rating" data-rated={reviewStage !== "idle" || undefined}>
      <motion.div layout={!reduce} className="pindo-review-flow__rating-prompt" transition={{ layout: reduce ? { duration: 0 } : { type: "spring", stiffness: 150, damping: 20, mass: .9 } }}><div className="pindo-review-flow__rating-product"><img src={retroCamera} alt="" /><span>دوربین چاپ فوری رترو</span></div><div className="pindo-review-flow__intro"><h2>تجربه‌ات چطور بود؟</h2></div><PindoStarRating value={rating} onChange={setRating} moving={reviewStage !== "idle"} /><div className="pindo-review-flow__rating-feedback" aria-live="polite"><AnimatePresence mode="wait" initial={false}>{showRatingLabel && <motion.span key={rating} initial={reduce ? false : { opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: reduce ? 0 : .12 } }} transition={{ duration: reduce ? 0 : .3, ease: [0.22, 1, 0.36, 1] }}>{["", "خیلی بد", "ضعیف", "متوسط", "خوب", "خیلی عالی"][rating]}</motion.span>}</AnimatePresence></div></motion.div>
      {reviewStage === "shown" && <motion.div className="pindo-review-flow__feedback" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: reduce ? 0 : .09, delayChildren: reduce ? 0 : .12 } } }}>
        <motion.label className="pindo-review-flow__textarea-title" htmlFor="pindo-flow-review" variants={{ hidden: { opacity: 0, y: reduce ? 0 : 6 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: reduce ? 0 : .4, ease: [0.22, 1, 0.36, 1] }}>نظرت رو بنویس</motion.label><motion.textarea id="pindo-flow-review" variants={{ hidden: { opacity: 0, y: reduce ? 0 : 8 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: reduce ? 0 : .45, ease: [0.22, 1, 0.36, 1] }} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="اگه دوست داری، بیشتر از تجربه‌ات بگو..." />
      </motion.div>}
      {reviewStage === "shown" && <motion.button type="button" className="pindo-review-flow__primary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : .12, duration: reduce ? 0 : .3 }} onClick={() => { setSubmitted(true); setFocusStep(2); }}>ثبت تجربه</motion.button>}
    </motion.div></Screen>,
    <PindoProductScreen productIndex={8} count={0} showReviews reviewPreview dragScrollOnly reviewData={{ submitted, message, rating }} />,
  ];
  return <figure ref={ref} className="case-study-block case-study__ui pindo-review-flow"><div className="pindo-review-flow__heading"><span>04 · Ratings & reviews</span><h3>Make every experience count</h3><p>After an order is resolved, buyers can share what happened and help others make informed decisions.</p></div><div className="pindo-review-flow__phones">{examples.map((screen, index) => <motion.div key={index} className="pindo-review-flow__phone" initial={reduce ? false : { opacity: 0, y: 18 }} animate={visible || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }} transition={{ duration: reduce ? 0 : .65, delay: reduce ? 0 : index * .12, ease: [0.22, 1, 0.36, 1] }} data-highlight={focusStep === index || undefined}><div className="pindo-review-flow__step"><span>0{index + 1}</span>{["Review invitation", "Rate & review", "Buyer experiences"][index]}</div><PhoneFrame width={232} label={["Order outcome", "Rate and review", "Buyer experiences"][index]} interactive expandable radius={20} onPreviewOpen={index === 1 ? () => { setRating(0); setMessage(""); setReviewStage("idle"); setRatingScreenKey((key) => key + 1); } : undefined}>{screen}</PhoneFrame></motion.div>)}</div><figcaption className="pindo-review-flow__caption">Illustrative flow and example reviews.</figcaption></figure>;
}
