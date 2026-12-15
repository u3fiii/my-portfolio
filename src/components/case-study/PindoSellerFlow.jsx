import { Fragment, useEffect, useId, useRef, useState } from "react";
import { ArrowClockwise, CheckCircle, HourglassMedium, MapPin, MapTrifold, Moped, Package, Wallet, XCircle } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PindoHome } from "./PindoReviewFlow.jsx";
import PindoSellerProfile, { OrderInfo, SellerScreen, getSaleStatus, orders } from "./PindoSellerProfile.jsx";
import PindoStarRating from "./PindoStarRating.jsx";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import deliveryMap from "../../assets/pindo-address-map.svg";

const orderStatusIcons = {
  preparing: Package,
  shipping: Moped,
  delivered: CheckCircle,
  settled: Wallet,
  canceled: XCircle,
};

const buyerStages = [
  ["آماده‌سازی سفارش", "فروشنده در حال آماده‌سازی سفارش برای ارسال است."],
  ["در مسیر تحویل", "بسته در راه است. وقتی به دستت رسید، دریافت سفارش را تأیید کن."],
  ["دریافت تأیید شد", "دریافت سفارش ثبت شد و مبلغ سفارش در حال تسویه با فروشنده است."],
  ["سفارش تکمیل شد", "سفارش تحویل داده شد و پرداخت با فروشنده تسویه شد."],
];
const checks = ["با خریدار تماس گرفتم و ارسال را هماهنگ کردم.", "پیک گرفتم و بسته را به پیک تحویل دادم."];

const buyerAnimationDelay = 300;
const confirmationWindow = 24 * 60 * 60 * 1000;

function ReceiptCountdown({ deadline }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);
  const remaining = Math.max(0, Math.min(86400, Math.ceil((deadline - now) / 1000)));
  const parts = [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60];
  const display = parts.map((part) => part.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })).join(":");
  return <div className="pindo-receipt-countdown">
    <span>زمان باقی‌مانده تا تأیید خودکار</span>
    <time dir="ltr" role="timer" aria-label={`زمان باقی‌مانده تا تأیید خودکار، ${display}`}>
      {display}
    </time>
  </div>;
}

function BuyerReceiptReview({ order, onSkip, onSubmit }) {
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  return <SellerScreen title="ثبت تجربه خرید" stagger animationDelay={buyerAnimationDelay} footer={
    <div className="pindo-dispatch-confirm__actions">
      <button type="button" className="pindo-dispatch-confirm__cancel" onClick={onSkip}>رد کردن</button>
      <button type="button" className="pindo-review-flow__primary" disabled={!rating}
        onClick={() => onSubmit({ rating, message: message.trim() })}>ثبت تجربه</button>
    </div>
  }>
    <div className="pindo-receipt-review">
      <div className="pindo-review-flow__rating-product"><img src={order.image} alt="" /><span>{order.name}</span></div>
      <h2>تجربه‌ات چطور بود؟</h2>
      <PindoStarRating value={rating} onChange={setRating} />
    </div>
    {rating > 0 && <label className="pindo-receipt-review__comment">
      نظرت رو بنویس
      <textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="از تجربهٔ خریدت بگو..." />
    </label>}
  </SellerScreen>;
}

function OrderProgress({ stages, current, label, animationDelay = 0 }) {
  const progress = useRef(null);
  const previous = useRef(current);
  const reduce = useReducedMotion();

  useEffect(() => {
    const advanced = current > previous.current;
    previous.current = current;
    if (!advanced || reduce) return;

    const pulse = progress.current?.children[current]?.animate([
      { transform: "scale(1)", boxShadow: "0 0 0 transparent" },
      { transform: "scale(1.13, 1.45)", boxShadow: "0 0 11px #ffbb0090", offset: .36 },
      { transform: "scale(1)", boxShadow: "0 0 0 transparent" },
    ], { delay: 140 + animationDelay, duration: 620, easing: "ease-in-out" });
    return () => pulse?.cancel();
  }, [current, reduce, animationDelay]);

  return (
    <div ref={progress} className="pindo-seller-flow__progress pindo-seller-flow__progress--top" role="progressbar"
      aria-label={label} aria-valuemin={0} aria-valuemax={stages.length}
      aria-valuenow={current + 1} aria-valuetext={stages[current]}>
      {stages.map((title, index) => <span key={title} data-filled={index <= current} />)}
    </div>
  );
}

export default function PindoSellerFlow() {
  const [selected, setSelected] = useState(0);
  const [deliveryStatuses, setDeliveryStatuses] = useState({});
  const [receiptDeadlines, setReceiptDeadlines] = useState({});
  const [reviewOrderId, setReviewOrderId] = useState(null);
  const [reviews, setReviews] = useState({});
  const [mapOpen, setMapOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelMode, setCancelMode] = useState(false);
  const cancelOrderButton = useRef(null);
  const sheetTitle = useId();
  const sheetDescription = useId();
  const dispatchButton = useRef(null);
  const pendingDispatch = useRef(false);
  const reduceMotion = useReducedMotion();
  const cancelButton = useRef(null);
  const dispatchResult = useRef(null);
  const [confirmed, setConfirmed] = useState([false, false]);
  const coordinationCard = useRef(null);
  const coordinationHighlight = useRef(null);
  const order = orders[selected];
  const status = getSaleStatus(order, deliveryStatuses);
  const receiptDeadline = status === "shipping" ? receiptDeadlines[order.id] : undefined;
  const reviewing = reviewOrderId === order.id;

  useEffect(() => {
    const pending = Object.entries(receiptDeadlines).filter(([id]) =>
      orders.some((order) => order.id === id && getSaleStatus(order, deliveryStatuses) === "shipping")
    );
    if (!pending.length) return;
    const next = Math.min(...pending.map(([, deadline]) => deadline));
    const timeout = window.setTimeout(() => {
      const expired = pending.filter(([, deadline]) => deadline <= Date.now());
      setDeliveryStatuses((previous) => ({
        ...previous,
        ...Object.fromEntries(expired
          .filter(([id]) => orders.some((order) => order.id === id && getSaleStatus(order, previous) === "shipping"))
          .map(([id]) => [id, "delivered"])),
      }));
    }, Math.max(0, next - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [receiptDeadlines, deliveryStatuses]);

  const canceled = status === "canceled";
  const needsDispatch = status === "preparing";
  const arrived = status === "delivered" || status === "settled";
  const sellerStages = ["آماده‌سازی", "در مسیر", "تحویل", "تسویه"];
  const sellerStage = needsDispatch ? 0 : status === "settled" ? 3 : arrived ? 2 : 1;
  const SellerStatusIcon = receiptDeadline ? HourglassMedium : orderStatusIcons[status];
  const BuyerStatusIcon = SellerStatusIcon;
  const [buyerTitle, buyerNote] = buyerStages[sellerStage];
  const dispatchTitle = status === "settled" ? "مبلغ فروش تسویه شد" :
    arrived ? "سفارش تحویل داده شد" : receiptDeadline ? "خریدار بسته را دریافت کرد" : "ارسال ثبت شد";


  const showConfirmation = confirmOpen && needsDispatch;
  useEffect(() => {
    if (showConfirmation) cancelButton.current?.focus({ preventScroll: true });
  }, [showConfirmation]);
  useEffect(() => {
    if (!needsDispatch) dispatchResult.current?.focus({ preventScroll: true });
  }, [needsDispatch]);

  useEffect(() => {
    const awaitingSettlement = Object.keys(deliveryStatuses).filter((id) => deliveryStatuses[id] === "delivered");
    if (!awaitingSettlement.length) return;
    const timeout = window.setTimeout(() => {
      setDeliveryStatuses((previous) => ({
        ...previous,
        ...Object.fromEntries(awaitingSettlement.map((id) => [id, "settled"])),
      }));
    }, 3500);
    return () => window.clearTimeout(timeout);
  }, [deliveryStatuses]);

  function closeConfirmation() {
    setConfirmOpen(false);
  }

  function finishConfirmationExit() {
    if (pendingDispatch.current) {
      const { id, status: nextStatus } = pendingDispatch.current;
      pendingDispatch.current = null;
      setDeliveryStatuses((previous) => ({ ...previous, [id]: nextStatus }));
    } else {
      (cancelMode ? cancelOrderButton : dispatchButton).current?.focus({ preventScroll: true });
    }
  }

  function resetDispatch() {
    setConfirmOpen(false);
    pendingDispatch.current = false;
    coordinationHighlight.current?.cancel();
    setSelected(0);
    setConfirmed([false, false]);
    setDeliveryStatuses({});
    setReceiptDeadlines({});
    setReviewOrderId(null);
    setReviews({});
  }

  function pressConfirmation(event, index) {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const card = event.currentTarget;
      const ripple = card.querySelector(".pindo-seller-flow__check-ripple");
      for (const element of [card, ripple]) {
        element.getAnimations().find((animation) => animation.id === "dispatch-press")?.cancel();
      }
      card.animate([
        { transform: "scale(1)", easing: "ease-in-out" },
        { transform: "scale(.987)", offset: .32, easing: "ease-in-out" },
        { transform: "scale(1)" },
      ], { id: "dispatch-press", duration: 1650 });
      ripple.animate([
        { opacity: 0, transform: "scale(.65)" },
        { opacity: .14, offset: .3 },
        { opacity: 0, transform: "scale(1.3)" },
      ], { id: "dispatch-press", duration: 4000, easing: "ease-in-out" });
    }
    toggleConfirmation(index);
  }

  function toggleConfirmation(index) {
    if (index === 1 && !confirmed[0]) {
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        coordinationHighlight.current?.cancel();
        const restingGlow = "0 0 0 1px transparent";
        coordinationHighlight.current = coordinationCard.current?.animate([
          { boxShadow: restingGlow, easing: "ease-out" },
          { boxShadow: "0 0 0 1px rgb(255 255 255 / 55%)", offset: .24, easing: "ease-out" },
          { boxShadow: restingGlow },
        ], { duration: 360 });
      }
      return;
    }
    setConfirmed(([coordinated, handedOff]) => (
      index === 0 ? [!coordinated, false] : [coordinated, coordinated && !handedOff]
    ));
  }

  return (
    <figure className="case-study-block case-study__ui pindo-review-flow pindo-seller-flow">
      <div className="pindo-review-flow__phones">
        <div className="pindo-review-flow__phone">
          <div className="pindo-review-flow__step"><span>01</span>Seller profile &amp; sales</div>
          <PhoneFrame width={232} label="Seller profile and sales" interactive expandable radius={20}>
            <PindoSellerProfile home={<PindoHome />} deliveryStatuses={deliveryStatuses}
              selected={selected} onOrderSelect={(index) => { setConfirmOpen(false); setMapOpen(false); setReviewOrderId(null); if (index !== selected) setConfirmed([false, false]); setSelected(index); }} />
          </PhoneFrame>
        </div>
        <div className="pindo-review-flow__phone">
          <div className="pindo-review-flow__step"><span>02</span>Record dispatch</div>
          <PhoneFrame width={232} label="Record dispatch" interactive expandable radius={20}>
            {mapOpen ? <SellerScreen title="موقعیت تحویل" onBack={() => setMapOpen(false)} backLabel="بازگشت به ارسال سفارش">
              <div className="pindo-delivery-screen-map" role="img" aria-label="نقشهٔ نمونهٔ موقعیت تحویل">
                <img src={deliveryMap} alt="" draggable={false} />
                <MapPin size={42} weight="fill" aria-hidden="true" />
              </div>
              <section className="pindo-seller-flow__panel">
                <h3><MapPin size={19} aria-hidden="true" /> نشانی تحویل</h3>
                <p>تهران، خیابان پیروزی</p>
                <a className="pindo-delivery-screen-map__external"
                  href="https://www.google.com/maps/search/?api=1&query=خیابان+پیروزی+تهران"
                  target="_blank" rel="noopener noreferrer">مشاهدهٔ خیابان پیروزی در گوگل مپ</a>
              </section>
            </SellerScreen> : <SellerScreen dispatch previewBack stagger title="ارسال سفارش" headerEnd={
              <button type="button" className="pindo-seller-flow__back pindo-seller-flow__reset"
                aria-label="شروع دوبارهٔ ارسال سفارش" onClick={resetDispatch}>
                <ArrowClockwise size={19} aria-hidden="true" />
              </button>
            } overlay={
              <AnimatePresence onExitComplete={finishConfirmationExit}>
              {showConfirmation && <motion.div key="confirmation" className="pindo-dispatch-confirm" onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.stopPropagation();
                  closeConfirmation();
                }
                if (event.key === "Tab") {
                  event.preventDefault();
                  const buttons = event.currentTarget.querySelectorAll("button");
                  (event.target === buttons[0] ? buttons[1] : buttons[0]).focus({ preventScroll: true });
                }
              }}>
                <motion.div className="pindo-dispatch-confirm__scrim" onClick={closeConfirmation} aria-hidden="true"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : .25 }} />
                <motion.section className="pindo-dispatch-confirm__sheet" role="dialog" aria-modal="true"
                  initial={reduceMotion ? false : { y: "100%" }} animate={{ y: 0 }}
                  exit={{ y: reduceMotion ? 0 : "100%" }}
                  transition={{ duration: reduceMotion ? 0 : .3, ease: [.22, 1, .36, 1] }}
                  aria-labelledby={sheetTitle} aria-describedby={sheetDescription}>
                  <span className="pindo-dispatch-confirm__icon">{cancelMode ? <XCircle size={26} aria-hidden="true" /> : <Moped size={26} aria-hidden="true" />}</span>
                  <h2 id={sheetTitle}>{cancelMode ? "سفارش لغو شود؟" : "ارسال سفارش را تأیید می‌کنی؟"}</h2>
                  <p id={sheetDescription}>{cancelMode ? "سفارش لغو می‌شود و خریدار می‌تواند وضعیت لغو را در صفحهٔ پیگیری سفارش ببیند." : "با تأیید، به خریدار خبر می‌دهیم که سفارش در راه است. خریدار می‌تواند وضعیت ارسال را در صفحهٔ پیگیری سفارش ببیند."}</p>
                  <div className="pindo-dispatch-confirm__actions">
                    <button ref={cancelButton} type="button" className="pindo-dispatch-confirm__cancel" onClick={closeConfirmation}>{cancelMode ? "برگشت" : "انصراف"}</button>
                    <button type="button" className={cancelMode ? "pindo-review-flow__primary pindo-order-cancel-confirm" : "pindo-review-flow__primary"} onClick={() => {
                      pendingDispatch.current = { id: order.id, status: cancelMode ? "canceled" : "shipping" };
                      closeConfirmation();
                    }}>{cancelMode ? "تأیید لغو سفارش" : "تأیید و ثبت ارسال"}</button>
                  </div>
                </motion.section>
              </motion.div>}
              </AnimatePresence>
            } overlayOpen={showConfirmation} footer={needsDispatch && (
              <div className="pindo-dispatch-confirm__actions">
              <button type="button" className="pindo-dispatch-confirm__cancel pindo-order-cancel-link" ref={cancelOrderButton}
                onClick={() => { setCancelMode(true); setConfirmOpen(true); }}>لغو سفارش</button>
              <button type="button" className="pindo-review-flow__primary" disabled={!confirmed.every(Boolean)}
                key={status} ref={dispatchButton} onClick={() => { setCancelMode(false); setConfirmOpen(true); }}>ارسال کردم</button>
              </div>
            )}>
              {!canceled && <OrderProgress stages={sellerStages} current={sellerStage} label="پیشرفت فروش" />}
              <Fragment key={status}>
              <OrderInfo order={order} />
              <section className="pindo-seller-flow__panel">
                <div className="pindo-delivery-heading">
                  <h3><MapPin size={19} aria-hidden="true" /> اطلاعات تحویل</h3>
                  <button type="button" className="pindo-delivery-map-link" onClick={() => setMapOpen(true)}
                    aria-label="مشاهده موقعیت تحویل روی نقشه" title="مشاهده روی نقشه">
                    <MapTrifold size={20} aria-hidden="true" />
                  </button>
                </div>
                <p>{order.buyer} · تهران، خیابان پیروزی</p>
                <p>روش ارسال با پیک</p>
              </section>
              {!needsDispatch && <section className="pindo-seller-flow__panel pindo-dispatch-status" aria-live="polite"
                ref={needsDispatch ? undefined : dispatchResult} tabIndex={needsDispatch ? undefined : -1}>
                <div className="pindo-seller-flow__tracking-head">
                  <h3><SellerStatusIcon size={20} aria-hidden="true" />{canceled ? "سفارش لغو شد" : dispatchTitle}</h3>
                </div>
                <p>{canceled ? "ارسال این سفارش لغو شد." : status === "settled" ? "مبلغ فروش به حسابت واریز شده است." :
                  arrived ? "خریدار دریافت سفارش را تأیید کرده است. حالا منتظر تسویهٔ مبلغ فروش باش." :
                    receiptDeadline ? "خریدار اعلام کرده بسته به دستش رسیده. حالا منتظر تأیید نهایی دریافت بمان." :
                      "سفارش در راه است. منتظر بمان تا خریدار دریافت سفارش را تأیید کند."}</p>
              </section>}
              {needsDispatch && (
                <section className="pindo-seller-flow__panel pindo-seller-flow__dispatch">
                  <h3><Package size={20} aria-hidden="true" /> قبل از ثبت ارسال</h3>
                  <p>زمان تحویل را با خریدار هماهنگ کن و بسته را به پیک بده. بعد ارسال را اینجا ثبت کن.</p>
                  {checks.map((label, index) => (
                    <button key={label} type="button" className="pindo-listings-toggle pindo-seller-flow__check"
                      ref={index === 0 ? coordinationCard : undefined}
                      role="switch" aria-checked={confirmed[index]} aria-disabled={index === 1 && !confirmed[0]}
                      onClick={(event) => pressConfirmation(event, index)}>
                      <span className="pindo-seller-flow__check-ripple" aria-hidden="true" />
                      <span>{label}</span>
                      <span className="pindo-listings-toggle__track" dir="ltr" aria-hidden="true"><span /></span>
                    </button>
                  ))}
                </section>
              )}
              </Fragment>
            </SellerScreen>}
          </PhoneFrame>
        </div>
        <div className="pindo-review-flow__phone">
          <div className="pindo-review-flow__step"><span>03</span>Buyer tracking</div>
          <PhoneFrame width={232} label="Buyer order tracking" interactive expandable radius={20}>
            {reviewing ? <BuyerReceiptReview key={order.id} order={order}
              onSkip={() => setReviewOrderId(null)} onSubmit={(review) => {
                setReviews((previous) => ({ ...previous, [order.id]: review }));
                setReviewOrderId(null);
              }} /> : <SellerScreen previewBack title="پیگیری سفارش" stagger animationDelay={buyerAnimationDelay} footer={status === "shipping" && (
              <button type="button" className="pindo-review-flow__primary" onClick={() => {
                if (!receiptDeadline) {
                  setReceiptDeadlines((previous) => ({ ...previous, [order.id]: Date.now() + confirmationWindow }));
                  return;
                }
                setDeliveryStatuses((previous) => ({ ...previous, [order.id]: "delivered" }));
                setReviewOrderId(order.id);
              }}>{receiptDeadline ? "تأیید دریافت سفارش" : "بسته به دستم رسید"}</button>
            )}>
              {!canceled && <OrderProgress stages={buyerStages.map(([title]) => title)} current={sellerStage} label="پیشرفت خرید" animationDelay={buyerAnimationDelay} />}
              <Fragment key={status}>
              <OrderInfo order={order} />
              <section className="pindo-seller-flow__panel pindo-dispatch-status" aria-live="polite">
                <div className="pindo-seller-flow__tracking-head">
                  <h3><BuyerStatusIcon size={20} aria-hidden="true" /> {canceled ? "سفارش لغو شد" : receiptDeadline ? "در انتظار تأیید دریافت" : buyerTitle}</h3>
                </div>
                <p>{canceled ? "فروشنده سفارش را قبل از ارسال لغو کرد." : receiptDeadline ? "از زمان تحویل، ۲۴ ساعت فرصت داری دریافت را تأیید کنی. بعد از پایان مهلت، دریافت خودکار تأیید می‌شود." : buyerNote}</p>
                {receiptDeadline && <ReceiptCountdown deadline={receiptDeadline} />}
                {reviews[order.id] && <small role="status">تجربهٔ خریدت ثبت شد.</small>}
              </section>
              </Fragment>
            </SellerScreen>}
          </PhoneFrame>
        </div>
      </div>
      <figcaption className="pindo-review-flow__caption">Interactive example with sample orders.</figcaption>
    </figure>
  );
}
