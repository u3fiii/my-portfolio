import DepositGuide, { depositMethods as methods } from "./DepositGuide";
import { Stepper, StepperNav, StepperItem, StepperTrigger, StepperIndicator, StepperTitle, StepperDescription } from "../ui/stepper";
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
  Bell,
  User,
  Headset,
  Gear,
  AddressBook,
  BookmarkSimple,
  CodeBlock,
  ContactlessPayment,
  DotsThreeVertical,
  SealPercent,
  SignOut,
  Ticket,
  Trash,
  Backspace,
  Plus,
  X,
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
import { animate, AnimatePresence, motion, useAnimationControls, useIsPresent, useReducedMotion } from "framer-motion";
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

function Header({ title, back = true, actions = true, animatedIcons = false, onHelp, onBack }) {
  return (
    <div className="bitpin-page-header flex items-center justify-between px-5 pb-4 pt-2">
      <span className="flex items-center gap-3 text-[17px] font-semibold" style={{ color: BP.text }}>
        {back ? (onBack ? <button type="button" onClick={onBack} aria-label="بازگشت" className="grid size-7 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"><ArrowRight size={20} weight="bold" aria-hidden="true" /></button> : <ArrowRight size={20} weight="bold" aria-hidden="true" />) : null}
        {title}
      </span>
      {actions ? (
        <span className="flex gap-3" style={{ color: BP.muted }}>
          {onHelp ? <button className="bp-guide-open" type="button" aria-label="راهنمای واریز" onClick={onHelp}><Question size={22}/></button> : animatedIcons ? <CircleQuestionMark size={21} aria-hidden="true" /> : <Question size={21} />}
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

function AmountKeypad({ activeKey, onPress }) {
  const reduce = useReducedMotion();
  return (
    <div dir="ltr" role="group" aria-label="صفحه‌کلید عددی" className="my-3 grid flex-1 grid-cols-3 grid-rows-4 place-items-center px-6 text-center text-[22px] font-medium" style={{ color: BP.text }}>
      {amountKeys.map((key) => {
        const pressed = key === activeKey;
        const Key = onPress && key ? motion.button : motion.span;
        const keyLabel = /^[0-9]$/.test(key) ? faNumber.format(Number(key)) : key;
        return (
          <Key
            key={key}
            {...(onPress && key ? {
              type: "button",
              "aria-label": key === "⌫" ? "پاک کردن رقم آخر" : keyLabel,
              onClick: () => onPress(key),
              whileTap: reduce ? undefined : { scale: 0.94 },
            } : {})}
            className="bitpin-hover-surface relative flex h-11 w-16 items-center justify-center rounded-xl"
            style={{ color: pressed ? BP.greenText : key === "⌫" ? BP.muted : BP.text }}
          >
            {pressed ? (
              <motion.span
                key={activeKey}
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
  );
}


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
        <AmountKeypad activeKey={activeKey} onPress={interactive ? key =>
          setManualAmount(value => key === "⌫" ? value.slice(0, -1) : normalizeToman(value + key)) : undefined} />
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
      <div className="bitpin-page-header flex items-center gap-3 bg-[var(--bp-gateway-head)] px-4 py-4 text-[var(--bp-gateway-head-ink)]">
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
          <div className="mx-4 rounded-lg border border-[var(--bp-line)] bg-[var(--bp-surface)] px-4 py-3">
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
          {onBack ? <button type="button" className="bitpin-method-sheet__back" onClick={onBack} aria-label="بازگشت به کیف پول"><ArrowRight size={20} weight="bold" aria-hidden="true" /></button> : null}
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
    { name: "سامان", logo: "saman", number: "۶۲۱۹ ۸۶۱۰ ۵۹۹۶ ۶۴۰۷" },
    { name: "بلوبانک", logo: "blubank", number: "۶۲۱۹ ۸۶۱۰ ۵۳۷۲ ۳۲۱۸" },
    { name: "ملت", logo: "mellat", number: "۶۱۰۴ ۳۳۷۷ ۲۵۸۱ ۹۱۲۶" },
    { name: "ملی", logo: "melli", number: "۶۰۳۷ ۹۹۱۸ ۳۶۴۲ ۴۲۸۵" },
  ],
  destination: [
    { name: "گردشگری", logo: "gardeshgari", number: "۵۰۵۴ ۱۶۷۰ ۰۰۲۷ ۲۴۸۵", account: "۲۴۱۴ ۲۱۱۰ ۰۱", iban: "IR ۹۳ ۰۵۶۰ ۰۸۲۰ ۸۸۸۰ ۲۴۱۴ ۲۱۱۰ ۰۱" },
    { name: "توسعه تعاون", logo: "tosee-taavon", number: "۵۰۲۹ ۰۸۷۰ ۰۰۱۴ ۵۳۸۴", account: "۱۴۰۸ ۰۷۰۰ ۰۱", iban: "IR ۵۸ ۰۲۲۰ ۰۷۰۰ ۰۱۴۰ ۸۰۷۰ ۰۱" },
    { name: "تجارت", logo: "tejarat", number: "۶۲۷۳ ۵۳۸۰ ۴۶۲۱ ۲۷۱۴", account: "۰۷۰۰ ۲۷۱۴ ۰۱", iban: "IR ۲۲ ۰۱۸۰ ۰۰۰۰ ۰۷۰۰ ۲۷۱۴ ۰۱" },
    { name: "سپه", logo: "sepah", number: "۵۸۹۲ ۱۰۱۲ ۴۵۶۷ ۸۹۰۱", account: "۱۲۳۴ ۵۶۷۸ ۰۱", iban: "IR ۴۴ ۰۱۵۰ ۰۰۰۰ ۱۲۳۴ ۵۶۷۸ ۰۱" },
  ],
};

const cardTransferBankDefaults = {
  direct: { source: 2, destination: 3 },
  card: { source: 1, destination: 0 },
  sheba: { source: 0, destination: 1 },
  account: { source: 3, destination: 2 },
};

function DepositInstructions({ method, bank, amount }) {
  const target = { card: "کارت", sheba: "شبای", account: "حساب" }[method];
  return (
    <div className="bp-transfer-guide">
      <p>در اپ {bank}، <strong>{faNumber.format(amount)} تومان</strong> را از {method === "card" ? "کارت" : "حساب"} مبدأ به {target} بیت‌پین واریز کنید.</p>
      <span><Timer size={16} aria-hidden="true"/>شارژ کیف پول تا {method === "sheba" ? "۲ چرخهٔ پایا" : "۱۰ دقیقه"}</span>
    </div>
  );
}

export function CardTransferScreen({ bankHandoff = false, guidePreview = bankHandoff }) {
  const [stage, setStage] = useState(guidePreview ? "transfer" : "wallet");
  const [amount, setAmount] = useState(bankHandoff ? "15000000" : guidePreview ? "5000000" : "");
  if (stage === "wallet") return <WalletScreen onDeposit={() => setStage("amount")} />;
  return (
    <Toast.Provider timeout={2800} limit={3} progressBar={false}>
      <CardTransferScreenContent bankHandoff={bankHandoff} stage={stage} setStage={setStage} amount={amount} setAmount={setAmount} />
    </Toast.Provider>
  );
}

function DepositAmount({ amount, setAmount, description, onContinue }) {
  const input = useRef(null);
  const id = useId();
  const [error, setError] = useState(false);
  const numeric = Number(amount);
  const formatted = numeric ? faNumber.format(numeric) : "";

  function update(value, caret = value.length) {
    const digits = latinDigits(value).replace(/^0+/, "");
    const tooLong = digits.length > 9;
    setError(tooLong);
    if (tooLong) return;
    setAmount(digits);
    const remaining = latinDigits(value.slice(caret)).length;
    requestAnimationFrame(() => {
      const field = input.current;
      if (!field) return;
      let pos = field.value.length;
      for (let n = 0; pos && n < remaining;) {
        if (latinDigits(field.value[--pos])) n++;
      }
      field.setSelectionRange(pos, pos);
    });
  }

  function press(key) {
    const field = input.current;
    let {selectionStart:start, selectionEnd:end} = field;
    if (document.activeElement !== field) start = end = formatted.length;
    if (key === "⌫" && start === end) {
      while (start && !latinDigits(formatted[start - 1])) start--;
      start = Math.max(0, start - 1);
    }
    const insert = key === "⌫" ? "" : key;
    update(formatted.slice(0,start) + insert + formatted.slice(end), start + insert.length);
  }

  return (
    <form className="bitpin-card-amount" onSubmit={event => {
      event.preventDefault();
      if (!numeric || error) return;
      input.current.blur();
      onContinue();
    }}>
      <label htmlFor={id}>مبلغ واریز <span>(تومان)</span></label>
      <div className="bp-amount-value" style={{fontSize:amount.length > 8 ? 35 : amount.length > 7 ? 40 : 46}}>
        <span aria-hidden="true" dir="ltr" className="bp-amount-caret">{formatted || "۰"}</span>
        <input ref={input} id={id} dir="ltr" type="text" inputMode="none" enterKeyHint="next"
          autoComplete="off" placeholder="۰" value={formatted} aria-describedby={id + "-hint"}
          aria-invalid={error}
          onChange={event => update(event.target.value, event.target.selectionStart)}
          onKeyDown={event => {
            if (event.key === "Backspace" && input.current.selectionStart === input.current.selectionEnd) {
              event.preventDefault();
              press("⌫");
            }
          }}/>
        {(amount || error) && <button type="button" aria-label="پاک کردن مبلغ"
          onClick={() => { update(""); input.current.focus({preventScroll:true}); }}>
          <X size={15} weight="bold"/>
        </button>}
      </div>
      <p id={id + "-hint"} aria-live="polite" className="bp-amount-hint">
        {error ? "مبلغ را حداکثر در ۹ رقم وارد کنید." : numeric ? description : "مبلغ را وارد یا انتخاب کنید."}
      </p>
      <div className="bitpin-card-amount__presets">
        {[2,5,15,25].map(millions => (
          <button type="button" key={millions} aria-pressed={numeric === millions * 1_000_000}
            onClick={()=>update(String(millions * 1_000_000))}>{faNumber.format(millions)} میلیون</button>
        ))}
      </div>
      <button type="submit" className="bitpin-card-transfer__copy" disabled={!numeric || error}>ادامه</button>
      <div className="bp-deposit-pad" role="group" aria-label="صفحه‌کلید عددی" dir="ltr">
        {amountKeys.map(value => {
          const key = value || "000";
          return (
            <button type="button" key={key} aria-label={key === "⌫" ? "پاک کردن رقم آخر" : undefined}
              onPointerDown={e => e.preventDefault()} onClick={()=>press(key)}>
              {key === "⌫" ? <Backspace size={23}/> : key === "000" ? "۰۰۰" : faNumber.format(key)}
            </button>
          );
        })}
      </div>
    </form>
  );
}

function CardTransferScreenContent({ bankHandoff, stage, setStage, amount, setAmount }) {
  const [method, setMethod] = useState(bankHandoff ? "sheba" : "card");
  const [source, setSource] = useState(stage === "transfer" ? cardTransferBanks.source[bankHandoff ? 2 : cardTransferBankDefaults.card.source] : null);
  const [guide, setGuide] = useState(false);
  const [destinations, setDestinations] = useState(() => Object.fromEntries(
    Object.entries(cardTransferBankDefaults).map(([id, pair]) => [id, cardTransferBanks.destination[pair.destination]])
  ));
  const destination = destinations[method];
  function onBack() {
    setStage(stage === "amount" ? "wallet" : "amount");
  }
  const toastManager = Toast.useToastManager();
  const reduce = useReducedMotion();
  const screenRef = useRef(null);
  const methodsDrag = useRef({ active: false, moved: false, startX: 0, startScrollLeft: 0 });
  const cardTransferReveal = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 },
    visible: (index = 0) => ({ opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.35, delay: reduce ? 0 : index * 0.09, ease: [0.22, 1, 0.36, 1] } }),
  };
  const [chooser, setChooser] = useState(null);
  const [directSubmitted, setDirectSubmitted] = useState(false);
  const directAmountId = useId();
  const numericAmount = Number(amount);
  const amountInWords = [
    [Math.floor(numericAmount / 1_000_000), "میلیون"],
    [Math.floor(numericAmount / 1_000) % 1000, "هزار"],
    [numericAmount % 1000, ""],
  ].filter(([value]) => value).map(([value, unit]) => [faNumber.format(value), unit].filter(Boolean).join(" ")).join(" و ") + " تومان";
  const smallAmount = numericAmount > 0 && numericAmount <= 10_000_000;
  const destinationNumber = method === "card" ? destination.number : method === "account" ? destination.account : destination.iban;

  function setAmountInput(value) {
    const digits = value.replace(/[۰-۹٠-٩]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit) >= 0 ? "۰۱۲۳۴۵۶۷۸۹".indexOf(digit) : "٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/\D/g, "");
    setAmount(digits.slice(0, 9));
  }

  // Illustrative recommendations for the two amount ranges in this prototype.
  const suggestedMethod = smallAmount ? "card" : "sheba";
  const recommended = cardTransferBanks.source[cardTransferBankDefaults[suggestedMethod].source];
  const choosingCard = stage === "amount";
  const options = choosingCard
    ? [recommended, ...cardTransferBanks.source.filter(bank => bank !== recommended)]
    : cardTransferBanks[chooser] ?? [];

  function chooseBank(bank) {
    if (chooser === "source") setSource(bank);
    else setDestinations(current => ({...current, [method]:bank}));
    if (choosingCard) {
      setMethod(suggestedMethod);
      setStage("transfer");
    }
    setDirectSubmitted(false);
    setChooser(null);
  }

  return (
    <ProductScreen containerRef={screenRef}>
      {guide ? <>
        <Header title="راهنمای واریز" actions={false} animatedIcons onBack={() => setGuide(false)} />
        <DepositGuide initialMethod={stage === "amount" ? suggestedMethod : method} />
      </> : <>
      <Header title="واریز بانکی" animatedIcons onBack={onBack} onHelp={() => setGuide(true)} />
      {stage === "amount" ? (
        <DepositAmount amount={amount} setAmount={setAmount} description={amountInWords} onContinue={()=>setChooser("source")} />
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
              {method === item.id && <motion.div key={method} className="bitpin-card-transfer__content" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: reduce ? 0 : 0.08 } } }}>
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
        <motion.div variants={cardTransferReveal} custom={0}><DepositInstructions method={method} bank={source.name} amount={numericAmount} /></motion.div>
        <div className="bitpin-card-transfer__stack">
          {[["source", method === "card" ? "کارت مبدأ" : "حساب مبدأ", source], ["destination", method === "card" ? "کارت بیت‌پین" : method === "account" ? "حساب بیت‌پین" : "شبای بیت‌پین", destination]].map(([type, label, bank], index) => (
            <motion.div variants={cardTransferReveal} custom={index + 1} key={type} className="bitpin-card-transfer__item">
              <div className="bitpin-physical-card bp-bank-finish">
                <AccountWaves />
                <span className="bitpin-physical-card__top"><RippleButton type="button" className="bitpin-physical-card__select" onClick={() => setChooser(type)} aria-label={`${label}، ${bank.name}، تغییر کارت`}><BankLogo bank={bank.logo} size={29} /> {bank.name} <ArrowDown01 size={14} animateOnHover aria-hidden="true" /><RippleButtonRipples color="currentColor" /></RippleButton><span className="bitpin-physical-card__chip" /></span>
                <span className="bitpin-physical-card__number-row"><bdi dir="ltr" className={`bitpin-physical-card__number${type === "destination" && method !== "card" ? " bitpin-physical-card__number--sheba" : ""}`}>{type === "destination" ? destinationNumber : bank.number}</bdi>{type === "destination" && <CopyButton type="button" content={destinationNumber} className="bitpin-physical-card__copy" aria-label="کپی شماره مقصد" onCopiedChange={(value) => { if (value) toastManager.add({ title: "شماره کپی شد" }); }}><CopyButtonIcon icon={<Copy01 size={17} strokeWidth={1.5} />} copiedIcon={<CheckmarkCircle02 size={17} strokeWidth={1.5} />} /></CopyButton>}</span>
                <span className="bitpin-physical-card__owner">{type === "source" ? "مبدأ · حساب شما" : "مقصد · بیت‌پین"}</span>
              </div>
              {type === "source" && <motion.span className="bitpin-card-transfer__arrow" aria-hidden="true" initial={{ opacity: 0, x: "-50%", y: -4 }} animate={{ opacity: 1, x: "-50%", y: reduce ? 0 : [0, 3, 0] }} transition={{ delay: reduce ? 0 : 0.5, duration: reduce ? 0 : 0.5, repeat: reduce ? 0 : Infinity, repeatDelay: reduce ? 0 : 2.8, ease: [0.22, 1, 0.36, 1] }}><IconlyArrowDown size={18} /></motion.span>}
            </motion.div>
          ))}
        </div>
        </div>
        <motion.div variants={cardTransferReveal} custom={3} className="bitpin-card-transfer__copy-wrap">
          {bankHandoff ? <BankAppPicker container={screenRef} source={source} /> : (
            <CopyButton type="button" content={destinationNumber} className="bitpin-card-transfer__copy" onCopiedChange={(value) => { if (value) toastManager.add({ title: "شماره کپی شد" }); }}><CopyButtonIcon icon={<Copy01 size={18} strokeWidth={1.5} />} copiedIcon={<CheckmarkCircle02 size={18} strokeWidth={1.5} />} /> {method === "card" ? "کپی شماره کارت" : method === "account" ? "کپی شماره حساب" : "کپی شماره شبا"}</CopyButton>
          )}
        </motion.div>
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
            <Drawer.Popup className="bitpin-card-transfer__sheet" data-source={chooser === "source" || undefined}>
              <span className="bitpin-card-transfer__handle" aria-hidden="true" />
              <div className="bitpin-card-transfer__sheet-head">
                <Drawer.Title>{choosingCard ? "با کدام کارت واریز می‌کنید؟" : chooser === "source" ? "انتخاب کارت مبدأ" : "انتخاب بانک مقصد"}</Drawer.Title>
                <Drawer.Close aria-label="بستن"><Cancel01 size={20} animateOnHover aria-hidden="true" /></Drawer.Close>
              </div>
              {choosingCard && <p className="bp-source-amount">مبلغ واریز <bdi>{faNumber.format(numericAmount)}</bdi> تومان</p>}
              <div className={chooser === "source" ? "bp-source-list" : undefined}>
                {options.map(bank => {
                  const selected = (chooser === "source" ? source : destination) === bank;
                  if (chooser === "source") {
                    const suggested = choosingCard && bank === recommended;
                    return (
                      <button type="button" className="bp-source-card bp-bank-finish" key={bank.logo}
                        onClick={()=>chooseBank(bank)}
                        aria-pressed={selected} data-suggested={suggested || undefined}>
                        <AccountWaves />
                        <span className="flex items-center gap-1.5">
                          <span className="grid size-6 place-items-center rounded-full bg-white">
                            <img alt="" className="size-[18px] object-contain" src={bankLogos[`../../assets/banks/${bank.logo}.svg`]} />
                          </span>
                          <strong className="text-sm font-medium">{bank.name}</strong>
                          {suggested && <small><Lightning size={13} weight="fill" aria-hidden="true"/>پیشنهاد بیت‌پین</small>}
                          {selected ? <CheckCircle className="mr-auto" weight="fill" size={18} color={BP.greenText}/> :
                            <span className="bitpin-physical-card__chip mr-auto" aria-hidden="true" />}
                        </span>
                        <bdi dir="ltr">{bank.number}</bdi>
                      </button>
                    );
                  }
                  return (
                    <RippleButton type="button" className="bitpin-card-transfer__option" aria-pressed={selected} key={bank.logo} onClick={() => chooseBank(bank)}>
                      <BankLogo bank={bank.logo} size={30} />
                      <span>
                        <strong className="text-sm">{bank.name}</strong>
                        <bdi dir="ltr">{bank.number}</bdi>
                      </span>
                      {selected ? <CheckmarkCircle02 size={21} aria-hidden="true" /> : <CaretLeft size={16} style={{color:BP.muted}} aria-hidden="true"/>}
                      <RippleButtonRipples color="currentColor" />
                    </RippleButton>
                  );
                })}
              </div>
              {choosingCard && <p className="bp-source-note">
                <Lightning size={15} weight="fill" color={BP.greenText} aria-hidden="true"/>
                واریز این مبلغ با {recommended.name} سریع‌تر است.
              </p>}
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
      <ShebaToastStack />
    </>}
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

const depositCards = [
  { bank: "blubank", name: "بلوبانک", number: "۶۲۱۹ ۸۶۱۰ ۵۳۷۲ ۳۲۱۸", recommended: true },
  { bank: "eghtesad-novin", name: "اقتصاد نوین", number: "۶۲۷۴ ۱۲۱۰ ۴۵۶۷ ۴۷۶۲" },
  { bank: "sepah", name: "سپه", number: "۵۸۹۲ ۱۰۱۲ ۴۵۶۷ ۵۲۰۹" },
];

export function RecommendedCardScreen({ play = true }) {
  const [selected, setSelected] = useState(depositCards[0].bank);
  return (
    <ShebaScreen dim>
      <SheetBackdrop play={play} />
      <Sheet play={play}>
        <fieldset className="bp-deposit-cards">
          <legend className="mb-4 text-[16px] font-medium" style={{ color: BP.text }}>با کدام کارت واریز می‌کنید؟</legend>
          {depositCards.map(({ bank, name, number, recommended }) => (
            <label key={bank} className="bitpin-bank-choice" data-selected={selected === bank || undefined}>
              <BankLogo bank={bank} />
              <span className="bitpin-bank-choice__identity">
                <strong>{name}{recommended && <small>پیشنهاد بیت‌پین</small>}</strong>
                <bdi dir="ltr">{number}</bdi>
              </span>
              <input className="sr-only" type="radio" name="deposit-card" checked={selected === bank} onChange={() => setSelected(bank)} />
              {selected === bank && <span className="bitpin-bank-choice__check" aria-hidden><Check size={18} weight="bold" /></span>}
            </label>
          ))}
        </fieldset>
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


function EmptyCardsArt() {
  const id = useId();
  return (
    <svg className="bp-empty-cards" viewBox="0 0 300 230" width="234" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="1" y2="1">
          <stop stopColor="var(--art-start, #b7bfbd)" /><stop offset="1" stopColor="var(--art-end, #737e7b)" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={BP.muted} opacity=".17">
        <circle cx="150" cy="115" r="108" strokeDasharray="3 7"/>
        <circle cx="150" cy="115" r="88"/>
      </g>
      <g className="bp-card-art-back">
        <g transform="rotate(-13 130 100)">
          <rect x="43" y="46" width="164" height="103" rx="15" fill="var(--art-back, #303036)" stroke="var(--art-edge, #525259)"/>
          <path d="M43 76h164" stroke="var(--art-stripe, #171719)" strokeWidth="19"/>
        </g>
      </g>
      <g className="bp-card-art-front">
        <g transform="rotate(8 169 132)">
          <rect x="81" y="76" width="176" height="110" rx="16" fill={`url(#${id})`}/>
          <rect x="98" y="95" width="28" height="21" rx="5" fill="currentColor" opacity=".62"/>
          <path d="M99 143h22m9 0h22m9 0h22m9 0h22M99 162h50" stroke="var(--art-number, #313937)" opacity=".55" strokeWidth="4" strokeLinecap="round"/>
          <circle cx="220" cy="105" r="11" fill="currentColor" opacity=".45"/>
          <circle cx="232" cy="105" r="11" fill="currentColor" opacity=".75"/>
        </g>
      </g>
      <circle cx="225" cy="176" r="22" fill="var(--art-badge, #e1e8e5)" stroke={BP.bg} strokeWidth="4"/>
      <path d="M216 176h18m-9-9v18" stroke="var(--art-plus, #00875d)" strokeWidth="3" strokeLinecap="round"/>
      <path d="M240 40v16m-8-8h16M49 172v10m-5-5h10" stroke={BP.muted} opacity=".45" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

// More specific card ranges take precedence over their issuing bank's prefix.
const accountBanks = [
  { bank: "blubank", name: "بلوبانک", prefixes: ["62198619"] },
  { bank: "eghtesad-novin", name: "اقتصاد نوین", prefixes: ["627412"], iban: "055" },
  { bank: "sepah", name: "سپه", prefixes: ["589210"], iban: "015" },
  { bank: "mellat", name: "ملت", prefixes: ["610433", "991975"], iban: "012" },
  { bank: "melli", name: "ملی", prefixes: ["603799"], iban: "017" },
  { bank: "saman", name: "سامان", prefixes: ["621986"], iban: "056" },
  { bank: "tejarat", name: "تجارت", prefixes: ["627353", "585983"], iban: "018" },
  { bank: "gardeshgari", name: "گردشگری", prefixes: ["505416", "505426"], iban: "064" },
  { bank: "tosee-taavon", name: "توسعه تعاون", prefixes: ["502908"], iban: "022" },
  { bank: "iran-venezuela", name: "ایران و ونزوئلا", prefixes: [], iban: "095" },
];

function identifyBank(method, digits) {
  if (method === "card") return accountBanks.find(item => item.prefixes.some(prefix => digits.startsWith(prefix)));
  if (method === "iban") return accountBanks.find(item => item.iban === digits.slice(2, 5));
}

const genericAccount = { bank: "", name: "حساب بانکی" };

function latinDigits(value) {
  return value.replace(/[۰-۹٠-٩]/g, digit => digit.charCodeAt(0) & 15).replace(/\D/g, "");
}

function formatAccount(method, digits) {
  if (method === "account") return digits;
  const groups = method === "iban" ? /^(\d{2})|\d{1,4}/g : /\d{1,4}/g;
  return digits.match(groups)?.join(" ") ?? "";
}

function AccountWaves() {
  return (
      <svg aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full" viewBox="0 0 335 144" preserveAspectRatio="none" fill="none" stroke="#fff" opacity=".1">
        {Array.from({ length: 19 }, (_, i) => (
          <path key={i} d={`M-12 ${50+i*5} C118 ${-60+i*10} 166 ${221-i*4} 360 ${48+i*7}`} strokeWidth=".8"/>
        ))}
      </svg>
  );
}

function SavedAccount({ item, primary, onOptions, isNew }) {
  const reduced = useReducedMotion();
  const [feedback, setFeedback] = useState("");
  const iban = item.method === "iban";
  const label = item.name + " " + item.digits.slice(-4);

  useEffect(() => {
    if (!feedback) return;
    const timeout = setTimeout(() => setFeedback(""), 1500);
    return () => clearTimeout(timeout);
  }, [feedback]);

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText((iban ? "IR" : "") + item.digits);
      setFeedback("کپی شد");
    } catch {
      setFeedback("کپی نشد");
    }
  }

  return (
    <motion.div className="bp-account-card bp-bank-finish"
      initial={isNew && !reduced ? {opacity:0, y:-16, scale:.96} : false}
      animate={{opacity:1, y:0, scale:1}}
      transition={{delay:.21, duration:.38, ease:UI_ENTER}}>
      {isNew && !reduced && (
        <motion.span aria-hidden="true" className="pointer-events-none absolute -inset-y-8 left-0 z-10 w-1/2"
          style={{ background: "linear-gradient(90deg, transparent, #ffffff08 26%, #ffffff25 52%, transparent)" }}
          initial={{ x: "-140%", skewX: -22 }} animate={{ x: "240%" }}
          transition={{ delay: .54, duration: .78, ease: [.28,.05,.22,1] }}/>
      )}
      <AccountWaves />
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-full bg-white">
          {item.bank ? <img alt="" className="size-6 object-contain" src={bankLogos[`../../assets/banks/${item.bank}.svg`]} /> : <Bank size={20} color="#303237"/>}
        </span>
        <strong className="text-[15px]">{item.name}</strong>
        <span className="flex items-center gap-1 rounded-full bg-black/5 dark:bg-black/15 px-2 py-1 text-[11px]">
          {!item.rejected && <CheckCircle size={14} color={BP.greenText} weight="fill" />}
          {item.rejected ? "رد شده" : "تأیید شده"}
        </span>
        <button type="button" aria-label={`گزینه‌های ${label}`} aria-haspopup="dialog"
          className="mr-auto -ml-2 grid size-9 place-items-center rounded-full hover:bg-white/15" onClick={onOptions}>
          <DotsThreeVertical size={23} weight="bold"/>
        </button>
      </div>
      <button type="button" onClick={copyNumber} aria-label={`کپی شماره ${label}`}
        className="mt-2 flex w-full items-center gap-2 text-left font-medium" dir="ltr">
        <span className={iban ? "text-[15px]" : "text-[20px] tracking-wide"}>
          {iban && "IR "}{formatAccount(item.method, item.digits)}
        </span>
        {feedback ? <Check size={16}/> : <Copy size={16} opacity={.8}/>}
      </button>
      <div className="flex min-h-6 items-center justify-between gap-1 text-[11px]">
        <span className="flex items-center gap-1">
          {primary && <><BookmarkSimple weight="fill" size={15}/>پیش‌فرض</>}
        </span>
        <span aria-live="polite" dir="ltr" className="text-[12px] opacity-80">
          {feedback || (item.linkedIban ? "IR " + formatAccount("iban", item.linkedIban) : iban ? "شماره شبا" : "شماره کارت")}
        </span>
      </div>
    </motion.div>
  );
}

function AccountPanel({ stage, children, onBack, onChecked }) {
  const reduced = useReducedMotion();
  const present = useIsPresent();
  const panel = useRef(null);
  const entering = stage === "entry";
  const delay = reduced || entering || stage === "actions" ? 0 : 0.08;
  const duration = reduced ? 0 : 0.36;

  useEffect(() => {
    if (!present) return;
    panel.current.focus({ preventScroll: true });
    if (stage !== "checking") return;
    // Simulate the ownership check only while this panel is visible.
    const timer = setTimeout(onChecked, (duration + delay) * 1000 + 2500);
    return () => clearTimeout(timer);
  }, [stage, present, duration, delay, onChecked]);

  return (
    <motion.div ref={panel} tabIndex={-1} inert={!present} role="dialog" aria-modal="true"
      aria-label={stage === "actions" ? "گزینه‌های حساب" : entering ? "افزودن کارت یا شبا" : stage === "checking" ? "بررسی مالکیت حساب" : "تأیید مالکیت حساب"}
      className="bitpin-sheet absolute inset-x-0 bottom-0 z-10 rounded-t-[28px] border-t px-5 pb-6 pt-3 text-right outline-none"
      style={{ background: BP.sheet, borderColor: BP.line }}
      initial={reduced ? false : { y: "100%" }}
      animate={{ y: 0 }}
      transition={{ duration, delay, ease: UI_ENTER }}
      exit={{ y: "100%", transition: { duration: reduced ? 0 : 0.26, ease: UI_EXIT } }}
      onKeyDown={event => {
        if (event.key === "Escape") { event.stopPropagation(); onBack(); }
      }}>
      <span className="mx-auto mb-4 block h-1 w-10 rounded-full" style={{ background: BP.line }} />
      {children}
    </motion.div>
  );
}

function AccountActions({ item, primary, onPrimary, onDelete, onClose }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <AccountPanel stage="actions" onBack={onClose}>
      <div className="mb-3 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full" style={{background:BP.raised}}>
          {item.bank ? <BankLogo bank={item.bank} size={26}/> : <Bank size={24}/>}
        </span>
        <div>
          <strong className="text-[16px]">{item.name}</strong>
          <div className="text-[13px]" style={{color:BP.muted}}>
            {item.method === "iban" ? "شبای" : "کارت"} منتهی به {item.digits.slice(-4)}
          </div>
        </div>
        <button type="button" aria-label="بستن" className="mr-auto grid size-9 place-items-center rounded-full"
          style={{background:BP.raised,color:BP.muted}} onClick={onClose}><X size={17}/></button>
      </div>
      <div className="bp-account-actions">
        {confirm ? <>
          <p role="status" className="py-4 text-sm">این حساب از فهرست حذف شود؟</p>
          <div className="flex gap-3">
            <button type="button" onClick={()=>setConfirm(false)}>انصراف</button>
            <button type="button" className="bp-delete" onClick={onDelete}>تأیید حذف</button>
          </div>
        </> : <>
          <button type="button" disabled={primary} onClick={onPrimary}>
            <BookmarkSimple size={22} weight={primary ? "fill" : "regular"} color={primary ? BP.greenText : BP.text}/>
            {primary ? "حساب پیش‌فرض" : "انتخاب به عنوان پیش‌فرض"}
          </button>
          <button type="button" className="bp-delete" onClick={()=>setConfirm(true)}><Trash size={22}/>حذف حساب</button>
        </>}
      </div>
    </AccountPanel>
  );
}

// One pass follows the card swap and lens movement in the Bitpin motion study.
function EnquiryAnimation() {
  const reduced = useReducedMotion();
  const cycle = { duration: 1.1, delay: .44, repeat: 1, ease: "linear" };
  const slide = { ...cycle, times: [0, .04, .08, .12, .16, .2, .25, .33, .45, 1] };
  const detail = (start) => reduced ? {} : {
    initial: {opacity:1}, animate: {opacity:[1, 0, 0, 1, 1]},
    transition: {...cycle, times:[0, .12, start, start + .13, 1]},
  };

  return (
    <svg aria-hidden="true" className="mx-auto mt-5" width="190" height="86" viewBox="0 0 190 86" fill="currentColor">
      {reduced ? (
        <rect x="5" y="12" width="30" height="62" rx="7" opacity=".09"/>
      ) : (
        <>
          <motion.rect y="12" height="62" rx="7" opacity=".09" transition={slide}
            animate={{attrX:[5,6,8,9,10,10,10,6,5,5],width:[30,22,10,4,0,0,0,0,0,0]}}/>
          <motion.rect rx="7" transition={slide}
            animate={{attrX:[39,25,14,13,14,12,10,8,5,5],width:[112,111,105,86,67,48,43,36,30,30],
              attrY:[8,8,8,10,10,11,11,12,12,12],height:[70,70,69,66,65,64,64,63,62,62],
              opacity:[.15,.15,.15,.15,.14,.12,.1,.09,.09,.09]}}/>
        </>
      )}
      <motion.rect rx="7" x="39" y="8" width="112" height="70" opacity=".15" transition={slide}
        animate={reduced ? undefined : {attrX:[155,152,139,112,89,64,56,46,39,39],width:[30,33,48,67,81,95,101,108,112,112],
          attrY:[12,12,11,10,10,9,9,8,8,8],height:[62,62,63,65,65,67,68,70,70,70],
          opacity:[.09,.09,.09,.09,.1,.11,.12,.14,.15,.15]}}/>
      <motion.rect x="155" y="12" width="30" height="62" rx="7" opacity=".09" transition={slide}
        animate={reduced ? undefined : {attrX:[185,185,185,180,169,161,159,157,155,155],width:[0,0,0,5,16,24,28,30,30,30]}}/>
      <motion.g transition={slide} animate={reduced ? undefined : {x:[0,-14,-25,-26,49,25,17,7,0,0]}}>
        <motion.g {...detail(.2)}>
          <rect x="43" y="13" width="104" height="17" rx="4" opacity=".07"/>
          <circle cx="137" cy="21.5" r="5.5" opacity=".22"/>
          <rect x="90" y="19.5" width="37" height="4" rx="2" opacity=".22"/>
          <path d="M49 22l4-3v6Z" opacity=".32"/>
        </motion.g>
        {[0,1,2,3].map(i=><motion.g key={i} {...detail(.29+i*.034)}>
          <rect x={48+i*20} y="48" width="15" height="8" rx="1.5" opacity=".23"/>
        </motion.g>)}
        {[0,1,2,3,4].map(i=><motion.g key={i} {...detail(.4+i*.025)}>
          <rect x={48+i*18} y="63" width="14" height="2" rx="1" opacity=".23"/>
        </motion.g>)}
      </motion.g>
      <g className="bp-enquiry-lens" fill="none" stroke={BP.text} strokeWidth="3.6">
        <circle r="13"/>
        <path className="bp-enquiry-handle" d="M0 13v13"/>
      </g>
    </svg>
  );
}

function OwnershipDetails({ item, verified, onEdit, onContinue }) {
  const reduced = useReducedMotion();
  const subject = item.method === "card" ? "کارت" : "حساب";
  const number = formatAccount(item.method, item.digits);

  if (verified) {
    const iban = item.method === "iban";
    return (
      <div className="relative pt-1 text-center">
        <div role="status" className="mb-5">
          <h3 className="text-[18px] font-semibold">مالکیت {subject} تأیید شد</h3>
          <p className="mt-1 text-sm" style={{color:BP.muted}}>تبریک! {subject} شما آمادهٔ واریز است.</p>
        </div>
        <div className="relative mx-auto mb-8 w-[236px]">
          <motion.div className="bp-bank-finish relative isolate flex h-[126px] flex-col justify-between overflow-hidden rounded-[17px] px-4 pt-4 pb-8"
            initial={reduced ? false : {opacity:0, y:12, rotate:-4}}
            animate={{opacity:1, y:0, rotate:0}} transition={{delay:.24,duration:.36,ease:UI_ENTER}}>
            <AccountWaves />
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="grid size-7 place-items-center rounded-full bg-white">
                {item.bank ? <img alt="" className="size-5 object-contain" src={bankLogos[`../../assets/banks/${item.bank}.svg`]} /> : <Bank size={18} color="#303237"/>}
              </span>
              {item.name}
              {!iban && <svg aria-hidden="true" className="mr-auto" width="27" height="21" viewBox="0 0 27 21">
                <rect width="27" height="21" rx="5" fill="#bcbcbc"/>
                <path d="M0 7h8l3-7m5 0 3 7h8M0 14h8l3 7m5 0 3-7h8M8 7v7h11V7Z" stroke="#616161" opacity=".65" fill="none"/>
              </svg>}
            </div>
            <bdi dir="ltr" className={iban ? "text-[13px] leading-5 text-balance" : "text-[18px] [word-spacing:5px]"}>
              {iban && "IR "}{number}
            </bdi>
          </motion.div>
          {!reduced && [[-16,30,12],[2,5,7],[248,66,14],[240,91,7]].map(([x,y,size],i) => (
            <motion.svg key={i} aria-hidden="true" className="pointer-events-none absolute" style={{left:x,top:y}}
              width={size} height={size} viewBox="0 0 16 16" fill={BP.greenText}
              initial={{opacity:0}} animate={{opacity:[0,1,0],scale:[.4,1,.65],y:[6,0,-8]}}
              transition={{delay:.5+i*.06,duration:.85}}>
              <path d="M8 0Q9 7 16 8Q9 9 8 16Q7 9 0 8Q7 7 8 0"/>
            </motion.svg>
          ))}
          <motion.svg aria-hidden="true" className="absolute -bottom-3 -left-3" width="40" height="40" viewBox="0 0 48 48"
            initial={reduced ? false : {scale:0}} animate={{scale:1}} transition={{type:"spring",stiffness:340,damping:20,delay:.45}}>
            <circle cx="24" cy="24" r="22" fill={BP.green} stroke={BP.sheet} strokeWidth="4"/>
            <motion.path d="M15 24l6 6 12-13" stroke="#052e22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"
              initial={reduced ? false : {pathLength:0}} animate={{pathLength:1}} transition={{duration:.24,delay:.6}}/>
          </motion.svg>
        </div>
        <button type="button" className="bp-account-cta" onClick={onContinue}>ادامه</button>
      </div>
    );
  }

  return (
    <div className="relative text-center">
      <button type="button" aria-label="توقف استعلام و ویرایش شماره" onClick={onEdit}
        className="absolute -left-2 -top-3 grid size-10 place-items-center rounded-full" style={{color:BP.muted}}>
        <X size={18}/>
      </button>
      <EnquiryAnimation />
      <div role="status" className="mt-6 mb-4">
        <h3 className="text-[16px] font-semibold">در حال استعلام {subject} بانکی شما هستیم.</h3>
        <p className="mt-2 text-sm" style={{color:BP.muted}}>تا لحظاتی دیگر نتیجه به شما اعلام خواهد شد.</p>
      </div>
    </div>
  );
}

function AccountEntry({ saved, onDismiss, onSave }) {
  const [digits, setDigits] = useState("");
  const [hasPrefix, setHasPrefix] = useState(false);
  const [stage, setStage] = useState("entry");
  const pendingSave = useRef(null);
  const reduced = useReducedMotion();
  const finishCheck = useCallback(() => setStage("success"), []);
  function back() {
    setStage(current => current === "entry" || !current ? null : "entry");
  }
  function finishExit() {
    if (stage) return;
    if (pendingSave.current) onSave(pendingSave.current);
    else onDismiss();
  }

  const [error, setError] = useState("");
  const input = useRef(null);
  const id = useId();
  const method = hasPrefix || digits.length > 16 ? "iban" : "card";
  const iban = method === "iban";
  const complete = digits.length === (iban ? 24 : 16);
  const existing = saved.find(item => item.method === method && item.digits === digits);
  const bank = existing || identifyBank(method, digits);
  const item = { ...(bank ?? genericAccount), method, digits, rejected: false };
  const formatted = formatAccount(method, digits);

  function change(event) {
    const { value, selectionStart } = event.target;
    const next = latinDigits(value);
    if (next.length > 24) {
      setError("شماره شبا باید ۲۴ رقم باشد.");
      return;
    }
    const prefix = !!next && (/^\s*IR/i.test(value) || hasPrefix);
    const nextMethod = prefix || next.length > 16 ? "iban" : "card";
    const count = latinDigits(value.slice(0, selectionStart)).length;
    const caret = formatAccount(nextMethod, next.slice(0, count)).length;
    setError("");
    setHasPrefix(prefix);
    setDigits(next);
    requestAnimationFrame(() => input.current?.setSelectionRange(caret, caret));
  }

  return (
    <div className="absolute inset-0 z-20 overflow-clip">
      <motion.div className="bitpin-sheet-overlay" aria-hidden="true"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: stage ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.22 }}
        onClick={back} />
      <AnimatePresence mode="wait" onExitComplete={finishExit}>
        {stage && (
          <AccountPanel key={stage} stage={stage} onChecked={finishCheck} onBack={back}>
            {stage === "entry" ? (
              <form onSubmit={event => {
                event.preventDefault();
                if (complete && !error) {
                  input.current?.blur();
                  setStage("checking");
                }
              }}>
                <div className="relative mb-6 flex h-9 items-center justify-center">
                  <strong className="text-lg">افزودن کارت یا شبا</strong>
                  <button type="button" aria-label="بستن" className="absolute left-0 grid size-8 place-items-center rounded-full"
                    style={{ background:BP.raised, color:BP.muted }} onClick={back}><X size={16}/></button>
                </div>
                <label htmlFor={id} className="mb-2 block text-sm font-medium">کارت یا شبای خود را وارد کنید</label>
                <div className="bp-account-field" data-error={!!error} dir="ltr">
                  {iban && <span className="text-sm font-bold">IR</span>}
                  <input id={id} ref={input} type="text" inputMode="numeric" autoComplete="off" spellCheck={false}
                    dir="ltr" placeholder="کارت یا شبا (بدون IR)" value={formatted} onChange={change}
                    style={{fontSize: !digits || iban ? 15 : 20, textAlign: digits ? "left" : "right"}}
                    aria-describedby={id + "-hint"} aria-invalid={!!error}
                    onKeyDown={e => {
                      const pos = e.currentTarget.selectionStart;
                      if (e.key === "Backspace" && pos === e.currentTarget.selectionEnd && formatted[pos-1] === " ") {
                        e.currentTarget.setSelectionRange(pos-2, pos);
                      }
                    }}/>
                  <span className="grid size-7 shrink-0 place-items-center">
                    {bank?.bank ? <BankLogo bank={bank.bank} size={29}/> : <CreditCard size={24} color={BP.muted}/>}
                  </span>
                </div>
                <div className="bp-bank-hint" id={id + "-hint"} aria-live="polite">
                  <ShieldCheck size={20} className="shrink-0"/>
                  {error || <span>کارت یا شبا باید متعلق به صاحب کد ملی <bdi>۰۰۰۱۲۳۴۵۶۷</bdi> باشد.</span>}
                </div>
                <button type="submit" className="bp-account-cta" disabled={!complete || !!error}>ثبت حساب بانکی</button>
              </form>
            ) : (
              <OwnershipDetails item={item} verified={stage === "success"} onEdit={back}
                onContinue={() => {
                  pendingSave.current = item;
                  setStage(null);
                }} />
            )}
          </AccountPanel>
        )}
      </AnimatePresence>
    </div>
  );
}

const profileSections = [
  [
    { label: "مشخصات کاربری", icon: User },
    { label: "امنیت حساب", icon: ShieldCheck },
    { label: "اطلاعات بانکی", icon: CreditCard, accounts: true },
    { label: "بیت‌پین کارت", icon: ContactlessPayment },
  ],
  [
    { label: "جوایز و تخفیف‌ها", icon: SealPercent },
    { label: "تیکت‌های من", icon: Ticket },
    { label: "آدرس‌های منتخب", icon: AddressBook },
    { label: "مدیریت API", icon: CodeBlock },
    { label: "تنظیمات", icon: Gear },
  ],
];

function BankProfile({ count, onAccounts }) {
  const reduce = useReducedMotion();
  return (
    <div className="bp-profile">
      <div className="flex items-center gap-3">
        <span className="grid size-14 place-items-center rounded-full bg-[#b9f1dc] text-lg font-bold text-[#145946]">ع ی</span>
        <div>
          <strong className="text-[17px]">علی یوسفی</strong>
          <div className="mt-1 flex items-center gap-1 text-xs" style={{color:BP.muted}}>
            <Star size={15} color="#e5a839" weight="fill"/>سطح پیشرفته
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-xl border p-3 text-xs" style={{borderColor:BP.line}}>
        <span style={{color:BP.muted}}>کارمزد پایه ریال و تتر</span>
        <span>میکر ۰٫۳٪</span>
        <span>تیکر ۰٫۳۵٪</span>
      </div>
      {profileSections.map((rows,index) => (
        <motion.div key={index} className="rounded-2xl" style={{ background:BP.surface }}
          initial={reduce ? false : { opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
          transition={{duration:.26, delay:index * .06, ease:UI_ENTER}}>
          {rows.map(({label, icon:Icon, accounts}) => {
            const Row = accounts ? "button" : "div";
            return (
              <Row key={label} className="bp-profile-row" {...(accounts ? { type:"button", onClick:onAccounts } : {})}>
                <Icon size={20} color={accounts ? BP.greenText : BP.muted}/>
                {label}
                {accounts && <span className="mr-auto flex items-center gap-2 text-xs" style={{color:BP.greenText}}>
                  {count ? faNumber.format(count) + " حساب" : "افزودن"}<CaretLeft size={15}/>
                </span>}
              </Row>
            );
          })}
        </motion.div>
      ))}
      <div className="bp-profile-row" style={{color:"var(--bp-danger)"}}><SignOut size={20}/>خروج از حساب کاربری</div>
      <span className="text-center text-xs" dir="ltr" style={{color:BP.faint}}>v10.291.2</span>
    </div>
  );
}

function DirectDepositPanel({ saved, contract, onSelect, onAdd, onAccounts }) {
  const [choosing, setChoosing] = useState(false);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 text-center">
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3">
        <div className="bp-direct-illustration" aria-hidden="true">
          {contract ? <CheckCircle size={36} /> : <Lightning size={32} weight="fill" />}
        </div>
        <strong>{contract ? "واریز مستقیم فعال شد" : choosing ? "حساب مبدأ را انتخاب کنید" : "هنوز قراردادی ندارید"}</strong>
        <div className="text-sm leading-7" style={{ color: BP.muted }}>
          {contract ? <>{contract.name} · <bdi>{contract.digits.slice(-4)}</bdi></> :
            !choosing && "برای فعال‌سازی واریز مستقیم، یک حساب بانکی تأییدشده انتخاب کنید."}
        </div>
        {choosing && !contract && (
          <div className="flex flex-col gap-2 overflow-y-auto">
            {saved.map(account => (
              <button key={account.digits} type="button" className="bp-profile-row rounded-xl"
                style={{ background: BP.raised }} onClick={() => onSelect(account)}>
                <Bank size={20} />{account.name}<bdi>{account.digits.slice(-4)}</bdi>
                <CaretLeft className="mr-auto" />
              </button>
            ))}
          </div>
        )}
      </div>
      {contract ? (
        <button type="button" className="bp-account-cta" onClick={onAccounts}>مشاهده حساب‌ها</button>
      ) : !saved.length ? (
        <button type="button" className="bp-account-cta" onClick={onAdd}>افزودن حساب بانکی جدید</button>
      ) : (
        <button type="button" className="bp-account-cta" onClick={() => setChoosing(!choosing)}>
          {choosing ? "انصراف" : "فعال‌سازی واریز مستقیم"}
        </button>
      )}
    </div>
  );
}

// Show the list insertion on the first save without pre-filling the empty state.
const exampleAccounts = ["6219861900001234", "6274120000005678", "5892100000003456"].map(digits => ({
  ...identifyBank("card", digits), method:"card", digits,
}));

export function AddCardScreen() {
  const reduced = useReducedMotion();
  const list = useRef(null);
  const [selected, setSelected] = useState(null);
  const optionsTrigger = useRef(null);
  const addButton = useRef(null);
  const seeded = useRef(false);
  const [page, setPage] = useState("list");
  const [saved, setSaved] = useState([]);
  const [accountOpen, setAccountOpen] = useState(false);
  const [primary, setPrimary] = useState(null);
  const [contract, setContract] = useState(null);
  const [newAccount, setNewAccount] = useState(null);
  const [activeTab, setActiveTab] = useState("accounts");

  useEffect(() => {
    if (!newAccount) return;
    const timeout = setTimeout(() => setNewAccount(null), 1400);
    return () => clearTimeout(timeout);
  }, [newAccount]);

  function remove(item) {
    const next = saved.filter(account => account !== item);
    setSaved(next);
    if (item === primary) setPrimary(next[0] ?? null);
    if (item === contract) setContract(null);
  }

  const profile = page === "profile";
  const title = profile ? "پروفایل" : "اطلاعات بانکی";

  function save(item) {
    list.current?.scrollTo({top:0, behavior:"instant"});
    setNewAccount(reduced ? null : item);
    const matches = account => account.method === item.method && account.digits === item.digits;
    const others = seeded.current ? saved.filter(account => !matches(account))
      : exampleAccounts.filter(account => account.bank !== item.bank).slice(0, 2);
    seeded.current = true;
    setSaved([item, ...others]);
    if (contract && matches(contract)) setContract(item);
    if (!primary || matches(primary)) setPrimary(item);
    setAccountOpen(false);
    setPage("list");
  }
  function goBack() {
    if (accountOpen) { setAccountOpen(false); return; }
    setActiveTab("accounts");
    setPage("profile");
  }
  return (
    <ProductScreen>
      <div inert={!!selected} className="contents">
      <Header title={title} actions={false} back={!profile} onBack={goBack}/>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} mode="wait">
          {profile ? (
            <motion.div key="profile" className="absolute inset-0 overflow-y-auto px-5 pb-8" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
              <BankProfile count={saved.length} onAccounts={() => setPage("list")} />
            </motion.div>
          ) : (
            <motion.div key="bank-info" className="absolute inset-0 flex flex-col px-5 pb-8" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
              <div className="bp-bank-tabs" data-active={activeTab} role="group" aria-label="اطلاعات بانکی">
                <button type="button" aria-pressed={activeTab === "accounts"} onClick={()=>setActiveTab("accounts")}>
                  <CreditCard size={18} aria-hidden="true"/>حساب‌ها
                </button>
                <button type="button" aria-pressed={activeTab === "direct"} onClick={()=>setActiveTab("direct")}>
                  <Lightning size={18} aria-hidden="true"/>واریز مستقیم
                </button>
              </div>
              {activeTab === "direct" ? (
                <DirectDepositPanel saved={saved} contract={contract} onSelect={setContract}
                  onAccounts={() => setActiveTab("accounts")}
                  onAdd={() => { setActiveTab("accounts"); setAccountOpen(true); }} />
              ) : <>
                <div ref={list} className="min-h-0 flex-1 overflow-y-auto" style={{scrollbarWidth:"none", overflowAnchor:"none"}}>
                  {saved.map(item => (
                    <div key={item.method + item.digits} className={item === newAccount ? "bp-account-insert" : undefined}>
                      <div className="min-h-0 overflow-clip">
                        <div className="pb-3">
                          <SavedAccount item={item} isNew={item === newAccount} primary={item === primary}
                            onOptions={event => {
                              optionsTrigger.current = event.currentTarget;
                              setSelected(item);
                            }} />
                        </div>
                      </div>
                    </div>
                  ))}
                  {!saved.length && (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                      <EmptyCardsArt />
                      <strong>هنوز حسابی اضافه نکرده‌اید</strong>
                      <span className="text-sm" style={{ color: BP.muted }}>برای واریز، کارت یا شبای خود را ثبت کنید.</span>
                    </div>
                  )}
                </div>
                <button ref={addButton} type="button" className="bp-account-cta mt-3" onClick={()=>setAccountOpen(true)}><Plus size={19} weight="bold"/>افزودن حساب بانکی جدید</button>
              </>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </div>
      <AnimatePresence onExitComplete={() => {
        const trigger = optionsTrigger.current;
        (trigger?.isConnected ? trigger : addButton.current)?.focus({preventScroll:true});
      }}>
        {selected && (
          <motion.div key="actions-overlay" className="bitpin-sheet-overlay" aria-hidden="true"
            initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            transition={{duration:reduced ? 0 : .22}} onClick={()=>setSelected(null)}/>
        )}
        {selected && (
          <AccountActions key="actions" item={selected} primary={primary === selected}
            onClose={()=>setSelected(null)}
            onPrimary={()=>{ setPrimary(selected); setSelected(null); }}
            onDelete={()=>{ remove(selected); setSelected(null); }}/>
        )}
      </AnimatePresence>
      {accountOpen && <AccountEntry saved={saved} onDismiss={() => setAccountOpen(false)} onSave={save} />}
    </ProductScreen>
  );
}


const demoBankApps = [
  ...bankingApps.map(app => app.logo === "saman" ? {...app, name:"موبایلت"} : app),
  {name:"بلو", detail:"بلوبانک", logo:"blubank"},
];

function BankAppPicker({ container, source }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const reduce = useReducedMotion();
  const primary = demoBankApps.find(app => app.logo === source.logo);
  const apps = [primary, ...demoBankApps.filter(app => app !== primary)].filter(Boolean);
  return (
    <Drawer.Root open={open} onOpenChange={setOpen} modal={false}>
      <button type="button" className="bitpin-card-transfer__copy" aria-haspopup="dialog"
        aria-expanded={open} onClick={() => {setSelected(null); setOpen(true);}}>
        ادامه در اپ بانکی <ArrowUpRight size={19} weight="bold"/>
      </button>
      <Drawer.Portal container={container}>
        <Drawer.Backdrop className="bitpin-card-transfer__backdrop"/>
        <Drawer.Viewport className="bitpin-card-transfer__drawer-viewport">
          <Drawer.Popup className="bitpin-card-transfer__sheet bp-handoff">
            <span className="bitpin-card-transfer__handle"/>
            <div className="bitpin-card-transfer__sheet-head">
              <Drawer.Title>انتخاب اپ بانکی</Drawer.Title>
              <Drawer.Close aria-label="بستن"><Cancel01 size={20}/></Drawer.Close>
            </div>
            <p className="bp-handoff-note" role="status">{selected
              ? "این یک پیش‌نمایش است. اپ بانکی باز نمی‌شود."
              : "برای انتقال، اپ حساب مبدأ را انتخاب کنید."}</p>
            <div className="bp-handoff-list">
              {apps.map((app,i) => (
                <motion.button type="button" key={app.logo} aria-pressed={selected === app}
                  initial={reduce ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}}
                  transition={{duration:.24, delay:reduce ? 0 : .08+i*.045}}
                  onClick={()=>setSelected(app)}>
                  <span className="bp-handoff-logo"><img src={bankLogos[`../../assets/banks/${app.logo}.svg`]} alt=""/></span>
                  <span><strong>{app.name}</strong>
                    <small>{app===primary ? <>حساب مبدأ · <bdi>{source.number.slice(-4)}</bdi></> : app.detail}</small>
                  </span>
                  {selected===app ? <CheckCircle weight="fill" size={23} color={BP.greenText}/> : <CaretLeft size={16}/>}
                </motion.button>
              ))}
            </div>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
