/** Persian product screens for the Pindo Secure Purchase case study. */
import {
  ArrowRight,
  CaretLeft,
  Check,
  Clock,
  Lightbulb,
  MapPin,
  Minus,
  PlugsConnected,
  PhoneCall,
  Package,
  PencilSimple,
  Phone,
  Plus,
  SealCheck,
  ShieldCheck,
  Storefront,
  Truck,
  User,
} from "@phosphor-icons/react";
import { motion, useReducedMotion } from "framer-motion";
import { StatusBar } from "./PhoneFrame.jsx";
import { Screen } from "./interaction.jsx";
import "./pindo.css";

export const PINDO = {
  yellow: "#FFBB00",
  ink: "var(--pindo-ink)",
  muted: "var(--pindo-muted)",
  line: "var(--pindo-line)",
  bg: "var(--pindo-bg)",
};

const EASE = [0.22, 1, 0.36, 1];

function PindoScreen({ children }) {
  return (
    <div className="pindo-screen h-full" dir="rtl" lang="fa">
      <Screen className="flex h-full flex-col" style={{ background: PINDO.bg }}>
        <div className="shrink-0 bg-[var(--pindo-surface)]"><StatusBar time="۹:۴۱" color={PINDO.ink} /></div>
        {children}
      </Screen>
    </div>
  );
}

function Header({ title, step }) {
  return (
    <div className="flex items-center justify-between border-b bg-[var(--pindo-surface)] px-5 pb-3.5 pt-2" style={{ borderColor: PINDO.line }}>
      <span className="flex items-center gap-3 text-[17px] font-semibold" style={{ color: PINDO.ink }}>
        <ArrowRight size={20} weight="bold" />
        {title}
      </span>
      {step ? (
        <span className="text-[11px] font-semibold rounded-full bg-[var(--pindo-gold-tint)] px-2.5 py-1" style={{ color: PINDO.muted }}>
          {step}
        </span>
      ) : null}
    </div>
  );
}

function Card({ title, children, className = "", highlight = false, delay = 0, play = true }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`mx-4 mb-2 rounded-[16px] border border-[var(--pindo-line)] bg-[var(--pindo-surface)] px-4 py-3 ${className}`}
      initial={highlight && !reduce ? { opacity: 0, y: 12 } : false}
      animate={highlight && play ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.5, delay, ease: EASE }}
    >
      {title ? (
        <p className="mb-2 text-[14.5px] font-semibold" style={{ color: PINDO.ink }}>
          {title}
        </p>
      ) : null}
      {children}
    </motion.div>
  );
}

/** Product photos as soft tiles — the photo isn't the point. */
function Thumb({ tone = "var(--pindo-thumb)", icon: Icon = Package }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]" style={{ background: tone }}>
      <Icon size={20} color="var(--pindo-thumb-ink)" />
    </span>
  );
}

function ItemRow({ name, price, tone, icon }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <Thumb tone={tone} icon={icon} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-semibold" style={{ color: PINDO.ink }}>{name}</span>
        <span className="mt-0.5 block text-[12px]" style={{ color: PINDO.muted }}>{price} تومان</span>
      </span>
      <span className="flex items-center gap-2 rounded-full px-2 py-1" style={{ background: PINDO.bg }}>
        <Minus size={12} weight="bold" color={PINDO.muted} />
        <span className="text-[12px] font-semibold" style={{ color: PINDO.ink }}>۱</span>
        <Plus size={12} weight="bold" color={PINDO.ink} />
      </span>
    </div>
  );
}

function SummaryRow({ label, value, highlight, delay, play, strong }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="relative -mx-2 flex items-center justify-between rounded-[10px] px-2 py-1.5 text-[13px]"
      initial={highlight && !reduce ? { opacity: 0, x: 8, backgroundColor: "rgba(255,187,0,0)" } : false}
      animate={
        highlight && play
          ? { opacity: 1, x: 0, backgroundColor: ["rgba(255,187,0,0)", "rgba(255,187,0,0.18)", "rgba(255,187,0,0)"] }
          : undefined
      }
      transition={{ duration: 1.4, delay, ease: EASE }}
    >
      <span style={{ color: PINDO.muted }}>{label}</span>
      <span className={strong ? "font-semibold" : "font-medium"} style={{ color: PINDO.ink }}>{value}</span>
    </motion.div>
  );
}

function PayBar({ total = "۱٬۴۰۰٬۰۰۰", label = "پرداخت" }) {
  return (
    <div className="mt-auto shrink-0 flex items-center justify-between gap-4 border-t bg-[var(--pindo-surface)] px-5 pb-5 pt-3" style={{ borderColor: PINDO.line }}>
      {total ? (
        <span>
          <span className="block text-[11.5px]" style={{ color: PINDO.muted }}>مبلغ نهایی</span>
          <span className="block text-[16px] font-semibold" style={{ color: PINDO.ink }}>{total} <span className="text-[11.5px] font-normal">تومان</span></span>
        </span>
      ) : null}
      <span className="flex h-[50px] flex-1 items-center justify-center rounded-[14px] text-[15px] font-semibold" style={{ background: PINDO.yellow, color: "#141414" }}>
        {label}
      </span>
    </div>
  );
}

/**
 * Checkout. "before": items and a single total, nothing about shipping.
 * "after": address, seller, and a summary itemising shipping time and cost —
 * the new rows light up in order when `play` turns true.
 */
export function CheckoutScreen({ variant = "after", play = true }) {
  const after = variant === "after";
  return (
    <PindoScreen>
      <Header title="سبد خرید" />
      <div className="min-h-0 overflow-y-auto pt-2">
        {after ? (
          <Card title="نشانی تحویل" highlight delay={0.1} play={play}>
            <div className="flex items-start gap-3">
              <MapPin size={18} weight="fill" color={PINDO.ink} className="mt-0.5 shrink-0" />
              <p className="flex-1 text-[12.5px] leading-[1.55]" style={{ color: PINDO.muted }}>
                تهران، خیابان پیروزی، کوچهٔ نیلوفر، واحد ۲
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
          <Card title="فروشنده" highlight delay={0.25} play={play}>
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
          <ItemRow icon={PhoneCall} name="تلفن رومیزی" price="۱٬۱۰۰٬۰۰۰" tone="var(--pindo-thumb)" />
          <ItemRow icon={PlugsConnected} name="چندراهی برق" price={after ? "۲۵۰٬۰۰۰" : "۳۰۰٬۰۰۰"} tone="var(--pindo-thumb-green)" />
        </Card>
        <Card title="جزئیات پرداخت">
          {after ? (
            <>
              <SummaryRow label="جمع قیمت کالاها" value="۱٬۳۵۰٬۰۰۰ تومان" />
              <SummaryRow label="زمان تحویل" value="تا یک روز کاری" highlight delay={0.7} play={play} />
              <SummaryRow label="هزینهٔ ارسال" value="۵۰٬۰۰۰ تومان" highlight delay={1.0} play={play} />
              <SummaryRow label="مبلغ نهایی" value="۱٬۴۰۰٬۰۰۰ تومان" strong />
            </>
          ) : (
            <SummaryRow label="مبلغ نهایی" value="۱٬۴۰۰٬۰۰۰ تومان" strong />
          )}
        </Card>
      </div>
      <PayBar />
    </PindoScreen>
  );
}

/* After payment: shipping and delivery. */

function Choice({ icon: Icon, title, note, active }) {
  return (
    <div
      className="mb-2 flex items-center gap-3 rounded-[16px] border-[1.5px] bg-[var(--pindo-surface)] px-4 py-3"
      style={{ borderColor: active ? PINDO.ink : PINDO.line }}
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
    <div className="mx-4 mb-3 flex items-center gap-3 rounded-[18px] bg-[var(--pindo-surface)] p-3.5">
      <Thumb tone="var(--pindo-thumb-green)" icon={PlugsConnected} />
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
      <div className="pt-3">
        <OrderItem />
        <p className="mx-5 mb-2 text-[12px] font-medium" style={{ color: PINDO.muted }}>روش ارسال</p>
        <div className="mx-4">
          <Choice icon={Truck} title="پیک" note="تحویل در کمتر از یک روز" active />
          <Choice icon={Package} title="پست" note="تحویل طی ۳ تا ۵ روز" />
        </div>
        <div className="mx-4 mt-2 flex items-center gap-2.5 rounded-[14px] px-3.5 py-3 text-[12px] leading-[1.5]" style={{ background: "var(--pindo-gold-tint)", color: "var(--pindo-gold-ink)" }}>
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
      <div className="pt-3">
        <OrderItem />
        <div className="mx-4 rounded-[18px] bg-[var(--pindo-surface)] p-4">
          <div className="mb-4 flex items-center justify-between">
            <span className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold" style={{ background: PINDO.yellow, color: "#141414" }}>در حال ارسال</span>
            <span className="flex items-center gap-1 text-[12px] font-medium" style={{ color: PINDO.muted }}>
              <Clock size={14} /> تحویل تا یک روز دیگر
            </span>
          </div>
          <div className="relative">
            <span className="absolute bottom-3 start-[11px] top-3 w-[2px] bg-[var(--pindo-line)]" />
            <TimelineStep title="پرداخت شد" note="مبلغ نزد پیندو محفوظ است" state="done" />
            <TimelineStep title="تحویل پیک شد" note="امروز، ساعت ۱۱:۲۰" state="done" />
            <TimelineStep title="در مسیر تحویل" note="زمان تحویل تخمینی: تا یک روز دیگر" state="now" />
            <TimelineStep title="تحویل به خریدار" note="با تأیید شما، مبلغ به فروشنده پرداخت می‌شود" />
          </div>
        </div>
        <div className="mx-4 mt-2.5 flex items-center gap-2.5 rounded-[14px] bg-[var(--pindo-surface)] px-3.5 py-3 text-[12px]" style={{ color: PINDO.muted }}>
          <ShieldCheck size={18} weight="fill" color="var(--pindo-success)" className="shrink-0" />
          تا وقتی دریافت کالا را تأیید کنید، پول شما نزد پیندو می‌ماند.
        </div>
      </div>
    </PindoScreen>
  );
}

export function ReceivedPromptScreen({ play = true }) {
  const reduce = useReducedMotion();
  return (
    <PindoScreen>
      <Header title="پیگیری سفارش" step="خریدار" />
      <div className="pt-3 opacity-40">
        <OrderItem />
      </div>
      <div className="absolute inset-0 bg-black/30" />
      <motion.div
        className="absolute inset-x-0 bottom-0 rounded-t-[28px] bg-[var(--pindo-surface)] px-5 pb-8 pt-3"
        initial={reduce ? false : { y: "100%" }}
        animate={{ y: reduce || play ? 0 : "100%" }}
        transition={{ type: "spring", stiffness: 210, damping: 28, delay: 0.3 }}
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
          <span className="flex h-[50px] items-center justify-center rounded-[14px] text-[15px] font-semibold" style={{ background: PINDO.yellow, color: "#141414" }}>
            بله، تحویل گرفتم
          </span>
          <span className="flex h-[50px] items-center justify-center rounded-[14px] border-[1.5px] text-[15px] font-semibold" style={{ borderColor: PINDO.line, color: PINDO.ink }}>
            هنوز به دستم نرسیده
          </span>
        </div>
      </motion.div>
    </PindoScreen>
  );
}

/* Delivery confirmation and returns. */

export function ConditionScreen() {
  return (
    <PindoScreen>
      <Header title="بررسی کالای دریافتی" />
      <div className="pt-3">
        <OrderItem />
        <div className="mx-4 rounded-[18px] bg-[var(--pindo-surface)] p-5">
          <p className="text-[20px] font-semibold leading-snug " style={{ color: PINDO.ink }}>
            کالا با توضیحات آگهی مطابقت دارد؟
          </p>
          <p className="mt-2 text-[13px] leading-[1.55]" style={{ color: PINDO.muted }}>
            اگر همه‌چیز درست است، خرید را تأیید کنید. اگر مشکلی هست، آن را به ما اطلاع دهید.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <span className="flex h-[50px] items-center justify-center gap-2 rounded-[14px] text-[15px] font-semibold" style={{ background: PINDO.yellow, color: "#141414" }}>
              <Check size={17} weight="bold" /> تأیید و تکمیل خرید
            </span>
            <span className="flex h-[50px] items-center justify-center rounded-[14px] border-[1.5px] text-[15px] font-semibold" style={{ borderColor: PINDO.line, color: PINDO.ink }}>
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
      <div className="pt-4">
        <p className="mx-5 mb-3 text-[18px] font-semibold" style={{ color: PINDO.ink }}>چرا می‌خواهید کالا را مرجوع کنید؟</p>
        <div className="mx-4">
          {reasons.map((reason, i) => (
            <div
              key={reason}
              className="mb-2 flex items-center gap-3 rounded-[14px] border-[1.5px] bg-[var(--pindo-surface)] px-4 py-3.5 text-[14px] font-medium"
              style={{ borderColor: i === 0 ? PINDO.ink : PINDO.line, color: PINDO.ink }}
            >
              <span
                className="h-5 w-5 rounded-full border-[1.5px]"
                style={i === 0 ? { borderColor: PINDO.ink, borderWidth: 6 } : { borderColor: "var(--pindo-outline)" }}
              />
              {reason}
            </div>
          ))}
          <div className="mt-1 rounded-[14px] bg-[var(--pindo-surface)] px-4 py-3.5">
            <p className="text-[12px] font-medium" style={{ color: PINDO.muted }}>توضیحات شما</p>
            <p className="mt-1 text-[13.5px] leading-[1.5]" style={{ color: PINDO.ink }}>
              توی آگهی نوشته بود سه خروجی داره، ولی این مدل فقط دو تا داره.
            </p>
          </div>
          <div className="mt-2 flex items-center gap-2.5 rounded-[14px] px-3.5 py-3 text-[12px] leading-[1.5]" style={{ background: "var(--pindo-gold-tint)", color: "var(--pindo-gold-ink)" }}>
            <ShieldCheck size={17} weight="fill" className="shrink-0" />
            تا پایان بررسی پشتیبانی، مبلغ سفارش نزد پیندو می‌ماند.
          </div>
        </div>
      </div>
      <PayBar total={null} label="ثبت درخواست" />
    </PindoScreen>
  );
}
