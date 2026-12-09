/** Persian product screens for the Pindo Secure Purchase case study. */
import {
  ArrowRight,
  Bell,
  CaretLeft,
  Check,
  Clock,
  Lightbulb,
  MapPin,
  ChatCircleText,
  Minus,
  PlugsConnected,
  Package,
  PencilSimple,
  Phone,
  Plus,
  SealCheck,
  ShieldCheck,
  Star,
  Storefront,
  Truck,
  User,
} from "@phosphor-icons/react";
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

function PindoScreen({ children }) {
  return (
    <div className="pindo-screen h-full" dir="rtl" lang="fa">
      <Screen ripple={false} className="flex h-full flex-col" style={{ background: PINDO.bg }}>
        <div className="shrink-0 bg-[var(--pindo-surface)]"><StatusBar color={PINDO.ink} background="var(--pindo-surface)" /></div>
        {children}
      </Screen>
    </div>
  );
}

function Header({ title, step }) {
  return (
    <div className="flex items-center justify-between border-b bg-[var(--pindo-surface)] px-4 pb-3.5 pt-2" style={{ borderColor: PINDO.line }}>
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

function Card({ title, children }) {
  return (
    <div className="pindo-card px-4 py-[9px]">
      {title && <p className="mb-2 text-[14.5px] font-semibold" style={{ color: PINDO.ink }}>{title}</p>}
      {children}
    </div>
  );
}

/** Product photos as soft tiles — the photo isn't the point. */
function Thumb({ tone = "var(--pindo-thumb)", icon: Icon = Package }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[9px]" style={{ background: tone }}>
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

function SummaryRow({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-[13px]">
      <span style={{ color: PINDO.muted }}>{label}</span>
      <span className={strong ? "font-semibold" : "font-medium"} style={{ color: PINDO.ink }}>{value}</span>
    </div>
  );
}

function PayBar({ total = "۳۰۰٬۰۰۰", label = "پرداخت" }) {
  return (
    <div className="mt-auto shrink-0 flex items-center justify-between gap-4 border-t bg-[var(--pindo-surface)] p-3" style={{ borderColor: PINDO.line }}>
      {total ? (
        <span>
          <span className="block text-[11.5px]" style={{ color: PINDO.muted }}>مبلغ نهایی</span>
          <span className="block text-[16px] font-semibold" style={{ color: PINDO.ink }}>{total} <span className="text-[11.5px] font-normal">تومان</span></span>
        </span>
      ) : null}
      <span className="flex h-[50px] flex-1 items-center justify-center rounded-[10px] text-[15px] font-semibold" style={{ background: PINDO.yellow, color: "#141414" }}>
        {label}
      </span>
    </div>
  );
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
            <ItemRow icon={PlugsConnected} name="چندراهی برق" price="۲۵۰٬۰۰۰" tone="var(--pindo-thumb-green)" />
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
