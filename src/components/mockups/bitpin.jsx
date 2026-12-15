import { Stepper, StepperNav, StepperItem, StepperTrigger, StepperIndicator, StepperTitle, StepperDescription } from "../ui/stepper";
import { ArrowRight01 } from "../ui/animate-ui/icons/arrow-right-01";
import { ArrowDown01 } from "../ui/animate-ui/icons/arrow-down-01";
import { CircleQuestionMark } from "../ui/animate-ui/icons/circle-question-mark";
import { Clock01 } from "../ui/animate-ui/icons/clock-01";
import { Copy01 } from "../ui/animate-ui/icons/copy-01";
import { CheckmarkCircle02 } from "../ui/animate-ui/icons/checkmark-circle-02";
import { Cancel01 } from "../ui/animate-ui/icons/cancel-01";
import { RippleButton, RippleButtonRipples } from "@animate-ui/react/primitives/buttons/ripple";
/** Persian product-screen reconstructions for the historical deposit flow. */
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowsDownUp,
  Bank,
  CaretDown,
  CaretLeft,
  ChartPieSlice,
  Check,
  CheckCircle,
  CircleNotch,
  ClockCounterClockwise,
  Copy,
  CreditCard,
  CurrencyBtc,
  Eye,
  Info,
  Lightning,
  Lock,
  MagnifyingGlass,
  Question,
  ShieldCheck,
  Star,
  Timer,
} from "@phosphor-icons/react";
import { animate, AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { memo, useCallback, useEffect, useId, useRef, useState } from "react";
import Lottie from "lottie-react";
import { Select } from "@animate-ui/react/primitives/base-ui/select";
import { Toast } from "@animate-ui/react/primitives/base-ui/toast";
import { Drawer } from "@animate-ui/react/primitives/base-ui/drawer";
import { CopyButton, CopyButtonIcon } from "@animate-ui/react/primitives/buttons/copy";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@animate-ui/react/primitives/tabs";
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

function ProductScreen({ children, gateway = false, containerRef }) {
  return (
    <div ref={containerRef} dir="rtl" lang="fa" className={`bitpin-screen h-full ${gateway ? "bitpin-gateway" : ""}`}>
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

function Header({ title, back = true, actions = true, animatedIcons = false, onBack }) {
  return (
    <div className="flex items-center justify-between px-5 pb-4 pt-2">
      <span className="flex items-center gap-3 text-[17px] font-semibold" style={{ color: BP.text }}>
        {back ? (onBack ? <button type="button" onClick={onBack} aria-label="بازگشت" className="grid size-7 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400">{animatedIcons ? <ArrowRight01 size={20} aria-hidden="true" /> : <ArrowRight size={20} weight="bold" />}</button> : animatedIcons ? <ArrowRight01 size={20} aria-hidden="true" /> : <ArrowRight size={20} weight="bold" />) : null}
        {title}
      </span>
      {actions ? (
        <span className="flex gap-3" style={{ color: BP.muted }}>
          {animatedIcons ? <CircleQuestionMark size={21} aria-hidden="true" /> : <Question size={21} />}
          {animatedIcons ? <Clock01 size={21} aria-hidden="true" /> : <ClockCounterClockwise size={21} />}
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

function IconlyArrowDown({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12.2739 19.75V4.75M18.2985 13.7002L12.2745 19.7502L6.24951 13.7002" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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
            <RippleButton type="button" className="bitpin-buy-menu__coin bitpin-choice-button" data-selected={selected} aria-pressed={selected} onClick={() => onSelect(symbol)}>
              {content}
              {selected ? <CheckCircle size={20} weight="fill" color={BP.muted} aria-hidden="true" /> : null}
            <RippleButtonRipples color="currentColor" /></RippleButton>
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
            <p className="bitpin-buy-amount mt-1 flex items-baseline gap-2 text-[30px] font-semibold tracking-[-0.02em]" style={{ color: BP.text }}>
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

export function GatewayScreen({ flowStage, purchaseExample = false, merchant = "بیت‌پین", amountToman, onPay, interactive = false }) {
  const [gatewayValues, setGatewayValues] = useState({});
  const animated = Number.isInteger(flowStage);
  const amount = amountToman ?? (animated || purchaseExample ? bitpinPurchase.purchaseToman : bitpinPurchase.exampleToman);
  const field = (label, values, stage) => {
    const filled = !animated || flowStage >= stage;
    const active = animated && flowStage === stage;
    return (
      <div className="min-w-0" data-gateway-field={label}>
        <p className="mb-1.5 text-[14px] font-medium text-[var(--bp-muted)]">{label}</p>
        <div dir="ltr" className="flex gap-2">
          {values.map((value, index) => (
            <div
              key={index}
              className="bitpin-gateway__field grid h-10 min-w-0 flex-1 place-items-center rounded-md border bg-[var(--bp-raised)] text-[16px] font-semibold text-[var(--bp-ink)]"
              data-active={active}
            >
              {interactive ? <input className="bitpin-gateway__interactive-input" aria-label={`${label} ${index + 1}`} inputMode="numeric" maxLength={label === "شماره کارت" ? 4 : label === "تاریخ انقضا" ? 2 : label === "کد امنیتی (CVV2)" ? 4 : 12} value={gatewayValues[`${label}-${index}`] ?? ""} onChange={(event) => setGatewayValues((current) => ({ ...current, [`${label}-${index}`]: event.target.value }))} /> : filled && (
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
  const disabled = animated && (flowStage < purchaseStages.gateway || flowStage >= purchaseStages.wallet);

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
              <span className="font-semibold text-[var(--bp-ink)]">{merchant}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[14px]">
              <span className="text-[var(--bp-muted)]">مبلغ تراکنش</span>
              <span className="text-[19px] font-bold text-[var(--bp-ink)]">{faNumber.format(amount * 10)} <span className="text-[13px] font-medium">ریال</span></span>
            </div>
          </div>
          <div className="mx-4 mt-3 space-y-3 rounded-lg border border-[var(--bp-line)] bg-[var(--bp-surface)] px-4 py-3">
            <p className="border-b border-[var(--bp-line)] pb-2 text-[15px] font-bold text-[var(--bp-ink)]">اطلاعات کارت</p>
            {field("شماره کارت", ["۶۲۱۹", "۸۶۱۰", "۵۹۹۶", "۶۴۰۷"], purchaseStages.card)}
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
              <motion.button type="button" onClick={onPay} disabled={disabled || !onPay}
              className="bitpin-hover-action bitpin-gateway__pay flex h-12 flex-1 items-center justify-center gap-2 rounded-lg text-[15px] font-semibold text-white"
              initial={false}
              animate={{ scale: paying ? [1, 0.98, 1] : 1 }}
              data-paying={paying}
              transition={{ duration: 0.22, ease: UI_ENTER }}
            >
              {paying ? <Spinner size={16} /> : <Lock size={16} weight="fill" />}
              {paying ? "در حال پرداخت…" : "پرداخت"}
            </motion.button>
            <span className="bitpin-hover-row grid h-12 w-24 place-items-center rounded-lg border border-[var(--bp-line)] bg-[var(--bp-surface)] text-[14px] font-medium text-[var(--bp-muted)]">انصراف</span>
          </div>
      </motion.div>
    </ProductScreen>
  );
}

function PaymentConfirmation({ onContinue }) {
  const reduce = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    if (reduce) return;
    const timer = window.setTimeout(() => setPressed(true), 1200);
    return () => window.clearTimeout(timer);
  }, [reduce]);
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
          className="bitpin-payment-success__icon grid size-16 place-items-center"
          initial={reduce ? false : { opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.35, delay: reduce ? 0 : 0.1 }}
        >
          {reduce ? <CheckCircle size={40} weight="bold" /> : (
            <Lottie animationData={paymentSuccessAnimation} loop={false} style={{ width: 56, height: 56 }} />
          )}
        </motion.span>
        <motion.h2 className="mt-6 text-[26px] font-bold" {...enter(0.42)}>پرداخت موفق</motion.h2>
        <motion.p className="mt-2 text-[15px] leading-relaxed" style={{ color: BP.muted }} {...enter(0.52)}>
          خرید {faNumber.format(bitpinPurchase.purchaseToman)} تومانی بیت‌کوین انجام شد.
        </motion.p>
      </div>
      <motion.div className="mx-5 mb-8" {...enter(0.62)}>
        <motion.div animate={pressed && !reduce ? { scale: [1, 0.96, 1] } : { scale: 1 }} transition={{ duration: 0.35 }}>
          <RippleButton type="button" className="bitpin-success-wallet-button" onClick={onContinue} style={{ background: BP.green }}>
            رفتن به کیف پول<RippleButtonRipples color="currentColor" />
            {pressed && !reduce && <motion.span aria-hidden="true" className="bitpin-success-wallet-ripple" initial={{ scale: 0, opacity: 0.28 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 0.55, ease: "easeOut" }} />}
          </RippleButton>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}

const walletActions = [
  { label: "واریز", icon: ArrowDownLeft },
  { label: "برداشت", icon: ArrowUpRight },
  { label: "خرید آسان", icon: Lightning },
  { label: "معامله", icon: ArrowsDownUp },
  { label: "کارت", icon: CreditCard },
];

function WalletPreview({ onDeposit, depositExpanded, onBack, revealKey = 0, creditAnimation = false }) {
  const reduce = useReducedMotion();
  const startingBalance = 6_800_000;
  const [balance, setBalance] = useState(bitpinPurchase.purchaseToman);
  useEffect(() => {
    if (!creditAnimation) { setBalance(bitpinPurchase.purchaseToman); return; }
    if (reduce) { setBalance(startingBalance + bitpinPurchase.purchaseToman); return; }
    setBalance(startingBalance);
    const controls = animate(startingBalance, startingBalance + bitpinPurchase.purchaseToman, { delay: 0.3, duration: 1.15, ease: "easeInOut", onUpdate: setBalance });
    return () => controls.stop();
  }, [creditAnimation, reduce]);
  const toman = faNumber.format(Math.round(balance));
  const bitcoin = faBitcoin.format(bitpinPurchase.bitcoinFor(balance));
  const walletStagger = {
    hidden: {},
    visible: { transition: { staggerChildren: reduce ? 0 : 0.085, delayChildren: reduce ? 0 : 0.04 } },
  };
  const walletItem = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 8 },
    visible: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.32, ease: UI_ENTER } },
  };

  return (
    <motion.div key={`wallet-${revealKey}`} className="flex min-h-0 flex-1 flex-col" variants={walletStagger} initial="hidden" animate="visible">
      <motion.div variants={walletItem}><Header title="کیف پول" back={Boolean(onBack)} onBack={onBack} /></motion.div>
      <motion.div variants={walletItem} className="bitpin-wallet__tabs" aria-label="بخش‌های کیف پول">
        <span aria-current="true">همه دارایی‌ها</span>
        <span>اسپات</span>
        <span>کسب درآمد</span>
      </motion.div>
      <motion.div className="bitpin-wallet__content" variants={walletStagger}>
        <motion.div className={`bitpin-wallet__balance${creditAnimation ? " bitpin-wallet__balance--credited" : ""}`} variants={walletItem}>
          <div>
            <p className="bitpin-wallet__balance-label">ارزش کل دارایی <Eye size={16} aria-hidden="true" /></p>
            <p className="bitpin-wallet__total">{toman} <span>تومان <CaretDown size={12} aria-hidden="true" /></span></p>
            <bdi dir="ltr" className="bitpin-wallet__equivalent">≈ {bitcoin} BTC</bdi>
            {creditAnimation && <motion.span className="bitpin-wallet__credit" initial={reduce ? false : { opacity: 0, y: 8, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: reduce ? 0 : 0.7, duration: reduce ? 0 : 0.42, ease: UI_ENTER }}>+ {faBitcoin.format(bitpinPurchase.bitcoinFor(bitpinPurchase.purchaseToman))} BTC به کیف پول اضافه شد</motion.span>}
          </div>
          <span className="bitpin-wallet__chart" aria-hidden="true"><ChartPieSlice size={22} /></span>
        </motion.div>

        <motion.ul className="bitpin-wallet__actions" aria-label="عملیات کیف پول" variants={walletStagger}>
          {walletActions.map(({ label, icon: Icon }, index) => {
            const interactive = index === 0 && Boolean(onDeposit);
            const Action = interactive ? motion.button : "span";
            return (
              <motion.li key={label} variants={walletItem}>
                <Action
                  className={interactive ? "bitpin-hover-action" : undefined}
                  {...(interactive ? {
                    type: "button",
                    "aria-expanded": depositExpanded,
                    onClick: onDeposit,
                    whileTap: reduce ? undefined : { scale: 0.94 },
                  } : {})}
                >
                  <span className="bitpin-wallet__action-icon"><Icon size={23} aria-hidden="true" /></span>
                  <span>{label}</span>
                </Action>
              </motion.li>
            );
          })}
        </motion.ul>

        <motion.div className="bitpin-wallet__banner" variants={walletItem}>
          <div><strong>وام با وثیقهٔ رمزارز</strong><span>بدون فروش دارایی‌ها</span></div>
          <ShieldCheck size={30} aria-hidden="true" />
        </motion.div>

        <motion.div className="bitpin-wallet__holdings" variants={walletItem}>
          <span aria-current="true">دارایی‌ها</span>
          <span>حساب‌ها</span>
          <MagnifyingGlass size={19} aria-hidden="true" />
        </motion.div>
        <motion.div className="bitpin-wallet__filters" variants={walletItem}>
          <span><i aria-hidden="true" /> دارایی‌های اندک را نشان نده</span>
          <span>تبدیل ته‌مانده</span>
        </motion.div>

        <motion.ul className="bitpin-wallet__assets" aria-label="دارایی‌ها" variants={walletStagger}>
          <motion.li variants={walletItem}>
            <CryptoLogo symbol="BTC" className="bitpin-wallet__asset-icon" />
            <strong>بیت‌کوین</strong>
            <div className="bitpin-wallet__asset-amount">
              <bdi dir="ltr">{bitcoin} BTC</bdi>
              <span>≈ {toman} تومان</span>
            </div>
            <CaretLeft size={13} aria-hidden="true" />
          </motion.li>
          <motion.li variants={walletItem}>
            <span className="bitpin-wallet__asset-icon bitpin-wallet__asset-icon--toman" aria-hidden="true">ت</span>
            <strong>تومان</strong>
            <div className="bitpin-wallet__asset-amount">۰ تومان</div>
            <CaretLeft size={13} aria-hidden="true" />
          </motion.li>
        </motion.ul>
      </motion.div>
      <motion.div variants={walletItem}><TabBar activeTab="کیف پول" /></motion.div>
    </motion.div>
  );
}

export const WalletScreen = memo(function WalletScreen({ onDeposit, depositExpanded, onBack, dim = false, children, revealKey = 0, creditAnimation = false }) {
  return (
    <ProductScreen>
      <div className="flex min-h-0 flex-1 flex-col" inert={dim || undefined}>
        <WalletPreview onDeposit={onDeposit} depositExpanded={depositExpanded} onBack={onBack} revealKey={revealKey} creditAnimation={creditAnimation} />
      </div>
      {children}
    </ProductScreen>
  );
});

/** Wallet preview and the full-screen confirmation shown after payment. */
export function WalletSuccessScreen({ flowStage = purchaseStages.wallet }) {
  const [manualContinue, setManualContinue] = useState(false);
  useEffect(() => { if (flowStage < purchaseStages.confirmation) setManualContinue(false); }, [flowStage]);
  const showingConfirmation = flowStage >= purchaseStages.confirmation && flowStage < purchaseStages.credited && !manualContinue;
  const credited = flowStage >= purchaseStages.credited || manualContinue;

  return (
    <WalletScreen dim={showingConfirmation} creditAnimation={credited}>
      <AnimatePresence>
        {showingConfirmation ? <PaymentConfirmation onContinue={() => setManualContinue(true)} /> : null}
      </AnimatePresence>
    </WalletScreen>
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
    { title: "واریز بانکی", note: "کارت به کارت • پایا • ساتنا", icon: Bank, badge: "انتخاب بیشتر کاربران" },
    { title: "واریز مستقیم", note: "پرداخت خودکار از حساب بانکی", icon: Lightning },
    { title: "درگاه آنلاین", note: "پرداخت از طریق درگاه بانکی", icon: CreditCard },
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

function SheetBackdrop({ play, open = true, animateOnMount = true, onDismiss }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="bitpin-sheet-overlay"
      aria-hidden="true"
      onClick={open ? onDismiss : undefined}
      style={{ pointerEvents: open && onDismiss ? "auto" : "none" }}
      initial={reduce || !animateOnMount ? false : { opacity: 0 }}
      animate={{ opacity: open && (play || reduce) ? 1 : 0 }}
      transition={{ duration: reduce ? 0 : 0.25, ease: UI_ENTER }}
    />
  );
}

function Sheet({ children, play = true, open = true, delay = 0.14, className = "", animateOnMount = true }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`bitpin-sheet absolute inset-x-0 bottom-0 z-10 rounded-t-[28px] border-t px-5 pb-8 pt-3 ${className}`}
      style={{ background: "var(--bp-sheet)", borderColor: BP.line }}
      initial={reduce || !animateOnMount ? false : { y: "100%" }}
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

export function MethodSheetScreen({ variant = "initial", play = true, open = true, onMethodSelect, onBack, selectedMethod, animateOnMount }) {
  const Background = variant === "initial" ? WalletScreen : ShebaScreen;

  return (
    <Background dim={open} onBack={onBack}>
      <SheetBackdrop play={play} open={open} animateOnMount={animateOnMount} onDismiss={onBack} />
      <Sheet className="bitpin-method-sheet" play={play} open={open} animateOnMount={animateOnMount}>
        <div className="bitpin-method-sheet__heading">
          {onBack ? <button type="button" className="bitpin-method-sheet__back" onClick={onBack} aria-label="بازگشت به کیف پول"><ArrowRight01 size={20} animateOnHover aria-hidden="true" /></button> : null}
          <p className="bitpin-method-sheet__title">انتخاب روش واریز</p>
        </div>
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
    </Background>
  );
}

const bankingApps = [
  { name: "همراه‌بانک ملت", detail: "بانک ملت", logo: "mellat" },
  { name: "بام", detail: "بانک ملی ایران", logo: "melli" },
  { name: "همراه‌بانک تجارت", detail: "بانک تجارت", logo: "tejarat" },
  { name: "همراه‌بانک سامان", detail: "بانک سامان", logo: "saman" },
];

/** A chooser sheet for installed banking apps, shown from the SHEBA transfer screen. */
export function BankAppChooserScreen({
  showChooser = false,
  open = true,
  play = true,
  sourceAccount = sourceAccounts[0],
  onSourceAccountChange,
  selectedAppId,
  onBankAppChange,
  onTransfer,
  onInteraction,
}) {
  const groupName = useId();
  const reduce = useReducedMotion();
  const selectedBank = bankingApps.find((bank) => bank.logo === (selectedAppId ?? sourceAccount.bank));
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    setConfirmed(false);
  }, [open, selectedBank]);

  return (
    <ShebaScreen
      actionLabel="انتقال از طریق اپ بانکی"
      transferAction
      dim={showChooser}
      sourceAccount={sourceAccount}
      onSourceAccountChange={onSourceAccountChange}
      onTransfer={onTransfer}
      onInteraction={onInteraction}
    >
      {showChooser ? (
        <>
          <SheetBackdrop play={play} open={open} />
          <Sheet className="bitpin-bank-app-sheet" play={play} open={open} delay={0.05}>
            <div onFocusCapture={onInteraction}>
              <p className="bitpin-bank-app-sheet__title">انتخاب اپ بانکی</p>
              <p className="bitpin-bank-app-sheet__description" aria-live="polite">
                {confirmed && selectedBank ? `${selectedBank.name} برای ادامه انتخاب شد.` : "یکی از اپ‌های نصب‌شده روی گوشی را انتخاب کنید."}
              </p>
              <ul className="bitpin-bank-app-sheet__list" aria-label="اپ‌های بانکی نصب‌شده">
                {bankingApps.map((bank) => (
                  <li key={bank.logo} className="bitpin-bank-app-option" data-selected={selectedBank === bank || undefined}>
                    <label>
                      <input
                        className="sr-only"
                        type="radio"
                        name={groupName}
                        checked={selectedBank === bank}
                        onChange={() => onBankAppChange(bank.logo)}
                      />
                      <BankLogo bank={bank.logo} size={36} />
                      <span className="bitpin-bank-app-option__identity">
                        <strong>{bank.name}</strong>
                        <span>{bank.detail}</span>
                      </span>
                      <span className="bitpin-bank-app-option__indicator" aria-hidden="true" />
                    </label>
                  </li>
                ))}
              </ul>
              <RippleButton
                type="button"
                className="bitpin-bank-app-sheet__continue bitpin-hover-action"
                disabled={!selectedBank}
                onClick={() => setConfirmed(true)}
                whileTap={reduce ? undefined : { scale: 0.975 }}
              >
                {selectedBank ? `ادامه با ${selectedBank.detail}` : "ادامه"}
              <RippleButtonRipples color="currentColor" /></RippleButton>
            </div>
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
  { bank: "tejarat", label: "بانک تجارت", value: "IR۴۶ ۰۱۸۰ •••• ۳۲۱۸" },
];

const destinationBanks = [
  { bank: "tosee-taavon", label: "بانک توسعه تعاون", value: "IR۶۷ ۲۱۸۲ ۹۳۱۹ ••••" },
  { bank: "gardeshgari", label: "بانک گردشگری", value: "IR۷۹ ۰۶۴۰ ۱۲۳۴ ••••" },
  { bank: "iran-venezuela", label: "بانک ایران و ونزوئلا", value: "IR۳۸ ۰۹۵۰ ۲۳۴۵ ••••" },
  { bank: "sepah", label: "بانک سپه", value: "IR۲۱ ۰۱۵۰ ۴۳۲۱ ••••" },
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
  const portalContainer = useRef(null);
  const primary = source ? selected.value : selected.label;
  if (!onSelect) {
    return <div className="bitpin-transfer-select"><p className="bitpin-transfer-select__label">{label}</p><div className="bitpin-transfer-select__trigger"><BankLogo bank={selected.bank} size={33} /><bdi dir={source ? "ltr" : undefined}>{primary}</bdi><span className="bitpin-transfer-select__caret"><CaretDown size={14} weight="bold" /></span></div></div>;
  }
  return (
    <Select.Root value={selected.bank} open={Boolean(open)} onOpenChange={(next) => { if (next && !open) onToggle(); else if (!next && open) onDismiss?.(); }} onValueChange={(bank) => { const option = options.find((item) => item.bank === bank); if (option) onSelect(option); }}>
      <div ref={portalContainer} className="bitpin-transfer-select" data-open={open || undefined}>
        <p className="bitpin-transfer-select__label">{label}</p>
        <Select.Trigger className="bitpin-transfer-select__trigger bitpin-hover-surface" aria-label={`${label}: ${selected.label}${source ? "، " + selected.value : ""}`}>
          <BankLogo bank={selected.bank} size={33} /><bdi dir={source ? "ltr" : undefined}>{primary}</bdi><motion.span className="bitpin-transfer-select__caret" animate={{ rotate: open ? 180 : 0 }}><CaretDown size={14} weight="bold" aria-hidden="true" /></motion.span>
        </Select.Trigger>
        <Select.Portal container={portalContainer}>
          <Select.Positioner side="bottom" sideOffset={6} align="start" alignItemWithTrigger={false} className="bitpin-transfer-select__positioner">
            <Select.Popup className="bitpin-transfer-select__popup">
              <Select.List className="bitpin-transfer-select__list">
                {options.map((option) => <Select.Item key={option.bank} value={option.bank} className="bitpin-transfer-select__option bitpin-choice-button"><BankLogo bank={option.bank} size={30} /><span><Select.ItemText><strong>{option.label}</strong></Select.ItemText>{source ? <bdi dir="ltr">{option.value}</bdi> : null}</span><Select.ItemIndicator><CheckCircle size={17} weight="fill" color={BP.greenText} aria-hidden="true" /></Select.ItemIndicator></Select.Item>)}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </div>
    </Select.Root>
  );
}

export const shebaCopyPreviewInterval = 10_000;

function ShebaToastStack() {
  const { toasts } = Toast.useToastManager();
  return <Toast.Viewport className="bitpin-sheba-toast-viewport">{toasts.map((toast) => <Toast.Root key={toast.id} toast={toast} className="bitpin-sheba-toast"><Toast.Content className="bitpin-sheba-toast__content" dir="rtl"><CheckmarkCircle02 size={20} animateOnView animateOnViewOnce aria-hidden="true" /><Toast.Title /></Toast.Content></Toast.Root>)}</Toast.Viewport>;
}

export function ShebaScreen(props) {
  return <Toast.Provider timeout={2800} limit={3} progressBar={false}><ShebaScreenContent {...props} /></Toast.Provider>;
}

function ShebaScreenContent({ dim = false, children, actionLabel = "کپی شماره شبا", transferAction = false, copyFeedback = false, play = true, onManualCopy, onTransfer, onBack, onInteraction, sourceAccount, onSourceAccountChange, revealKey = 0, revealOnMount = false, screenTitle = "واریز با شبا" }) {
  const toastManager = Toast.useToastManager();
  const [copyState, setCopyState] = useState("idle");
  const [localSource, setLocalSource] = useState(sourceAccounts[0]);
  const source = sourceAccount ?? localSource;
  const selectSource = onSourceAccountChange ?? setLocalSource;
  const [destination, setDestination] = useState(destinationBanks[0]);
  const [openSelect, setOpenSelect] = useState(null);
  const [press, setPress] = useState(0);
  const feedbackTimer = useRef(null);
  const previewTimer = useRef(null);
  const buttonMotion = useAnimationControls();
  const revealMotion = useAnimationControls();
  const startHidden = revealOnMount && revealKey > 0;
  const hasPresented = useRef(!startHidden);
  const [replaying, setReplaying] = useState(startHidden);
  const [presentedTitle, setPresentedTitle] = useState(screenTitle);
  const reduce = useReducedMotion();
  const autoplay = copyFeedback && play && !reduce && !replaying;
  const copied = copyState === "preview" || copyState === "manual";
  const interactive = copyFeedback || Boolean(onTransfer);
  const Action = interactive ? RippleButton : motion.div;

  const runCopy = useCallback((manual = false) => {
    window.clearTimeout(feedbackTimer.current);
    setPress((count) => count + 1);
    setCopyState("tapped");

    if (!reduce) {
      void buttonMotion.start({ scale: [1, 0.965, 1], transition: { duration: 0.25, ease: UI_ENTER } });
    }

    feedbackTimer.current = window.setTimeout(() => {
      setCopyState(manual ? "manual" : "preview");
      feedbackTimer.current = window.setTimeout(() => setCopyState("idle"), 2100);
    }, reduce ? 0 : 420);
  }, [buttonMotion, reduce]);

  const schedulePreview = useCallback(function schedulePreview() {
    window.clearTimeout(previewTimer.current);
    previewTimer.current = window.setTimeout(() => {
      runCopy();
      schedulePreview();
    }, shebaCopyPreviewInterval);
  }, [runCopy]);

  useEffect(() => {
    if (autoplay) schedulePreview();
    return () => window.clearTimeout(previewTimer.current);
  }, [autoplay, schedulePreview]);

  useEffect(() => () => window.clearTimeout(feedbackTimer.current), []);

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

  async function handleCopy() {
    onManualCopy?.();
    if (autoplay) schedulePreview();
    try {
      await navigator.clipboard.writeText(destination.value.replace(/\s/g, ""));
      toastManager.add({ title: "شماره شبا کپی شد" });
    } catch {
      toastManager.add({ title: "کپی انجام نشد" });
    }
  }

  return (
    <ProductScreen>
      <motion.div
        className="flex flex-1 flex-col"
        initial={startHidden && !reduce ? "ready" : false}
        animate={revealMotion}
        onFocusCapture={onInteraction}
        inert={dim || replaying || undefined}
      >
        <motion.div variants={transferBeat} custom={0}><Header title={revealKey && !reduce ? presentedTitle : screenTitle} onBack={onBack} /></motion.div>
        <div className="bitpin-transfer-content">
          <motion.div variants={transferBeat} custom={1}>
            <TransferSelect
              label="از حساب شما"
              selected={source}
              source
              options={sourceAccounts}
              open={openSelect === "source"}
              onToggle={() => setOpenSelect(openSelect === "source" ? null : "source")}
              onDismiss={interactive ? () => setOpenSelect(null) : undefined}
              onSelect={interactive ? (account) => { selectSource(account); setOpenSelect(null); } : undefined}
            />
          </motion.div>
          <motion.div variants={transferBeat} custom={2}>
            <TransferSelect
              label="بانک مقصد بیت‌پین"
              selected={destination}
              options={destinationBanks}
              open={openSelect === "destination"}
              onToggle={() => setOpenSelect(openSelect === "destination" ? null : "destination")}
              onDismiss={interactive ? () => setOpenSelect(null) : undefined}
              onSelect={interactive ? (bank) => { setDestination(bank); setOpenSelect(null); } : undefined}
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
            {...(interactive ? { type: "button", onClick: onTransfer ?? handleCopy } : {})}
            whileTap={onTransfer && !reduce ? { scale: 0.975 } : undefined}
            animate={copyFeedback ? buttonMotion : undefined}
            className="bitpin-hover-action relative flex h-[52px] w-full overflow-hidden items-center justify-center gap-2 rounded-xl text-[15px] font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ background: BP.green }}
          >
            {interactive ? <RippleButtonRipples color="currentColor" /> : null}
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
      <ShebaToastStack />
      <AnimatePresence>
        {copied ? (
          <motion.div
            role={copyState === "manual" ? "status" : undefined}
            className="absolute bottom-[100px] left-5 right-5 z-20 flex min-h-14 w-auto items-center justify-start gap-3 rounded-xl border px-5 py-3 text-right text-[13px] font-semibold shadow-lg"
            style={{ background: "var(--bp-sheet)", borderColor: BP.line, color: BP.text }}
            dir="rtl"
            initial={{ opacity: 0, y: reduce ? 0 : 6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: UI_ENTER } }}
            exit={{ opacity: 0, y: reduce ? 0 : 3, transition: { duration: 0.16, ease: UI_EXIT } }}
          >
            <CheckmarkCircle02 size={20} animateOnView animateOnViewOnce aria-hidden="true" /> شماره شبا کپی شد
          </motion.div>
        ) : null}
      </AnimatePresence>
      {children}
    </ProductScreen>
  );
}

/* ——— Explorations before the study ——— */

const cardTransferBanks = {
  source: [
    { name: "سامان", logo: "saman", number: "۶۲۱۹ ۸۶۱۰ ۵۹۹۶ ۶۴۰۷", color: "slate" },
    { name: "بلوبانک", logo: "blubank", number: "۶۲۱۹ ۸۶۱۰ ۵۳۷۲ ۳۲۱۸", color: "blue" },
    { name: "ملت", logo: "mellat", number: "۶۱۰۴ ۳۳۷۷ ۲۵۸۱ ۹۱۲۶", color: "red" },
    { name: "ملی", logo: "melli", number: "۶۰۳۷ ۹۹۱۸ ۳۶۴۲ ۴۲۸۵", color: "teal" },
  ],
  destination: [
    { name: "گردشگری", logo: "gardeshgari", number: "۵۰۵۴ ۱۶۷۰ ۰۰۲۷ ۲۴۸۵", account: "۲۴۱۴ ۲۱۱۰ ۰۱", iban: "IR ۹۳ ۰۵۶۰ ۰۸۲۰ ۸۸۸۰ ۲۴۱۴ ۲۱۱۰ ۰۱", color: "red" },
    { name: "توسعه تعاون", logo: "tosee-taavon", number: "۵۰۲۹ ۰۸۷۰ ۰۰۱۴ ۵۳۸۴", account: "۱۴۰۸ ۰۷۰۰ ۰۱", iban: "IR ۵۸ ۰۲۲۰ ۰۷۰۰ ۰۱۴۰ ۸۰۷۰ ۰۱", color: "teal" },
    { name: "تجارت", logo: "tejarat", number: "۶۲۷۳ ۵۳۸۰ ۴۶۲۱ ۲۷۱۴", account: "۰۷۰۰ ۲۷۱۴ ۰۱", iban: "IR ۲۲ ۰۱۸۰ ۰۰۰۰ ۰۷۰۰ ۲۷۱۴ ۰۱", color: "blue" },
    { name: "سپه", logo: "sepah", number: "۵۸۹۲ ۱۰۱۲ ۴۵۶۷ ۸۹۰۱", account: "۱۲۳۴ ۵۶۷۸ ۰۱", iban: "IR ۴۴ ۰۱۵۰ ۰۰۰۰ ۱۲۳۴ ۵۶۷۸ ۰۱", color: "slate" },
  ],
};

const cardTransferBankDefaults = {
  direct: { source: 2, destination: 3 },
  card: { source: 1, destination: 0 },
  sheba: { source: 0, destination: 1 },
  account: { source: 3, destination: 2 },
};

function DepositInstructions({ method, reduce, bank }) {
  const steps = {
    direct: [{ title: "کارت مبدأ خود را انتخاب کنید." }, { title: "مبلغ واریز را وارد کنید." }, { title: "واریز را تأیید کنید." }],
    card: [
      { title: `اپ بانکی ${bank} را باز کنید.`, note: "یا از خودپرداز استفاده کنید." },
      { title: "مبلغ را به کارت بیت‌پین بفرستید.", note: "شماره کارت در پایین است." },
      { title: "شارژ کیف پول تا ۱۰ دقیقه" },
    ],
    account: [
      { title: `اپ بانکی ${bank} را باز کنید.`, note: "یا از شعبه بانک واریز کنید." },
      { title: "مبلغ را به حساب بیت‌پین بفرستید.", note: "شماره حساب در پایین است." },
      { title: "شارژ کیف پول تا ۱۰ دقیقه" },
    ],
    sheba: [
      { title: `اپ بانکی ${bank} را باز کنید.`, note: "یا از شعبه بانک واریز کنید." },
      { title: "مبلغ را به شبای بیت‌پین بفرستید.", note: "شماره شبا در پایین است." },
      { title: "شارژ کیف پول تا ۲ سیکل پایا", note: "نمونه سیکل‌ها: ۱۹ آذر، ۱۹:۴۵ · ۲۰ آذر، ۱۳:۴۵" },
    ],
  };
  const stepDefinitions = steps[method].map((step, index) => ({ id: `step-${index + 1}`, ...step }));
  return <div key={method} className="bitpin-steps-widget">
    <ol className="bitpin-steps-nav" aria-label="مراحل واریز">
      {stepDefinitions.map((step, index) => <motion.li key={step.id} className="bitpin-steps-item" initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : index * 0.1, duration: reduce ? 0 : 0.28 }}>
        <div className="bitpin-steps-trigger">
          <span className="bitpin-steps-indicator">{index + 1}</span>
          <span className="bitpin-steps-copy"><span className="bitpin-steps-title">{step.title}</span>{step.note && <span className="bitpin-steps-description">{step.note}</span>}</span>
        </div>
      </motion.li>)}
    </ol>
  </div>;
}

export function CardTransferScreen(props) {
  return <Toast.Provider timeout={2800} limit={3} progressBar={false}><CardTransferScreenContent {...props} /></Toast.Provider>;
}

function CardTransferScreenContent({ stage, amount, setAmount, method, setMethod, directActive, onContinue, onBack, revealKey = "initial" }) {
  const toastManager = Toast.useToastManager();
  const reduce = useReducedMotion();
  const screenRef = useRef(null);
  const methodsDrag = useRef({ active: false, moved: false, startX: 0, startScrollLeft: 0 });
  const cardTransferReveal = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 },
    visible: (index = 0) => ({ opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.35, delay: reduce ? 0 : index * 0.09, ease: [0.22, 1, 0.36, 1] } }),
  };
  const amountPageStagger = {
    hidden: {},
    visible: { transition: { staggerChildren: reduce ? 0 : 0.11, delayChildren: reduce ? 0 : 0.06 } },
  };
  const amountPageItem = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 9 },
    visible: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] } },
  };
  const [bankSelections, setBankSelections] = useState(() => Object.fromEntries(Object.entries(cardTransferBankDefaults).map(([methodId, pair]) => [methodId, { source: cardTransferBanks.source[pair.source], destination: cardTransferBanks.destination[pair.destination] }])));
  const activeBankPair = bankSelections[method] ?? bankSelections.card;
  const source = activeBankPair.source;
  const destination = activeBankPair.destination;
  const setSelectedBank = (slot, bank) => setBankSelections((current) => ({ ...current, [method]: { ...current[method], [slot]: bank } }));
  const [chooser, setChooser] = useState(null);
  const [directSubmitted, setDirectSubmitted] = useState(false);
  const directAmountId = useId();
  const numericAmount = Number(amount);
  const amountCompactFormat = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 6 });
  const amountInWords = numericAmount >= 1_000_000_000
    ? `${amountCompactFormat.format(numericAmount / 1_000_000_000)} میلیارد تومان`
    : numericAmount >= 1_000_000
      ? `${amountCompactFormat.format(numericAmount / 1_000_000)} میلیون تومان`
      : numericAmount >= 1_000
        ? `${amountCompactFormat.format(numericAmount / 1_000)} هزار تومان`
        : `${faNumber.format(numericAmount)} تومان`;
  const smallAmount = numericAmount > 0 && numericAmount <= 10_000_000;
  const methods = [
    { id: "direct", label: "واریز مستقیم" },
    { id: "card", label: "کارت‌به‌کارت" },
    { id: "sheba", label: "واریز با شبا" },
    { id: "account", label: "حساب‌به‌حساب" },
  ];
  const destinationNumber = method === "card" ? destination.number : method === "account" ? destination.account : destination.iban;

  function setAmountInput(value) {
    const digits = value.replace(/[۰-۹٠-٩]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit) >= 0 ? "۰۱۲۳۴۵۶۷۸۹".indexOf(digit) : "٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/\D/g, "");
    setAmount(digits.slice(0, 9));
  }

  function continueToTransfer() {
    if (!numericAmount) return;
    setMethod(smallAmount ? (directActive ? "direct" : "card") : "sheba");
    onContinue?.(amount);
  }

  return (
    <ProductScreen containerRef={screenRef}>
      <Header title="واریز بانکی" animatedIcons onBack={onBack} />
      {stage === "amount" ? (
        <motion.div key={`amount-${revealKey}`} className="bitpin-card-amount" variants={amountPageStagger} initial="hidden" animate="visible">
          <motion.label variants={amountPageItem} htmlFor="bitpin-transfer-amount">مبلغ واریز را وارد کنید.</motion.label>
          <motion.div variants={amountPageItem} className="bitpin-card-amount__input"><span>تومان</span><input id="bitpin-transfer-amount" inputMode="numeric" value={amount ? faNumber.format(numericAmount) : ""} onChange={(event) => setAmountInput(event.target.value)} placeholder="مثلاً ۵٬۰۰۰٬۰۰۰" /></motion.div>
          <motion.div variants={amountPageItem} className="bitpin-card-amount__presets">{[2_000_000, 5_000_000, 15_000_000, 25_000_000].map((value) => <RippleButton type="button" key={value} onClick={() => setAmount(String(value))}>{faNumber.format(value / 1_000_000)} میلیون<RippleButtonRipples color="currentColor" /></RippleButton>)}</motion.div>
          <motion.div variants={amountPageItem}><RippleButton type="button" className="bitpin-card-transfer__copy" disabled={!numericAmount} onClick={continueToTransfer}>ادامه<RippleButtonRipples color="currentColor" /></RippleButton></motion.div>
        </motion.div>
      ) : (
      <div className="bitpin-card-transfer">
        <Tabs value={method ?? "card"} onValueChange={(value) => setMethod(value)} className="bitpin-card-transfer__tabs">
          <TabsList
            className="bitpin-card-transfer__methods"
            aria-label="روش انتقال"
            onPointerDown={(event) => {
              if (event.pointerType !== "mouse" || event.button !== 0) return;
              const list = event.currentTarget;
              methodsDrag.current = { active: true, moved: false, captured: false, startX: event.clientX, startScrollLeft: list.scrollLeft, pointerId: event.pointerId };
              list.dataset.dragging = "true";
            }}
            onPointerMove={(event) => {
              const drag = methodsDrag.current;
              if (!drag.active) return;
              const delta = event.clientX - drag.startX;
              if (Math.abs(delta) > 3 && !drag.moved) {
                drag.moved = true;
                event.currentTarget.setPointerCapture(drag.pointerId);
                drag.captured = true;
              }
              if (!drag.moved) return;
              event.preventDefault();
              // Move the content with the pointer, including in an RTL scroll container.
              event.currentTarget.scrollLeft = drag.startScrollLeft - delta;
            }}
            onPointerUp={(event) => {
              const drag = methodsDrag.current;
              if (!drag.active) return;
              event.currentTarget.removeAttribute("data-dragging");
              drag.active = false;
              if (drag.moved) {
                const list = event.currentTarget;
                event.currentTarget.dataset.suppressClick = "true";
                window.setTimeout(() => list.removeAttribute("data-suppress-click"), 0);
              }
            }}
            onPointerCancel={(event) => {
              methodsDrag.current.active = false;
              event.currentTarget.removeAttribute("data-dragging");
            }}
            onClickCapture={(event) => {
              if (event.currentTarget.dataset.suppressClick !== "true") return;
              event.preventDefault();
              event.stopPropagation();
              event.currentTarget.removeAttribute("data-suppress-click");
            }}
          >
            {methods.map((item) => <TabsTrigger key={item.id} value={item.id}>{item.label}</TabsTrigger>)}
          </TabsList>
          <div className="bitpin-card-transfer__panels">
            {methods.map((item) => <TabsContent key={item.id} value={item.id}>
              {method === item.id && <motion.div key={`${method}-${revealKey}`} className="bitpin-card-transfer__content" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: reduce ? 0 : 0.08 } } }}>
        {!method ? (
          <div className="bitpin-card-transfer__direct"><strong>روش واریز را ببینید</strong><p>با وارد کردن مبلغ، روش‌های مناسب نمایش داده می‌شوند.</p></div>
        ) : method === "direct" ? (
          <>
          <div className="bitpin-card-transfer__body">
          <motion.p variants={cardTransferReveal} custom={0} className="bitpin-direct-note">با واریز مستقیم، تا سقف مجاز بانکتان به‌صورت آنی واریز کنید.</motion.p>
          <motion.div variants={cardTransferReveal} custom={1} className="bitpin-direct-field">
            <span className="bitpin-card-transfer__label">کارت مبدأ</span>
            <RippleButton type="button" className="bitpin-direct-select" onClick={() => setChooser("source")} aria-label={`انتخاب کارت مبدأ، ${source.name}`}>
              <BankLogo bank={source.logo} size={30} /><span><strong>{source.name}</strong><bdi dir="ltr">{source.number}</bdi></span><ArrowDown01 size={16} animateOnHover aria-hidden="true" /><RippleButtonRipples color="currentColor" />
            </RippleButton>
          </motion.div>
          <motion.div variants={cardTransferReveal} custom={2} className="bitpin-direct-field">
            <label htmlFor={directAmountId} className="bitpin-card-transfer__label">مبلغ واریز</label>
            <div className="bitpin-card-amount__input"><span>تومان</span><input id={directAmountId} inputMode="numeric" value={amount ? faNumber.format(numericAmount) : ""} onChange={(event) => { setAmountInput(event.target.value); setDirectSubmitted(false); }} placeholder="مبلغ را وارد کنید" /></div>
            {numericAmount > 0 && <span className="bitpin-direct-amount-words">{amountInWords}</span>}
          </motion.div>
          </div>
          <motion.div variants={cardTransferReveal} custom={3} className="bitpin-direct-action">
            {directSubmitted && <p role="status" className="bitpin-direct-feedback">این یک نمونه تعاملی است؛ پرداختی انجام نمی‌شود.</p>}
            <RippleButton type="button" className="bitpin-card-transfer__copy" disabled={!numericAmount} onClick={() => setDirectSubmitted(true)}>واریز <RippleButtonRipples color="currentColor" /></RippleButton>
          </motion.div>
          </>
        ) : (<>
        <div className="bitpin-card-transfer__body">
        <motion.div variants={cardTransferReveal} custom={0}><DepositInstructions method={method} reduce={reduce} bank={source.name} /></motion.div>
        <div className="bitpin-card-transfer__stack">
          {[["source", method === "card" ? "کارت مبدأ" : "حساب مبدأ", source], ["destination", method === "card" ? "کارت بیت‌پین" : method === "account" ? "حساب بیت‌پین" : "شبای بیت‌پین", destination]].map(([type, label, bank], index) => (
            <motion.div variants={cardTransferReveal} custom={index + 1} key={type} className="bitpin-card-transfer__item">
              <motion.span className="bitpin-card-transfer__label" initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.12 + index * 0.16, duration: 0.25 }}>{label}</motion.span>
              <div className={`bitpin-physical-card bitpin-physical-card--${bank.color}`}>
                <span className="bitpin-physical-card__top"><RippleButton type="button" className="bitpin-physical-card__select" onClick={() => setChooser(type)} aria-label={`${label}، ${bank.name}، تغییر کارت`}><BankLogo bank={bank.logo} size={29} /> {bank.name} <ArrowDown01 size={14} animateOnHover aria-hidden="true" /><RippleButtonRipples color="currentColor" /></RippleButton><span className="bitpin-physical-card__chip" /></span>
                <span className="bitpin-physical-card__number-row"><bdi dir="ltr" className={`bitpin-physical-card__number${type === "destination" && method !== "card" ? " bitpin-physical-card__number--sheba" : ""}`}>{type === "destination" ? destinationNumber : bank.number}</bdi>{type === "destination" && <CopyButton type="button" content={destinationNumber} className="bitpin-physical-card__copy" aria-label="کپی شماره مقصد" onCopiedChange={(value) => { if (value) toastManager.add({ title: "شماره کپی شد" }); }}><CopyButtonIcon icon={<Copy01 size={17} strokeWidth={1.5} />} copiedIcon={<CheckmarkCircle02 size={17} strokeWidth={1.5} />} /></CopyButton>}</span>
                <span className="bitpin-physical-card__owner">{type === "source" ? "کارت شما" : "بیت‌پین"}</span>
              </div>
              {type === "source" && <motion.span className="bitpin-card-transfer__arrow" aria-hidden="true" initial={{ opacity: 0, x: "-50%", y: -4 }} animate={{ opacity: 1, x: "-50%", y: reduce ? 0 : [0, 3, 0] }} transition={{ delay: reduce ? 0 : 0.5, duration: reduce ? 0 : 0.5, repeat: reduce ? 0 : Infinity, repeatDelay: reduce ? 0 : 2.8, ease: [0.22, 1, 0.36, 1] }}><IconlyArrowDown size={18} /></motion.span>}
            </motion.div>
          ))}
        </div>
        <motion.p variants={cardTransferReveal} custom={3} className="bitpin-card-transfer__hint"><Info size={14} weight="regular" aria-hidden="true" /> اطلاعات مقصد را در اپ بانکی وارد کنید.</motion.p>
        </div>
        <motion.div variants={cardTransferReveal} custom={4} className="bitpin-card-transfer__copy-wrap"><CopyButton type="button" content={destinationNumber} className="bitpin-card-transfer__copy" onCopiedChange={(value) => { if (value) toastManager.add({ title: "شماره کپی شد" }); }}><CopyButtonIcon icon={<Copy01 size={18} strokeWidth={1.5} />} copiedIcon={<CheckmarkCircle02 size={18} strokeWidth={1.5} />} /> {method === "card" ? "کپی شماره کارت" : method === "account" ? "کپی شماره حساب" : "کپی شماره شبا"}</CopyButton></motion.div>
        </>)}
              </motion.div>}
            </TabsContent>)}
          </div>
        </Tabs>
      </div>
      )}
      <Drawer.Root open={Boolean(chooser)} onOpenChange={(open) => { if (!open) setChooser(null); }} modal={false}>
        <Drawer.Portal container={screenRef}>
          <Drawer.Backdrop className="bitpin-card-transfer__backdrop" />
          <Drawer.Viewport className="bitpin-card-transfer__drawer-viewport">
            <Drawer.Popup className="bitpin-card-transfer__sheet">
              <span className="bitpin-card-transfer__handle" aria-hidden="true" />
              <div className="bitpin-card-transfer__sheet-head"><Drawer.Title>{chooser === "source" ? "انتخاب کارت مبدأ" : "انتخاب کارت مقصد"}</Drawer.Title><Drawer.Close aria-label="بستن"><Cancel01 size={20} animateOnHover aria-hidden="true" /></Drawer.Close></div>
              {(cardTransferBanks[chooser] ?? []).map((bank) => {
                const selected = (chooser === "source" ? source : destination).name === bank.name;
                return <RippleButton type="button" className="bitpin-card-transfer__option" aria-pressed={selected} key={bank.name} onClick={() => { setSelectedBank(chooser, bank); setChooser(null); }}><BankLogo bank={bank.logo} size={30} /><span><strong>{bank.name}</strong><bdi dir="ltr">{bank.number}</bdi></span>{selected && <CheckmarkCircle02 size={21} aria-hidden="true" />}<RippleButtonRipples color="currentColor" /></RippleButton>;
              })}
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
      <ShebaToastStack />
    </ProductScreen>
  );
}

function BankChoiceRow({ bank, name, ending, note, tone, selected = false }) {
  return (
    <li className="bitpin-bank-choice" data-selected={selected || undefined}>
      <BankLogo bank={bank} />
      <div className="bitpin-bank-choice__identity">
        <strong>{name}</strong>
        {ending ? <bdi dir="ltr">{ending}</bdi> : null}
        {selected ? <span className="bitpin-bank-choice__note" data-tone="positive">{note}</span> : null}
      </div>
      {selected ? (
        <span className="bitpin-bank-choice__check" aria-hidden="true">
          <Check size={18} weight="bold" />
        </span>
      ) : note ? (
        <span className="bitpin-bank-choice__note" data-tone={tone}>{note}</span>
      ) : null}
    </li>
  );
}

export function SourceCardScreen({ play = true }) {
  return (
    <ShebaScreen dim>
      <SheetBackdrop play={play} />
      <Sheet className="bitpin-bank-choice-sheet" play={play}>
        <p className="bitpin-bank-choice-sheet__title">انتخاب کارت مبدأ</p>
        <p className="bitpin-bank-choice-sheet__description">واریز از کارت بانک‌های همکار سریع‌تر انجام می‌شود.</p>
        <p className="bitpin-bank-choice-sheet__group">آخرین کارت استفاده‌شده</p>
        <ul aria-label="آخرین کارت استفاده‌شده">
          <BankChoiceRow bank="blubank" name="بلوبانک" ending="۶۲۱۹ ۸۶۱۰ ۵۳۷۲ ۳۲۱۸" note="کمتر از ۱۰ دقیقه" tone="positive" />
        </ul>
        <p className="bitpin-bank-choice-sheet__group">سایر کارت‌ها</p>
        <ul aria-label="سایر کارت‌ها">
          <BankChoiceRow bank="eghtesad-novin" name="اقتصاد نوین" ending="۶۲۷۴ ۱۲۱۰ ۴۵۶۷ ۳۲۱۸" note="کمتر از ۱۰ دقیقه" tone="positive" />
          <BankChoiceRow bank="sepah" name="سپه" ending="۵۸۹۲ ۱۰۱۲ ۴۵۶۷ ۵۲۰۹" />
        </ul>
      </Sheet>
    </ShebaScreen>
  );
}

export function BankMatchScreen({ play = true }) {
  return (
    <ShebaScreen dim>
      <SheetBackdrop play={play} />
      <Sheet className="bitpin-bank-choice-sheet" play={play}>
        <p className="bitpin-bank-choice-sheet__title">انتخاب بانک مقصد</p>
        <ul className="bitpin-bank-choice-list--destination" aria-label="بانک‌های مقصد">
          <BankChoiceRow bank="blubank" name="بلوبانک" note="هم‌بانک با کارت شما" selected />
          <BankChoiceRow bank="iran-venezuela" name="ایران و ونزوئلا" />
          <BankChoiceRow bank="gardeshgari" name="گردشگری" />
        </ul>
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

