import cardArtwork from "../../assets/illustrations/pindo-product-cards.png";
/** Persian product screens for the Pindo Secure Purchase case study. */
import {
  ArrowRight,
  Bell,
  CaretLeft,
  Check,
  Clock,
  Lightbulb,
  MapPin,
  Moped,
  MagnifyingGlass,
  SlidersHorizontal,
  ChatCircleText,
  Minus,
  Package,
  PencilSimple,
  Phone,
  Plus,
  SealCheck,
  ShieldCheck,
  Star,
  Storefront,
  ShoppingCart,
  Truck,
  User,
} from "@phosphor-icons/react";
import { PhoneDragScrollContext, StatusBar, usePhoneExpanded } from "./PhoneFrame.jsx";
import { useContext, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Lottie from "lottie-react";
import paymentSuccessAnimation from "../../assets/lottie/iconly/payment-success.json";
import shoppingBasketAnimation from "../../assets/lottie/pindo/shopping-basket.json";
import { RippleButton, RippleButtonRipples } from "@animate-ui/react/primitives/buttons/ripple";
import { Screen } from "./interaction.jsx";
import addressMapSvg from "../../assets/pindo-address-map.svg?raw";
import powerStrip from "../../assets/pindo-products/power-strip.jpg";
import retroConsole from "../../assets/pindo-products/retro-console.jpg";
import reviewPortraits from "../../assets/illustrations/pindo-review-avatars.png";
import retroCassette from "../../assets/pindo-products/retro-cassette.jpg";
import retroCamera from "../../assets/pindo-products/retro-camera.png";
import retroCameraFront from "../../assets/pindo-products/retro-camera-wide-front.jpg";
import retroCameraSide from "../../assets/pindo-products/retro-camera-wide-side.jpg";
import retroCameraBack from "../../assets/pindo-products/retro-camera-wide-back.jpg";
import retroRadio from "../../assets/pindo-products/retro-radio.png";
import retroTv from "../../assets/pindo-products/retro-tv.png";
import retroPlayer from "../../assets/pindo-products/retro-player.png";
import { DispatchSchedule, DispatchScheduleButton } from "./PindoDispatchSchedule.jsx";
import "./pindo.css";

export const PINDO = {
  yellow: "#FFBB00",
  ink: "var(--pindo-ink)",
  muted: "var(--pindo-muted)",
  line: "var(--pindo-line)",
  bg: "var(--pindo-bg)",
};

function PindoScreen({ children, mapOverlay = false, listOverlay = false, overlay, overlayOpen = false }) {
  return (
    <div className={`pindo-screen h-full${mapOverlay ? " pindo-screen--map" : ""}${listOverlay ? " pindo-screen--address-list" : ""}`} dir="rtl" lang="fa">
      <div className="contents" inert={overlayOpen}>
      <Screen ripple={false} className="flex h-full flex-col" style={{ background: PINDO.bg }}>
        <div className="pindo-screen__status shrink-0 bg-[var(--pindo-surface)]"><StatusBar color={PINDO.ink} background={mapOverlay || listOverlay ? "transparent" : "var(--pindo-surface)"} /></div>
        {children}
      </Screen>
      </div>
      {overlay}
    </div>
  );
}

const singleDispatch = { id: "courier" };

function useDispatchSchedule(slots, onChange) {
  const [target, setTarget] = useState(null);
  const [locked, setLocked] = useState(false);
  const trigger = useRef(null);

  function open(event, item) {
    trigger.current = event.currentTarget;
    setLocked(true);
    setTarget(item);
  }

  return {
    open,
    screenProps: {
      overlayOpen: locked,
      overlay: <DispatchSchedule target={target} slot={slots?.[target?.id]}
        onClose={() => setTarget(null)}
        onSave={(slot) => { onChange(target.id, slot); setTarget(null); }}
        onExitComplete={() => {
          setLocked(false);
          requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
        }} />,
    },
  };
}

function Header({ title, step, emphasizeTitle = false, onBack }) {
  return (
    <div className="flex items-center justify-between border-b bg-[var(--pindo-surface)] px-4 pb-3.5 pt-2" style={{ borderColor: PINDO.line }}>
      <span className="flex items-center gap-3 text-[17px] font-semibold" style={{ color: PINDO.ink }}>
        {onBack ? <button type="button" aria-label="بازگشت" onClick={onBack} style={{ display: "grid", placeItems: "center", border: 0, padding: 0, background: "transparent", color: "inherit", cursor: "pointer" }}><ArrowRight size={20} weight="bold" /></button> : <ArrowRight size={20} weight="bold" />}
        {emphasizeTitle ? <span key={title} className="pindo-address-flow__header-title">{title}</span> : title}
      </span>
      {step ? (
        <span className="text-[11px] font-semibold rounded-full bg-[var(--pindo-gold-tint)] px-2.5 py-1" style={{ color: PINDO.muted }}>
          {step}
        </span>
      ) : null}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="pindo-card px-4 py-[9px]">
      {title && <p className="mb-2 text-[14.5px] font-semibold" style={{ color: PINDO.ink }}>{title}</p>}
      {children}
    </div>
  );
}

function ItemRow({ name, price, image, interactiveQuantity = false, quantity: controlledQuantity, onQuantityChange, demoAction }) {
  const [localQuantity, setLocalQuantity] = useState(1);
  const quantity = controlledQuantity ?? localQuantity;
  const changeQuantity = (delta) => { const next = Math.max(1, Math.min(99, quantity + delta)); if (onQuantityChange) onQuantityChange(next); else setLocalQuantity(next); };
  const [direction, setDirection] = useState(1);
  const reduce = useReducedMotion();
  return (
    <div className="flex items-center gap-3 py-1.5">
      <img className="pindo-checkout-product-image" src={image} alt="" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-semibold" style={{ color: PINDO.ink }}>{name}</span>
        <span className="mt-0.5 block text-[12px]" style={{ color: PINDO.muted }}>{price} تومان</span>
      </span>
      {interactiveQuantity ? <div className="pindo-quantity" role="group" aria-label="تعداد کالا">
        <RippleButton type="button" className="pindo-quantity__button" data-demo-pressed={demoAction === "increase" || undefined} aria-label="افزایش تعداد" whileTap={reduce ? undefined : { scale: .86 }} onClick={() => { setDirection(1); changeQuantity(1); }}><Plus size={14} weight="bold" />{!reduce && <RippleButtonRipples color="currentColor" />}</RippleButton>
        <span className="pindo-quantity__value" aria-live="polite" aria-atomic="true"><AnimatePresence mode="popLayout" initial={false}><motion.span key={quantity} initial={reduce ? false : { opacity: 0, y: direction * 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: direction * -7 }} transition={{ duration: reduce ? 0 : .22, ease: [0.22, 1, 0.36, 1] }}>{quantity.toLocaleString("fa-IR")}</motion.span></AnimatePresence></span>
        <RippleButton type="button" className="pindo-quantity__button" data-demo-pressed={demoAction === "decrease" || undefined} aria-label="کاهش تعداد" disabled={quantity <= 1} whileTap={reduce ? undefined : { scale: .86 }} onClick={() => { setDirection(-1); changeQuantity(-1); }}><Minus size={14} weight="bold" />{!reduce && <RippleButtonRipples color="currentColor" />}</RippleButton>
      </div> : <span className="flex items-center gap-2 rounded-full px-2 py-1" style={{ background: PINDO.bg }}>
        <Minus size={12} weight="bold" color={PINDO.muted} />
        <span className="text-[12px] font-semibold" style={{ color: PINDO.ink }}>۱</span>
        <Plus size={12} weight="bold" color={PINDO.ink} />
      </span>}
    </div>
  );
}

function SummaryRow({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-[13px]">
      <span style={{ color: PINDO.muted }}>{label}</span>
      <span className={strong ? "font-semibold" : "font-medium"} style={{ color: PINDO.ink }}>{value}</span>
    </div>
  );
}

function PayBar({ total = "۳۰۰٬۰۰۰", label = "پرداخت", onPress }) {
  return (
    <div className="pindo-paybar mt-auto shrink-0 flex items-center justify-between gap-4 border-t bg-[var(--pindo-surface)] p-3" style={{ borderColor: PINDO.line }}>
      {total ? (
        <span>
          <span className="block text-[11.5px]" style={{ color: PINDO.muted }}>مبلغ نهایی</span>
          <span className="block text-[16px] font-semibold" style={{ color: PINDO.ink }}>{total} <span className="text-[11.5px] font-normal">تومان</span></span>
        </span>
      ) : null}
      {onPress ? <button type="button" className="flex h-[50px] flex-1 items-center justify-center rounded-[10px] text-[15px] font-semibold" style={{ background: PINDO.yellow, color: "#141414" }} onClick={onPress}>{label}</button> : <span className="flex h-[50px] flex-1 items-center justify-center rounded-[10px] text-[15px] font-semibold" style={{ background: PINDO.yellow, color: "#141414" }}>{label}</span>}
    </div>
  );
}

export function pindoCardArtwork(image) {
  const index = [retroConsole, retroCassette, retroCamera, retroRadio, retroPlayer, retroTv].indexOf(image);
  const position = index < 0 ? 0 : index;
  return { backgroundImage: `url(${cardArtwork})`, backgroundPosition: `${(position % 3) * 50}% ${Math.floor(position / 3) * 100}%` };
}

const listingProducts = [
  { title: "کنسول بازی دستی رترو", price: "۲٬۴۵۰٬۰۰۰", image: retroConsole, description: "کنسول بازی دستی با طراحی رنگارنگ و الهام‌گرفته از بازی‌های کلاسیک", color: "کرم", publishedHoursAgo: 2 },
  { title: "پخش‌کننده کاست رترو", price: "۲٬۷۰۰٬۰۰۰", image: retroCassette, description: "کاست‌پلیر رنگی با صدایی دلنشین، مناسب علاقه‌مندان به موسیقی و حال‌وهوای نوستالژیک", color: "نارنجی", publishedHoursAgo: 31 },
  { title: "دوربین چاپ فوری رترو", price: "۳٬۲۰۰٬۰۰۰", image: retroCamera, description: "دوربین چاپ فوری با طراحی رنگارنگ، برای ثبت لحظه‌های دوست‌داشتنی و خاطره‌انگیز", color: "سبز", publishedHoursAgo: 188 },
  { title: "رادیو قابل حمل رترو", price: "۱٬۸۵۰٬۰۰۰", image: retroRadio, description: "رادیوی خوش‌دست با دکمه‌های رنگی و طراحی الهام‌گرفته از گجت‌های قدیمی", color: "آبی", publishedHoursAgo: 5 },
  { title: "تلویزیون رومیزی رترو", price: "۳٬۸۰۰٬۰۰۰", image: retroTv, description: "نمایشگر کوچک با طراحی کلاسیک", color: "زرد", publishedHoursAgo: 72 },
  { title: "پخش‌کننده موسیقی رترو", price: "۲٬۱۵۰٬۰۰۰", image: retroPlayer, description: "موزیک‌پلیر کوچک و خوش‌رنگ برای همراهی در سفر و گوش دادن به آهنگ‌های محبوب", color: "صورتی", publishedHoursAgo: 336 },
  { title: "کنسول دستی کلاسیک", price: "۲٬۳۰۰٬۰۰۰", image: retroConsole, description: "کنسول بازی دستی با طراحی کلاسیک", color: "کرم", publishedHoursAgo: 11 },
  { title: "کاست‌پلیر رنگی", price: "۲٬۵۰۰٬۰۰۰", image: retroCassette, description: "پخش‌کننده کاست با طراحی رترو", color: "نارنجی", publishedHoursAgo: 48 },
  { title: "دوربین فوری رنگین‌کمان", price: "۳٬۲۰۰٬۰۰۰", image: retroCamera, description: "دوربین چاپ فوری با طراحی رنگارنگ و بند همراه، برای ثبت لحظه‌ها و چاپ عکس در همان لحظه.", color: "سبز", publishedHoursAgo: 3 },
  { title: "رادیوی رومیزی کلاسیک", price: "۱٬۹۰۰٬۰۰۰", image: retroRadio, description: "رادیوی قابل حمل با دکمه‌های رنگی", color: "آبی", publishedHoursAgo: 96 },
  { title: "تلویزیون کوچک کلاسیک", price: "۳٬۶۵۰٬۰۰۰", image: retroTv, description: "نمایشگر کوچک با طراحی کلاسیک", color: "زرد", publishedHoursAgo: 171 },
  { title: "موزیک‌پلیر جیبی رترو", price: "۲٬۱۰۰٬۰۰۰", image: retroPlayer, description: "پخش‌کننده موسیقی با طراحی رترو", color: "صورتی", publishedHoursAgo: 504 },
];

const listingRelativeTime = new Intl.RelativeTimeFormat("fa-IR");

function formatListingAge(hours) {
  if (hours >= 168) return listingRelativeTime.format(-Math.floor(hours / 168), "week");
  if (hours >= 24) return listingRelativeTime.format(-Math.floor(hours / 24), "day");
  return listingRelativeTime.format(-hours, "hour");
}

function ShopHeader({ count, onCart, onBack, title = "گجت‌های رترو", legacy = false, basketAnimation = false }) {
  const reduce = useReducedMotion();
  return <div className="pindo-shop-header"><button type="button" aria-label="بازگشت" onClick={onBack}><ArrowRight size={21} /></button><strong><motion.span key={title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .2 }}>{title}</motion.span></strong><button type="button" className={`pindo-shop-cart${count ? " pindo-shop-cart--added" : ""}${legacy ? " pindo-shop-cart--legacy" : ""}`} aria-label={count ? "سبد خرید، یک کالا" : "سبد خرید"} onClick={onCart}>{basketAnimation ? <Lottie key={count > 0 ? "basket-added" : "basket-idle"} className="pindo-shop-cart__lottie" animationData={shoppingBasketAnimation} autoplay={count > 0 && !reduce} loop={false} aria-hidden="true" /> : <ShoppingCart size={23} />}{count > 0 && <span>{count.toLocaleString("fa-IR")}</span>}</button></div>;
}

function SecureListingBadge({ decorative = false }) {
  const clipId = useId();
  return <span className="pindo-secure-badge" aria-hidden={decorative || undefined} aria-label={decorative ? undefined : "پرداخت امن"}>
    <svg className="pindo-secure-badge__icon" viewBox="0 0 100 110" aria-hidden="true">
      <defs><filter id={`${clipId}-liquid`} x="-80%" y="-80%" width="260%" height="260%" colorInterpolationFilters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="blur" /><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" /></filter><clipPath id={clipId}><path d="M22 4H78C89 4 96 11 96 22V54C96 81 77 103 50 106C23 103 4 81 4 54V22C4 11 11 4 22 4Z" /></clipPath></defs>
      <g className="pindo-secure-badge__splash" fill="#54aafa" filter={`url(#${clipId}-liquid)`}><ellipse className="pindo-secure-badge__liquid-core" cx="50" cy="55" rx="41" ry="46" /><path className="pindo-secure-badge__drop pindo-secure-badge__drop--one" d="M11 27C5 23 3 19 6 16C9 13 13 17 14 23Z" /><path className="pindo-secure-badge__drop pindo-secure-badge__drop--two" d="M88 26C92 19 96 17 98 20C100 23 96 27 91 29Z" /><path className="pindo-secure-badge__drop pindo-secure-badge__drop--three" d="M21 88C14 89 10 92 12 95C14 98 19 95 23 91Z" /><path className="pindo-secure-badge__drop pindo-secure-badge__drop--four" d="M79 88C86 90 89 93 87 96C85 98 81 95 77 91Z" /></g>
      <g className="pindo-secure-badge__shield"><path fill="#1766bc" d="M4 23C4 12 11 5 22 5H78C89 5 96 12 96 23V56C96 83 77 105 50 108C23 105 4 83 4 56Z" /><path fill="#65b9ff" d="M22 4H78C89 4 96 11 96 22V53C96 80 77 101 50 104C23 101 4 80 4 53V22C4 11 11 4 22 4Z" /><path fill="#2185ea" d="M26 14H74C82 14 87 19 87 27V53C87 74 72 91 50 94C28 91 13 74 13 53V27C13 19 18 14 26 14Z" /><path clipPath={`url(#${clipId})`} fill="#fff" opacity=".15" d="M68 -12H94L23 104H-3Z" /></g>
      <g className="pindo-secure-badge__check"><path fill="#b9defa" d="M22 55L33 44L45 56L69 31L79 41V47L45 82L22 61Z" /><path fill="#ffffff" d="M22 52L33 41L45 53L69 28L79 38L45 74Z" /></g>
    </svg>
  </span>;
}

export function PindoListingScreen({ onSelect, onCart, count = 0, journeyPhase, onTargetPosition, autoplay = true }) {
  const sharedDrag = useContext(PhoneDragScrollContext);
  const listRef = useRef(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("همه");
  const filterDrag = useRef(null);
  const categories = ["همه", "کنسول", "دوربین", "کاست", "رادیو", "تلویزیون", "موسیقی", "نو", "پرداخت امن"];
  const journey = journeyPhase !== undefined;
  const expandedList = usePhoneExpanded();
  const drag = useRef(null);
  const startDrag = (event) => {
    if (sharedDrag || !expandedList || event.pointerType !== "mouse" || event.button !== 0 || event.target.closest(".pindo-shop-filters, .pindo-shop-search")) return;
    drag.current = { y: event.clientY, scrollTop: event.currentTarget.scrollTop, moved: false };
  };
  const moveDrag = (event) => {
    if (!drag.current || !expandedList) return;
    const delta = event.clientY - drag.current.y;
    if (!drag.current.moved && Math.abs(delta) < 6) return;
    drag.current.moved = true;
    const list = event.currentTarget;
    if (!list.hasPointerCapture(event.pointerId)) list.setPointerCapture(event.pointerId);
    const scale = list.getBoundingClientRect().width / list.offsetWidth || 1;
    list.scrollTop = drag.current.scrollTop - delta / scale;
    event.preventDefault();
  };
  const endDrag = () => { if (drag.current && !drag.current.moved) drag.current = null; };
  const preventDragClick = (event) => { if (drag.current?.moved) { event.preventDefault(); event.stopPropagation(); drag.current = null; } };
  useEffect(() => {
    if (journey && autoplay && journeyPhase === 1) {
      const list = listRef.current;
      const target = list?.querySelector('[data-demo-secure-target]');
      if (list && target) list.scrollTo({ top: Math.max(0, target.offsetTop - list.clientHeight * .5), behavior: "smooth" });
    }
  }, [journey, journeyPhase, autoplay]);
  useEffect(() => {
    if (!journey || !autoplay || journeyPhase !== 1 || !onTargetPosition) return undefined;
    const timer = window.setTimeout(() => {
      const target = listRef.current?.querySelector('[data-demo-secure-target]');
      const container = listRef.current?.closest('.pindo-journey-demo');
      if (!target || !container) return;
      const box = target.getBoundingClientRect();
      const parent = container.getBoundingClientRect();
      onTargetPosition({ left: `${(box.left + box.width * .55 - parent.left) / parent.width * 100}%`, top: `${(box.top + box.height * .5 - parent.top) / parent.height * 100}%` });
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [journey, journeyPhase, onTargetPosition, autoplay]);
  const products = listingProducts.map((product, index) => ({ ...product, originalIndex: index })).filter((product) => {
    const matchesQuery = product.title.includes(query.trim()) || product.description.includes(query.trim());
    const matchesFilter = filter === "همه" || filter === "نو" || (filter === "پرداخت امن" ? product.originalIndex % 2 === 0 : product.title.includes(filter));
    return matchesQuery && matchesFilter;
  });
  return <PindoScreen><ShopHeader count={count} onCart={onCart} /><div className={journey ? "pindo-shop-scroll-wrap" : "contents"}><div className={`pindo-shop-list${journey ? " pindo-shop-list--journey" : ""}`} ref={listRef} data-lenis-prevent onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={() => { drag.current = null; }} onClickCapture={preventDragClick}>
    <label className="pindo-shop-search"><MagnifyingGlass size={19} aria-hidden="true" /><input aria-label="جستجو در گجت‌های رترو" placeholder="جستجو در گجت‌های رترو" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button type="button" className="pindo-shop-search__clear" aria-label="پاک کردن جستجو" onClick={() => setQuery("")}>×</button>}</label>
    <div className="pindo-shop-filters" aria-label="فیلتر آگهی‌ها" data-lenis-prevent onPointerDown={(event) => { if (sharedDrag || !expandedList || event.pointerType !== "mouse" || event.button !== 0) return; filterDrag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false }; event.stopPropagation(); }} onPointerMove={(event) => { const dragState = filterDrag.current; if (!dragState) return; const delta = event.clientX - dragState.x; if (!dragState.moved && Math.abs(delta) < 6) return; dragState.moved = true; if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId); const scale = event.currentTarget.getBoundingClientRect().width / event.currentTarget.offsetWidth || 1; event.currentTarget.scrollLeft = dragState.left - delta / scale; event.preventDefault(); event.stopPropagation(); }} onPointerUp={(event) => { if (filterDrag.current && !filterDrag.current.moved) filterDrag.current = null; event.stopPropagation(); }} onPointerCancel={() => { filterDrag.current = null; }} onClickCapture={(event) => { if (filterDrag.current?.moved) { event.preventDefault(); event.stopPropagation(); filterDrag.current = null; } }}><span className="pindo-shop-filters__icon" aria-hidden="true"><SlidersHorizontal size={16} /></span>{categories.map((category) => <RippleButton key={category} type="button" className="pindo-shop-filter" aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}<RippleButtonRipples color="currentColor" /></RippleButton>)}</div>
    <div className="pindo-shop-list-heading"><strong>گجت‌های رترو</strong><span>آگهی‌های پیشنهادی</span></div>
    <div className={`pindo-shop-grid${journey ? " pindo-shop-grid--journey" : ""}`}>{products.map((product, index) => <button type="button" key={`${product.title}-${index}`} className="pindo-shop-item" data-demo-secure-target={product.originalIndex === 8 || undefined} onClick={() => onSelect?.(product.originalIndex)}><img src={product.image} alt="" /><span><span className="pindo-shop-item__title"><strong>{product.title}</strong>{product.originalIndex % 2 === 0 && <SecureListingBadge />}</span><small>تهران · نو</small><span className="pindo-shop-item__price"><b>{product.price} تومان</b></span></span></button>)}</div>
    {products.length === 0 && <p className="pindo-shop-empty">آگهی‌ای پیدا نشد.</p>}
    <p className="pindo-shop-caption">عکس‌ها و اطلاعات کالا نمونه‌اند.</p>
  </div></div></PindoScreen>;
}

export function PindoProductScreen({ productIndex = 0, count = 0, onAdd, onCart, onBack, demoPhase, onProductSelect, onQuantityChange, legacy = false, dragScrollOnly = false, onViewAll, basketAnimation = false, showReviews = false, reviewPreview = false, reviewData }) {
  const sharedDrag = useContext(PhoneDragScrollContext);
  const reduceMotion = useReducedMotion();
  const [photo, setPhoto] = useState(0);
  const [actionRipple, setActionRipple] = useState(null);
  const [galleryIndex, setGalleryIndex] = useState(1);
  const [galleryJump, setGalleryJump] = useState(false);
  const galleryWrapping = useRef(false);
  const contentRef = useRef(null);
  const dragRef = useRef(null);
  const pageDragRef = useRef(null);
  const relatedDragRef = useRef(null);
  const reviewDragRef = useRef(null);
  const [dragOffset, setDragOffset] = useState(0);
  const expanded = usePhoneExpanded();
  const product = listingProducts[productIndex] ?? listingProducts[0];
  const photos = product.image === retroCamera ? [retroCameraFront, retroCameraBack, retroCameraSide] : [product.image];
  useEffect(() => { setPhoto(0); setGalleryIndex(1); setGalleryJump(false); galleryWrapping.current = false; }, [productIndex]);
  useEffect(() => { if (!reviewPreview) return; const frame = requestAnimationFrame(() => { const content = contentRef.current; const section = content?.querySelector(".pindo-product-reviews"); if (content && section) content.scrollTop += (section.getBoundingClientRect().top - content.getBoundingClientRect().top) / (content.getBoundingClientRect().width / content.offsetWidth || 1) - 18; }); return () => cancelAnimationFrame(frame); }, [reviewPreview]);
  useEffect(() => { setGalleryIndex(Math.min(photo + 1, photos.length)); }, [photo, photos.length]);
  useEffect(() => {
    if (demoPhase !== 3) return undefined;
    const timers = [window.setTimeout(() => contentRef.current?.scrollTo({ top: 340, behavior: "smooth" }), 2800), window.setTimeout(() => contentRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 3900)];
    if (photos.length > 1) {
      timers.push(window.setTimeout(() => setPhoto(1), 900));
      if (photos.length > 2) timers.push(window.setTimeout(() => setPhoto(2), 1900));
    }
    return () => timers.forEach(window.clearTimeout);
  }, [demoPhase, productIndex, photos.length]);
  return <PindoScreen><ShopHeader title="جزئیات آگهی" count={count} onCart={onCart} onBack={onBack} legacy={legacy} basketAnimation={basketAnimation} /><div className="pindo-product-content" data-drag-scroll-only={dragScrollOnly || undefined} ref={contentRef} data-lenis-prevent onPointerDown={(event) => { if (sharedDrag || (!expanded && !dragScrollOnly) || event.pointerType !== "mouse" || event.button !== 0 || event.target.closest(".pindo-product-photo, .pindo-product-dots, .pindo-product-related__list, .pindo-product-reviews__list, button, input")) return; pageDragRef.current = { y: event.clientY, scrollTop: event.currentTarget.scrollTop, moved: false }; }} onPointerMove={(event) => { const drag = pageDragRef.current; if (!drag) return; const delta = event.clientY - drag.y; if (!drag.moved && Math.abs(delta) < 6) return; drag.moved = true; const container = event.currentTarget; if (!container.hasPointerCapture(event.pointerId)) container.setPointerCapture(event.pointerId); const scale = container.getBoundingClientRect().width / container.offsetWidth || 1; container.scrollTop = drag.scrollTop - delta / scale; event.preventDefault(); }} onPointerUp={() => { pageDragRef.current = null; }} onPointerCancel={() => { pageDragRef.current = null; }}>
    <div className="pindo-product-gallery"><div className="pindo-product-photo" onPointerDown={(event) => { if ((!expanded && !dragScrollOnly && !sharedDrag) || photos.length < 2 || event.button !== 0 || galleryWrapping.current || event.target.closest(".pindo-journey-demo[data-playing]")) return; dragRef.current = { x: event.clientX, y: event.clientY, moved: false }; }} onPointerMove={(event) => { if (!dragRef.current || !(event.buttons & 1)) return; const delta = event.clientX - dragRef.current.x; if (!dragRef.current.moved) { const vertical = Math.abs(event.clientY - dragRef.current.y); if (vertical >= 6 && vertical >= Math.abs(delta)) { dragRef.current = null; return; } if (Math.abs(delta) < 6) return; } dragRef.current.moved = true; const scale = event.currentTarget.getBoundingClientRect().width / event.currentTarget.offsetWidth || 1; setDragOffset(delta / scale); }} onPointerUp={(event) => { const drag = dragRef.current; if (!drag) return; const delta = event.clientX - drag.x; const scale = event.currentTarget.getBoundingClientRect().width / event.currentTarget.offsetWidth || 1; if (drag.moved && Math.abs(delta / scale) > 40) { const next = galleryIndex + (delta < 0 ? 1 : -1); if (reduceMotion && (next === 0 || next === photos.length + 1)) { const target = next === 0 ? photos.length : 1; setGalleryIndex(target); setPhoto(target - 1); } else { if (next === 0 || next === photos.length + 1) galleryWrapping.current = true; setGalleryIndex(next); if (next >= 1 && next <= photos.length) setPhoto(next - 1); } } dragRef.current = null; setDragOffset(0); }} onPointerLeave={() => { dragRef.current = null; setDragOffset(0); }} onPointerCancel={() => { dragRef.current = null; setDragOffset(0); }}><div className="pindo-product-photo__track" data-dragging={dragOffset !== 0 || galleryJump || undefined} style={{ transform: `translateX(calc(${-galleryIndex * 100}% + ${dragOffset}px))` }} onTransitionEnd={(event) => { if (event.target !== event.currentTarget || event.propertyName !== "transform") return; if (galleryIndex === 0 || galleryIndex === photos.length + 1) { const target = galleryIndex === 0 ? photos.length : 1; setGalleryJump(true); setGalleryIndex(target); setPhoto(target - 1); requestAnimationFrame(() => requestAnimationFrame(() => { setGalleryJump(false); galleryWrapping.current = false; })); } }}>{[photos[photos.length - 1], ...photos, photos[0]].map((src, index) => <div key={`${src}-${index}`} className="pindo-product-photo__frame"><img className="pindo-product-photo__art" src={src} alt={index === photo + 1 ? product.title : ""} draggable={false} data-active={(index - 1 + photos.length) % photos.length === (galleryIndex - 1 + photos.length) % photos.length || undefined} /></div>)}</div></div><div className="pindo-product-dots" aria-label="تصاویر کالا">{photos.map((_, n) => <button key={n} type="button" aria-label={`نمای ${n + 1}`} aria-pressed={photo === n} onClick={() => setPhoto(n)} />)}</div></div>
    <div className="pindo-product-copy">
      <span className="pindo-product-tag">تهران · {formatListingAge(product.publishedHoursAgo)}</span><h2>{product.title}</h2><p className="pindo-product-summary">{product.description}</p>
      <strong className="pindo-product-price">{product.price} <small>تومان</small></strong>
      <div className="pindo-product-protection">
        <span className="pindo-product-protection__icon"><SecureListingBadge decorative /></span>
        <div>
          <strong>پرداخت امن</strong>
          <p>مبلغ نزد پیندو می‌ماند و پس از تأیید سلامت کالا به فروشنده پرداخت می‌شود.</p>
        </div>
      </div>
      <div className="pindo-product-seller"><span className="pindo-product-protection__icon"><Storefront size={21} aria-hidden="true" /></span><span><strong>دنیای دیجیتال</strong><small>فروشنده</small></span><CaretLeft size={16}/></div>
      <section className="pindo-product-section pindo-product-specs"><h3>مشخصات کالا</h3><dl><div><dt>وضعیت</dt><dd>نو</dd></div><div><dt>رنگ</dt><dd>{product.color}</dd></div><div><dt>دسته‌بندی</dt><dd>گجت‌های رترو</dd></div><div><dt>اقلام همراه</dt><dd>بند و دفترچه راهنما</dd></div><div><dt>ارسال از</dt><dd>تهران</dd></div></dl></section>
      <section className="pindo-product-section"><h3>توضیحات آگهی</h3><p>{product.description} این محصول با طراحی دوست‌داشتنی و جزئیات رنگارنگ، انتخابی جذاب برای استفاده روزمره یا هدیه دادن است. کالا در وضعیت نو ارائه می‌شود و پیش از ارسال با دقت بسته‌بندی خواهد شد. برای پرسیدن جزئیات بیشتر می‌توانید با فروشنده در ارتباط باشید.</p></section>
      {showReviews && <section className="pindo-product-section pindo-product-reviews"><div className="pindo-product-related__heading"><h3>نظر خریداران</h3><span className="pindo-product-reviews__count">تجربه‌های این کالا</span></div><div className="pindo-product-reviews__list" data-lenis-prevent onPointerDown={(event) => { if (sharedDrag || event.pointerType !== "mouse" || event.button !== 0) return; event.currentTarget.scrollTo({ left: event.currentTarget.scrollLeft, behavior: "instant" }); reviewDragRef.current = { x: event.clientX, left: event.currentTarget.scrollLeft, lastX: event.clientX, lastTime: performance.now(), velocity: 0, moved: false }; event.currentTarget.dataset.dragging = "true"; event.stopPropagation(); }} onPointerMove={(event) => { const drag = reviewDragRef.current; if (!drag) return; const delta = event.clientX - drag.x; if (!drag.moved && Math.abs(delta) < 6) return; drag.moved = true; const list = event.currentTarget; if (!list.hasPointerCapture(event.pointerId)) list.setPointerCapture(event.pointerId); const scale = list.getBoundingClientRect().width / list.offsetWidth || 1; const now = performance.now(); drag.velocity = (event.clientX - drag.lastX) / scale / Math.max(1, now - drag.lastTime); drag.lastX = event.clientX; drag.lastTime = now; list.scrollLeft = drag.left - delta / scale; event.preventDefault(); event.stopPropagation(); }} onPointerUp={(event) => { const drag = reviewDragRef.current; const list = event.currentTarget; delete list.dataset.dragging; if (drag?.moved) { const velocity = performance.now() - drag.lastTime < 100 ? drag.velocity : 0; const distance = Math.max(-180, Math.min(180, -velocity * 150)); if (!reduceMotion && Math.abs(distance) > 4) list.scrollBy({ left: distance, behavior: "smooth" }); } reviewDragRef.current = null; event.stopPropagation(); }} onPointerCancel={(event) => { delete event.currentTarget.dataset.dragging; reviewDragRef.current = null; }}>{[{ name: reviewData?.submitted ? "نظر شما" : "مریم رضایی", text: reviewData?.submitted && reviewData.message ? reviewData.message : "دوربین خوش‌ساخت و دوست‌داشتنیه، ارسال هم با هماهنگی انجام شد.", rating: reviewData?.submitted ? reviewData.rating : 5, avatar: 1, date: reviewData?.submitted ? "امروز" : "۱۲ آبان ۱۴۰۳" }, { name: "امیر کریمی", text: "طراحی و رنگش خیلی قشنگه و بسته‌بندی هم با دقت انجام شده بود.", rating: 4, avatar: 6, date: "۲۸ مهر ۱۴۰۳" }, { name: "سارا محمدی", text: "برای هدیه گرفتم؛ محصول مطابق عکس و توضیحات بود.", rating: 5, avatar: 3, date: "۱۵ مهر ۱۴۰۳" }, { name: "رضا زمانی", text: "دوربین کیفیت خوبی داره و کار کردن باهاش راحته.", rating: 4, avatar: 7, date: "۲ مهر ۱۴۰۳" }, { name: "لیلا امیری", text: "رنگش مثل عکس بود و خیلی خوب بسته‌بندی شده بود.", rating: 5, avatar: 2, date: "۲۴ شهریور ۱۴۰۳" }, { name: "مهدی رضایی", text: "از خریدم راضی‌ام، فقط ارسال کمی بیشتر از انتظارم طول کشید.", rating: 3, avatar: 8, date: "۱۰ شهریور ۱۴۰۳" }, { name: "الهام مرادی", text: "فروشنده پاسخ‌گو بود و سفارش سالم به دستم رسید.", rating: 5, avatar: 4, date: "۲۸ مرداد ۱۴۰۳" }, { name: "علی کریمی", text: "طراحی قشنگی داره و برای هدیه انتخاب خوبیه.", rating: 4, avatar: 5, date: "۱۵ مرداد ۱۴۰۳" }].map((review) => <article className="pindo-product-reviews__card" key={review.name}><div className="pindo-product-reviews__head"><span className="pindo-product-reviews__avatar" style={{ backgroundImage: `url(${reviewPortraits})`, backgroundPosition: `${review.avatar % 5 * 25}% ${review.avatar < 5 ? 0 : 100}%` }} /><div><strong>{review.name}</strong><small>خریدار این کالا</small></div></div><div className="pindo-product-reviews__stars" dir="ltr" aria-label={`${review.rating} از ۵ ستاره`}>{[1,2,3,4,5].map((n) => <Star key={n} size={12} weight={n <= review.rating ? "fill" : "regular"} />)}</div><p>{review.text}</p><time className="pindo-product-reviews__date">{review.date}</time></article>)}</div></section>}
      <section className="pindo-product-section pindo-product-related"><div className="pindo-product-related__heading"><h3>آگهی‌های مشابه</h3><button type="button" className="pindo-product-related__all" onClick={onViewAll || onBack}>مشاهده همه <CaretLeft size={14} weight="bold" /></button></div><div className="pindo-product-related__list" data-lenis-prevent onPointerDown={(event) => { if (sharedDrag || (!expanded && !dragScrollOnly) || event.pointerType !== "mouse" || event.button !== 0) return; relatedDragRef.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false, lastX: event.clientX, lastTime: performance.now(), velocity: 0 }; event.currentTarget.dataset.dragging = "true"; event.stopPropagation(); }} onPointerMove={(event) => { const drag = relatedDragRef.current; if (!drag) return; const delta = event.clientX - drag.x; if (!drag.moved && Math.abs(delta) < 6) return; drag.moved = true; const list = event.currentTarget; if (!list.hasPointerCapture(event.pointerId)) list.setPointerCapture(event.pointerId); const scale = list.getBoundingClientRect().width / list.offsetWidth || 1; const now = performance.now(); const elapsed = Math.max(1, now - drag.lastTime); drag.velocity = (event.clientX - drag.lastX) / scale / elapsed; drag.lastX = event.clientX; drag.lastTime = now; list.scrollLeft = drag.left - delta / scale; event.preventDefault(); event.stopPropagation(); }} onPointerUp={(event) => { const drag = relatedDragRef.current; const list = event.currentTarget; delete list.dataset.dragging; if (drag?.moved) { const velocity = performance.now() - drag.lastTime < 100 ? drag.velocity : 0; const distance = Math.max(-180, Math.min(180, -velocity * 150)); if (!reduceMotion && Math.abs(distance) > 4) list.scrollBy({ left: distance, behavior: "smooth" }); } else relatedDragRef.current = null; event.stopPropagation(); }} onPointerCancel={(event) => { delete event.currentTarget.dataset.dragging; relatedDragRef.current = null; }} onClickCapture={(event) => { if (relatedDragRef.current?.moved) { event.preventDefault(); event.stopPropagation(); relatedDragRef.current = null; } }}>{listingProducts.slice(0, 6).filter((item) => item.image !== product.image).map((item) => <button type="button" className="pindo-product-related__card" key={item.title} onClick={() => { onProductSelect?.(listingProducts.indexOf(item)); contentRef.current?.scrollTo({ top: 0, behavior: "smooth" }); }}><div className="pindo-product-card__artwork" style={pindoCardArtwork(item.image)} aria-hidden="true" /><span><strong>{item.title}</strong><small>تهران · نو</small><b>{item.price} تومان</b></span></button>)}</div></section>
    </div>
  </div><div className="pindo-product-action"><motion.div layout className="pindo-product-action__row" transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 30 }}><motion.button layout type="button" className="pindo-product-action__primary" data-cart-ready={count > 0 && !legacy || undefined} data-demo-pressed={demoPhase === 4 || undefined} onClick={(event) => { const rect = event.currentTarget.getBoundingClientRect(); if (!reduceMotion) setActionRipple({ id: Date.now(), x: event.detail === 0 ? 50 : (event.clientX - rect.left) / rect.width * 100, y: event.detail === 0 ? 50 : (event.clientY - rect.top) / rect.height * 100 }); if (count && !legacy) window.setTimeout(() => onCart?.(), reduceMotion ? 0 : 260); else onAdd?.(); }} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 30 }}><AnimatePresence mode="wait" initial={false}><motion.span key={count ? "cart" : "add"} initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: reduceMotion ? 0 : .16 }}>{count ? (legacy ? "به سبد اضافه شد" : "مشاهده سبد") : "افزودن به سبد خرید"}</motion.span></AnimatePresence>{actionRipple && !reduceMotion && <span key={actionRipple.id} className="pindo-product-action__ripple" aria-hidden="true" style={{ left: `${actionRipple.x}%`, top: `${actionRipple.y}%` }} />}</motion.button><AnimatePresence initial={false}>{count > 0 && !legacy && <motion.div layout className="pindo-product-action__quantity" role="group" aria-label="تعداد کالا" initial={reduceMotion ? false : { width: 0, opacity: 0, scale: .94 }} animate={{ width: 112, opacity: 1, scale: 1 }} exit={{ width: 0, opacity: 0, scale: .94 }} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 330, damping: 28 }}>
        {[{ key: "minus", label: "کاهش تعداد", icon: Minus, change: -1 }, { key: "value" }, { key: "plus", label: "افزایش تعداد", icon: Plus, change: 1 }].map((item, index) => <motion.span key={item.key} className="pindo-product-action__quantity-item" initial={reduceMotion ? false : { opacity: 0, y: 5, scale: .85 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reduceMotion ? 0 : .28, delay: reduceMotion ? 0 : .12 + index * .07, ease: [0.22, 1, 0.36, 1] }}>{item.key === "value" ? <span className="pindo-product-action__quantity-value" aria-live="polite">{count.toLocaleString("fa-IR")}</span> : <RippleButton type="button" className="pindo-product-action__quantity-button" aria-label={item.label} onClick={() => onQuantityChange?.(Math.max(0, Math.min(99, count + item.change)))}><item.icon size={16} weight="bold" />{!reduceMotion && <RippleButtonRipples color="currentColor" />}</RippleButton>}</motion.span>)}
      </motion.div>}</AnimatePresence></motion.div></div></PindoScreen>;
}

export function PindoExampleCartScreen({ productIndex = 0, onBack, onContinue }) {
  const product = listingProducts[productIndex] ?? listingProducts[0];
  return <PindoScreen><ShopHeader title="سبد خرید" onBack={onBack} /><div className="pindo-review-body"><div className="pindo-review-order"><img className="pindo-cart-thumb" src={product.image} alt="" /><div><strong>{product.title}</strong><span>دنیای دیجیتال · تعداد ۱</span></div></div><Card title="جزئیات سفارش"><SummaryRow label="قیمت کالا" value={`${product.price} تومان`} /><SummaryRow label="هزینه ارسال" value="در مرحله بعد مشخص می‌شود" /></Card><div className="pindo-review-help">در مرحلهٔ بعد نشانی و جزئیات ارسال را بررسی می‌کنی.</div><button type="button" className="pindo-review-primary" onClick={onContinue}>ادامه و ثبت نشانی</button></div></PindoScreen>;
}

export function PindoJourneyScreen({ stage, onContinue, productIndex = 0, cue = 0 }) {
  const reduce = useReducedMotion();
  const expanded = usePhoneExpanded();
  const product = listingProducts[productIndex] ?? listingProducts[0];
  if (stage === "address") return <PindoScreen><Header title="نشانی تحویل" /><div className="pindo-stack pindo-story-scroll"><p className="pindo-story-lead">سفارش را کجا تحویل بدهیم؟</p><dl className="pindo-address-fields">{[["استان", "تهران"], ["شهر", "تهران"], ["خیابان و کوچه", "خیابان پیروزی، کوچه نیلوفر"], ["پلاک", "۱۲"], ["واحد", "۲"], ["نام گیرنده", "سارا ک."], ["شماره تماس", "۰۹۱۲ ••• ۷۶۵۴"]].map(([label, value]) => <div className="pindo-address-field" data-wide={label === "خیابان و کوچه" || label === "نام گیرنده" || label === "شماره تماس" || undefined} key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div><div className="pindo-review-body"><button type="button" className="pindo-review-primary" onClick={onContinue}>ذخیره و ادامه</button></div></PindoScreen>;
  if (stage === "checkout") return <PindoScreen><Header title="سبد خرید" /><div className="pindo-stack pindo-story-scroll"><Card title="نشانی تحویل"><p className="text-[12px] leading-6">تهران، خیابان پیروزی، کوچه نیلوفر، پلاک ۱۲</p></Card><Card title="کالا"><div className="pindo-review-order"><img className="pindo-cart-thumb" src={product.image} alt="" /><div><strong>{product.title}</strong><span>دنیای دیجیتال · تعداد ۱</span></div></div></Card>{onDispatchChange && <Card title="زمان‌بندی ارسال"><DispatchScheduleButton slot={dispatchSlots?.courier} onClick={(event) => schedule.open(event, singleDispatch)} /></Card>}<Card title="جزئیات پرداخت"><SummaryRow label="مبلغ کالا" value={`${product.price} تومان`} /><SummaryRow label="مبلغ قابل پرداخت" value={`${product.price} تومان`} strong /></Card></div><div className="pindo-review-body"><button type="button" className="pindo-review-primary" onClick={onContinue}>خرید و پرداخت</button></div></PindoScreen>;
  if (stage === "gateway") return <PindoScreen><Header title="درگاه پرداخت اینترنتی" /><div className="pindo-stack pindo-story-scroll"><Card title="اطلاعات خرید"><SummaryRow label="پذیرنده" value="پیندو" /><SummaryRow label="مبلغ" value={`${product.price} تومان`} strong /></Card><Card title="اطلاعات کارت"><div className="pindo-gateway-fields"><span>شماره کارت <bdi dir="ltr">۶۲۱۹ ···· ···· ۴۵۶۷</bdi></span><span>تاریخ انقضا <bdi dir="ltr">۰۴ / ۰۷</bdi></span><span>کد امنیتی CVV2 ···</span><span>رمز پویا ······</span></div></Card><p className="pindo-story-note">اطلاعات پرداخت به صورت نمونه نمایش داده شده است.</p></div><div className="pindo-review-body"><button type="button" className="pindo-review-primary" onClick={onContinue}>پرداخت</button></div></PindoScreen>;
  return <PindoScreen><Header title="نتیجه پرداخت" /><div className="pindo-journey-success"><span>{reduce || expanded ? <Check size={27} weight="bold" /> : <Lottie animationData={paymentSuccessAnimation} loop={false} style={{ width: 46, height: 46 }} />}</span><strong>پرداخت با موفقیت انجام شد</strong><p>سفارش شما ثبت شد و جزئیات آن در دسترس است.</p><button type="button" className="pindo-journey-success__return" data-demo-pressed={cue === 9 || undefined} onClick={() => window.setTimeout(() => onContinue?.(), reduce ? 0 : 350)}>بازگشت به پیندو</button></div></PindoScreen>;
}

function PindoAddressMap({ active, cue, playing, reduce, interactiveInline = false }) {
  const mapRef = useRef(null);
  const [manualZoom, setManualZoom] = useState(.85);
  const [manualSelection, setManualSelection] = useState(null);
  const mapPointer = useRef(null);
  const expanded = usePhoneExpanded();
  const manual = active && !playing && (expanded || interactiveInline);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !manual || !expanded) return undefined;
    const zoomWithWheel = (event) => {
      event.preventDefault();
      event.stopPropagation();
      setManualZoom((value) => Math.max(.7, Math.min(2.5, value * Math.exp(-event.deltaY * .0015))));
    };
    map.addEventListener("wheel", zoomWithWheel, { passive: false });
    return () => map.removeEventListener("wheel", zoomWithWheel);
  }, [manual, expanded]);
  const animateJourney = active && playing && !reduce;
  const finalView = { x: "14%", y: "-12%", scale: manual ? manualZoom : .85, rotate: 0, filter: "blur(0px)" };
  const startView = { x: "3%", y: "-3%", scale: .55, rotate: 0, filter: "blur(0px)" };
  const view = !active ? startView : !animateJourney || cue >= 2 ? finalView : cue === 1
    ? { x: ["3%", "-3%", "-3%", "-6%", "-6%", "-4%", "14%", "14%", "16%", "14%"], y: ["-3%", "1%", "1%", "4%", "4%", "3%", "-12%", "-12%", "-10%", "-12%"], scale: [.55, .55, .8, .8, .8, .58, .58, .85, .85, .85], rotate: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], filter: ["blur(0px)", "blur(0px)", "blur(.3px)", "blur(0px)", "blur(0px)", "blur(.3px)", "blur(0px)", "blur(.3px)", "blur(0px)", "blur(0px)"] }
    : startView;
  const landed = manual ? Boolean(manualSelection) : !animateJourney || cue >= 2;
  const pinAnimating = animateJourney || Boolean(manualSelection && !reduce);
  const pinPosition = manualSelection ? { left: `${manualSelection.x}%`, top: `${manualSelection.y}%` } : undefined;
  return <div ref={mapRef} className="pindo-address-map" data-manual={manual || undefined} data-lenis-prevent aria-label="نمای نقشه برای انتخاب موقعیت" onPointerDownCapture={(event) => { if (manual && !event.target.closest("button")) mapPointer.current = { x: event.clientX, y: event.clientY }; }} onPointerUpCapture={(event) => { const start = mapPointer.current; mapPointer.current = null; if (!manual || !start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return; const rect = event.currentTarget.getBoundingClientRect(); setManualSelection((previous) => ({ x: (event.clientX - rect.left) / rect.width * 100, y: (event.clientY - rect.top) / rect.height * 100, id: (previous?.id || 0) + 1 })); }}>
    <motion.div className="pindo-address-map__canvas" drag={manual} dragConstraints={{ left: -220, right: 220, top: -300, bottom: 300 }} dragElastic={.08} dragMomentum={false} onDragStart={() => { if (manual) setManualSelection(null); }} onPointerDown={(event) => { if (manual) event.stopPropagation(); }} initial={false} animate={view} transition={reduce || cue === 0 ? { duration: 0 } : cue === 1 ? { duration: 2.45, times: [.22, .31, .40, .49, .55, .65, .77, .87, .94, 1], ease: [0.22, 1, 0.36, 1] } : { duration: .45, ease: [0.22, 1, 0.36, 1] }}><div className="pindo-address-map__art" dangerouslySetInnerHTML={{ __html: addressMapSvg }} /></motion.div>
    {active && (playing || manualSelection) && !reduce && <div className="pindo-address-map__street-wave" aria-hidden="true"><motion.div className="pindo-address-map__canvas" initial={false} animate={view} transition={cue === 1 ? { duration: 2.45, times: [.22, .31, .40, .49, .55, .65, .77, .87, .94, 1], ease: [0.22, 1, 0.36, 1] } : { duration: .45, ease: [0.22, 1, 0.36, 1] }}><div className="pindo-address-map__art pindo-address-map__art--wave" dangerouslySetInnerHTML={{ __html: addressMapSvg }} /></motion.div></div>}
    {active && (playing || manualSelection) && landed && <motion.div key={manualSelection?.id ?? "demo"} className="pindo-address-map__street-focus" style={manualSelection ? { maskImage: `radial-gradient(circle 125px at ${manualSelection.x}% ${manualSelection.y}%, #000 0%, rgba(0,0,0,.7) 35%, transparent 100%)`, WebkitMaskImage: `radial-gradient(circle 125px at ${manualSelection.x}% ${manualSelection.y}%, #000 0%, rgba(0,0,0,.7) 35%, transparent 100%)` } : undefined} aria-hidden="true" initial={reduce ? false : { opacity: 0 }} animate={pinAnimating ? { opacity: [0, .9, .5, .15] } : { opacity: .15 }} transition={reduce ? { duration: 0 } : pinAnimating ? { duration: 1.2, delay: .23, times: [0, .25, .6, 1], ease: "easeOut" } : { duration: .3 }}><motion.div className="pindo-address-map__canvas" initial={false} animate={view} transition={reduce ? { duration: 0 } : { duration: .45, ease: [0.22, 1, 0.36, 1] }}><div className="pindo-address-map__art pindo-address-map__art--focus" dangerouslySetInnerHTML={{ __html: addressMapSvg }} /></motion.div></motion.div>}
    {active && !reduce && <div className="pindo-address-map__shadow-wave" aria-hidden="true" />}
    {active && (playing || manualSelection) && landed && !reduce && <div key={manualSelection?.id ?? "demo"} className="pindo-address-map__pin-street-wave" style={manualSelection ? { maskPosition: `${manualSelection.x}% ${manualSelection.y}%`, WebkitMaskPosition: `${manualSelection.x}% ${manualSelection.y}%` } : undefined} aria-hidden="true"><motion.div className="pindo-address-map__canvas" initial={false} animate={view} transition={{ duration: .45, ease: [0.22, 1, 0.36, 1] }}><div className="pindo-address-map__art pindo-address-map__art--pin-wave" dangerouslySetInnerHTML={{ __html: addressMapSvg }} /></motion.div></div>}
    <div className="pindo-address-map__pin" style={pinPosition} aria-hidden="true">{landed && <>{pinAnimating && <span key={manualSelection?.id ?? "demo"} className="pindo-address-map__splash"><span className="pindo-address-map__pulse" />{[0, 1, 2, 3, 4, 5].map((index) => <i key={index} style={{ "--splash-angle": `${index * 60 - 75}deg` }} />)}</span>}<motion.div key={manualSelection ? `manual-${manualSelection.id}` : animateJourney ? "landing" : "still"} className="pindo-address-map__pin-inner" data-glow={pinAnimating || undefined} initial={pinAnimating ? { opacity: 0, y: -35 } : false} animate={pinAnimating ? { opacity: [0, 1, 1, 1, 1, 1], y: [-35, 0, -9, 0, -3, 0], scaleX: [.86, 1.25, .94, 1.12, .98, 1], scaleY: [1.12, .72, 1.1, .9, 1.03, 1] } : { opacity: 1, y: 0, scaleX: 1, scaleY: 1 }} transition={pinAnimating ? { duration: .76, delay: .12, times: [0, .3, .48, .65, .8, 1], ease: "easeOut" } : { duration: 0 }}><MapPin size={50} weight="fill" /></motion.div></>}</div>
    {manual && <div className="pindo-address-map__zoom" aria-label="کنترل بزرگ‌نمایی نقشه"><button type="button" aria-label="بزرگ‌نمایی نقشه" disabled={manualZoom >= 2.5} onClick={() => setManualZoom((value) => Math.min(2.5, value * 1.2))}><Plus size={18} /></button><button type="button" aria-label="کوچک‌نمایی نقشه" disabled={manualZoom <= .7} onClick={() => setManualZoom((value) => Math.max(.7, value / 1.2))}><Minus size={18} /></button></div>}
    <div className="pindo-address-map__hint">{animateJourney && cue === 1 ? <span className="pindo-map-search" aria-hidden="true"><span className="pindo-map-search__icon">⌕</span><span className="pindo-map-search__query">خیابان پیروزی</span><span className="pindo-map-search__caret" /></span> : "موقعیت دقیق را روی نقشه مشخص کنید"}</div>
  </div>;
}

export function PindoAddressConfirmScreen({ addressChoices, form, setForm, onEditMap, onSave, onBack, active, playing, cue }) {
  const recipientGroup = useId();
  const reduce = useReducedMotion();
  const generatedAddress = addressChoices.filter((value, index) => index === 0 || value !== addressChoices[index - 1]).join("، ") + "، خیابان پیروزی، کوچه نیلوفر";
  useEffect(() => {
    if (!active || !playing || reduce) return undefined;
    const fields = { 2: ["title", "خانه"], 4: ["building", "۱۲"], 6: ["postalCode", "۱۲۳۴۵۶۷۸۹۰"] };
    const target = fields[cue];
    if (!target) return undefined;
    const [field, value] = target;
    let index = 0;
    setForm((current) => ({ ...current, [field]: "" }));
    const timer = window.setInterval(() => {
      index += 1;
      setForm((current) => ({ ...current, [field]: value.slice(0, index) }));
      if (index >= value.length) window.clearInterval(timer);
    }, field === "postalCode" ? 55 : 90);
    return () => window.clearInterval(timer);
  }, [active, playing, reduce, cue, setForm]);
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const demoFocus = active && playing && !reduce ? (cue >= 2 && cue <= 3 ? "title" : cue >= 4 && cue <= 5 ? "building" : cue >= 6 && cue <= 7 ? "postalCode" : null) : null;
  const textInput = (field, placeholder, numeric = false) => <span className="pindo-address-confirm__input-wrap" data-demo-focus={demoFocus === field || undefined}><input data-demo-target={field} inputMode={numeric ? "numeric" : undefined} value={form[field]} onChange={update(field)} placeholder={placeholder} />{demoFocus === field && <span className="pindo-address-confirm__demo-caret" dir="rtl" aria-hidden="true"><span>{form[field]}</span><i /></span>}</span>;
  return <PindoScreen><Header title="تأیید نشانی" onBack={onBack} /><div className="pindo-address-confirm__body" data-lenis-prevent>
    <div className="pindo-address-confirm__map"><div className="pindo-address-confirm__map-art" dangerouslySetInnerHTML={{ __html: addressMapSvg }} /><MapPin className="pindo-address-confirm__map-pin" size={28} weight="fill" /><button type="button" className="pindo-address-confirm__edit" onClick={onEditMap}><PencilSimple size={15} /> ویرایش نقشه</button></div>
    <label className="pindo-address-confirm__field"><span>آدرس پستی</span><textarea rows={2} value={form.address ?? generatedAddress} onChange={update("address")} /></label>
    <label className="pindo-address-confirm__field"><span>عنوان آدرس</span>{textInput("title", "مثلاً خانه")}</label>
    <div className="pindo-address-confirm__row"><label className="pindo-address-confirm__field"><span>پلاک</span>{textInput("building", "پلاک", true)}</label><label className="pindo-address-confirm__field"><span>کد پستی</span>{textInput("postalCode", "کد پستی", true)}</label></div>
    <fieldset className="pindo-address-confirm__recipient"><legend>گیرنده سفارش</legend><label><input type="radio" name={recipientGroup} checked={form.recipient === "self"} onChange={() => setForm((current) => ({ ...current, recipient: "self" }))} /> خودم هستم</label><label><input type="radio" name={recipientGroup} checked={form.recipient === "other"} onChange={() => setForm((current) => ({ ...current, recipient: "other" }))} /> شخص دیگری است</label></fieldset>
    {form.recipient === "other" && <motion.div className="pindo-address-confirm__row" initial={reduce ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : .26, ease: [0.22, 1, 0.36, 1] }}><label className="pindo-address-confirm__field"><span>نام گیرنده</span><input value={form.recipientName} onChange={update("recipientName")} /></label><label className="pindo-address-confirm__field"><span>شماره تماس</span><input inputMode="tel" value={form.recipientPhone} onChange={update("recipientPhone")} /></label></motion.div>}
  </div><div className="pindo-address-confirm__footer"><button type="button" data-demo-target="save" data-demo-pressed={active && playing && cue === 8 || undefined} onClick={onSave}>ثبت آدرس</button></div></PindoScreen>;
}

export function PindoAddressFlowScreen({ stage, onContinue, cue = 0, onTargetPosition, active = false, playing = false, addressChoices = ["تهران", "تهران", "پیروزی"], savedAddress = null, onPay, onBack, interactiveInline = false, dispatchSlots, onDispatchChange }) {
  const sharedDrag = useContext(PhoneDragScrollContext);
  const listRef = useRef(null);
  const targetRef = useRef(null);
  const listDrag = useRef(null);
  const expandedList = usePhoneExpanded();
  const [mapConfirmed, setMapConfirmed] = useState(false);
  const [cartQuantities, setCartQuantities] = useState([1, 1]);
  const schedule = useDispatchSchedule(dispatchSlots, onDispatchChange);
  const checkoutProducts = [
    { title: "کنسول بازی دستی رترو", price: "۲٬۴۵۰٬۰۰۰", image: retroConsole },
    { title: "پخش‌کننده کاست رترو", price: "۲٬۷۰۰٬۰۰۰", image: retroCassette },
  ];
  useEffect(() => {
    if (stage !== "checkout") return;
    if (cue === 2) setCartQuantities((current) => [2, current[1]]);
    if (cue === 4) setCartQuantities((current) => [1, current[1]]);
  }, [stage, cue]);
  const deliveryFee = 85000;
  const subtotal = 2450000 * cartQuantities[0] + 2700000 * cartQuantities[1];
  const cartTotal = (subtotal + deliveryFee).toLocaleString("fa-IR");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const selectionTimer = useRef(null);
  useEffect(() => { setSelectedPlace(null); return () => clearTimeout(selectionTimer.current); }, [stage]);
  const confirmTimer = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => { setMapConfirmed(false); return () => clearTimeout(confirmTimer.current); }, [stage, active]);
  useEffect(() => {
    const list = listRef.current;
    const target = targetRef.current;
    if (!list || !target || ![2, 4, 5].includes(cue)) return;
    const listRect = list.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const scale = listRect.height / Math.max(1, list.clientHeight);
    if (cue === 2 || cue === 4) {
      const targetTop = list.scrollTop + (targetRect.top - listRect.top) / scale;
      const destination = Math.max(0, targetTop - list.clientHeight * .42);
      const end = cue === 2 ? destination * (.42 + Math.random() * .12) : destination;
      if (reduce) { list.scrollTop = end; return; }
      const start = list.scrollTop;
      let frame = 0;
      let started;
      const move = (time) => {
        started ??= time;
        const progress = Math.min(1, (time - started) / 350);
        const eased = 1 - Math.pow(1 - progress, 3);
        list.scrollTop = start + (end - start) * eased;
        if (progress < 1) frame = requestAnimationFrame(move);
      };
      frame = requestAnimationFrame(move);
      return () => cancelAnimationFrame(frame);
    } else {
      const parentRect = list.closest(".pindo-journey-demo")?.getBoundingClientRect();
      if (parentRect) onTargetPosition?.({ left: `${((targetRect.left + targetRect.width * .76 - parentRect.left) / parentRect.width) * 100}%`, top: `${((targetRect.top + targetRect.height / 2 - parentRect.top) / parentRect.height) * 100}%` });
    }
  }, [stage, cue, reduce]);
  const startListDrag = (event) => {
    if (sharedDrag) return;
    if ((!expandedList && !interactiveInline) || event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("input")) return;
    listDrag.current = { startY: event.clientY, scrollTop: event.currentTarget.scrollTop, moved: false };
  };
  const moveListDrag = (event) => {
    const drag = listDrag.current;
    if (!drag || (!expandedList && !interactiveInline)) return;
    const delta = event.clientY - drag.startY;
    if (!drag.moved && Math.abs(delta) < 6) return;
    drag.moved = true;
    const list = event.currentTarget;
    if (!list.hasPointerCapture(event.pointerId)) list.setPointerCapture(event.pointerId);
    const scale = list.getBoundingClientRect().width / list.offsetWidth || 1;
    list.scrollTop = drag.scrollTop - delta / scale;
    event.preventDefault();
  };
  const endListDrag = () => { if (listDrag.current && !listDrag.current.moved) listDrag.current = null; };
  const preventDragClick = (event) => { if (listDrag.current?.moved) { event.preventDefault(); event.stopPropagation(); listDrag.current = null; } };
  if (stage === "checkout") return <PindoScreen {...schedule.screenProps}><Header title="سبد خرید" onBack={onBack} /><div className="pindo-stack pindo-story-scroll"><Card title="نشانی تحویل"><div className="pindo-address-flow__selected"><span className="pindo-address-flow__selected-icon"><MapPin size={19} /></span><span className="pindo-address-flow__selected-copy"><strong>{savedAddress?.title || "خانه"}</strong><span>{savedAddress ? `${savedAddress.address}${savedAddress.building ? `، پلاک ${savedAddress.building}` : ""}` : "تهران، خیابان پیروزی، کوچه نیلوفر، پلاک ۱۲"}</span></span></div><button type="button" className="pindo-address-flow__add" data-demo-pressed={cue === 6 && !onPay || undefined} onClick={onContinue}><Plus size={17} /> افزودن نشانی جدید</button></Card><Card title="کالا"><div className="pindo-checkout-products">{checkoutProducts.map((product, index) => <ItemRow key={product.title} name={product.title} price={product.price} image={product.image} interactiveQuantity demoAction={index === 0 ? cue === 2 ? "increase" : cue === 4 ? "decrease" : undefined : undefined} quantity={cartQuantities[index]} onQuantityChange={(value) => setCartQuantities((current) => current.map((count, itemIndex) => itemIndex === index ? value : count))} />)}</div></Card><Card title="جزئیات پرداخت"><SummaryRow label="مبلغ کالاها" value={`${subtotal.toLocaleString("fa-IR")} تومان`} /><SummaryRow label="روش ارسال" value="پیک" /><SummaryRow label="هزینه پیک" value={`${deliveryFee.toLocaleString("fa-IR")} تومان`} /><div className="pindo-checkout-total"><SummaryRow label="مبلغ نهایی" value={`${cartTotal} تومان`} strong /></div></Card></div><PayBar total={cartTotal} label="ادامه خرید" onPress={onPay && (() => onPay(subtotal + deliveryFee))} /></PindoScreen>;
  if (stage === "map") return <PindoScreen mapOverlay><PindoAddressMap active={active} cue={cue} playing={playing} reduce={reduce} interactiveInline={interactiveInline} /><div className="pindo-address-map__header"><Header title="انتخاب موقعیت روی نقشه" onBack={onBack} /></div><div className="pindo-address-flow__footer"><AnimatePresence>{!mapConfirmed && cue !== 5 && (cue >= 3 || active && (!playing || reduce)) && <motion.div className="pindo-address-map__result" initial={reduce || !playing ? false : { opacity: 0, y: 14, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: .98, transition: { duration: reduce ? 0 : .3, ease: "easeInOut" } }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 310, damping: 22 }}><span className="pindo-address-map__result-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5103 10.7105a2.50005 2.50005 0 1 1-5.0001 0 2.50005 2.50005 0 0 1 5.0001 0Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M11.9995 21C9.10148 21 4.5 15.9587 4.5 10.5986 4.5 6.40246 7.8571 3 11.9995 3c4.1424 0 7.5005 3.40246 7.5005 7.5986C19.5 15.9587 14.8985 21 11.9995 21Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span><span className="pindo-address-map__result-copy"><strong>موقعیت انتخاب‌شده</strong><span>{addressChoices.filter((value, index) => index === 0 || value !== addressChoices[index - 1]).join("، ")}</span></span></motion.div>}</AnimatePresence><button type="button" data-demo-pressed={active && playing && cue === 5 || undefined} onClick={() => { setMapConfirmed(true); confirmTimer.current = window.setTimeout(onContinue, reduce ? 0 : 320); }}><span className="pindo-address-flow__confirm-label">تأیید موقعیت</span></button></div></PindoScreen>;
  const config = {
    province: { title: "انتخاب استان", description: "استان خود را انتخاب کنید", target: "تهران", items: ["البرز", "اصفهان", "فارس", "خراسان رضوی", "گیلان", "مازندران", "آذربایجان شرقی", "کرمان", "خوزستان", "قم", "تهران", "مرکزی", "همدان", "قزوین", "یزد", "کردستان", "اردبیل", "زنجان", "بوشهر", "سمنان", "گلستان", "هرمزگان", "لرستان", "کرمانشاه", "ایلام", "چهارمحال و بختیاری", "کهگیلویه و بویراحمد", "آذربایجان غربی", "سیستان و بلوچستان", "خراسان شمالی", "خراسان جنوبی"] },
    city: { title: "انتخاب شهر", description: "شهر خود را در استان تهران انتخاب کنید", target: "تهران", items: ["اسلامشهر", "شهریار", "ملارد", "قدس", "بهارستان", "رباط کریم", "قرچک", "پاکدشت", "ورامین", "تهران", "ری", "پردیس", "دماوند", "فیروزکوه", "شمیرانات", "پیشوا"] },
    neighborhood: { title: "انتخاب محله", description: "محله خود را در شهر تهران انتخاب کنید", target: "پیروزی", items: ["تهرانپارس", "نارمک", "ونک", "صادقیه", "یوسف‌آباد", "نیروی هوایی", "تهران‌نو", "حکیمیه", "میدان خراسان", "پیروزی", "افسریه", "مجیدیه", "جنت‌آباد", "ستارخان", "پونک"] },
  }[stage];
  if (stage === "city" && addressChoices[0] !== "تهران") { config.description = `شهر خود را در استان ${addressChoices[0]} انتخاب کنید`; config.items = [addressChoices[0]]; }
  if (stage === "neighborhood" && (addressChoices[0] !== "تهران" || addressChoices[1] !== "تهران")) { config.description = `محله خود را در شهر ${addressChoices[1]} انتخاب کنید`; config.items = ["مرکز شهر"]; }
  return <PindoScreen listOverlay><div className="pindo-address-flow__header"><Header title={config.title} emphasizeTitle onBack={onBack} /></div><div className="pindo-address-flow__list" ref={listRef} data-lenis-prevent data-drag-scroll={expandedList || undefined} onPointerDown={startListDrag} onPointerMove={moveListDrag} onPointerUp={endListDrag} onPointerCancel={() => { listDrag.current = null; }} onClickCapture={preventDragClick}>{config.items.map((item, index) => <motion.button key={item} ref={item === config.target ? targetRef : undefined} type="button" className="pindo-address-flow__option" data-selected={item === selectedPlace || item === config.target && cue === 6 || undefined} onClick={() => { if (selectedPlace !== null) return; setSelectedPlace(item); selectionTimer.current = window.setTimeout(() => onContinue?.(item), reduce ? 0 : 360); }}
    initial={reduce ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -5 }} transition={{ duration: reduce ? 0 : .3, delay: reduce ? 0 : .18 + index * .035, ease: [0.22, 1, 0.36, 1] }}><span>{item}</span><CaretLeft size={16} />{(item === selectedPlace || item === config.target && cue === 6) && <span className="pindo-address-flow__ripple" aria-hidden="true" />}</motion.button>)}</div></PindoScreen>;
}

const reviewOutcomes = ["دریافت کردم", "به دستم نرسید", "مرجوع کردم"];

export function ReviewOutcomeScreen() {
  const [outcome, setOutcome] = useState(reviewOutcomes[1]);
  return <PindoScreen><Header title="ثبت تجربه خرید" /><div className="pindo-review-body">
    <div className="pindo-review-order"><img className="pindo-checkout-product-image" src={powerStrip} alt="" /><div><strong>چندراهی برق</strong><span>فروشنده: دنیای الکترونیک</span></div></div>
    <h2>سفارشت به دستت رسید؟</h2><p>وضعیت سفارش رو انتخاب کن تا تجربه‌ات رو دقیق‌تر ثبت کنیم.</p>
    <div className="pindo-review-options">{reviewOutcomes.map((item) => <button type="button" key={item} aria-pressed={outcome === item} onClick={() => setOutcome(item)}><span>{item}</span><span className="pindo-review-radio" /></button>)}</div>
    <div className="pindo-review-help">اگر سفارشت نرسیده یا نیاز به پیگیری داری، از صفحه سفارش با پشتیبانی در ارتباط باش.</div>
    <button className="pindo-review-primary" type="button">ادامه</button>
  </div></PindoScreen>;
}

export function WriteSellerReviewScreen() {
  const [rating, setRating] = useState(4);
  const [submitted, setSubmitted] = useState(false);
  return <PindoScreen><Header title="ثبت تجربه خرید" /><div className="pindo-review-body">
    {submitted ? <div className="pindo-review-success" role="status"><Check size={30} /> <h2>تجربه‌ات ثبت شد</h2><p>ممنون که به خریداران دیگر کمک می‌کنی.</p><button className="pindo-review-primary" type="button" onClick={() => setSubmitted(false)}>ویرایش نظر</button></div> : <>
      <div className="pindo-review-order"><span className="pindo-review-avatar"><Storefront size={22} /></span><div><strong>دنیای الکترونیک</strong><span>تجربه خرید از این فروشنده</span></div></div>
      <h2>تجربه‌ات چطور بود؟</h2><p>به تجربه‌ات از این فروشنده امتیاز بده.</p>
      <div className="pindo-review-stars" role="group" aria-label="امتیاز فروشنده">{[1,2,3,4,5].map((n) => <button type="button" key={n} aria-label={`${n} از ۵`} aria-pressed={rating === n} onClick={() => setRating(n)}><Star size={30} weight={n <= rating ? "fill" : "regular"} /></button>)}</div>
      <label className="pindo-review-label" htmlFor="pindo-review-text">درباره تجربه‌ات بنویس <span>اختیاری</span></label>
      <textarea id="pindo-review-text" placeholder="از ارسال، ارتباط با فروشنده یا وضعیت سفارش بگو..." />
      <p className="pindo-review-note">نظرت با وضعیت سفارش به خریداران دیگر نشان داده می‌شود.</p>
      <button className="pindo-review-primary" type="button" onClick={() => setSubmitted(true)}>ثبت تجربه</button>
    </>}
  </div></PindoScreen>;
}

export function SellerReviewsScreen() {
  const [filter, setFilter] = useState("همه");
  const reviews = [
    { name: "مریم ر.", outcome: "دریافت کردم", rating: 5, text: "سفارش به‌موقع رسید و فروشنده پاسخ‌گو بود." },
    { name: "امیر ک.", outcome: "مرجوع کردم", rating: 3, text: "کالا با توضیحات فرق داشت؛ مرجوعی با پیگیری انجام شد." },
    { name: "سارا م.", outcome: "به دستم نرسید", rating: 2, text: "سفارش به دستم نرسید و موضوع را با پشتیبانی پیگیری کردم." },
  ];
  return <PindoScreen><Header title="نظر خریداران" /><div className="pindo-review-body pindo-review-list">
    <div className="pindo-review-summary"><div><strong>دنیای الکترونیک</strong><span>تجربه خریداران این فروشنده</span></div><b>۴٫۲ <Star size={18} weight="fill" /></b></div>
    <div className="pindo-review-filters" aria-label="فیلتر وضعیت سفارش">{["همه", ...reviewOutcomes].map((item) => <button type="button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
    <p className="pindo-review-list-title">تجربه‌های خریداران <span>· نمونه</span></p>
    {reviews.filter((review) => filter === "همه" || review.outcome === filter).map((review) => <article className="pindo-review-entry" key={review.name}><div><strong>{review.name}</strong><span className="pindo-review-rating">{review.rating} <Star size={14} weight="fill" /></span></div><span className="pindo-review-status">{review.outcome}</span><p>{review.text}</p></article>)}
  </div></PindoScreen>;
}

/**
 * Checkout. "before": items and a single total, nothing about shipping.
 * "after": address, seller, and a summary itemising shipping time and cost —
 * the new rows appear together in the reconstructed preview.
 */
export function CheckoutScreen({ variant = "after" }) {
  const after = variant === "after";
  return (
    <PindoScreen>
      <Header title="سبد خرید" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="pindo-stack">
          {after ? (
            <Card title="نشانی تحویل">
              <div className="flex items-start gap-3">
                <MapPin size={18} weight="fill" color={PINDO.ink} className="mt-0.5 shrink-0" />
                <p className="flex-1 text-[12.5px] leading-[1.55]" style={{ color: PINDO.muted }}>
                  تهران، خیابان پیروزی، کوچهٔ نیلوفر، پلاک ۱۲، واحد ۲
                </p>
                <span className="flex h-8 w-8 items-center justify-center rounded-full" style={{ background: PINDO.bg }}>
                  <PencilSimple size={14} color={PINDO.ink} />
                </span>
              </div>
              <div className="mt-3 flex items-center gap-4 border-t pt-3 text-[12.5px]" style={{ borderColor: PINDO.line, color: PINDO.ink }}>
                <span className="flex items-center gap-1.5"><User size={15} /> سارا ک.</span>
                <span className="flex items-center gap-1.5"><Phone size={15} /> <bdi dir="ltr">۰۹۱۲ ••• ۷۶۵۴</bdi></span>
              </div>
            </Card>
          ) : (
            <Card>
              <div className="flex items-center justify-between text-[14px] font-semibold" style={{ color: PINDO.ink }}>
                نشانی تحویل
                <CaretLeft size={14} weight="bold" color={PINDO.muted} />
              </div>
            </Card>
          )}
          {after ? (
            <Card title="فروشنده">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full" style={{ background: PINDO.bg }}>
                  <Storefront size={19} color={PINDO.ink} />
                </span>
                <span className="flex-1">
                  <span className="flex items-center gap-1 text-[13.5px] font-semibold" style={{ color: PINDO.ink }}>
                    دنیای الکترونیک <SealCheck size={15} weight="fill" color="var(--pindo-verified)" />
                  </span>
                  <span className="mt-0.5 block text-[12px]" style={{ color: PINDO.muted }}>تهران، سهروردی</span>
                </span>
                <CaretLeft size={14} weight="bold" color={PINDO.muted} />
              </div>
            </Card>
          ) : null}
          <Card title="کالاها">
            <ItemRow image={powerStrip} name="چندراهی برق" price="۲۵۰٬۰۰۰" />
          </Card>
          <Card title="جزئیات پرداخت">
            {after ? (
              <>
                <SummaryRow label="جمع قیمت کالاها" value="۲۵۰٬۰۰۰ تومان" />
                <SummaryRow label="روش ارسال" value="پیک" />
                <SummaryRow label="زمان تخمینی تحویل" value="تا یک روز کاری" />
                <SummaryRow label="هزینهٔ ارسال" value="۵۰٬۰۰۰ تومان" />
                <SummaryRow label="مبلغ نهایی" value="۳۰۰٬۰۰۰ تومان" strong />
              </>
            ) : (
              <SummaryRow label="مبلغ نهایی" value="۳۰۰٬۰۰۰ تومان" strong />
            )}
          </Card>
        </div>
      </div>
      <PayBar total={after ? "۳۰۰٬۰۰۰" : "۲۵۰٬۰۰۰"} />
    </PindoScreen>
  );
}

export function DeliveryAddressScreen() {
  const fields = [
    { label: "استان", value: "تهران" },
    { label: "شهر", value: "تهران" },
    { label: "خیابان و کوچه", value: "خیابان پیروزی، کوچهٔ نیلوفر", wide: true },
    { label: "پلاک", value: "۱۲" },
    { label: "واحد", value: "۲" },
    { label: "نام گیرنده", value: "سارا ک.", wide: true },
    { label: "شماره تماس", value: <bdi dir="ltr">۰۹۱۲ ••• ۷۶۵۴</bdi>, wide: true },
  ];
  return (
    <PindoScreen>
      <Header title="نشانی تحویل" />
      <div className="pindo-stack pindo-story-scroll">
        <p className="pindo-story-lead">سفارش را کجا تحویل بدهیم؟</p>
        <p className="pindo-story-note">با انتخاب شهر، زمان و هزینهٔ ارسال مشخص می‌شود.</p>
        <dl className="pindo-address-fields">
          {fields.map(({ label, value, wide }) => (
            <div className="pindo-address-field" data-wide={wide || undefined} key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <PayBar total={null} label="ذخیره و ادامه" />
    </PindoScreen>
  );
}

export function LegacyPurchaseSmsScreen() {
  return (
    <PindoScreen>
      <Header title="پیام‌ها" />
      <div className="pindo-stack">
        <div className="grid justify-items-center gap-2 py-4 text-[var(--pindo-ink)]">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--pindo-thumb)]">
            <ChatCircleText size={23} aria-hidden="true" />
          </span>
          <span className="text-[15px] font-semibold">پیندو</span>
        </div>
        <p className="text-center text-[12px] text-[var(--pindo-muted)]">امروز، ساعت ۹:۴۱</p>
        <p className="w-fit rounded-2xl rounded-ss-sm bg-[var(--pindo-thumb)] px-4 py-3 text-[15px] leading-relaxed text-[var(--pindo-ink)]">
          خرید شما در پیندو با موفقیت انجام شد.
        </p>
      </div>
    </PindoScreen>
  );
}

export function LegacyPaidOrderScreen() {
  return (
    <PindoScreen>
      <Header title="جزئیات سفارش" />
      <div className="pindo-stack">
        <OrderItem />
        <Card title="جزئیات پرداخت">
          <SummaryRow label="وضعیت پرداخت" value="پرداخت شد" strong />
          <SummaryRow label="مبلغ پرداختی" value="۲۵۰٬۰۰۰ تومان" />
        </Card>
      </div>
    </PindoScreen>
  );
}

export function LegacyPurchaseRatingScreen() {
  return (
    <PindoScreen>
      <Header title="امتیاز به خرید" />
      <div className="pindo-stack">
        <OrderItem />
        <div className="pindo-card p-5 text-center text-[var(--pindo-ink)]">
          <p className="text-[17px] font-semibold">از خریدتان چقدر راضی بودید؟</p>
          <div className="mt-4 flex justify-center gap-3 text-[var(--pindo-gold-ink)]" role="img" aria-label="امتیاز از یک تا پنج ستاره، هنوز انتخاب نشده">
            {[1, 2, 3, 4, 5].map((rating) => <Star key={rating} size={27} aria-hidden="true" />)}
          </div>
        </div>
      </div>
      <PayBar total={null} label="ثبت امتیاز" />
    </PindoScreen>
  );
}

const orderUpdates = {
  seller: {
    title: "به فروشنده",
    messages: [
      { channel: "push", title: "سفارش جدید دارید", body: "خریدار هزینهٔ سفارش را پرداخت کرد. لطفاً تا ۲۴ ساعت آینده روش ارسال را در پیندو ثبت کنید.", action: "جزئیات سفارش" },
      { channel: "sms", title: "یادآوری ثبت ارسال", body: "ارسال سفارش ۴۸۲۱۳ هنوز ثبت نشده است. اگر مشکلی برای ارسال دارید، از صفحهٔ سفارش به پشتیبانی خبر دهید." },
    ],
  },
  buyer: {
    title: "به خریدار",
    messages: [
      { channel: "push", title: "سفارش در مسیر است", body: "فروشنده سفارش ۴۸۲۱۳ را به پیک تحویل داد. زمان تخمینی تحویل: تا یک روز کاری.", action: "پیگیری سفارش" },
      { channel: "sms", title: "زمان تخمینی تحویل گذشته است", body: "آیا سفارش ۴۸۲۱۳ را دریافت کرده‌اید؟ وضعیت را در پیندو ثبت کنید تا اگر نرسیده، پیگیری کنیم." },
    ],
  },
};

export function OrderNotificationsScreen({ audience }) {
  const { title, messages } = orderUpdates[audience];
  return (
    <PindoScreen>
      <Header title="پیام‌های سفارش" step={title} />
      <div className="pindo-stack pindo-story-scroll">
        <OrderItem />
        {messages.map(({ channel, title: subject, body, action }) => {
          const Icon = channel === "push" ? Bell : ChatCircleText;
          return (
            <article key={channel} className="pindo-card pindo-notification">
              <p className="pindo-notification__channel"><Icon size={16} aria-hidden="true" />{channel === "push" ? "اعلان پیندو" : "پیامک"}</p>
              <h3>{subject}</h3>
              <p className="pindo-story-note">{body}</p>
              {action && <span className="pindo-notification__action">{action}<CaretLeft size={13} aria-hidden="true" /></span>}
            </article>
          );
        })}
      </div>
    </PindoScreen>
  );
}

/* After payment: shipping and delivery. */

function Choice({ icon: Icon, title, note, active }) {
  return (
    <div
      className="pindo-card flex items-center gap-3 px-3 py-3"
      style={{ borderColor: active ? "var(--pindo-selection)" : PINDO.line }}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-[11px]" style={{ background: active ? PINDO.yellow : PINDO.bg }}>
        <Icon size={19} color={active ? "#141414" : PINDO.ink} weight={active ? "fill" : "regular"} />
      </span>
      <span className="flex-1">
        <span className="block text-[14px] font-semibold" style={{ color: PINDO.ink }}>{title}</span>
        <span className="mt-0.5 block text-[12px]" style={{ color: PINDO.muted }}>{note}</span>
      </span>
      <span
        className="flex h-5 w-5 items-center justify-center rounded-full border-[1.5px]"
        style={{ borderColor: active ? PINDO.ink : "var(--pindo-outline)", background: active ? PINDO.ink : "transparent" }}
      >
        {active ? <Check size={11} weight="bold" color="var(--pindo-surface)" /> : null}
      </span>
    </div>
  );
}

function OrderItem() {
  return (
    <div className="pindo-card flex items-center gap-3 p-3">
      <img className="pindo-checkout-product-image" src={powerStrip} alt="" />
      <span className="flex-1">
        <span className="block text-[13.5px] font-semibold" style={{ color: PINDO.ink }}>چندراهی برق</span>
        <span className="mt-0.5 block text-[12px]" style={{ color: PINDO.muted }}>سفارش ۴۸۲۱۳ · ۲۵۰٬۰۰۰ تومان</span>
      </span>
    </div>
  );
}

export function SellerShipScreen() {
  return (
    <PindoScreen>
      <Header title="ثبت ارسال سفارش" step="فروشنده" />
      <div className="pindo-stack pindo-story-scroll">
        <OrderItem />
        <Card title="نشانی تحویل">
          <p className="pindo-story-note">تهران، خیابان پیروزی، کوچهٔ نیلوفر، پلاک ۱۲، واحد ۲</p>
          <p className="mt-1 text-[13px] text-[var(--pindo-ink)]">سارا ک. · <bdi dir="ltr">۰۹۱۲ ••• ۷۶۵۴</bdi></p>
        </Card>
        <p className="px-1 text-[12px] font-medium" style={{ color: PINDO.muted }}>روش ارسال</p>
        <div className="grid gap-2">
          <Choice icon={Truck} title="پیک" note="تحویل در کمتر از یک روز" active />
          <Choice icon={Package} title="پست" note="تحویل طی ۳ تا ۵ روز" />
        </div>
        <div className="flex items-center gap-2.5 rounded-[12px] p-3 text-[12px] leading-[1.5]" style={{ background: "var(--pindo-gold-tint)", color: "var(--pindo-gold-ink)" }}>
          <Lightbulb size={17} weight="fill" className="shrink-0" />
          خریدار هزینهٔ ارسال را هنگام خرید پرداخت کرده است.
        </div>
      </div>
      <PayBar total={null} label="تأیید ارسال" />
    </PindoScreen>
  );
}

function TimelineStep({ title, note, state }) {
  const done = state === "done";
  const now = state === "now";
  return (
    <div className="relative flex gap-3 pb-5 last:pb-0">
      <span
        className="relative z-[1] mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
        style={{ background: done ? PINDO.ink : now ? PINDO.yellow : "var(--pindo-line)" }}
      >
        {done ? <Check size={12} weight="bold" color="var(--pindo-surface)" /> : null}
        {now ? <Truck size={13} weight="fill" color="#141414" /> : null}
      </span>
      <span>
        <span className="block text-[14px] font-semibold" style={{ color: state ? PINDO.ink : "var(--pindo-muted)" }}>{title}</span>
        <span className="mt-0.5 block text-[12px]" style={{ color: state ? PINDO.muted : "var(--pindo-muted)" }}>{note}</span>
      </span>
    </div>
  );
}

export function InTransitScreen() {
  return (
    <PindoScreen>
      <Header title="پیگیری سفارش" step="خریدار" />
      <div className="pindo-stack">
        <OrderItem />
        <div className="pindo-card p-3">
          <div className="mb-4 flex items-center justify-between">
            <span className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold" style={{ background: "var(--pindo-gold-tint)", color: "var(--pindo-gold-ink)" }}>در حال ارسال</span>
            <span className="flex items-center gap-1 text-[12px] font-medium" style={{ color: PINDO.muted }}>
              <Clock size={14} /> تحویل تا یک روز دیگر
            </span>
          </div>
          <div className="relative">
            <span className="absolute bottom-3 start-[11px] top-3 w-[2px] bg-[var(--pindo-line)]" />
            <TimelineStep title="پرداخت شد" note="مبلغ نزد پیندو محفوظ است" state="done" />
            <TimelineStep title="تحویل پیک شد" note="امروز، ساعت ۱۱:۲۰" state="done" />
            <TimelineStep title="در مسیر تحویل" note="زمان تحویل تخمینی: تا یک روز دیگر" state="now" />
            <TimelineStep title="تحویل به خریدار" note="پس از تأیید سلامت کالا، مبلغ به فروشنده پرداخت می‌شود" />
          </div>
        </div>
        <div className="pindo-card flex items-center gap-2.5 p-3 text-[12px]" style={{ color: PINDO.muted }}>
          <ShieldCheck size={18} weight="fill" color="var(--pindo-success)" className="shrink-0" />
          مبلغ تا زمان تأیید سلامت کالا نزد پیندو می‌ماند.
        </div>
      </div>
    </PindoScreen>
  );
}

export function ReceivedPromptScreen() {
  return (
    <PindoScreen>
      <Header title="پیگیری سفارش" step="خریدار" />
      <div className="pindo-stack opacity-40">
        <OrderItem />
      </div>
      <div className="absolute inset-0 bg-black/30" />
      <div
        className="absolute inset-x-0 bottom-0 rounded-t-[20px] border-t border-[var(--pindo-line)] bg-[var(--pindo-surface)] p-4"
      >
        <span className="mx-auto mb-5 block h-1 w-10 rounded-full bg-[var(--pindo-outline)]" />
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full" style={{ background: "var(--pindo-gold-tint)" }}>
          <Package size={28} weight="fill" color="var(--pindo-gold-ink)" />
        </span>
        <p className="text-center text-[18px] font-semibold" style={{ color: PINDO.ink }}>سفارشتان به دستتان رسید؟</p>
        <p className="mt-2 text-center text-[13px] leading-[1.55]" style={{ color: PINDO.muted }}>
          زمان تحویل گذشته است. اگر هنوز سفارش را تحویل نگرفته‌اید، به ما خبر دهید تا پیگیری کنیم.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <span className="flex h-[50px] items-center justify-center rounded-[10px] text-[15px] font-semibold" style={{ background: PINDO.yellow, color: "#141414" }}>
            بله، تحویل گرفتم
          </span>
          <span className="flex h-[50px] items-center justify-center rounded-[10px] border-[1.5px] text-[15px] font-semibold" style={{ borderColor: PINDO.line, color: PINDO.ink }}>
            هنوز به دستم نرسیده
          </span>
        </div>
      </div>
    </PindoScreen>
  );
}

/* Delivery confirmation and returns. */

export function ConditionScreen() {
  return (
    <PindoScreen>
      <Header title="بررسی کالای دریافتی" />
      <div className="pindo-stack">
        <OrderItem />
        <div className="pindo-card p-4">
          <p className="text-[20px] font-semibold leading-snug" style={{ color: PINDO.ink }}>
            کالا با توضیحات آگهی مطابقت دارد؟
          </p>
          <p className="mt-2 text-[13px] leading-[1.55]" style={{ color: PINDO.muted }}>
            اگر همه‌چیز درست است، خرید را تأیید کنید. اگر مشکلی هست، آن را به ما اطلاع دهید.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <span className="flex h-[50px] items-center justify-center gap-2 rounded-[10px] text-[15px] font-semibold" style={{ background: PINDO.yellow, color: "#141414" }}>
              <Check size={17} weight="bold" /> تأیید و تکمیل خرید
            </span>
            <span className="flex h-[50px] items-center justify-center rounded-[10px] border-[1.5px] text-[15px] font-semibold" style={{ borderColor: PINDO.line, color: PINDO.ink }}>
              گزارش مشکل
            </span>
          </div>
        </div>
      </div>
    </PindoScreen>
  );
}

export function ReturnRequestScreen() {
  const reasons = ["با توضیحات آگهی مطابقت ندارد", "آسیب‌دیده یا ناقص است", "دلیل دیگر"];
  return (
    <PindoScreen>
      <Header title="درخواست مرجوعی" />
      <div className="pindo-stack">
        <p className="px-1 text-[17px] font-semibold" style={{ color: PINDO.ink }}>چرا می‌خواهید کالا را مرجوع کنید؟</p>
        <div className="grid gap-2">
          {reasons.map((reason, i) => (
            <div
              key={reason}
              className="pindo-card flex items-center gap-3 p-3 text-[14px] font-medium"
              style={{ borderColor: i === 0 ? "var(--pindo-selection)" : PINDO.line, color: PINDO.ink }}
            >
              <span
                className="h-5 w-5 rounded-full border-[1.5px]"
                style={i === 0 ? { borderColor: PINDO.ink, borderWidth: 6 } : { borderColor: "var(--pindo-outline)" }}
              />
              {reason}
            </div>
          ))}
          <div className="pindo-card p-3">
            <p className="text-[12px] font-medium" style={{ color: PINDO.muted }}>توضیحات شما</p>
            <p className="mt-1 text-[13.5px] leading-[1.5]" style={{ color: PINDO.ink }}>
              توی آگهی نوشته بود سه خروجی داره، ولی این مدل فقط دو تا داره.
            </p>
          </div>
          <div className="flex items-center gap-2.5 rounded-[12px] p-3 text-[12px] leading-[1.5]" style={{ background: "var(--pindo-gold-tint)", color: "var(--pindo-gold-ink)" }}>
            <ShieldCheck size={17} weight="fill" className="shrink-0" />
            تا پایان بررسی پشتیبانی، مبلغ سفارش نزد پیندو می‌ماند.
          </div>
        </div>
      </div>
      <PayBar total={null} label="ثبت درخواست" />
    </PindoScreen>
  );
}

/** Illustrative cart grouped by seller and shipment. */
export function PindoShipmentCartScreen({ onBack, onAddress, onPay, savedAddress, dispatchSlots, onDispatchChange }) {
  const sharedDrag = useContext(PhoneDragScrollContext);
  const drag = useRef(null);
  const [quantities, setQuantities] = useState([1, 1]);
  const schedule = useDispatchSchedule(dispatchSlots, onDispatchChange);
  const shipments = [
    { id: "courier", seller: "دنیای دیجیتال", origin: "تهران", method: "پیک", estimate: "تا ۴۸ ساعت", detail: "ارسال با هماهنگی خریدار", name: "کنسول بازی دستی رترو", price: "۲٬۴۵۰٬۰۰۰", amount: 2450000, image: retroConsole },
    { id: "post", firstDay: 2, seller: "رترو استور", origin: "اصفهان", method: "پست", estimate: "۲ تا ۷ روز کاری", detail: "ارسال با هماهنگی خریدار", name: "پخش‌کننده کاست رترو", price: "۲٬۷۰۰٬۰۰۰", amount: 2700000, image: retroCassette },
  ];
  const subtotal = shipments.reduce((sum, item, index) => sum + item.amount * quantities[index], 0);
  return <PindoScreen {...schedule.screenProps}><Header title="سبد خرید" onBack={onBack} /><div className="pindo-shipment-cart__scroll" data-lenis-prevent onPointerDown={(event) => { if (sharedDrag || event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("button, input")) return; drag.current = { y: event.clientY, top: event.currentTarget.scrollTop }; }} onPointerMove={(event) => { if (!drag.current) return; const delta = event.clientY - drag.current.y; if (Math.abs(delta) < 6) return; const el = event.currentTarget; if (!el.hasPointerCapture(event.pointerId)) el.setPointerCapture(event.pointerId); const scale = el.getBoundingClientRect().width / el.offsetWidth || 1; el.scrollTop = drag.current.top - delta / scale; event.preventDefault(); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}><Card title="نشانی تحویل"><div className="pindo-address-flow__selected"><span className="pindo-address-flow__selected-icon"><MapPin size={19} /></span><span className="pindo-address-flow__selected-copy"><strong>{savedAddress?.title || "خانه"}</strong><span>{savedAddress ? `${savedAddress.address}${savedAddress.building ? `، پلاک ${savedAddress.building}` : ""}` : "تهران، خیابان پیروزی، کوچه نیلوفر، پلاک ۱۲"}</span></span></div><button type="button" className="pindo-address-flow__add" onClick={onAddress}><Plus size={17} /> افزودن نشانی جدید</button></Card>
    <div className="pindo-shipment-cart__heading"><strong>مرسوله‌ها</strong><span>۲ مرسوله از ۲ فروشنده</span></div>
    {shipments.map((item, index) => <section key={item.seller} className="pindo-shipment-card"><div className="pindo-shipment-card__seller"><Storefront size={18} className="pindo-shipment-card__seller-icon" aria-hidden="true" /><strong>{item.seller}</strong><small className="pindo-shipment-card__origin">ارسال از {item.origin}</small></div><ItemRow name={item.name} price={item.price} image={item.image} interactiveQuantity quantity={quantities[index]} onQuantityChange={(value) => setQuantities((current) => current.map((count, i) => i === index ? value : count))} /><div className="pindo-shipment-card__delivery"><span className="pindo-shipment-card__delivery-icon">{index === 0 ? <Moped size={19} weight="regular" aria-hidden="true" /> : <Package size={19} weight="regular" aria-hidden="true" />}</span><span><strong>{item.method} · {item.estimate}</strong><small>{item.detail}</small></span></div>{onDispatchChange && <DispatchScheduleButton slot={dispatchSlots?.[item.id]} onClick={(event) => schedule.open(event, item)} />}</section>)}
    <Card title="جزئیات پرداخت"><SummaryRow label="مبلغ کالاها" value={`${subtotal.toLocaleString("fa-IR")} تومان`} /><SummaryRow label="هزینه ارسال" value="با هماهنگی فروشنده" /></Card>
  </div><div className="pindo-shipment-cart__footer"><div><span>مبلغ کالاها</span><strong>{subtotal.toLocaleString("fa-IR")} تومان</strong></div><button type="button" onClick={() => onPay?.(subtotal, shipments.map((item, index) => ({ ...item, amount: (item.amount * quantities[index]).toLocaleString("fa-IR"), address: savedAddress?.address, dispatchSlot: dispatchSlots?.[item.id] })))}>ادامه خرید</button></div></PindoScreen>;
}
