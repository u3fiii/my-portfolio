import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { VizFrame } from "./viz.jsx";
import "./PindoReviewThemes.css";
import reviewAvatars from "../../assets/illustrations/pindo-review-avatars.png";
import bazaarMark from "../../assets/illustrations/pindo-bazaar-mark.svg";
import myketMark from "../../assets/illustrations/pindo-myket-mark.svg";

// Illustrative cards express research questions, not verbatim customer reviews.
const themes = [
  { name: "سارا محمدی", initials: "س", title: "اعتماد به فروشنده", question: "چند بار خواستم سفارش بدم، ولی نمی‌دونستم اگه کالا ارسال نشه چطور باید پیگیری کنم. کاش قبل از پرداخت شرایط واضح‌تر بود و می‌شد با خیال راحت‌تری تصمیم گرفت.", rating: 3 },
  { name: "مهدی رضایی", initials: "م", title: "عدم ارسال", question: "چند روز از ثبت سفارش گذشته ولی فروشنده هنوز کالا رو ارسال نکرده. وضعیت هم تغییری نکرده و نمی‌دونم باید چقدر صبر کنم یا از چه کسی پیگیری کنم.", rating: 3 },
  { name: "نگار احمدی", initials: "ن", title: "بازگشت وجه", question: "سفارشم لغو شد ولی جایی مشخص نبود پولم کی برمی‌گرده. بهتره وضعیت بازگشت وجه رو بشه راحت پیگیری کرد و زمان تقریبی واریز هم مشخص باشه.", rating: 2 },
  { name: "علی کریمی", initials: "ع", title: "پشتیبانی", question: "برای سفارشم مشکلی پیش اومد و دنبال راه ارتباط با پشتیبانی بودم. پیدا کردن مسیر پیگیری برام زمان برد و نمی‌دونستم چه موقع جواب می‌گیرم.", rating: 3 },
  { name: "مریم حسینی", initials: "م", title: "مراحل خرید", question: "بعد از پرداخت مطمئن نبودم سفارش ثبت شده یا نه. کاش مراحل بعدی و کاری که باید انجام بدم واضح‌تر نوشته شده بود تا مطمئن بشم همه چیز درست پیش رفته.", rating: 3 },
  { name: "رضا زمانی", initials: "ر", title: "پیگیری سفارش", question: "سفارش رو ثبت کردم ولی نمی‌دونم الان دست فروشنده‌ست یا ارسال شده. داشتن یه صفحه برای پیگیری و دیدن زمان تقریبی ارسال خیلی کمک می‌کنه.", rating: 4 },
  { name: "الهام مرادی", initials: "ا", title: "اطلاع‌رسانی", question: "مشتری هزینه رو پرداخت کرده بود ولی من دیر متوجه شدم. کاش اعلان سفارش و زمان ارسال واضح‌تر بود تا زودتر برای فرستادنش آماده می‌شدم.", rating: 3 },
  { name: "امیر موسوی", initials: "ا", title: "هزینه ارسال", question: "محصول رو انتخاب کردم اما تا آخر مراحل نمی‌دونستم هزینه ارسال چقدره. خوبه مبلغ کامل قبل از پرداخت مشخص باشه تا بشه از اول برای خرید تصمیم گرفت.", rating: 2 },
  { name: "لیلا امیری", initials: "ل", title: "وضعیت کالا", question: "کالایی که رسید با چیزی که تصور می‌کردم فرق داشت. توضیحات آگهی می‌تونست واضح‌تر و کامل‌تر باشه تا موقع خرید بدونم دقیقاً چی دریافت می‌کنم.", rating: 3 },
  { name: "پریسا صالحی", initials: "پ", title: "ثبت مشکل", question: "سفارشم به مشکل خورد و نمی‌دونستم از کجا باید گزارش بدم. کاش ارتباط با پشتیبانی از صفحه سفارش راحت‌تر بود و وضعیت درخواست رو هم نشون می‌داد.", rating: 3 },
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
        {themes.slice(0, 10).map(({ name, initials, title, question, rating }, index) => <motion.article key={title}
          className={`pindo-review-themes__card pindo-review-themes__card--${index + 1}`} data-dragging={draggingIndex === index || undefined} dir="rtl" lang="fa"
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
            <motion.div initial={false} animate={visible && !reduce ? { y: [0, 2, -1, 0] } : { y: 0 }} transition={{ duration: .32, delay: delays[index] / 2 + .49, ease: "easeOut" }}><strong>{name}</strong><motion.div className="pindo-review-themes__stars" role="img" aria-label={`${rating} از ۵ ستاره`} dir="ltr" initial={false} animate={visible && !reduce ? { y: [0, 2, -1, 0] } : { y: 0 }} transition={{ duration: .32, delay: delays[index] / 2 + .53, ease: "easeOut" }}>{Array.from({ length: 5 }, (_, star) => <span key={star} data-filled={star < rating || undefined}>★</span>)}</motion.div></motion.div>
            <motion.span className={`pindo-review-themes__tag pindo-review-themes__tag--${index % 5}`} initial={false} animate={visible && !reduce ? { y: [0, 2, -1, 0] } : { y: 0 }} transition={{ duration: .32, delay: delays[index] / 2 + .55, ease: "easeOut" }}>{title}</motion.span>
          </div>
          <motion.div className="pindo-review-themes__copy" initial={false} animate={visible && !reduce ? { y: [0, 2, -1, 0] } : { y: 0 }} transition={{ duration: .32, delay: delays[index] / 2 + .59, ease: "easeOut" }}><p>{question}</p></motion.div>
          </motion.div>
        </motion.article>)}
      </div>
    </div>
  </VizFrame>;
}
