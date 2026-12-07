/** Persian product-screen reconstructions for the historical deposit flow. */
import {
  ArrowRight,
  Bank,
  CaretDown,
  CaretLeft,
  ChartBar,
  CheckCircle,
  CircleNotch,
  ClockCounterClockwise,
  Copy,
  CreditCard,
  CurrencyBtc,
  House,
  Info,
  Lightning,
  Lock,
  Question,
  Star,
  Timer,
  Wallet,
  ArrowsLeftRight,
} from "@phosphor-icons/react";
import { motion, useReducedMotion } from "framer-motion";
import { StatusBar } from "./PhoneFrame.jsx";
import { Screen } from "./interaction.jsx";
import "./bitpin.css";

const BP = {
  bg: "var(--bp-bg)",
  surface: "var(--bp-surface)",
  raised: "var(--bp-raised)",
  line: "var(--bp-line)",
  text: "var(--bp-ink)",
  muted: "var(--bp-muted)",
  faint: "var(--bp-faint)",
  green: "#00CC85",
  greenText: "var(--bp-green-ink)",
  amber: "var(--bp-warning-ink)",
};

function ProductScreen({ children, gateway = false }) {
  return (
    <div dir="rtl" lang="fa" className={`bitpin-screen h-full ${gateway ? "bitpin-gateway" : ""}`}>
      <Screen className="flex h-full flex-col" style={{ background: BP.bg, color: BP.text }}>
        <StatusBar color={BP.text} time="۹:۴۱" />
        {children}
      </Screen>
    </div>
  );
}

const faNumber = new Intl.NumberFormat("fa-IR");

function Header({ title, back = true, actions = true }) {
  return (
    <div className="flex items-center justify-between px-5 pb-4 pt-2">
      <span className="flex items-center gap-3 text-[17px] font-semibold" style={{ color: BP.text }}>
        {back ? <ArrowRight size={20} weight="bold" /> : null}
        {title}
      </span>
      {actions ? (
        <span className="flex gap-3" style={{ color: BP.muted }}>
          <Question size={21} />
          <ClockCounterClockwise size={21} />
        </span>
      ) : null}
    </div>
  );
}

/* ——— Easy buy ——— */

function TabBar() {
  const items = [
    { icon: House, label: "خانه" },
    { icon: ChartBar, label: "بازارها" },
    { icon: ArrowsLeftRight, label: "معامله" },
    { icon: Lightning, label: "خرید آسان", active: true },
    { icon: Wallet, label: "کیف پول" },
  ];
  return (
    <div className="mt-auto flex justify-around mx-4 mb-4 rounded-full border bg-[var(--bp-surface)] px-2 py-2" style={{ borderColor: BP.line }}>
      {items.map(({ icon: Icon, label, active }) => (
        <span key={label} className="flex flex-col items-center gap-1 text-[10.5px] font-medium" style={{ color: active ? BP.greenText : BP.faint }}>
          <Icon size={22} weight={active ? "fill" : "regular"} />
          {label}
        </span>
      ))}
    </div>
  );
}

export function EasyBuyScreen({ flowStage }) {
  const reduceMotion = useReducedMotion();
  const animated = Number.isInteger(flowStage);
  const entered = animated ? Math.min(Math.max(flowStage, 0), 6) : 6;
  const rawAmount = "500000".slice(0, entered);
  const amount = rawAmount ? faNumber.format(Number(rawAmount)) : "۰";
  const activeKey = animated && flowStage >= 1 && flowStage <= 6 ? "500000"[flowStage - 1] : null;
  const waiting = animated && flowStage >= 8 && flowStage < 15;
  const successful = animated && flowStage >= 15;

  if (successful) return (
    <ProductScreen>
      <Header title="خرید آسان" back={false} />
      <motion.div
        className="flex flex-1 flex-col items-center justify-center px-7 text-center"
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.1 } },
        }}
      >
        <motion.div
          variants={{
            hidden: { opacity: 0, scale: 0.9 },
            visible: { opacity: 1, scale: reduceMotion ? 1 : [0.9, 1.04, 1], transition: { duration: 0.3, ease: [0.2, 0.85, 0.3, 1] } },
          }}
        >
          <CheckCircle size={82} weight="fill" color={BP.green} />
        </motion.div>
        <motion.p
          className="mt-5 text-[25px] font-semibold"
          style={{ color: BP.text }}
          variants={{
            hidden: { opacity: 0, scale: 0.9 },
            visible: { opacity: 1, scale: reduceMotion ? 1 : [0.9, 1.04, 1], transition: { duration: 0.3, ease: [0.2, 0.85, 0.3, 1] } },
          }}
        >خرید موفق</motion.p>
        <motion.p
          className="mt-3 text-[14px] leading-relaxed"
          style={{ color: BP.muted }}
          variants={{
            hidden: { opacity: 0, scale: 0.9 },
            visible: { opacity: 1, scale: reduceMotion ? 1 : [0.9, 1.04, 1], transition: { duration: 0.3, ease: [0.2, 0.85, 0.3, 1] } },
          }}
        >۵۰۰٬۰۰۰ تومان بیت‌کوین خریدید.</motion.p>
      </motion.div>
    </ProductScreen>
  );

  return (
    <ProductScreen>
      <Header title="خرید آسان" back={false} />
      <div className="px-5">
        <div className="grid grid-cols-2 rounded-full p-1 text-[14px] font-semibold" style={{ background: BP.surface }}>
          <span className="rounded-full py-2 text-center" style={{ background: BP.green, color: "#062c20" }}>خرید</span>
          <span className="py-2 text-center" style={{ color: BP.muted }}>فروش</span>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-2xl px-4 py-3.5" style={{ background: BP.surface }}>
          <span className="flex items-center gap-2.5 text-[15px] font-semibold" style={{ color: BP.text }}>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F7931A] text-white">
              <CurrencyBtc size={17} weight="bold" />
            </span>
            بیت‌کوین
          </span>
          <CaretDown size={14} weight="bold" color={BP.muted} />
        </div>
        <div className="mt-3 rounded-xl px-4 pb-4 pt-5" style={{ background: BP.surface }}>
          <p className="text-[11.5px] font-medium" style={{ color: BP.muted }}>مبلغ پرداختی</p>
          <p className="mt-1 flex items-baseline gap-2 text-[30px] font-semibold tracking-[-0.02em]" style={{ color: BP.text }}>
            {amount}<span className="text-[14px] font-medium" style={{ color: BP.muted }}>تومان</span>
          </p>
          <p className="mt-2 text-[12px]" style={{ color: BP.faint }}>{entered === 6 ? <bdi dir="ltr">≈ ۰٫۰۰۰۷۱ BTC</bdi> : "مبلغ را وارد کنید"}</p>
        </div>
        <motion.div
          className="mt-5 flex h-[54px] items-center justify-center gap-2 rounded-xl text-[16px] font-semibold text-black"
          initial={false}
          animate={{ scale: flowStage === 7 ? 0.96 : 1, opacity: waiting ? 0.55 : 1 }}
          transition={{ duration: 0.2 }}
          style={{ background: BP.green }}
        >
          {waiting ? <CircleNotch size={18} /> : null}
          {waiting ? "در انتظار پرداخت" : flowStage === 7 ? "در حال انتقال به درگاه…" : "واریز"}
        </motion.div>
      </div>
      <div dir="ltr" className="my-3 grid flex-1 grid-cols-3 grid-rows-4 place-items-center px-6 text-center text-[22px] font-medium" style={{ color: BP.text }}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((key, index) => (
          <motion.span
            key={`${index}-${key && key === activeKey ? flowStage : "idle"}`}
            className="flex h-11 w-16 items-center justify-center rounded-xl"
            initial={{ backgroundColor: "rgba(0,0,0,0)", color: key === "⌫" ? BP.muted : BP.text, scale: 1 }}
            animate={{ backgroundColor: key && key === activeKey ? BP.raised : "rgba(0,0,0,0)", color: key && key === activeKey ? BP.greenText : key === "⌫" ? BP.muted : BP.text, scale: key && key === activeKey ? 1.2 : 1 }}
            transition={{ duration: 0.18 }}
          >{/^[0-9]$/.test(key) ? faNumber.format(Number(key)) : key}</motion.span>
        ))}
      </div>
      <TabBar />
    </ProductScreen>
  );
}

/* ——— Shaparak gateway (the trusted, familiar step) ——— */

export function GatewayScreen({ flowStage }) {
  const animated = Number.isInteger(flowStage);
  const field = (label, values, filled) => (
    <div className="min-w-0">
      <p className="mb-1.5 text-[14px] font-medium text-[var(--bp-muted)]">{label}</p>
      <div dir="ltr" className="flex gap-2">
        {values.map((value, index) => (
          <div key={index} className="grid h-10 min-w-0 flex-1 place-items-center rounded-md border border-[var(--bp-line)] bg-[var(--bp-raised)] text-[16px] font-semibold text-[var(--bp-ink)]">
            {filled && (
              <motion.span initial={animated ? { opacity: 0, y: 4 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                {value}
              </motion.span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
  const filled = (stage) => !animated || flowStage >= stage;
  const paying = animated && flowStage === 13;
  const successful = animated && flowStage >= 14;

  return (
    <ProductScreen gateway>
      <div className="flex items-center gap-3 bg-[var(--bp-gateway-head)] px-5 py-4 text-[var(--bp-gateway-head-ink)]">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--bp-gateway-chip-bg)]"><CreditCard size={22} /></span>
        <div className="flex-1">
          <p className="text-[17px] font-bold">درگاه پرداخت اینترنتی</p>
          <p className="text-[12px] text-[var(--bp-gateway-head-muted)]">شبکه پرداخت شاپرک</p>
        </div>
        <span className="rounded-md bg-[var(--bp-gateway-chip-bg)] px-2 py-1 text-[12px]">نمایش نمونه</span>
      </div>
      {successful ? (
        <motion.div
          className="flex flex-1 flex-col items-center justify-center px-8 pb-20 text-center"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <CheckCircle size={82} weight="fill" color={BP.greenText} />
          <p className="mt-5 text-[25px] font-semibold text-[var(--bp-ink)]">پرداخت موفق</p>
          <p className="mt-3 text-[14px] text-[var(--bp-muted)]">۵۰۰٬۰۰۰ تومان به بیت‌پین پرداخت شد.</p>
          <p className="mt-8 text-[12px] text-[var(--bp-muted)]">در حال بازگشت به بیت‌پین…</p>
        </motion.div>
      ) : (
        <>
          <div className="mx-4 mt-4 rounded-lg border border-[var(--bp-line)] bg-[var(--bp-surface)] px-4 py-3">
            <div className="flex items-center justify-between border-b border-[var(--bp-line)] pb-2">
              <p className="text-[15px] font-bold text-[var(--bp-ink)]">اطلاعات خرید</p>
              <span className="flex items-center gap-1 rounded-md bg-[var(--bp-info-tint)] px-2 py-1 text-[12px] font-medium text-[var(--bp-info-ink)]" aria-label="زمان باقی‌مانده">
                <Timer size={14} /> <bdi dir="ltr">۰۹:۲۸</bdi>
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[14px]">
              <span className="text-[var(--bp-muted)]">نام پذیرنده</span>
              <span className="font-semibold text-[var(--bp-ink)]">بیت‌پین</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[14px]">
              <span className="text-[var(--bp-muted)]">مبلغ تراکنش</span>
              <span className="text-[19px] font-bold text-[var(--bp-ink)]">۵٬۰۰۰٬۰۰۰ <span className="text-[13px] font-medium">ریال</span></span>
            </div>
          </div>
          <div className="mx-4 mt-3 space-y-3 rounded-lg border border-[var(--bp-line)] bg-[var(--bp-surface)] px-4 py-3">
            <p className="border-b border-[var(--bp-line)] pb-2 text-[15px] font-bold text-[var(--bp-ink)]">اطلاعات کارت</p>
            {field("شماره کارت", ["••••", "••••", "••••", "۶۴۰۷"], filled(9))}
            <div className="grid grid-cols-2 gap-3">
              {field("کد امنیتی (CVV2)", ["•••"], filled(10))}
              {field("تاریخ انقضا", ["••", "••"], filled(11))}
            </div>
            <div className="grid grid-cols-2 items-end gap-3">
              {field("رمز پویا", ["••••••"], filled(12))}
              <span className="grid h-10 place-items-center rounded-md border border-[var(--bp-line)] bg-[var(--bp-info-tint)] text-[13px] font-semibold text-[var(--bp-info-ink)]">درخواست رمز پویا</span>
            </div>
          </div>
          <div className="mx-4 mb-6 mt-auto flex gap-2 pt-4">
              <motion.div
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg text-[15px] font-semibold text-white"
              initial={false}
              animate={{ scale: paying ? 0.97 : 1, backgroundColor: paying ? "var(--bp-gateway-action-active)" : "var(--bp-gateway-action)" }}
              transition={{ duration: 0.2 }}
            >
              {paying ? <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}><CircleNotch size={16} /></motion.span> : <Lock size={16} weight="fill" />}
              {paying ? "در حال پرداخت…" : "پرداخت"}
            </motion.div>
            <span className="grid h-12 w-24 place-items-center rounded-lg border border-[var(--bp-line)] bg-[var(--bp-surface)] text-[14px] font-medium text-[var(--bp-muted)]">انصراف</span>
          </div>
        </>
      )}
    </ProductScreen>
  );
}

/* ——— Deposit method sheet ——— */

const METHODS = {
  initial: [
    { title: "کارت به کارت", note: "واریز تا ۱۰ دقیقه", icon: Timer },
    { title: "حساب به حساب", note: "سقف روزانه ۱۰۰ میلیون تومان", icon: Bank },
    { title: "واریز با شبا", note: "سقف روزانه ۱۰۰ میلیون تومان", icon: Bank },
    { title: "واریز مستقیم", note: "واریز تا ۱۰ دقیقه", icon: Lightning },
  ],
  grouped: [
    { title: "واریز بانکی", note: "کارت به کارت • پایا/ساتنا • حساب به حساب", icon: Bank, badge: "انتخاب بیشتر کاربران" },
    { title: "واریز مستقیم", note: "پرداخت خودکار از طریق مجوز برداشت بانکی", icon: Lightning },
    { title: "درگاه آنلاین", note: "در حال حاضر غیرفعال است", icon: CreditCard, disabled: true },
  ],
};

function MethodRow({ title, note, icon: Icon, badge, disabled }) {
  return (
    <div
      className="relative mb-2 flex min-h-[66px] items-center gap-3 rounded-xl border px-3 py-2.5"
      style={{ borderColor: BP.line, background: BP.surface, opacity: disabled ? 0.4 : 1 }}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: BP.raised, color: BP.text }}>
        <Icon size={19} />
      </span>
      <span className={`min-w-0 flex-1 ${badge ? "pt-3" : ""}`}>
        <span className="block text-[15px] font-semibold" style={{ color: BP.text }}>{title}</span>
        <span className="mt-0.5 block text-[12px]" style={{ color: BP.muted }}>{note}</span>
      </span>
      {badge ? (
        <span className="absolute -top-px -left-px flex items-center gap-1 rounded-tl-xl rounded-br-lg px-2 py-0.5 text-[11px] font-semibold text-[#080808]" style={{ background: "#599DF5" }}>
          <Star size={10} weight="fill" /> {badge}
        </span>
      ) : null}
      <CaretLeft size={14} weight="bold" color={BP.faint} />
    </div>
  );
}

function Backdrop() {
  return (
    <div className="flex flex-col px-4 pt-3" style={{ color: BP.text }}>
      <div className="flex items-center justify-between">
        <span className="text-xl font-bold">بیت‌پین</span>
        <ClockCounterClockwise size={22} />
      </div>
      <p className="mt-7 text-[13px]" style={{ color: BP.muted }}>ارزش کل دارایی</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[25px] font-semibold">۰ <small className="text-sm">تومان</small></span>
        <span className="rounded-xl px-5 py-2 text-sm font-semibold text-black" style={{ background: BP.green }}>واریز</span>
      </div>
    </div>
  );
}

function Sheet({ children, play = true, delay = 0.2 }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="absolute inset-x-0 bottom-0 z-10 rounded-t-[28px] border-t px-5 pb-8 pt-3"
      style={{ background: "var(--bp-sheet)", borderColor: BP.line }}
      initial={reduce ? false : { y: "100%" }}
      animate={{ y: play || reduce ? 0 : "100%" }}
      transition={{ type: "spring", stiffness: 210, damping: 28, delay }}
    >
      <span className="mx-auto mb-4 block h-1 w-10 rounded-full" style={{ background: BP.line }} />
      {children}
    </motion.div>
  );
}

export function MethodSheetScreen({ variant = "initial", play = true }) {
  return (
    <ProductScreen>
      <Backdrop />
      <div className="absolute inset-0 bg-black/40" />
      <Sheet play={play}>
        <p className="mb-4 text-start text-[18px] font-semibold" style={{ color: BP.text }}>انتخاب روش واریز</p>
        <p className="mb-2.5 text-[12px] font-medium" style={{ color: BP.muted }}>واریز تومانی</p>
        {METHODS[variant].map((m) => (
          <MethodRow key={m.title} {...m} />
        ))}
        <p className="mb-2.5 mt-4 text-[12px] font-medium" style={{ color: BP.muted }}>در کیف پول دیگری رمزارز دارید؟</p>
        <MethodRow title="واریز رمزارز" note="انتقال به کیف پول از طریق شبکه بلاکچین" icon={CurrencyBtc} />
      </Sheet>
    </ProductScreen>
  );
}

/** A chooser sheet for installed banking apps, shown before the manual transfer. */
export function BankAppChooserScreen({ play = true }) {
  const banks = [
    { name: "همراه‌بانک ملت", detail: "بانک ملت", color: "#D9534F", selected: true },
    { name: "بام", detail: "بانک ملی ایران", color: "#3977B8" },
    { name: "همراه‌بانک تجارت", detail: "بانک تجارت", color: "#2E9E5B" },
    { name: "همراه‌بانک سامان", detail: "بانک سامان", color: "#7754A7" },
  ];

  return (
    <ProductScreen>
      <Header title="واریز با شبا" />
      <div className="mx-5 flex flex-1 flex-col gap-3">
        <div className="rounded-xl px-4 py-4" style={{ background: BP.surface }}>
          <p className="text-[12px]" style={{ color: BP.muted }}>مبلغ واریز</p>
          <p className="mt-1 text-[20px] font-semibold" style={{ color: BP.text }}>۵٬۰۰۰٬۰۰۰ تومان</p>
        </div>
        <div className="rounded-xl border px-4 py-4" style={{ borderColor: BP.line }}>
          <p className="text-[12px]" style={{ color: BP.muted }}>حساب مقصد</p>
          <p className="mt-1 font-semibold" style={{ color: BP.text }}>بیت‌پین · شرکت سنا ایمن مبادله</p>
        </div>
        <p className="text-[13px] leading-6" style={{ color: BP.muted }}>
          برای ادامه، اپ بانکی موردنظرتان را انتخاب کنید.
        </p>
      </div>
      <div className="absolute inset-0 z-[5] bg-black/45" />
      <Sheet play={play} delay={0.05}>
        <p className="text-start text-[18px] font-semibold" style={{ color: BP.text }}>انتخاب اپ بانکی</p>
        <p className="mb-3 mt-1 text-start text-[12px]" style={{ color: BP.muted }}>یکی از اپ‌های نصب‌شده روی گوشی را انتخاب کنید.</p>
        <div className="space-y-2">
          {banks.map((bank) => (
            <div
              key={bank.name}
              className="flex h-[58px] items-center gap-3 rounded-xl border px-3"
              style={{ background: BP.surface, borderColor: bank.selected ? BP.greenText : BP.line }}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: bank.color }}>
                <Bank size={20} weight="fill" />
              </span>
              <span className="min-w-0 flex-1 text-start">
                <span className="block truncate text-[13px] font-semibold" style={{ color: BP.text }}>{bank.name}</span>
                <span className="block text-[10px]" style={{ color: BP.muted }}>{bank.detail} · نصب‌شده</span>
              </span>
              <span
                className="grid size-[18px] shrink-0 place-items-center rounded-full border"
                style={{ borderColor: bank.selected ? BP.greenText : BP.faint, background: bank.selected ? BP.greenText : "transparent" }}
              >
                {bank.selected ? <span className="size-2 rounded-full bg-white" /> : null}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex h-11 items-center justify-center rounded-xl text-[14px] font-semibold text-black" style={{ background: BP.green }}>
          ادامه با بانک ملت
        </div>
      </Sheet>
    </ProductScreen>
  );
}

/* ——— SHEBA instructions (the manual transfer) ——— */

function InfoRow({ label, value, copy }) {
  return (
    <div className="flex items-center justify-between py-2 text-[13px]">
      <span style={{ color: BP.muted }}>{label}</span>
      <span className="flex items-center gap-1.5 font-semibold" style={{ color: BP.text }}>
        <bdi>{value}</bdi>
        {copy ? <Copy size={14} color={BP.muted} /> : null}
      </span>
    </div>
  );
}

function Select({ label, value, swatch }) {
  return (
    <div className="mb-3">
      <p className="mb-1.5 text-[11.5px] font-medium" style={{ color: BP.muted }}>{label}</p>
      <div className="flex h-[48px] items-center justify-between rounded-xl px-4" style={{ background: BP.raised }}>
        <span className="flex items-center gap-2.5 text-[14px] font-semibold" style={{ color: BP.text }}>
          <span className="grid size-8 place-items-center rounded-lg" style={{ background: swatch, color: "#fff" }}><Bank size={19} /></span>
          <bdi>{value}</bdi>
        </span>
        <CaretDown size={14} weight="bold" color={BP.muted} />
      </div>
    </div>
  );
}

export function ShebaScreen({ dim = false, children }) {
  return (
    <ProductScreen>
      <div className={`flex flex-1 flex-col transition-opacity duration-500 ${dim ? "opacity-40 blur-[1.5px]" : ""}`}>
        <Header title="واریز با شبا" />
        <div className="mx-5 flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: BP.surface }}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: "var(--bp-green-tint)", color: BP.greenText }}>
            <Bank size={19} weight="fill" />
          </span>
          <p className="text-[12.5px] leading-[1.5]" style={{ color: BP.muted }}>
            مناسب واریزهای <span style={{ color: BP.greenText }}>بیش از ۱۰ میلیون تومان</span>؛ تسویه در چرخهٔ بعدی بانک.
          </p>
        </div>
        <div className="mx-5 mt-4 rounded-xl border p-4" style={{ borderColor: BP.line }}>
          <Select label="از حساب شما" value="IR۶۷ ۲۱۸۲ •••• ۲۳۰۴" swatch="#D9534F" />
          <Select label="بانک مقصد بیت‌پین" value="بانک توسعه تعاون" swatch="#2E9E5B" />
          <div className="mt-1 rounded-xl px-3.5 py-1.5" style={{ background: BP.surface }}>
            <InfoRow label="شماره شبا" value="IR۶۷ ۲۱۸۲ ۹۳۱۹ ••••" copy />
            <InfoRow label="نام صاحب حساب" value="شرکت سنا ایمن مبادله" />
            <InfoRow label="بابت" value="خرید کالا و خدمات" />
          </div>
        </div>
        <div className="mx-5 mt-3 rounded-xl px-4 py-3 text-[14px] leading-[1.65]" style={{ background: "var(--bp-warning-tint)", color: "var(--bp-warning-ink)" }}>
          از حساب انتخاب‌شده، از طریق همراه‌بانک یا شعبهٔ بانک واریز کنید.
        </div>
        <div className="mx-5 mt-auto mb-8 flex h-[52px] items-center justify-center gap-2 rounded-xl text-[15px] font-semibold text-black" style={{ background: BP.green }}>
          <Copy size={17} weight="bold" /> کپی شماره شبا
        </div>
      </div>
      {children}
    </ProductScreen>
  );
}

/* ——— Explorations before the study ——— */

export function SourceCardScreen({ play = true }) {
  const card = (bank, swatch, ending, fast) => (
    <div key={bank} className="mb-2.5 rounded-xl border p-3.5" style={{ borderColor: BP.line, background: BP.surface }}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-[14px] font-semibold" style={{ color: BP.text }}>
          <span className="grid size-8 place-items-center rounded-lg" style={{ background: swatch, color: "#fff" }}><Bank size={19} /></span>
          {bank}
        </span>
        {fast ? (
          <span className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: "var(--bp-green-tint)", color: BP.greenText }}>
            <Lightning size={10} weight="fill" /> کمتر از ۱۰ دقیقه
          </span>
        ) : null}
      </div>
      <bdi dir="ltr" className="mt-2 block text-end text-[15px]" style={{ color: BP.muted }}>••••  ••••  ••••  {ending}</bdi>
    </div>
  );
  return (
    <ProductScreen>
      <Backdrop />
      <div className="absolute inset-0 bg-black/40" />
      <Sheet play={play}>
        <p className="mb-2 text-start text-[18px] font-semibold" style={{ color: BP.text }}>انتخاب کارت مبدأ</p>
        <p className="mb-4 text-start text-[14px] leading-[1.5]" style={{ color: BP.muted }}>
          مبلغ واریزی از کارت بانک‌های همکار زودتر به کیف پول شما می‌رسد.
        </p>
        <p className="mb-2 text-[12px] font-medium" style={{ color: BP.muted }}>آخرین کارت استفاده‌شده</p>
        {card("بلوبانک", "#2B6BE6", "۶۴۰۷", true)}
        <p className="mb-2 mt-3 text-[12px] font-medium" style={{ color: BP.muted }}>سایر کارت‌ها</p>
        {card("اقتصاد نوین", "#7A4FE0", "۳۲۱۸", true)}
        {card("سپه", "#D9534F", "۵۲۰۹", false)}
      </Sheet>
    </ProductScreen>
  );
}

export function BankMatchScreen({ play = true }) {
  const bank = (name, swatch, tag, active) => (
    <div
      key={name}
      className="mb-2 flex items-center justify-between rounded-xl border px-4 py-3"
      style={{ borderColor: active ? BP.green : BP.line, background: BP.surface }}
    >
      <span className="flex items-center gap-2.5 text-[14px] font-semibold" style={{ color: BP.text }}>
        <span className="grid size-8 place-items-center rounded-lg" style={{ background: swatch, color: "#fff" }}><Bank size={19} /></span>
        {name}
      </span>
      {tag}
    </div>
  );
  return (
    <ShebaScreen dim>
      <div className="absolute inset-0 z-[5] bg-black/40" />
      <Sheet play={play}>
        <p className="mb-4 text-start text-[18px] font-semibold" style={{ color: BP.text }}>انتخاب بانک مقصد</p>
        {bank(
          "بلوبانک",
          "#2B6BE6",
          <span className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: "var(--bp-green-tint)", color: BP.greenText }}>
            <Lightning size={10} weight="fill" /> هم‌بانک با کارت شما
          </span>,
          true,
        )}
        {bank("ایران و ونزوئلا", "#E0A43B")}
        {bank(
          "گردشگری",
          "#C0392B",
          <span className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: "var(--bp-warning-tint)", color: BP.amber }}>
            واریز دیرتر
          </span>,
        )}
      </Sheet>
    </ShebaScreen>
  );
}

/* ——— The context bridge ——— */

const BRIDGE = {
  v1: {
    title: "واریز از طریق درگاه آنلاین در دسترس نیست",
    body: "در حال حاضر امکان واریز از طریق درگاه آنلاین وجود ندارد. برای افزایش موجودی کیف پول بیت‌پین می‌توانید از روش‌های واریز بانکی، شامل کارت به کارت، حساب به حساب و انتقال با شبا، یا از واریز مستقیم استفاده کنید.",
    cta: "متوجه شدم",
  },
  v2: {
    title: "درگاه پرداخت همهٔ صرافی‌های رمزارز ایران موقتاً بسته است",
    body: "تا بازگشایی درگاه‌ها، می‌توانید با کارت به کارت یا انتقال بانکی، امن و مستقیم به بیت‌پین واریز کنید.",
    cta: "مشاهده روش‌های واریز",
  },
};

export function BridgeSheetScreen({ version = "v2", play = true }) {
  const copy = BRIDGE[version];
  return (
    <ShebaScreen dim>
      <div className="absolute inset-0 z-[5] bg-black/45" />
      <Sheet play={play} delay={version === "v1" ? 0.25 : 0.49}>
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full" style={{ background: "var(--bp-info-tint)" }}>
          <Info size={30} weight="fill" color="var(--bp-info-ink)" />
        </span>
        <p className="text-center text-[18px] font-semibold leading-snug" style={{ color: BP.text }}>{copy.title}</p>
        <p className="mt-2.5 text-center text-[15px] leading-[1.6]" style={{ color: BP.muted }}>{copy.body}</p>
        <div className="mt-6 flex h-[52px] items-center justify-center rounded-xl text-[15px] font-semibold text-black" style={{ background: BP.green }}>
          {copy.cta}
        </div>
      </Sheet>
    </ShebaScreen>
  );
}

