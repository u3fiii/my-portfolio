/** Persian product-screen reconstructions for the historical deposit flow. */
import {
  ArrowRight,
  Bank,
  CaretDown,
  CaretLeft,
  CheckCircle,
  CircleNotch,
  ClockCounterClockwise,
  Copy,
  CreditCard,
  CurrencyBtc,
  Info,
  Lightning,
  Lock,
  Question,
  Star,
  Timer,
} from "@phosphor-icons/react";
import { animate, AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Lottie from "lottie-react";
import paymentSuccessAnimation from "../../assets/lottie/iconly/payment-success.json";
import selectionCheckmark from "../../assets/lottie/iconly/selection-checkmark.json";
import homeIcon from "../../assets/icons/iconly/bitpin/Home.svg";
import chartIcon from "../../assets/icons/iconly/bitpin/Chart.svg";
import tradeIcon from "../../assets/icons/iconly/bitpin/Swap.svg";
import walletIcon from "../../assets/icons/iconly/bitpin/Wallet.svg";
import { StatusBar } from "./PhoneFrame.jsx";
import { Screen } from "./interaction.jsx";
import { bitpinPurchase } from "./bitpinPurchase.js";
import "./bitpin.css";

const UI_ENTER = [0.22, 1, 0.36, 1];
const UI_EXIT = [0.4, 0, 1, 1];

const BP = {
  bg: "var(--bp-bg)",
  sheet: "var(--bp-sheet)",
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

const bankLogos = import.meta.glob("../../assets/banks/{*,dark/*}.svg", {
  eager: true,
  import: "default",
  query: "?url",
});

function BankLogo({ bank, size = 32 }) {
  return (
    <span className="bitpin-bank-logo" style={{ width: size, height: size }}>
      <img className="bitpin-bank-logo__light" alt="" src={bankLogos[`../../assets/banks/${bank}.svg`]} />
      <img className="bitpin-bank-logo__dark" alt="" src={bankLogos[`../../assets/banks/dark/${bank}.svg`]} />
    </span>
  );
}

function ProductScreen({ children, gateway = false }) {
  return (
    <div dir="rtl" lang="fa" className={`bitpin-screen h-full ${gateway ? "bitpin-gateway" : ""}`}>
      <Screen ripple={false} className="flex h-full flex-col" style={{ background: BP.bg, color: BP.text }}>
        <StatusBar color={gateway ? "var(--bp-gateway-head-ink)" : BP.text} background={gateway ? "var(--bp-gateway-head)" : BP.bg} />
        {children}
      </Screen>
    </div>
  );
}

const faNumber = new Intl.NumberFormat("fa-IR");
const faBitcoin = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 5, useGrouping: false });
const purchaseStages = bitpinPurchase.stages;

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

const bitpinTabs = [
  { icon: homeIcon, label: "خانه" },
  { icon: chartIcon, label: "بازارها" },
  { icon: tradeIcon, label: "معامله" },
  { label: "خرید آسان" },
  { icon: walletIcon, label: "کیف پول" },
];

function TabBar({ activeTab = "خرید آسان" }) {
  return (
    <div className="bitpin-tabs" role="list" aria-label="تب‌های بیت‌پین">
      {bitpinTabs.map(({ icon, label }) => (
        <span key={label} role="listitem" className="bitpin-tabs__item" aria-current={label === activeTab || undefined} aria-label={label} title={label}>
          {icon
            ? <span className="bitpin-tabs__icon" aria-hidden="true" style={{ maskImage: `url("${icon}")` }} />
            : <Lightning size={21} weight={label === activeTab ? "fill" : "regular"} aria-hidden="true" />}
        </span>
      ))}
    </div>
  );
}

const cryptoLogos = import.meta.glob("../../assets/crypto/*.svg", {
  eager: true,
  import: "default",
  query: "?url",
});

const buyCoins = [
  { symbol: "ETH", label: "اتریوم" },
  { symbol: "USDT", label: "تتر" },
  { symbol: "SOL", label: "سولانا" },
  { symbol: "BNB", label: "بی‌ان‌بی" },
  { symbol: "BTC", label: "بیت‌کوین" },
  { symbol: "XRP", label: "ریپل" },
  { symbol: "ADA", label: "کاردانو" },
];

function CryptoLogo({ symbol, className = "" }) {
  const logo = cryptoLogos[`../../assets/crypto/${symbol.toLowerCase()}.svg`];
  return <img alt="" className={`bitpin-crypto-logo ${className}`} src={logo} />;
}

function BuyCoinList({ listRef, targetRef, selectedSymbol, onSelect }) {
  return (
    <ul className="bitpin-buy-menu__list" ref={listRef} data-lenis-prevent aria-label="رمزارزها">
      {buyCoins.map(({ symbol, label }) => {
        const selected = selectedSymbol === symbol;
        const content = (
          <>
            <CryptoLogo symbol={symbol} />
            <span className="bitpin-buy-menu__coin-text">
              <strong>{label}</strong>
              <bdi dir="ltr">{symbol}</bdi>
            </span>
          </>
        );
        return onSelect ? (
          <li key={symbol}>
            <button type="button" className="bitpin-buy-menu__coin bitpin-choice-button" data-selected={selected} aria-pressed={selected} onClick={() => onSelect(symbol)}>
              {content}
              {selected ? <CheckCircle size={20} weight="fill" color={BP.muted} aria-hidden="true" /> : null}
            </button>
          </li>
        ) : (
          <motion.li
            key={symbol}
            ref={symbol === "BTC" ? targetRef : undefined}
            className="bitpin-buy-menu__coin"
            data-selected={selected}
            animate={{ scale: selected ? [1, 0.98, 1] : 1 }}
            transition={{ duration: 0.26 }}
          >
            {content}
            {selected ? (
              <span className="bitpin-buy-menu__check" aria-hidden="true">
                <Lottie animationData={selectionCheckmark} loop={false} />
              </span>
            ) : null}
          </motion.li>
        );
      })}
    </ul>
  );
}

function BuyCoinMenu({ committed, id, selectedSymbol, onSelect }) {
  const reduce = useReducedMotion();
  const listRef = useRef(null);
  const targetRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    const target = targetRef.current;
    if (onSelect || !list || !target) return;
    let scroll;
    const timer = window.setTimeout(() => {
      const centered = target.offsetTop - (list.clientHeight - target.offsetHeight) / 2;
      const end = Math.min(list.scrollHeight - list.clientHeight, Math.max(0, centered));
      scroll = animate(list.scrollTop, end, {
        duration: 0.53,
        ease: [0.26, 0.74, 0.36, 1],
        onUpdate: (position) => { list.scrollTop = position; },
      });
    }, 265);
    return () => { window.clearTimeout(timer); scroll?.stop(); };
  }, [onSelect]);

  return (
    <motion.div
      id={id}
      className="bitpin-buy-menu"
      initial={reduce ? false : { opacity: 0, y: -4, clipPath: "inset(0 0 42% 0 round 16px)" }}
      animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0 round 16px)" }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -3, clipPath: "inset(0 0 23% 0 round 16px)", transition: { duration: 0.16, ease: UI_EXIT } }}
      transition={reduce ? { duration: 0 } : { duration: 0.22, ease: UI_ENTER, opacity: { duration: 0.16 } }}
    >
      <div className="bitpin-buy-menu__heading">انتخاب رمزارز</div>
      <BuyCoinList listRef={listRef} targetRef={targetRef} selectedSymbol={onSelect ? selectedSymbol : committed ? "BTC" : undefined} onSelect={onSelect} />
    </motion.div>
  );
}

const amountKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];

function normalizeToman(value) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[^0-9]/g, "")
    .replace(/^0+(?=[0-9])/, "")
    .slice(0, 10);
}

export function EasyBuyScreen({ flowStage, purchaseExample = false, onDeposit, onInteraction }) {
  const interactive = Boolean(onDeposit);
  const reduce = useReducedMotion();
  const pickerId = useId();
  const pickerTrigger = useRef(null);
  const pickerField = useRef(null);
  const [pickedSymbol, setPickedSymbol] = useState("BTC");
  const [manualAmount, setManualAmount] = useState(() => String(bitpinPurchase.exampleToman));
  const [manualMenuOpen, setManualMenuOpen] = useState(false);
  const animated = Number.isInteger(flowStage);
  const completedAmount = animated || purchaseExample ? bitpinPurchase.purchaseToman : bitpinPurchase.exampleToman;
  const entered = animated ? Math.min(bitpinPurchase.digits.length, Math.max(0, flowStage - purchaseStages.firstDigit + 1)) : 0;
  const rawAmount = interactive ? manualAmount : animated ? bitpinPurchase.digits.slice(0, entered) : String(completedAmount);
  const numericAmount = Number(rawAmount);
  const amount = faNumber.format(numericAmount);
  const amountReady = interactive ? numericAmount > 0 : numericAmount === completedAmount;
  const activeKey = animated ? bitpinPurchase.digits[flowStage - purchaseStages.firstDigit] : null;
  const waiting = animated && flowStage >= purchaseStages.submit;
  const menuOpen = flowStage === purchaseStages.menu || flowStage === purchaseStages.picked;
  const coinChosen = !animated || flowStage >= purchaseStages.firstDigit;
  const selectedCoin = buyCoins.find(({ symbol }) => symbol === pickedSymbol);
  const Entry = interactive ? "form" : "div";
  const PickerTrigger = interactive ? "button" : "div";
  const DepositButton = interactive ? motion.button : motion.div;

  useEffect(() => {
    if (!manualMenuOpen) return;
    const dismissOutside = (event) => {
      if (!pickerField.current?.contains(event.target)) setManualMenuOpen(false);
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [manualMenuOpen]);

  function closePicker() {
    setManualMenuOpen(false);
    requestAnimationFrame(() => pickerTrigger.current?.focus());
  }

  function submitAmount(event) {
    event.preventDefault();
    if (amountReady) onDeposit({ amount: numericAmount, symbol: pickedSymbol });
  }

  return (
    <ProductScreen>
      <Header title="خرید آسان" back={false} />
      <Entry
        className="flex min-h-0 flex-1 flex-col"
        onFocusCapture={interactive ? onInteraction : undefined}
        onSubmit={interactive ? submitAmount : undefined}
      >
        <div className="px-5">
          <div className="grid grid-cols-2 rounded-full p-1 text-[14px] font-semibold" style={{ background: BP.surface }}>
            <span className="bitpin-hover-action rounded-full py-2 text-center" style={{ background: BP.green, color: "#062c20" }}>خرید</span>
            <span className="bitpin-hover-surface rounded-full py-2 text-center" style={{ color: BP.muted }}>فروش</span>
          </div>
          <div
            className="relative mt-3"
            ref={pickerField}
            onBlur={interactive ? (event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setManualMenuOpen(false);
            } : undefined}
            onKeyDown={interactive ? (event) => {
              if (event.key === "Escape" && manualMenuOpen) {
                event.stopPropagation();
                closePicker();
              }
            } : undefined}
          >
            <PickerTrigger
              ref={pickerTrigger}
              className="bitpin-buy-picker flex w-full items-center justify-between rounded-2xl px-4 py-3.5"
              data-open={menuOpen || manualMenuOpen}
              {...(interactive ? {
                type: "button",
                "aria-label": `انتخاب رمزارز: ${selectedCoin.label}`,
                "aria-expanded": manualMenuOpen,
                "aria-controls": manualMenuOpen ? pickerId : undefined,
                onClick: () => { onInteraction?.(); setManualMenuOpen((open) => !open); },
              } : {})}
            >
              <span className="flex items-center gap-2.5 text-[15px] font-semibold">
                {coinChosen ? <CryptoLogo symbol={pickedSymbol} className="bitpin-buy-picker__logo" /> : null}
                {coinChosen ? selectedCoin.label : "انتخاب رمزارز"}
              </span>
              <motion.span className="flex" initial={false} animate={{ rotate: menuOpen || manualMenuOpen ? 180 : 0 }} transition={{ duration: reduce ? 0 : 0.22 }} style={{ color: BP.muted }}>
                <CaretDown size={14} weight="bold" />
              </motion.span>
            </PickerTrigger>
            <AnimatePresence>
              {menuOpen ? <BuyCoinMenu committed={flowStage === purchaseStages.picked} /> : null}
              {manualMenuOpen ? (
                <BuyCoinMenu
                  id={pickerId}
                  selectedSymbol={pickedSymbol}
                  onSelect={(symbol) => { setPickedSymbol(symbol); closePicker(); }}
                />
              ) : null}
            </AnimatePresence>
          </div>
          <div className="bitpin-hover-surface mt-3 rounded-xl px-4 pb-4 pt-5" style={{ background: BP.surface }}>
            <p className="text-[11.5px] font-medium" style={{ color: BP.muted }}>مبلغ پرداختی</p>
            <p className="mt-1 flex items-baseline gap-2 text-[30px] font-semibold tracking-[-0.02em]" style={{ color: BP.text }}>
              {interactive ? (
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  aria-label="مبلغ پرداختی به تومان"
                  dir="ltr"
                  className="bitpin-amount-entry min-w-0 bg-transparent outline-none"
                  style={{ width: `${Math.max(1, amount.length)}ch` }}
                  value={manualAmount ? amount : ""}
                  placeholder="۰"
                  onChange={(event) => setManualAmount(normalizeToman(event.target.value))}
                />
              ) : (
                <motion.span
                  key={amount}
                  initial={activeKey ? { opacity: 0.72, y: 2 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: UI_ENTER }}
                >
                  {amount}
                </motion.span>
              )}
              <span className="text-[14px] font-medium" style={{ color: BP.muted }}>تومان</span>
            </p>
            <p className="mt-2 text-[12px]" style={{ color: BP.faint }}>{amountReady && pickedSymbol === "BTC" ? <bdi dir="ltr">≈ {faBitcoin.format(bitpinPurchase.bitcoinFor(numericAmount))} BTC</bdi> : amountReady ? "آمادهٔ واریز" : "مبلغ را وارد کنید"}</p>
          </div>
          <DepositButton
            {...(interactive ? { type: "submit", disabled: !amountReady } : {})}
            whileTap={interactive && !reduce ? { scale: 0.975 } : undefined}
            className="bitpin-hover-action mt-5 w-full flex h-[54px] items-center justify-center gap-2 rounded-xl text-[16px] font-semibold text-black"
            initial={false}
            animate={{ scale: flowStage === purchaseStages.submit ? [1, 0.975, 1] : 1, opacity: !waiting && (interactive || animated) && !amountReady ? 0.65 : 1 }}
            transition={{ duration: 0.23, ease: UI_ENTER }}
            style={{ background: BP.green }}
          >
            {waiting ? <Spinner size={18} /> : null}
            {waiting ? "در حال انتقال به درگاه…" : animated || purchaseExample ? "پرداخت" : "واریز"}
          </DepositButton>
        </div>
        <div dir="ltr" className="my-3 grid flex-1 grid-cols-3 grid-rows-4 place-items-center px-6 text-center text-[22px] font-medium" style={{ color: BP.text }}>
          {amountKeys.map((key) => {
            const pressed = key === activeKey;
            const Key = interactive && key ? motion.button : motion.span;
            const keyLabel = /^[0-9]$/.test(key) ? faNumber.format(Number(key)) : key;
            return (
              <Key
                key={key}
                {...(interactive && key ? {
                  type: "button",
                  "aria-label": key === "⌫" ? "پاک کردن رقم آخر" : keyLabel,
                  onClick: () => setManualAmount((value) => key === "⌫" ? value.slice(0, -1) : normalizeToman(value + key)),
                  whileTap: reduce ? undefined : { scale: 0.94 },
                } : {})}
                className="bitpin-hover-surface relative flex h-11 w-16 items-center justify-center rounded-xl"
                style={{ color: pressed ? BP.greenText : key === "⌫" ? BP.muted : BP.text }}
              >
                {pressed ? (
                  <motion.span
                    key={flowStage}
                    aria-hidden
                    className="absolute inset-0 rounded-xl bg-[var(--bp-green-tint)]"
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: [0, 1, 0.65], scale: [0.88, 0.96, 1] }}
                    transition={{ duration: 0.1, ease: UI_ENTER }}
                  />
                ) : null}
                <span className="relative">{keyLabel}</span>
              </Key>
            );
          })}
        </div>
      </Entry>
      <TabBar />
    </ProductScreen>
  );
}

function Spinner({ size }) {
  return (
    <motion.span className="flex" aria-hidden="true" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.85, ease: "linear" }}>
      <CircleNotch size={size} />
    </motion.span>
  );
}

/* ——— Shaparak gateway (the trusted, familiar step) ——— */

export function GatewayScreen({ flowStage, purchaseExample = false }) {
  const animated = Number.isInteger(flowStage);
  const amount = animated || purchaseExample ? bitpinPurchase.purchaseToman : bitpinPurchase.exampleToman;
  const field = (label, values, stage) => {
    const filled = !animated || flowStage >= stage;
    const active = animated && flowStage === stage;
    return (
      <div className="min-w-0">
        <p className="mb-1.5 text-[14px] font-medium text-[var(--bp-muted)]">{label}</p>
        <div dir="ltr" className="flex gap-2">
          {values.map((value, index) => (
            <div
              key={index}
              className="bitpin-gateway__field grid h-10 min-w-0 flex-1 place-items-center rounded-md border bg-[var(--bp-raised)] text-[16px] font-semibold text-[var(--bp-ink)]"
              data-active={active}
            >
              {filled && (
                <motion.span initial={animated ? { opacity: 0, y: 2 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.14, delay: index * 0.021, ease: UI_ENTER }}>
                  {value}
                </motion.span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };
  const paying = flowStage === purchaseStages.pay;
  const disabled = animated && (flowStage < purchaseStages.gateway || flowStage >= purchaseStages.confirmation);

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
      <motion.div
        className={`flex min-h-0 flex-1 flex-col transition-[opacity,filter] duration-500 ${disabled ? "pointer-events-none" : ""}`}
        initial={false}
        animate={{ opacity: disabled ? 0.7 : 1 }}
        transition={{ duration: 0.3, ease: UI_ENTER }}
        aria-disabled={disabled}
      >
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
              <span className="text-[19px] font-bold text-[var(--bp-ink)]">{faNumber.format(amount * 10)} <span className="text-[13px] font-medium">ریال</span></span>
            </div>
          </div>
          <div className="mx-4 mt-3 space-y-3 rounded-lg border border-[var(--bp-line)] bg-[var(--bp-surface)] px-4 py-3">
            <p className="border-b border-[var(--bp-line)] pb-2 text-[15px] font-bold text-[var(--bp-ink)]">اطلاعات کارت</p>
            {field("شماره کارت", ["••••", "••••", "••••", "۶۴۰۷"], purchaseStages.card)}
            <div className="grid grid-cols-2 gap-3">
              {field("کد امنیتی (CVV2)", ["•••"], purchaseStages.cvv)}
              {field("تاریخ انقضا", ["••", "••"], purchaseStages.expiry)}
            </div>
            <div className="grid grid-cols-2 items-end gap-3">
              {field("رمز پویا", ["••••••"], purchaseStages.password)}
              <span className="bitpin-hover-row grid h-10 place-items-center rounded-md border border-[var(--bp-line)] bg-[var(--bp-info-tint)] text-[13px] font-semibold text-[var(--bp-info-ink)]">درخواست رمز پویا</span>
            </div>
          </div>
          <div className="mx-4 mb-6 mt-auto flex gap-2 pt-4">
              <motion.div
              className="bitpin-hover-action bitpin-gateway__pay flex h-12 flex-1 items-center justify-center gap-2 rounded-lg text-[15px] font-semibold text-white"
              initial={false}
              animate={{ scale: paying ? [1, 0.98, 1] : 1 }}
              data-paying={paying}
              transition={{ duration: 0.22, ease: UI_ENTER }}
            >
              {paying ? <Spinner size={16} /> : <Lock size={16} weight="fill" />}
              {paying ? "در حال پرداخت…" : "پرداخت"}
            </motion.div>
            <span className="bitpin-hover-row grid h-12 w-24 place-items-center rounded-lg border border-[var(--bp-line)] bg-[var(--bp-surface)] text-[14px] font-medium text-[var(--bp-muted)]">انصراف</span>
          </div>
      </motion.div>
    </ProductScreen>
  );
}

function PaymentConfirmation() {
  const reduce = useReducedMotion();
  const enter = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 8, scale: 0.96 },
    animate: {
      opacity: 1,
      y: 0,
      scale: reduce ? 1 : [0.96, 1.025, 1],
      transition: { duration: reduce ? 0 : 0.3, delay: reduce ? 0 : delay, ease: UI_ENTER },
    },
  });
  return (
    <motion.section
      aria-label="تأیید پرداخت"
      className="absolute inset-0 z-20 flex flex-col"
      style={{ background: BP.bg, color: BP.text }}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.26, ease: UI_ENTER }}
    >
      <StatusBar color={BP.text} background={BP.bg} />
      <div className="flex flex-1 flex-col items-center justify-center px-7 text-center">
        <motion.span
          aria-hidden="true"
          className="bitpin-payment-success__icon grid size-24 place-items-center rounded-full"
          initial={reduce ? false : { opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.35, delay: reduce ? 0 : 0.1 }}
        >
          {reduce ? <CheckCircle size={51} weight="bold" /> : (
            <Lottie animationData={paymentSuccessAnimation} loop={false} style={{ width: 80, height: 80 }} />
          )}
        </motion.span>
        <motion.h2 className="mt-6 text-[26px] font-bold" {...enter(0.42)}>پرداخت موفق</motion.h2>
        <motion.p className="mt-2 text-[15px] leading-relaxed" style={{ color: BP.muted }} {...enter(0.52)}>
          خرید {faNumber.format(bitpinPurchase.purchaseToman)} تومانی بیت‌کوین انجام شد.
        </motion.p>
      </div>
      <motion.div className="mx-5 mb-8" {...enter(0.62)}>
        <span className="bitpin-hover-action flex h-[52px] w-full items-center justify-center rounded-xl text-[15px] font-semibold text-black" style={{ background: BP.green }}>
          بازگشت به خانه
        </span>
      </motion.div>
    </motion.section>
  );
}

/** Wallet preview and the full-screen confirmation shown after payment. */
export function WalletSuccessScreen({ flowStage = purchaseStages.confirmation }) {
  const showingConfirmation = flowStage >= purchaseStages.confirmation;

  return (
    <ProductScreen>
      <div className="flex min-h-0 flex-1 flex-col" inert={showingConfirmation || undefined}>
        <Header title="کیف پول" back={false} />
        <div className="px-5 pt-3" style={{ color: BP.text }}>
          <p className="text-[12px]" style={{ color: BP.muted }}>ارزش کل دارایی</p>
          <div className="mt-1 flex items-center justify-between">
            <p className="text-[22px] font-semibold">{faNumber.format(bitpinPurchase.purchaseToman)} <small className="text-[12px] font-medium" style={{ color: BP.muted }}>تومان</small></p>
            <span className="rounded-lg px-3 py-1.5 text-[12px] font-semibold text-black" style={{ background: BP.green }}>واریز</span>
          </div>
          <p className="mb-3 mt-6 text-[14px] font-semibold">دارایی‌های من</p>
          {[{ name: "بیت‌کوین", amount: `${faBitcoin.format(bitpinPurchase.bitcoinFor(bitpinPurchase.purchaseToman))} BTC`, icon: <CurrencyBtc size={17} weight="bold" />, color: "#F7931A" }, { name: "تومان", amount: "۰ تومان", icon: <span className="text-[13px]">ت</span>, color: "#337B63" }].map((asset) => (
            <div key={asset.name} className="bitpin-hover-surface mb-2 flex items-center justify-between rounded-xl px-3 py-3" style={{ background: BP.surface }}>
              <span className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-full text-white" style={{ background: asset.color }}>{asset.icon}</span><span className="text-[13px] font-semibold">{asset.name}</span></span>
              <bdi dir="ltr" className="text-[12px]" style={{ color: BP.muted }}>{asset.amount}</bdi>
            </div>
          ))}
        </div>
        <TabBar activeTab="کیف پول" />
      </div>
      <AnimatePresence>
        {showingConfirmation ? <PaymentConfirmation /> : null}
      </AnimatePresence>
    </ProductScreen>
  );
}

/* ——— Deposit method sheet ——— */

const METHODS = {
  initial: [
    { title: "کارت به کارت", screenLabel: "Card-to-card transfer", note: "واریز تا ۱۰ دقیقه", icon: Timer },
    { title: "حساب به حساب", screenLabel: "Account-to-account transfer", note: "سقف روزانه ۱۰۰ میلیون تومان", icon: Bank },
    { title: "واریز با شبا", screenLabel: "SHEBA transfer", note: "سقف روزانه ۱۰۰ میلیون تومان", icon: Bank },
    { title: "واریز مستقیم", screenLabel: "Direct deposit", note: "واریز تا ۱۰ دقیقه", icon: Lightning },
  ],
  grouped: [
    { title: "واریز بانکی", note: "کارت به کارت • پایا/ساتنا • حساب به حساب", icon: Bank, badge: "انتخاب بیشتر کاربران" },
    { title: "واریز مستقیم", note: "پرداخت خودکار از طریق مجوز برداشت بانکی", icon: Lightning },
    { title: "درگاه آنلاین", note: "در حال حاضر غیرفعال است", icon: CreditCard, disabled: true },
  ],
};

function MethodRow({ title, screenLabel, note, icon: Icon, badge, disabled, onSelect, selected }) {
  const reduce = useReducedMotion();
  const [ripple, setRipple] = useState(null);
  const pressCount = useRef(0);
  const Row = onSelect ? motion.button : "div";

  function choose(event) {
    if (!reduce) {
      const row = event.currentTarget.getBoundingClientRect();
      setRipple({
        id: ++pressCount.current,
        x: event.detail && row.width ? (event.clientX - row.left) / row.width * 100 : 50,
        y: event.detail && row.height ? (event.clientY - row.top) / row.height * 100 : 50,
      });
    }
    onSelect({ title, screenLabel });
  }

  return (
    <li>
      <Row
        className={`bitpin-method-row${disabled ? "" : " bitpin-hover-row"}`}
        data-disabled={disabled || undefined}
        {...(onSelect ? {
          type: "button",
          disabled,
          "aria-label": title,
          "aria-pressed": selected,
          onClick: choose,
          whileTap: reduce || disabled ? undefined : { scale: 0.985 },
          transition: { duration: 0.15, ease: UI_ENTER },
        } : {})}
      >
        {ripple ? (
          <motion.span
            key={ripple.id}
            className="bitpin-method-row__ripple"
            aria-hidden="true"
            style={{ left: `${ripple.x}%`, top: `${ripple.y}%` }}
            initial={{ scale: 0.06, opacity: 0.19 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.38, ease: UI_ENTER }}
            onAnimationComplete={() => setRipple((press) => press?.id === ripple.id ? null : press)}
          />
        ) : null}
        <span className="bitpin-method-row__icon" aria-hidden="true"><Icon size={21} /></span>
        <span className="bitpin-method-row__content">
          <strong>{title}</strong>
          <span className="bitpin-method-row__note">{note}</span>
        </span>
        {badge ? (
          <span className="bitpin-method-row__badge">
            <Star size={10} weight="fill" aria-hidden="true" /> {badge}
          </span>
        ) : null}
        <CaretLeft className="bitpin-method-row__chevron" size={12} weight="regular" aria-hidden="true" />
      </Row>
    </li>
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
        <span className="bitpin-hover-action rounded-xl px-5 py-2 text-sm font-semibold text-black" style={{ background: BP.green }}>واریز</span>
      </div>
    </div>
  );
}

function SheetBackdrop({ play, open = true }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="bitpin-sheet-overlay"
      aria-hidden="true"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: open && (play || reduce) ? 1 : 0 }}
      transition={{ duration: reduce ? 0 : 0.25, ease: UI_ENTER }}
    />
  );
}

function Sheet({ children, play = true, open = true, delay = 0.14, className = "" }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`absolute inset-x-0 bottom-0 z-10 rounded-t-[28px] border-t px-5 pb-8 pt-3 ${className}`}
      style={{ background: "var(--bp-sheet)", borderColor: BP.line }}
      initial={reduce ? false : { y: "100%" }}
      animate={{ y: open && (play || reduce) ? 0 : "100%" }}
      exit={{ y: "100%", transition: { duration: reduce ? 0 : 0.22, ease: UI_EXIT } }}
      inert={!open || undefined}
      transition={open ? { duration: reduce ? 0 : 0.39, delay: reduce ? 0 : delay, ease: UI_ENTER } : { duration: reduce ? 0 : 0.22, ease: UI_EXIT }}
    >
      <span className="mx-auto mb-4 block h-1 w-10 rounded-full" style={{ background: BP.line }} />
      {children}
    </motion.div>
  );
}

export function MethodSheetScreen({ variant = "initial", play = true, open = true, onMethodSelect, selectedMethod }) {
  return (
    <ShebaScreen dim>
      <SheetBackdrop play={play} open={open} />
      <Sheet className="bitpin-method-sheet" play={play} open={open}>
        <p className="bitpin-method-sheet__title">انتخاب روش واریز</p>
        <p className="bitpin-method-sheet__label">واریز تومانی</p>
        <ul className="bitpin-method-sheet__list" aria-label="واریز تومانی">
          {METHODS[variant].map((method) => (
            <MethodRow key={method.title} {...method} onSelect={onMethodSelect} selected={selectedMethod === method.title} />
          ))}
        </ul>
        <p className="bitpin-method-sheet__label bitpin-method-sheet__label--crypto">در کیف پول دیگری رمزارز دارید؟</p>
        <ul className="bitpin-method-sheet__list" aria-label="واریز رمزارز">
          <MethodRow title="واریز رمزارز" screenLabel="Crypto deposit" note="انتقال از طریق شبکهٔ بلاکچین" icon={CurrencyBtc} onSelect={onMethodSelect} selected={selectedMethod === "واریز رمزارز"} />
        </ul>
      </Sheet>
    </ShebaScreen>
  );
}

/** A chooser sheet for installed banking apps, shown from the SHEBA transfer screen. */
export function BankAppChooserScreen({ initialOpen = false, play = true }) {
  const selectedBank = "همراه‌بانک ملت";
  const banks = [
    { name: "همراه‌بانک ملت", detail: "بانک ملت", logo: "mellat" },
    { name: "بام", detail: "بانک ملی ایران", logo: "melli" },
    { name: "همراه‌بانک تجارت", detail: "بانک تجارت", logo: "tejarat" },
    { name: "همراه‌بانک سامان", detail: "بانک سامان", logo: "saman" },
  ];

  return (
    <ShebaScreen actionLabel="انتقال از طریق اپ بانکی" transferAction dim={initialOpen}>
        {initialOpen ? (
          <>
            <SheetBackdrop play={play} />
            <Sheet play={play} delay={0.05}>
              <p className="text-start text-[18px] font-semibold" style={{ color: BP.text }}>انتخاب اپ بانکی</p>
              <p className="mb-3 mt-1 text-start text-[12px]" style={{ color: BP.muted }}>یکی از اپ‌های نصب‌شده روی گوشی را انتخاب کنید.</p>
              <div className="space-y-2">
                {banks.map((bank) => {
                  const selected = selectedBank === bank.name;
                  return (
                    <div
                      key={bank.name}
                      className="bitpin-hover-row flex h-[58px] w-full items-center gap-3 rounded-xl border px-3 text-right"
                      style={{ background: BP.surface, borderColor: selected ? BP.greenText : BP.line }}
                    >
                      <BankLogo bank={bank.logo} size={36} />
                      <span className="min-w-0 flex-1 text-start">
                        <span className="block truncate text-[13px] font-semibold" style={{ color: BP.text }}>{bank.name}</span>
                        <span className="block text-[10px]" style={{ color: BP.muted }}>{bank.detail} · نصب‌شده</span>
                      </span>
                      <span
                        className="grid size-[18px] shrink-0 place-items-center rounded-full border"
                        style={{ borderColor: selected ? BP.greenText : BP.faint, background: selected ? BP.greenText : "transparent" }}
                      >
                        {selected ? <span className="size-2 rounded-full bg-white" /> : null}
                      </span>
                    </div>
                  );
                })}
              </div>
              <span
                className="bitpin-hover-action mt-3 flex h-11 w-full items-center justify-center rounded-xl text-[14px] font-semibold text-black"
                style={{ background: BP.green }}
              >
                ادامه با {selectedBank.replace("همراه‌بانک ", "بانک ")}
              </span>
            </Sheet>
          </>
        ) : null}
    </ShebaScreen>
  );
}

/* ——— SHEBA instructions (the manual transfer) ——— */

const sourceAccounts = [
  { bank: "mellat", label: "بانک ملت", value: "IR۶۷ ۲۱۸۲ •••• ۲۳۰۴" },
  { bank: "melli", label: "بانک ملی ایران", value: "IR۴۲ ۰۱۷۰ •••• ۴۵۸۲" },
  { bank: "saman", label: "بانک سامان", value: "IR۵۳ ۰۵۶۰ •••• ۶۴۰۷" },
];

const destinationBanks = [
  { bank: "tosee-taavon", label: "بانک توسعه تعاون", value: "IR۶۷ ۲۱۸۲ ۹۳۱۹ ••••" },
  { bank: "mellat", label: "بانک ملت", value: "IR۲۴ ۰۱۲۰ ۷۵۲۰ ••••" },
  { bank: "tejarat", label: "بانک تجارت", value: "IR۴۶ ۰۱۸۰ ۶۲۰۱ ••••" },
];

const transferBeat = {
  leaving: (index) => ({
    opacity: 0,
    y: -3,
    transition: { duration: 0.16, delay: (7 - index) * 0.018, ease: UI_EXIT },
  }),
  ready: { opacity: 0, y: 7 },
  shown: (index) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, delay: index * 0.055, ease: UI_ENTER },
  }),
};

function InfoRow({ label, value, copy, beat }) {
  return (
    <motion.div className="bitpin-transfer-detail" variants={transferBeat} custom={beat}>
      <span>{label}</span>
      <strong>
        <bdi dir={copy ? "ltr" : undefined}>{value}</bdi>
        {copy ? <Copy size={14} color={BP.muted} aria-hidden="true" /> : null}
      </strong>
    </motion.div>
  );
}

function TransferSelect({ label, selected, options, source = false, open, onToggle, onSelect, onDismiss }) {
  const reduce = useReducedMotion();
  const id = useId();
  const trigger = useRef(null);
  const Trigger = onSelect ? "button" : "div";
  const primary = source ? selected.value : selected.label;

  function choose(option) {
    onSelect(option);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className="bitpin-transfer-select"
      data-open={open || undefined}
      onBlur={onDismiss ? (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onDismiss();
      } : undefined}
      onKeyDown={onDismiss ? (event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          onDismiss();
          trigger.current?.focus({ preventScroll: true });
        }
      } : undefined}
    >
      <p className="bitpin-transfer-select__label">{label}</p>
      <Trigger
        ref={trigger}
        className="bitpin-transfer-select__trigger bitpin-hover-surface"
        {...(onSelect ? {
          type: "button",
          onClick: onToggle,
          "aria-label": `${label}: ${selected.label}${source ? "، " + selected.value : ""}`,
          "aria-expanded": open,
          "aria-controls": open ? id : undefined,
        } : {})}
      >
        <BankLogo bank={selected.bank} size={33} />
        <bdi dir={source ? "ltr" : undefined}>{primary}</bdi>
        <motion.span className="bitpin-transfer-select__caret" initial={false} animate={{ rotate: open ? 180 : 0 }} transition={{ duration: reduce ? 0 : 0.18 }}>
          <CaretDown size={14} weight="bold" aria-hidden="true" />
        </motion.span>
      </Trigger>
      <AnimatePresence>
        {open && options ? (
          <motion.ul
            id={id}
            className="bitpin-transfer-select__options"
            aria-label={label}
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -3 }}
            transition={{ duration: reduce ? 0 : 0.18, ease: UI_ENTER }}
          >
            {options.map((option) => (
              <li key={option.bank}>
                <button type="button" className="bitpin-transfer-select__option bitpin-choice-button" aria-pressed={option.bank === selected.bank} onClick={() => choose(option)}>
                  <BankLogo bank={option.bank} size={30} />
                  <span><strong>{option.label}</strong>{source ? <bdi dir="ltr">{option.value}</bdi> : null}</span>
                  {option.bank === selected.bank ? <CheckCircle size={17} weight="fill" color={BP.greenText} aria-hidden="true" /> : null}
                </button>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function ShebaScreen({ dim = false, children, actionLabel = "کپی شماره شبا", transferAction = false, copyFeedback = false, play = true, onManualCopy, revealKey = 0, revealOnMount = false, screenTitle = "واریز با شبا" }) {
  const [copyState, setCopyState] = useState("idle");
  const [source, setSource] = useState(sourceAccounts[0]);
  const [destination, setDestination] = useState(destinationBanks[0]);
  const [openSelect, setOpenSelect] = useState(null);
  const [press, setPress] = useState(0);
  const timer = useRef(null);
  const buttonMotion = useAnimationControls();
  const revealMotion = useAnimationControls();
  const startHidden = revealOnMount && revealKey > 0;
  const hasPresented = useRef(!startHidden);
  const [replaying, setReplaying] = useState(startHidden);
  const [presentedTitle, setPresentedTitle] = useState(screenTitle);
  const reduce = useReducedMotion();
  const autoplay = copyFeedback && play && !reduce && !replaying;
  const copied = copyState === "preview" || copyState === "manual";
  const Action = copyFeedback ? motion.button : motion.div;

  const runCopy = useCallback(function runCopy(manual = false) {
    window.clearTimeout(timer.current);
    setPress((count) => count + 1);
    setCopyState("tapped");

    if (!reduce) {
      void buttonMotion.start({ scale: [1, 0.965, 1], transition: { duration: 0.25, ease: UI_ENTER } });
    }

    timer.current = window.setTimeout(() => {
      setCopyState(manual ? "manual" : "preview");
      timer.current = window.setTimeout(() => {
        setCopyState("idle");
        if (autoplay) timer.current = window.setTimeout(runCopy, 4000);
      }, 2100);
    }, reduce ? 0 : 420);
  }, [autoplay, buttonMotion, reduce]);

  useEffect(() => {
    setCopyState("idle");
    if (autoplay) timer.current = window.setTimeout(runCopy, 2200);
    return () => window.clearTimeout(timer.current);
  }, [autoplay, runCopy]);

  useEffect(() => {
    if (!revealKey) return;
    if (reduce) {
      revealMotion.set("shown");
      setPresentedTitle(screenTitle);
      setReplaying(false);
      return;
    }

    let current = true;
    setReplaying(true);
    setOpenSelect(null);

    async function replay() {
      if (hasPresented.current) await revealMotion.start("leaving");
      if (!current) return;
      hasPresented.current = true;
      setPresentedTitle(screenTitle);
      revealMotion.set("ready");
      await revealMotion.start("shown");
      if (current) setReplaying(false);
    }

    void replay();
    return () => {
      current = false;
      revealMotion.stop();
    };
  }, [reduce, revealKey, revealMotion, screenTitle]);

  function handleCopy() {
    onManualCopy?.();
    runCopy(true);
  }

  return (
    <ProductScreen>
      <motion.div
        className="flex flex-1 flex-col"
        initial={startHidden && !reduce ? "ready" : false}
        animate={revealMotion}
        inert={dim || replaying || undefined}
      >
        <motion.div variants={transferBeat} custom={0}><Header title={revealKey && !reduce ? presentedTitle : screenTitle} /></motion.div>
        <div className="bitpin-transfer-content">
          <motion.div variants={transferBeat} custom={1}>
            <TransferSelect
              label="از حساب شما"
              selected={source}
              source
              options={sourceAccounts}
              open={openSelect === "source"}
              onToggle={() => setOpenSelect(openSelect === "source" ? null : "source")}
              onDismiss={copyFeedback ? () => setOpenSelect(null) : undefined}
              onSelect={copyFeedback ? (account) => { setSource(account); setOpenSelect(null); } : undefined}
            />
          </motion.div>
          <motion.div variants={transferBeat} custom={2}>
            <TransferSelect
              label="بانک مقصد بیت‌پین"
              selected={destination}
              options={destinationBanks}
              open={openSelect === "destination"}
              onToggle={() => setOpenSelect(openSelect === "destination" ? null : "destination")}
              onDismiss={copyFeedback ? () => setOpenSelect(null) : undefined}
              onSelect={copyFeedback ? (bank) => { setDestination(bank); setOpenSelect(null); } : undefined}
            />
          </motion.div>
          <div className="bitpin-transfer-details">
            <motion.div className="bitpin-transfer-details__surface" aria-hidden="true" variants={transferBeat} custom={3} />
            <InfoRow label="شماره شبا" value={destination.value} copy beat={3} />
            <InfoRow label="نام صاحب حساب" value="شرکت سنا ایمن مبادله" beat={4} />
            <InfoRow label="بابت" value="خرید کالا و خدمات" beat={5} />
          </div>
          <motion.div className="bitpin-transfer-note" variants={transferBeat} custom={6}>
            <Info size={18} aria-hidden="true" />
            <p>واریز را از حساب انتخاب‌شده، در همراه‌بانک یا شعبه انجام دهید.</p>
          </motion.div>
        </div>
        <motion.div className="mx-5 mt-auto mb-8" variants={transferBeat} custom={7}>
          <Action
            {...(copyFeedback ? { type: "button", onClick: handleCopy } : {})}
            animate={copyFeedback ? buttonMotion : undefined}
            className="bitpin-hover-action relative flex h-[52px] w-full overflow-hidden items-center justify-center gap-2 rounded-xl text-[15px] font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ background: BP.green }}
          >
            {copyState === "tapped" && !reduce ? (
              <motion.span
                key={press}
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-xl bg-white/40"
                initial={{ scale: 0.12, opacity: 0.7 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{ duration: 0.4, ease: UI_ENTER }}
              />
            ) : null}
            <span className="relative z-[1] flex items-center gap-2">
              {transferAction ? <Bank size={17} weight="bold" /> : <Copy size={17} weight="bold" />}
              {actionLabel}
            </span>
          </Action>
        </motion.div>
      </motion.div>
      <AnimatePresence>
        {copied ? (
          <motion.div
            role={copyState === "manual" ? "status" : undefined}
            className="absolute bottom-[100px] left-5 right-5 z-20 flex w-auto items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-center text-[13px] font-semibold shadow-lg"
            style={{ background: "var(--bp-sheet)", borderColor: BP.line, color: BP.text }}
            initial={{ opacity: 0, y: reduce ? 0 : 6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: UI_ENTER } }}
            exit={{ opacity: 0, y: reduce ? 0 : 3, transition: { duration: 0.16, ease: UI_EXIT } }}
          >
            <CheckCircle size={17} weight="fill" color={BP.greenText} /> شماره شبا کپی شد
          </motion.div>
        ) : null}
      </AnimatePresence>
      {children}
    </ProductScreen>
  );
}

/* ——— Explorations before the study ——— */

export function SourceCardScreen({ play = true }) {
  const card = (bank, bankId, ending, fast) => (
    <div key={bank} className="bitpin-hover-row mb-2.5 rounded-xl border p-3.5" style={{ borderColor: BP.line, background: BP.surface }}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-[14px] font-semibold" style={{ color: BP.text }}>
          <BankLogo bank={bankId} />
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
    <ShebaScreen dim>
      <SheetBackdrop play={play} />
      <Sheet play={play}>
        <p className="mb-2 text-start text-[18px] font-semibold" style={{ color: BP.text }}>انتخاب کارت مبدأ</p>
        <p className="mb-4 text-start text-[14px] leading-[1.5]" style={{ color: BP.muted }}>
          مبلغ واریزی از کارت بانک‌های همکار زودتر به کیف پول شما می‌رسد.
        </p>
        <p className="mb-2 text-[12px] font-medium" style={{ color: BP.muted }}>آخرین کارت استفاده‌شده</p>
        {card("بلوبانک", "blubank", "۶۴۰۷", true)}
        <p className="mb-2 mt-3 text-[12px] font-medium" style={{ color: BP.muted }}>سایر کارت‌ها</p>
        {card("اقتصاد نوین", "eghtesad-novin", "۳۲۱۸", true)}
        {card("سپه", "sepah", "۵۲۰۹", false)}
      </Sheet>
    </ShebaScreen>
  );
}

export function BankMatchScreen({ play = true }) {
  const bank = (name, bankId, tag, active) => (
    <div
      key={name}
      className="bitpin-hover-row mb-2 flex items-center justify-between rounded-xl border px-4 py-3"
      style={{ borderColor: active ? BP.green : BP.line, background: BP.surface }}
    >
      <span className="flex items-center gap-2.5 text-[14px] font-semibold" style={{ color: BP.text }}>
        <BankLogo bank={bankId} />
        {name}
      </span>
      {tag}
    </div>
  );
  return (
    <ShebaScreen dim>
      <SheetBackdrop play={play} />
      <Sheet play={play}>
        <p className="mb-4 text-start text-[18px] font-semibold" style={{ color: BP.text }}>انتخاب بانک مقصد</p>
        {bank(
          "بلوبانک",
          "blubank",
          <span className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: "var(--bp-green-tint)", color: BP.greenText }}>
            <Lightning size={10} weight="fill" /> هم‌بانک با کارت شما
          </span>,
          true,
        )}
        {bank("ایران و ونزوئلا", "iran-venezuela")}
        {bank(
          "گردشگری",
          "gardeshgari",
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
      <SheetBackdrop play={play} />
      <Sheet play={play} delay={version === "v1" ? 0.14 : 0.22}>
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full" style={{ background: "var(--bp-info-tint)" }}>
          <Info size={30} weight="fill" color="var(--bp-info-ink)" />
        </span>
        <p className="text-center text-[18px] font-semibold leading-snug" style={{ color: BP.text }}>{copy.title}</p>
        <p className="mt-2.5 text-center text-[15px] leading-[1.6]" style={{ color: BP.muted }}>{copy.body}</p>
        <div className="bitpin-hover-action mt-6 flex h-[52px] items-center justify-center rounded-xl text-[15px] font-semibold text-black" style={{ background: BP.green }}>
          {copy.cta}
        </div>
      </Sheet>
    </ShebaScreen>
  );
}

