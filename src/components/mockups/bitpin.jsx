import Lottie from "lottie-react";
import { MarketPage, TradePage, goldPair } from "./BitpinMarkets";
import BitpinHome, { CoinTrend, markets } from "./BitpinHome.jsx";
import DepositGuide, { depositMethods as methods, shebaReason } from "./DepositGuide";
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
  ArrowLeft,
  CalendarBlank,
  MoonStars,
  Moon,
  SunHorizon,
  Sun,
  ArrowRight,
  ArrowUpRight,
  ArrowsDownUp,
  Bank,
  Bell,
  User,
  Headset,
  SlidersHorizontal,
  AddressBook,
  BookmarkSimple,
  Code,
  ContactlessPayment,
  DotsThreeVertical,
  Percent,
  SignOut,
  Ticket,
  Trash,
  Backspace,
  Plus,
  X,
  CaretDown,
  CaretLeft,
  ChartPieSlice,
  ChartLineUp,
  Check,
  CheckCircle,
  CircleNotch,
  ClockCounterClockwise,
  Copy,
  CreditCard,
  CurrencyBtc,
  Eye,
  EyeSlash,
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
import { Select } from "@animate-ui/react/primitives/base-ui/select";
import { Toast } from "@animate-ui/react/primitives/base-ui/toast";
import { Drawer } from "@animate-ui/react/primitives/base-ui/drawer";
import { CopyButton, CopyButtonIcon } from "@animate-ui/react/primitives/buttons/copy";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@animate-ui/react/primitives/tabs";
import homeIcon from "../../assets/icons/iconly/bitpin/Home.svg";
import chartIcon from "../../assets/icons/iconly/bitpin/Chart.svg";
import tradeIcon from "../../assets/icons/iconly/bitpin/Swap.svg";
import walletIcon from "../../assets/icons/iconly/bitpin/Wallet.svg";
import { StatusBar, usePhoneExpanded } from "./PhoneFrame.jsx";
import usePhoneDragScroll from "./usePhoneDragScroll.js";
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
      <Screen ripple={false} className="bp-product-content flex h-full flex-col" style={{ background: BP.bg, color: BP.text }}>
        <StatusBar color={gateway ? "var(--bp-gateway-head-ink)" : BP.text} background={gateway ? "var(--bp-gateway-head)" : BP.bg} />
        {children}
      </Screen>
    </div>
  );
}

const faNumber = new Intl.NumberFormat("fa-IR");
const faBitcoin = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 5, useGrouping: false });
const purchaseStages = bitpinPurchase.stages;

function Header({ title, back = true, actions = true, animatedIcons = false, onHelp, onHistory, helpLabel = "راهنمای واریز", onBack }) {
  return (
    <div data-deposit-header={onHelp ? "" : undefined} className="bitpin-page-header flex items-center justify-between px-5 pb-4 pt-2">
      <span className="flex items-center gap-3 text-[17px] font-semibold" style={{ color: BP.text }}>
        {back ? (onBack ? <button type="button" onClick={onBack} aria-label="بازگشت" className="grid size-7 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"><ArrowRight size={20} weight="bold" aria-hidden="true" /></button> : <ArrowRight size={20} weight="bold" aria-hidden="true" />) : null}
        {title}
      </span>
      {onHelp ? (
        <span className="bp-deposit-actions">
          <button className="bp-guide-open" type="button" aria-label={helpLabel} onClick={onHelp}>
            <Question size={22} aria-hidden="true"/>
          </button>
          <button type="button" aria-label={title === "کیف پول" ? "تاریخچه" : "تاریخچه واریز"} aria-haspopup="dialog" onClick={onHistory}>
            <ClockCounterClockwise size={22} aria-hidden="true"/>
          </button>
        </span>
      ) : actions ? (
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

const tabAnimations = import.meta.glob("../../assets/movo/*.json", {eager:true, import:"default"});
const tabNames = ["home","market","trade","flash","wallet"];

function TabBar({ activeTab = "خرید آسان", onSelect }) {
  const reduced = useReducedMotion();
  const Tab = onSelect ? "button" : "span";
  return (
    <div className="bitpin-tabs" role="list" aria-label="تب‌های بیت‌پین">
      {bitpinTabs.map(({ icon, label }, index) => (
        <Tab key={label} {...(onSelect ? { type:"button", onClick:()=>onSelect(label) } : {role:"listitem"})} className="bitpin-tabs__item" aria-current={label === activeTab || undefined} aria-label={label} title={label}>
          {label === activeTab && !reduced && onSelect && label !== "خرید آسان"
            ? <Lottie className="bp-nav-motion" aria-hidden="true" loop={false}
                animationData={tabAnimations[`../../assets/movo/${tabNames[index]}.json`]}/>
            : icon ? <span className="bitpin-tabs__icon" aria-hidden="true" style={{ maskImage: `url("${icon}")` }} />
            : <Lightning size={21} weight={label === activeTab ? "fill" : "regular"} aria-hidden="true" />}
        </Tab>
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

function BuyCoinSheet({ id, selectedSymbol, onSelect, onClose }) {
  const reduce = useReducedMotion();
  const list = useRef(null);
  const close = useRef(null);
  const [query, setQuery] = useState("");
  const manual = Boolean(onSelect);
  const { ref, handlers } = usePhoneDragScroll(manual, usePhoneExpanded());
  const normalize = text => text.replace(/[\s‌-]/g, "").toLowerCase();
  const coins = buyCoins.filter(({label,symbol}) => normalize(label+symbol).includes(normalize(query)));

  useEffect(() => {
    const node = list.current;
    const target = node.querySelector(manual ? '[aria-pressed="true"]' : '[data-symbol="BTC"]');
    if (!target) return;
    const center = target.offsetTop - (node.clientHeight - target.offsetHeight) / 2;
    if (manual || reduce) {
      node.scrollTop = center;
      close.current?.focus({preventScroll:true});
      return;
    }
    const scroll = animate(0, center, {
      delay: .4, duration: .62, ease: [.35,0,.24,1],
      onUpdate: position => { node.scrollTop = position; },
    });
    return () => scroll.stop();
  }, [manual, reduce]);

  return (
    <motion.div className="bp-coin-layer" ref={ref} {...handlers} data-phone-drag-scroll=""
      onKeyDown={event=>{
        if (!manual) return;
        if (event.key==="Escape") {event.stopPropagation();onClose();}
        if (event.key==="Tab") {
          const buttons=event.currentTarget.querySelectorAll("button,input");
          const first=buttons[0],last=buttons[buttons.length-1];
          if (event.shiftKey && event.target===first) {event.preventDefault();last.focus();}
          if (!event.shiftKey && event.target===last) {event.preventDefault();first.focus();}
        }
      }}>
      <motion.div className="bitpin-card-transfer__backdrop" onClick={onClose}
        initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduce?0:.23}}/>
      <motion.section id={id} role={manual?"dialog":undefined} aria-modal={manual||undefined}
        aria-labelledby={id+"-title"} className="bitpin-buy-menu" inert={!manual || undefined}
        initial={reduce?false:{y:"100%"}} animate={{y:0}}
        exit={{y:"100%",transition:{duration:reduce?0:.24,ease:UI_EXIT}}}
        transition={{duration:reduce?0:.36,ease:UI_ENTER}}>
        <span className="bitpin-card-transfer__handle"/>
        <div className="bp-coin-head">
          <h2 id={id+"-title"}>انتخاب رمزارز</h2>
          <button ref={close} type="button" onClick={onClose} aria-label="بستن"><X size={19}/></button>
        </div>
        <div className="bp-coin-search">
          <MagnifyingGlass size={20}/>
          <input placeholder="نام یا نماد رمزارز" aria-label="جست‌وجوی رمزارز" value={query}
            autoComplete="off" onChange={event=>{setQuery(event.target.value);list.current.scrollTop=0;}}/>
          {query && <button type="button" aria-label="پاک کردن جست‌وجو" onClick={()=>setQuery("")}><X size={17}/></button>}
        </div>
        <ul className="bitpin-buy-menu__list" ref={list} data-lenis-prevent aria-label="رمزارزها">
          {coins.map(({symbol,label})=>{
            const selected=selectedSymbol===symbol;
            return <li key={symbol}>
              <motion.button type="button" className="bitpin-buy-menu__coin bitpin-choice-button"
                data-symbol={symbol} data-selected={selected} aria-pressed={selected}
                onClick={()=>onSelect?.(symbol)} whileTap={reduce?undefined:{scale:.98}}
                animate={{scale:selected&&!manual&&!reduce?[1,.97,1]:1}} transition={{duration:.26}}>
                <CryptoLogo symbol={symbol}/>
                <span className="bitpin-buy-menu__coin-text"><strong>{label}</strong><bdi dir="ltr">{symbol}</bdi></span>
                {selected && <motion.span className="bitpin-buy-menu__check" initial={reduce?false:{opacity:0,scale:.6}}
                  animate={{opacity:1,scale:1}} transition={{duration:.2}}>
                  <CheckCircle size={23} weight="fill"/>
                </motion.span>}
              </motion.button>
            </li>
          })}
          {!coins.length && <li className="bp-no-coin" role="status">رمزارزی پیدا نشد.</li>}
        </ul>
      </motion.section>
    </motion.div>
  );
}

const amountKeys = ["1","2","3","4","5","6","7","8","9","000","0","⌫"];

function AmountKeypad({activeKey,onPress,decimal=false}) {
  return <div dir="ltr" role="group" aria-label="صفحه‌کلید عددی" className="bp-deposit-pad">
    {amountKeys.map(key=>
      <button type="button" key={key} disabled={!onPress} data-pressed={key===activeKey}
        aria-label={key==="⌫"?"پاک کردن رقم آخر":undefined}
        onPointerDown={e=>e.preventDefault()} onClick={()=>onPress?.(decimal && key==="000"?".":key)}>
        {key==="⌫"?<Backspace size={23}/>:key==="000"?(decimal?"٫":"۰۰۰"):faNumber.format(key)}
      </button>)}
  </div>;
}

function normalizeToman(value) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[^0-9]/g, "")
    .replace(/^0+(?=[0-9])/, "")
    .slice(0, 10);
}

function HomeJourney({onDeposit, onCards, startPage="خانه", wallet, dim=false, buyStage}) {
  const [page, go] = useState(startPage);
  const [pair, setPair] = useState(goldPair);
  const [orders, setOrders] = useState([]);
  const [stars, save] = useState(["BTC","ETH"]);
  const {ref, handlers} = usePhoneDragScroll(page === "خانه", usePhoneExpanded());
  const previousTab = useRef(startPage);
  const [shortfall, setShortfall] = useState("");
  const [pausedBuy, setPausedBuy] = useState(buyStage);
  const current = dim ? "کیف پول" : page;
  function deposit(request) {
    setPausedBuy(undefined);
    if (onDeposit && !request?.amount && current === "کیف پول") return onDeposit();
    previousTab.current = current;
    setShortfall(request?.amount < 1e9 ? String(request.amount) : "");
    go("واریز");
  }
  function navigate(label) {
    setPausedBuy(undefined);
    if (label === "واریز") return deposit();
    if (bitpinTabs.some(tab => tab.label === current)) previousTab.current = current;
    if (label === "بیت‌پین کارت" && onCards && current === "کیف پول") return onCards();
    go(label);
  }
  const mainTab = bitpinTabs.some(tab => tab.label === current);
  return <div className="bitpin-screen bp-journey" dir="rtl" lang="fa">
    <div className="bp-journey-body" data-tab={mainTab}>
      {current === "کیف پول" && wallet?.(navigate)}
      {current === "بازارها" && <ProductScreen>
        <MarketPage stars={stars} save={save} onTrade={coin=>{setPair(coin);go("معامله")}}/>
      </ProductScreen>}
      {current === "معامله" && <ProductScreen><TradePage coin={pair} select={setPair} orders={orders} setOrders={setOrders} onDeposit={()=>deposit()}/></ProductScreen>}
      {current === "خانه" && <div ref={ref} {...handlers} className="relative h-full select-none" data-phone-drag-scroll="">
        <ProductScreen><BitpinHome navigate={navigate} stars={stars} save={save}/></ProductScreen>
      </div>}
      {current === "واریز" && <CardTransferScreen startAtAmount initialAmount={shortfall} onExit={()=>go(previousTab.current)}/>}
      {current === "حساب کاربری" && <AddCardScreen startAtProfile onExit={()=>go("خانه")}/>}
      {current === "بیت‌پین کارت" && <AddCardScreen onExit={()=>go(previousTab.current)}/>}
      {current === "خرید آسان" && <EasyBuyScreen initialStage={pausedBuy} onDeposit={deposit} onNavigate={navigate}/>}
    </div>
    {mainTab && <div inert={dim || undefined} className="bp-journey-nav">
      <TabBar activeTab={current} onSelect={navigate}/>
    </div>}
  </div>;
}

const otcFormat = new Intl.NumberFormat("fa-IR",{ maximumFractionDigits:8 });
const otcModes = ["آسان و فوری","خرید دوره‌ای"];
const otcFunds = { IRT: 2_500_000, USDT: 75, BTC: .01775 };
const otcTitles = { mode:"روش معامله", history:"تاریخچهٔ معاملات", help:"راهنمای خرید و فروش", base:"ارز پایه", chart:"نمودار قیمت", preview:"پیش‌نمایش سفارش", funds:"افزایش موجودی" };

function normalizeTrade(value,precision) {
  const clean = value.replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
    .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/٫/g,".").replace(/[^0-9.]/g,"");
  const [whole, fraction] = clean.split(".");
  const integer = normalizeToman(whole);
  if (!precision || fraction===undefined) return integer;
  return (integer||"0")+"."+fraction.slice(0,precision);
}

export function EasyBuyScreen({ flowStage, initialStage, purchaseExample = false, onDeposit, onInteraction, onNavigate }) {
  const interactive = Boolean(onDeposit);
  const reduce = useReducedMotion();
  const pickerId = useId();
  const pickerTrigger = useRef(null);
  const screen = useRef(null);
  const [pickedSymbol, setPickedSymbol] = useState("BTC");
  const [manualAmount, setManualAmount] = useState(()=>bitpinPurchase.digits.slice(0, Math.max(0,(initialStage ?? 0)-purchaseStages.firstDigit+1)));
  const [manualMenuOpen, setManualMenuOpen] = useState(initialStage===purchaseStages.menu || initialStage===purchaseStages.picked);
  const [panel,setPanel]=useState(null);
  const [base,setBase]=useState("IRT");
  const [selling,sell]=useState(false);
  const [coinInput,setCoinInput]=useState(false);
  const [mode,setMode]=useState(otcModes[0]);
  const animated = Number.isInteger(flowStage);
  const entered = animated ? Math.min(bitpinPurchase.digits.length, Math.max(0, flowStage - purchaseStages.firstDigit + 1)) : 0;
  const rawAmount = interactive ? manualAmount : animated ? bitpinPurchase.digits.slice(0,entered) : bitpinPurchase.digits;
  const numericAmount = Number(rawAmount);
  const activeKey = animated ? bitpinPurchase.digits[flowStage - purchaseStages.firstDigit] : null;
  const waiting = animated && flowStage >= purchaseStages.submit;
  const menuOpen = flowStage === purchaseStages.menu || flowStage === purchaseStages.picked;
  const coinChosen = !animated || flowStage >= purchaseStages.firstDigit;
  const coin = markets.find(c=>c.symbol===pickedSymbol);
  const basePrice = base==="IRT" ? 1 : markets.find(c=>c.symbol==="USDT").value;
  const rate = coin.value/basePrice;
  const baseName=base==="IRT"?"تومان":"تتر";
  const side=selling?"فروش":"خرید";
  const currency=coinInput?coin.symbol:baseName;
  const precision=coinInput?8:base==="IRT"?0:2;
  const quote=coinInput?numericAmount*rate:numericAmount;
  const quantity=coinInput?numericAmount:numericAmount/rate;
  const spent=selling?quantity:quote;
  const balance=otcFunds[selling?coin.symbol:base]??0;
  const spendUnit=selling?coin.symbol:baseName;
  const insufficient=interactive && spent>balance+1e-10;
  const valid=numericAmount>0 && quantity>=1e-8 && quote>=.00000001;
  const [integer,fraction]=String(rawAmount).split(".");
  const amount=rawAmount?faNumber.format(Number(integer))+(fraction===undefined?"":"٫"+fraction.replace(/\d/g,d=>faNumber.format(Number(d)))):"";
  const action=insufficient?"افزایش موجودی":side;
  const equivalent=coinInput?otcFormat.format(quote)+" "+baseName:otcFormat.format(quantity)+" "+coin.symbol;
  const Entry = interactive ? "form" : "div";
  const Button = interactive ? "button" : "div";
  const open=name=>{if(interactive){onInteraction?.();setPanel(name)}};
  function closePicker() {
    setManualMenuOpen(false);
    requestAnimationFrame(() => pickerTrigger.current?.focus({preventScroll:true}));
  }
  function changeSide(next){
    if(next) setMode(otcModes[0]);
    if(next===selling) return;
    sell(next);
    setCoinInput(next);
    setManualAmount("");
  }
  function changeBase(next){
    if(next!==base){
      setBase(next);
      if(next===pickedSymbol) setPickedSymbol("BTC");
      setManualAmount("");
    }
    setPanel(null);
  }
  function switchUnit(){
    const next=coinInput?quote:quantity;
    const digits=coinInput?(base==="IRT"?0:2):8;
    setManualAmount(next?(Math.floor(next*10**digits)/10**digits).toFixed(digits).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/,""):"");
    setCoinInput(!coinInput);
  }
  function submitAmount(event){
    event.preventDefault();
    if(!valid) return;
    if(insufficient && !selling && base==="IRT") return onDeposit({amount:Math.ceil(spent-balance),symbol:pickedSymbol});
    open(insufficient?"funds":"preview");
  }
  return <ProductScreen containerRef={screen}>
    <div className="contents" inert={manualMenuOpen || undefined}>
      <div className="otc-header">
        <Button className="otc-mode" onClick={()=>open("mode")}>{mode}<CaretDown size={15}/></Button>
        <Button aria-label="تاریخچهٔ معاملات" onClick={()=>open("history")}><ClockCounterClockwise size={21}/></Button>
        <Button aria-label="راهنما" onClick={()=>open("help")}><Question size={21}/></Button>
      </div>
      <Entry className="bp-buy-form" onFocusCapture={interactive?onInteraction:undefined} onSubmit={interactive?submitAmount:undefined}>
        <div className="otc-content" data-sell={selling}>
          <div className="otc-tabs">
            {["خرید","فروش"].map((item,i)=><Button key={item} type="button" aria-pressed={selling===!!i}
              onClick={()=>changeSide(!!i)}>{item}</Button>)}
          </div>
          <div className="otc-asset">
            <Button type="button" ref={pickerTrigger} className="bitpin-buy-picker" data-open={menuOpen||manualMenuOpen}
              aria-label={`انتخاب رمزارز: ${coin.name}`} aria-expanded={manualMenuOpen}
              aria-controls={manualMenuOpen?pickerId:undefined} onClick={()=>{onInteraction?.();setManualMenuOpen(true)}}>
              {coinChosen&&<CryptoLogo symbol={coin.symbol}/>}
              <span>{coinChosen?coin.name:"انتخاب رمزارز"}{coinChosen&&<small>{coin.symbol}</small>}</span>
              <CaretDown size={14}/>
            </Button>
            {coinChosen&&<Button type="button" className="otc-chart" aria-label="نمودار قیمت" onClick={()=>open("chart")}>
              <span><small>قیمت واحد</small>{otcFormat.format(Number(rate.toFixed(2)))} {baseName}</span>
              <ChartLineUp size={20}/>
            </Button>}
          </div>
          <div className="otc-box" data-error={insufficient}>
            <div className="otc-caption">
              <span>{coinInput?(selling?"مقدار فروش":"مقدار خرید"):(selling?"مبلغ دریافتی":"مبلغ پرداختی")}</span>
              <Button type="button" aria-label="انتخاب ارز پایه" onClick={()=>open("base")}>{baseName}<CaretDown size={13}/></Button>
            </div>
            <div className="otc-value">
              <Button type="button" aria-label="تغییر واحد ورودی" onClick={switchUnit}><ArrowsDownUp size={19}/>{coinInput?coin.symbol:base}</Button>
              {interactive&&rawAmount&&<button type="button" aria-label="پاک کردن مبلغ" onClick={()=>setManualAmount("")}><X size={14}/></button>}
              {interactive?<input dir="ltr" type="text" inputMode="none" autoComplete="off" aria-label={"مبلغ به "+currency}
                aria-invalid={insufficient} value={amount} placeholder="۰" className="bitpin-amount-entry"
                style={{fontSize:amount.length>18?12:amount.length>14?15:amount.length>10?20:amount.length>8?24:30}}
                onChange={e=>setManualAmount(normalizeTrade(e.target.value,precision))}/>
                :<bdi dir="ltr">{amount||"۰"}</bdi>}
            </div>
            <div className="otc-hint" aria-live="polite">
              {insufficient&&<span>موجودی {spendUnit} کافی نیست.</span>}
              <bdi dir="ltr">≈ {equivalent}</bdi>
            </div>
            <div className="otc-funds">
              <span>موجودی <bdi>{otcFormat.format(interactive?balance:bitpinPurchase.purchaseToman)} {spendUnit}</bdi></span>
              <Button type="button" disabled={!balance} onClick={()=>{setCoinInput(selling);setManualAmount(String(balance))}}>همهٔ موجودی</Button>
            </div>
          </div>
          <motion.button type="submit" className="otc-submit" data-short={insufficient} data-inactive={!valid} disabled={!valid||!interactive}
            whileTap={reduce?undefined:{scale:.98}} animate={{scale:flowStage===purchaseStages.submit?[1,.97,1]:1}}>
            {waiting?<Spinner size={18}/>:!insufficient&&<Lightning size={21} weight="fill"/>}
            {waiting?"در حال انتقال به درگاه…":action}
          </motion.button>
        </div>
        <AmountKeypad decimal={precision>0} activeKey={activeKey} onPress={interactive?key=>
          setManualAmount(value=>key==="⌫"?value.slice(0,-1):normalizeTrade(value+key,precision)):undefined}/>
      </Entry>
      {!onNavigate && <TabBar/>}
    </div>
    <AnimatePresence>
      {(manualMenuOpen||menuOpen)&&<BuyCoinSheet id={pickerId}
        selectedSymbol={manualMenuOpen?pickedSymbol:flowStage===purchaseStages.picked?"BTC":null}
        onSelect={manualMenuOpen?symbol=>{if(symbol===base) setBase("IRT");if(symbol!==pickedSymbol&&(coinInput||symbol===base))setManualAmount("");setPickedSymbol(symbol);closePicker()}:undefined}
        onClose={manualMenuOpen?closePicker:undefined}/>}
    </AnimatePresence>
    {interactive&&<Drawer.Root open={!!panel} onOpenChange={v=>{if(!v)setPanel(null)}} modal={false}>
      <Drawer.Portal container={screen}>
        <Drawer.Backdrop className="bitpin-card-transfer__backdrop" onClick={()=>setPanel(null)}/>
        <Drawer.Viewport className="bitpin-card-transfer__drawer-viewport">
          <Drawer.Popup className="bitpin-card-transfer__sheet otc-sheet">
            <span className="bitpin-card-transfer__handle"/>
            <div className="bitpin-card-transfer__sheet-head"><Drawer.Title>{otcTitles[panel]}</Drawer.Title><Drawer.Close aria-label="بستن"><X size={20}/></Drawer.Close></div>
            {panel==="base"&&["IRT","USDT"].map(unit=><button key={unit} aria-pressed={unit===base} onClick={()=>changeBase(unit)}>
              {unit==="IRT"?"تومان":"تتر"} <small>{unit}</small>{unit===base&&<CheckCircle size={21} weight="fill"/>}
            </button>)}
            {panel==="mode"&&otcModes.map(item=><button key={item} aria-pressed={item===mode} onClick={()=>{setMode(item);if(item===otcModes[1])changeSide(false);setPanel(null)}}>
              {item}{mode===item&&<CheckCircle size={21} weight="fill"/>}</button>)}
            {panel==="chart"&&<><p>{coin.name} · تغییر ۲۴ ساعته · دادهٔ نمونه</p><CoinTrend coin={coin}/></>}
            {panel==="history"&&<p>خرید بیت‌کوین · ۱۲٬۵۰۰٬۰۰۰ تومان · موفق</p>}
            {panel==="help"&&<p>رمزارز و ارز پایه را انتخاب کنید. با لمس فلش‌های کنار مبلغ، بین مبلغ و تعداد رمزارز جابه‌جا شوید. قیمت‌ها و موجودی‌ها نمونه‌اند.</p>}
            {panel==="preview"&&<><strong>{side} {otcFormat.format(quantity)} {coin.name}</strong><p>{otcFormat.format(quote)} {baseName}{mode===otcModes[1]?" · هفتگی":""}</p><p>این سفارش نمایشی است و ثبت نمی‌شود.</p></>}
            {panel==="funds"&&<><p>موجودی {spendUnit} کافی نیست.</p><button onClick={()=>onNavigate?.("کیف پول")}>مشاهدهٔ کیف پول <CaretLeft/></button></>}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>}
  </ProductScreen>;
}

function Spinner({ size }) {
  return (
    <motion.span className="flex" aria-hidden="true" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.85, ease: "linear" }}>
      <CircleNotch size={size} />
    </motion.span>
  );
}

/* ——— Shaparak gateway (the trusted, familiar step) ——— */

export function GatewayScreen({ flowStage, onCancel, purchaseExample = false, merchant = "بیت‌پین", amountToman, onPay, interactive = false }) {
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
            <button type="button" disabled={!onCancel} onClick={onCancel} className="bitpin-hover-row grid h-12 w-24 place-items-center rounded-lg border border-[var(--bp-line)] bg-[var(--bp-surface)] text-[14px] font-medium text-[var(--bp-muted)]">انصراف</button>
          </div>
      </motion.div>
    </ProductScreen>
  );
}

function PaymentSuccessArt({ reduce }) {
  const id = useId();
  const pop = delay => ({
    initial: reduce ? false : { opacity: 0, scale: .5 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: .32, delay, ease: [.2, 1.5, .45, 1] },
  });
  return (
    <svg aria-hidden="true" width="196" height="152" viewBox="0 0 196 152">
      <defs>
        <linearGradient id={id} x2=".8" y2="1">
          <stop stopColor="#51555a" /><stop offset="1" stopColor="#222427" />
        </linearGradient>
        <linearGradient id={id+"coin"} x2=".65" y2="1">
          <stop stopColor="#ffe7ad" /><stop offset="1" stopColor="#f39928" />
        </linearGradient>
      </defs>
      <circle cx="98" cy="76" r="73" fill="var(--bp-raised)" opacity=".38" />
      <circle cx="98" cy="76" r="64" fill="none" stroke="var(--bp-muted)" strokeOpacity=".24" strokeDasharray="2 5" />
      <ellipse cx="98" cy="134" rx="48" ry="4" fill="#000" opacity=".12" />
      <path d="M47 75Q47 64 58 61L130 45Q142 43 142 55V94H47Z" fill="#26292c" stroke="#65676a" />
      <path d="M58 67L133 51" stroke="#909598" strokeWidth="3" strokeLinecap="round" />
      <motion.g initial={reduce ? false : { opacity: 0, y: -38, rotate: -35 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: .46, delay: .08, ease: [.28,.1,.3,1.22] }}>
        <circle cx="95" cy="50" r="25" fill="#ac601d" />
        <circle cx="98" cy="49" r="24" fill={`url(#${id}coin)`} stroke="#ffdf94" strokeWidth="1.5" />
        <circle cx="98" cy="49" r="20" fill="none" stroke="#b86915" strokeOpacity=".5" />
        <path transform="translate(98 49) rotate(14) scale(1.35) translate(-40 -22)" d="M35 15h7a3.5 3.5 0 0 1 0 7h-5m5 0h1a3.5 3.5 0 0 1 0 7h-8m2-14v14m2-17v3m4-3v3m-4 14v3m4-3v3"
          fill="none" stroke="#844515" strokeWidth="2.5" strokeLinecap="round" />
      </motion.g>
      <rect x="47" y="66" width="102" height="63" rx="13" fill={`url(#${id})`} stroke="#66696d" />
      <path d="M59 74h76q6 0 6 6v35q0 6-6 6H60q-6 0-6-6V80q0-6 5-6Z" fill="none" stroke="#fff" strokeOpacity=".19" strokeDasharray="3 3" />
      <rect x="119" y="84" width="33" height="22" rx="9" fill="#1e2022" stroke="#616569" />
      <circle cx="130" cy="95" r="3" fill="#b4bbbe" />
      <motion.g {...pop(.43)}>
        <circle cx="58" cy="116" r="21" fill={BP.green} stroke={BP.bg} strokeWidth="4" />
        <motion.path d="m49 116 6 6 12-13" fill="none" stroke="#072c21" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .58, duration: .2 }} />
      </motion.g>
      {[[42,41,8],[154,32,6],[172,71,4],[22,92,4],[161,120,5]].map(([x,y,r],i) =>
        <g key={x} transform={`translate(${x} ${y}) scale(${r/8})`}>
          <motion.path {...pop(.44+i*.055)} fill={i%2 ? "var(--bp-muted)" : BP.green}
            d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9" />
        </g>)}
    </svg>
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
        <PaymentSuccessArt reduce={reduce} />
        <motion.h2 className="mt-5 text-[25px] font-bold" {...enter(0.3)}>پرداخت موفق</motion.h2>
        <motion.p className="mt-2 text-[15px] leading-relaxed" style={{ color: BP.muted }} {...enter(0.52)}>
          به ارزش <strong style={{ color: BP.text }}>{faNumber.format(bitpinPurchase.purchaseToman)} تومان</strong> بیت‌کوین خریدید.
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

function CollateralArt() {
  const id = useId();
  return (
    <svg className="bw-collateral" width="56" height="46" viewBox="0 0 64 52" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2=".8" y2="1">
          <stop stopColor="var(--coin-light)" />
          <stop offset=".48" stopColor="var(--coin-mid)" />
          <stop offset="1" stopColor="var(--coin-edge)" />
        </linearGradient>
        <linearGradient id={id+"shield"} x2=".45" y2="1">
          <stop stopColor="var(--shield-top)" />
          <stop offset="1" stopColor="var(--shield-base)" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="46" rx="23" ry="2" fill="#000" opacity=".08" />
      <g className="bw-coin">
        <circle cx="37" cy="23" r="19" fill="var(--shield-base)" />
        <circle cx="40" cy="22" r="19" fill={`url(#${id})`} stroke="#fff" strokeOpacity=".13" />
        <circle cx="40" cy="22" r="15.8" fill="none" stroke="var(--coin-mark)" strokeOpacity=".45" />
        <path transform="rotate(15 40 22)" d="M35 15h7a3.5 3.5 0 0 1 0 7h-5m5 0h1a3.5 3.5 0 0 1 0 7h-8m2-14v14m2-17v3m4-3v3m-4 14v3m4-3v3"
          fill="none" stroke="var(--coin-mark)" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <path d="M5 22l14-6 14 6v8q0 11-14 18Q5 41 5 30Z" fill={`url(#${id}shield)`} stroke="var(--coin-light)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M19 18v28Q7 39 7 30v-7Z" fill="#fff" opacity=".045" />
      <path d="m13.5 31 4 4 7-8" stroke="var(--shield-tick)" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WalletPreview({ onHome, onCards, onDeposit, depositExpanded, revealKey = 0, creditAnimation = false, startingBalance = bitpinPurchase.purchaseToman }) {
  const reduce = useReducedMotion();
  const [balance, setBalance] = useState(startingBalance);
  useEffect(() => {
    if (!creditAnimation) { setBalance(startingBalance); return; }
    if (reduce) { setBalance(startingBalance + bitpinPurchase.purchaseToman); return; }
    setBalance(startingBalance);
    const controls = animate(startingBalance, startingBalance + bitpinPurchase.purchaseToman, { delay: 0.3, duration: 1.15, ease: "easeInOut", onUpdate: setBalance });
    return () => controls.stop();
  }, [creditAnimation, reduce, startingBalance]);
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

  const [section, setSection] = useState("همه دارایی‌ها");
  const [hidden, setHidden] = useState(false);
  const [btcUnit, setBtcUnit] = useState(false);
  const [accounts, setAccounts] = useState(false);
  const [filter, setFilter] = useState(false);
  const [query, setQuery] = useState(null);
  const [panel, setPanel] = useState(null);
  const search = useRef(null);
  const container = useRef(null);
  const earning = section === "کسب درآمد";
  const amount = earning ? "۰" : toman;
  const coins = earning ? "۰" : bitcoin;
  const mask = value => hidden ? "••••••" : value;
  const summary = mask(amount + " تومان");
  const items = accounts ? [
    {name:"اسپات", symbol:"Spot", value:summary, icon:ArrowsDownUp, empty:earning},
    {name:"کسب درآمد", symbol:"Earn", value:mask("۰ تومان"), icon:ChartPieSlice, empty:true},
  ].filter(item => section === "همه دارایی‌ها" || section === item.name) : [
    {name:"بیت‌کوین", symbol:"BTC", value:mask(coins), detail:hidden ? null : "≈ " + summary, empty:earning},
    {name:"تومان", symbol:"IRT", value:mask("۰"), empty:true},
  ];
  const visible = items.filter(item => (!filter || !item.empty) &&
    (item.name + item.symbol).replace(/‌/g,"").toLowerCase().includes((query || "").trim().replace(/‌/g,"").toLowerCase()));
  function selectSection(name) {
    setSection(name);
    setQuery(null);
    setAccounts(false);
  }
  function openAction(label) {
    if (["خانه","بازارها","معامله","خرید آسان"].includes(label)) return onHome(label);
    if (label === "واریز") return onDeposit?.();
    if (label === "کارت" && onCards) return onCards();
    if (label === "کیف پول") return selectSection("همه دارایی‌ها");
    setPanel(label);
  }
  const descriptions = {
    "راهنمای کیف پول":"برای شارژ کیف پول «واریز» را بزنید. با لمس چشم، موجودی و ارزش دارایی‌ها پنهان می‌شود.",
    "تاریخچه":creditAnimation ? "خرید بیت‌کوین · تکمیل شد" : "هنوز تراکنشی ثبت نشده است.",
    "ترکیب دارایی‌ها": earning ? "هنوز دارایی‌ای در این بخش ندارید." : mask("بیت‌کوین · ۱۰۰٪"),
    "وام با وثیقهٔ رمزارز":"در این روش، بخشی از دارایی شما تا بازپرداخت وام به‌عنوان وثیقه قفل می‌شود.",
    "تبدیل ته‌مانده":"دارایی خردی برای تبدیل ندارید.",
    "برداشت":"موجودی قابل برداشت به تومان",
    "خرید آسان":"موجودی تومان برای خرید",
    "معامله":"موجودی حساب اسپات",
    "بیت‌کوین":mask(coins+" BTC"),
    "تومان":mask("۰ تومان"),
    "خانه":"ارزش کل دارایی",
    "بازارها":"بیت‌کوین / تومان",
    "کارت":"کارت‌های بانکی را در بخش اطلاعات بانکی مدیریت کنید.",
  };
  const needsDeposit = ["برداشت","خرید آسان","تومان"].includes(panel);

  return (
    <motion.div ref={container} key={revealKey} className="bp-wallet" variants={walletStagger} initial="hidden" animate="visible">
      <motion.div variants={walletItem}>
        <Header title="کیف پول" back={false} helpLabel="راهنمای کیف پول"
          onHelp={()=>setPanel("راهنمای کیف پول")} onHistory={()=>setPanel("تاریخچه")} />
      </motion.div>
      <div className="bp-wallet-scroll">
        <motion.div className="bw-tabs" variants={walletItem} role="group" aria-label="بخش‌های کیف پول">
          {["همه دارایی‌ها","اسپات","کسب درآمد"].map(name=>
            <button type="button" key={name} aria-pressed={section===name} onClick={()=>selectSection(name)}>{name}</button>)}
        </motion.div>
        <motion.div variants={walletItem} className="bw-balance">
          <button type="button" className="bw-privacy" aria-pressed={hidden} onClick={()=>setHidden(!hidden)}
            aria-label={hidden?"نمایش موجودی":"پنهان کردن موجودی"}>
            {section==="همه دارایی‌ها"?"ارزش کل دارایی":"موجودی "+section}
            {hidden?<EyeSlash size={18}/>:<Eye size={18}/>}
          </button>
          <button className="bw-chart" type="button" onClick={()=>setPanel("ترکیب دارایی‌ها")} aria-label="ترکیب دارایی‌ها">
            <ChartPieSlice size={23} weight="duotone"/>
          </button>
          <button type="button" className="bw-amount" aria-label="تغییر واحد موجودی" onClick={()=>setBtcUnit(!btcUnit)}>
            <bdi dir="ltr" data-increasing={creditAnimation && !hidden && !earning && balance > startingBalance && balance < startingBalance + bitpinPurchase.purchaseToman}>{mask(btcUnit?coins:amount)}</bdi>
            <span>{btcUnit?"BTC":"تومان"} <CaretDown size={12}/></span>
          </button>
          <div className="bw-equivalent">{hidden ? "••••" : btcUnit ? "≈ "+summary : <bdi dir="ltr">≈ {coins} BTC</bdi>}</div>
        </motion.div>
        <motion.div className="bw-actions" variants={walletStagger}>
          {walletActions.map(({label,icon:Icon},i)=>
            <motion.button variants={walletItem} key={label} type="button" aria-expanded={i===0?depositExpanded:undefined}
              disabled={!i&&!onDeposit} onClick={()=>openAction(label)}>
              <span><Icon size={22} aria-hidden="true"/></span>{label}
            </motion.button>)}
        </motion.div>
        <motion.button type="button" className="bw-loan" variants={walletItem} onClick={()=>setPanel("وام با وثیقهٔ رمزارز")}>
          <CollateralArt />
          <span><strong>وام با وثیقهٔ رمزارز</strong><small>بدون فروش دارایی‌ها</small></span>
          <CaretLeft size={15}/>
        </motion.button>
        <motion.div variants={walletItem} className="bw-list-head">
          {query === null ? <>
            <button type="button" aria-pressed={!accounts} onClick={()=>setAccounts(false)}>دارایی‌ها</button>
            <button type="button" aria-pressed={accounts} onClick={()=>setAccounts(true)}>حساب‌ها</button>
            <button type="button" aria-label="جست‌وجو" onClick={()=>{ setQuery(""); requestAnimationFrame(()=>search.current?.focus({preventScroll:true})); }}><MagnifyingGlass size={21}/></button>
          </> : <>
            <input ref={search} value={query} onChange={event=>setQuery(event.target.value)} onKeyDown={event=>{if(event.key==="Escape")setQuery(null)}} placeholder={accounts?"جست‌وجوی حساب":"نام یا نماد دارایی"} aria-label="عبارت جست‌وجو"/>
            <button type="button" aria-label="بستن جست‌وجو" onClick={()=>setQuery(null)}><X size={19}/></button>
          </>}
        </motion.div>
        <motion.div variants={walletItem} className="bw-filters">
          <button type="button" aria-pressed={filter} onClick={()=>setFilter(!filter)}><span>{filter&&<Check size={12} weight="bold"/>}</span>پنهان کردن موجودی کم</button>
          {!accounts&&<button type="button" onClick={()=>setPanel("تبدیل ته‌مانده")}>تبدیل ته‌مانده</button>}
        </motion.div>
        <motion.div variants={walletItem} className="bw-assets">
          {visible.map(({name,symbol,value,detail,icon:Icon})=><button type="button" key={symbol}
            onClick={()=>Icon?selectSection(name):setPanel(name)}>
            {Icon?<span className="bw-token"><Icon size={20}/></span>:symbol==="BTC"?<CryptoLogo symbol="BTC" className="bw-token"/>:<span className="bw-token">ت</span>}
            <span>{name}<small>{symbol}</small></span>
            <span><bdi dir={Icon ? "auto" : "ltr"}>{value}</bdi>{detail&&<small>{detail}</small>}</span><CaretLeft size={13}/>
          </button>)}
          {!visible.length&&<p role="status">{query?"نتیجه‌ای پیدا نشد.":"موجودی قابل نمایش ندارید."}</p>}
        </motion.div>
      </div>

      <Drawer.Root open={Boolean(panel)} onOpenChange={open=>{if(!open)setPanel(null)}} modal={false}>
        <Drawer.Portal container={container.current?.closest(".bitpin-screen")}>
          <Drawer.Backdrop className="bitpin-card-transfer__backdrop"/>
          <Drawer.Viewport className="bitpin-card-transfer__drawer-viewport">
            <Drawer.Popup className="bitpin-card-transfer__sheet bw-sheet">
              <span className="bitpin-card-transfer__handle"/>
              <div className="bitpin-card-transfer__sheet-head">
                <Drawer.Title>{panel}</Drawer.Title>
                <Drawer.Close aria-label="بستن"><X size={20}/></Drawer.Close>
              </div>
              <p>{descriptions[panel]}</p>
              {["برداشت","خرید آسان"].includes(panel)&&<strong>{mask("۰ تومان")}</strong>}
              {["خانه","معامله","بیت‌کوین"].includes(panel)&&<strong>{mask(faNumber.format(Math.round(balance))+" تومان")}</strong>}
              {panel==="بازارها"&&<strong>{faNumber.format(Math.round(1/bitpinPurchase.bitcoinFor(1)))} تومان · قیمت نمونه</strong>}
              {panel==="ترکیب دارایی‌ها"&&!earning&&!hidden&&<div className="bw-allocation"/>}
              {needsDeposit&&onDeposit&&<button type="button" className="bitpin-card-transfer__copy" onClick={()=>{setPanel(null);onDeposit()}}>واریز تومان</button>}
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    </motion.div>
  );
}

export const WalletScreen = memo(function WalletScreen({ startPage = "کیف پول", buyStage, onCards, onDeposit, depositExpanded, dim = false, children, revealKey = 0, creditAnimation = false, startingBalance = bitpinPurchase.purchaseToman }) {
  return <HomeJourney startPage={startPage} buyStage={buyStage} dim={dim} onDeposit={onDeposit} onCards={onCards}
    wallet={navigate=><ProductScreen>
      <div className="flex min-h-0 flex-1 flex-col" inert={dim || undefined}>
        <WalletPreview onHome={navigate} onCards={onCards || (()=>navigate("بیت‌پین کارت"))} onDeposit={onDeposit || (()=>navigate("واریز"))} depositExpanded={depositExpanded} revealKey={revealKey} creditAnimation={creditAnimation} startingBalance={startingBalance} />
      </div>
      {children}
    </ProductScreen>}/>;

});

/** Wallet preview and the full-screen confirmation shown after payment. */
export function WalletSuccessScreen({ flowStage = purchaseStages.wallet }) {
  const [manualContinue, setManualContinue] = useState(false);
  useEffect(() => { if (flowStage < purchaseStages.confirmation) setManualContinue(false); }, [flowStage]);
  const showingConfirmation = flowStage >= purchaseStages.confirmation && flowStage < purchaseStages.credited && !manualContinue;
  const credited = flowStage >= purchaseStages.credited || manualContinue;

  return (
    <WalletScreen dim={showingConfirmation} creditAnimation={credited} startingBalance={6_800_000}>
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
      <span className="mx-auto mb-4 block h-1 w-10 rounded-full" style={{ background: "var(--bp-grip, var(--bp-line))" }} />
      {children}
    </motion.div>
  );
}

export function MethodSheetScreen({ variant = "initial", play = true, open = true, onDeposit, onMethodSelect, onBack, selectedMethod, animateOnMount }) {
  const Background = variant === "initial" ? WalletScreen : ShebaScreen;

  return (
    <Background dim={open} onDeposit={onDeposit}>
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

export function CryptoDepositPreview({ onBack }) {
  const [symbol, setSymbol] = useState(null);
  const pickerId = useId();
  return <ProductScreen>
    <Header title="واریز رمزارز" actions={false} onBack={onBack}/>
    <div className="mx-5">
      <button type="button" className="bp-account-cta" style={{background:BP.surface,color:BP.text}}
        onClick={()=>setSymbol(null)}>
        {symbol && <CryptoLogo symbol={symbol}/>}
        {buyCoins.find(coin=>coin.symbol===symbol)?.label || "انتخاب رمزارز"} <CaretDown size={16}/>
      </button>
      {symbol && <p className="mt-4 text-sm" style={{color:BP.muted}}>این نمونه تا انتخاب رمزارز پیش می‌رود. آدرس واریز ساخته نمی‌شود.</p>}
    </div>
    {!symbol && <BuyCoinSheet id={pickerId} onClose={onBack} onSelect={setSymbol}/>}
  </ProductScreen>;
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
            <InfoRow label="بابت" value={shebaReason} beat={5} />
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

// Bank settlement schedule, not wallet credit times. CBI FAQ 9-17 and 9-18:
// https://www.cbi.ir/page/4230.aspx
const payaCycles = [
  { cycle: "۰۳:۴۵", by: "۰۴:۳۰", icon: MoonStars },
  { cycle: "۰۹:۴۵", by: "۱۰:۳۰", icon: SunHorizon },
  { cycle: "۱۲:۴۵", by: "۱۳:۳۰", icon: Sun },
  { cycle: "۱۸:۴۵", by: "۱۹:۱۵", icon: Moon },
];

function PayaSchedule() {
  const [index, setIndex] = useState(2);
  const selected = payaCycles[index];
  return (
    <>
      <div className="bitpin-card-transfer__sheet-head">
        <Drawer.Title>سیکل‌های پایا</Drawer.Title>
        <Drawer.Close aria-label="بستن"><X size={17} /></Drawer.Close>
      </div>
      <Drawer.Description>
        بانک‌ها حواله‌های پایا را در چند نوبت با هم تسویه می‌کنند. به هر نوبت یک «سیکل» می‌گویند.
      </Drawer.Description>
      <div className="bp-paya-schedule">
        <div className="bp-paya-heading"><strong>روزهای کاری</strong><small>به وقت تهران</small></div>
        <div className="bp-paya-timeline" role="group" aria-label="انتخاب سیکل پایا">
          {payaCycles.map(({ cycle, icon: Icon }, i) => (
            <button type="button" key={cycle} aria-pressed={i === index} onClick={() => setIndex(i)}>
              <Icon size={20} aria-hidden="true"/>
              <bdi dir="ltr">{cycle}</bdi>
            </button>
          ))}
        </div>
        <div className="bp-paya-result" aria-live="polite" aria-atomic="true">
          <span>سیکل <bdi dir="ltr">{selected.cycle}</bdi></span>
          <ArrowLeft size={16} aria-hidden="true"/>
          <span>واریز معمولاً تا <bdi dir="ltr">{selected.by}</bdi></span>
        </div>
        <div className="bp-paya-holiday"><CalendarBlank size={17} aria-hidden="true"/>جمعه و تعطیل رسمی<span>معمولاً یک سیکل در <bdi dir="ltr">{payaCycles[2].cycle}</bdi></span></div>
      </div>
      <div className="bp-paya-notes">
        <strong>حواله‌ام در کدام سیکل است؟</strong>
        <p>اگر روز کاری ساعت ۱۰ حواله را ثبت کنید، نوبت بعدی ۱۲:۴۵ است. بسته به زمان ارسال بانک، تسویه ممکن است یک سیکل عقب بیفتد.</p>
        <strong>کیف پول چه زمانی شارژ می‌شود؟</strong>
        <p>بعد از رسیدن وجه به حساب مقصد و تأیید بیت‌پین. زمان‌های بالا مخصوص پایاست. ساتنا برنامهٔ جداگانه‌ای دارد.</p>
      </div>
    </>
  );
}

function PayaInfo({ container }) {
  return (
    <Drawer.Root modal={false}>
      <Drawer.Trigger className="bp-paya-trigger">
        طبق سیکل‌های پایا <Info size={16} aria-hidden="true"/>
      </Drawer.Trigger>
      <Drawer.Portal container={container}>
        <Drawer.Backdrop className="bitpin-card-transfer__backdrop"/>
        <Drawer.Viewport className="bitpin-card-transfer__drawer-viewport">
          <Drawer.Popup className="bitpin-card-transfer__sheet bp-paya-sheet" dir="rtl">
            <span className="bitpin-card-transfer__handle"/>
            <PayaSchedule/>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function DepositInstructions({ method, bank, container }) {
  const sheba = method === "sheba";
  const instruction = {
    sheba: `شبای بیت‌پین را کپی کنید و در اپ ${bank}، مبلغ را با انتخاب پایا یا ساتنا و اطلاعات زیر واریز کنید.`,
    card: `شماره کارت بیت‌پین را کپی کنید و در اپ ${bank}، کارت‌به‌کارت کنید.`,
    account: `شماره حساب بیت‌پین را کپی کنید و در اپ ${bank}، «انتقال داخلی» را بزنید.`,
  }[method];
  return (
    <section className="bp-transfer-guide" aria-label="راهنمای انتقال">
      <p>{instruction}</p>
      <dl>
        {sheba && <>
          <div><dt>روش</dt><dd>پایا یا ساتنا</dd></div>
          <div><dt>بابت</dt><dd>{shebaReason}</dd></div>
        </>}
        <div><dt>شارژ کیف پول</dt><dd>{sheba ? <PayaInfo container={container}/> : "تا ۱۰ دقیقه"}</dd></div>
      </dl>
    </section>
  );
}

export function CardTransferScreen({ bankHandoff = false, guidePreview = bankHandoff, startAtGuide = false, startAtAmount = false, initialAmount = "", initialMethod, onExit }) {
  const [stage, setStage] = useState(guidePreview || startAtGuide ? "transfer" : startAtAmount ? "amount" : "wallet");
  const [amount, setAmount] = useState(bankHandoff ? "15000000" : guidePreview || startAtGuide ? "5000000" : initialAmount);
  if (stage === "cards") return <AddCardScreen onExit={()=>setStage("wallet")} />;
  if (stage === "wallet") return <WalletScreen onCards={()=>setStage("cards")} onDeposit={request => {
    if (request?.amount) setAmount(request.amount<1e9?String(request.amount):"");
    setStage("amount");
  }} />;
  return (
    <Toast.Provider timeout={2800} limit={3} progressBar={false}>
      <CardTransferScreenContent startAtGuide={startAtGuide} initialMethod={initialMethod} bankHandoff={bankHandoff} stage={stage} setStage={next=>next==="wallet"&&onExit?onExit():setStage(next)} amount={amount} setAmount={setAmount} />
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
      <div className="bp-amount-hero">
        <svg className="bp-amount-mark" aria-hidden="true" width="82" height="58" viewBox="0 0 82 58" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <g transform="rotate(-12 36 30)">
            <rect x="17" y="13" width="39" height="27" rx="6" fill="var(--bp-raised)" stroke="var(--bp-faint)" strokeOpacity=".42"/>
            <path d="M18 21h37" strokeWidth="4" opacity=".22"/>
          </g>
          <rect x="24" y="21" width="40" height="28" rx="7" stroke="var(--bp-faint)" strokeOpacity=".65" fill="var(--bp-surface)"/>
          <path d="M31 40h8m4 0h3" strokeWidth="2"/>
          <g className="bp-incoming">
            <circle cx="58" cy="17" r="13" fill="var(--bp-green-tint)" stroke="var(--bp-bg)" strokeWidth="3"/>
            <path d="M58 12v10m-4-4 4 4 4-4" stroke="var(--bp-green-ink)" strokeWidth="2"/>
          </g>
        </svg>
        <label htmlFor={id}>مبلغ واریز به تومان</label>
      <div className="bp-amount-value" style={{fontSize:amount.length > 8 ? 36 : amount.length > 7 ? 42 : amount.length > 6 ? 48 : 54}}>
        <span aria-hidden="true" dir="ltr" className="bp-amount-caret">
          {formatted || "۰"}
        </span>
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
        <button type="button" aria-label="پاک کردن مبلغ" disabled={!amount && !error}
          onClick={() => { update(""); input.current.focus({preventScroll:true}); }}>
          <X size={15} weight="bold"/>
        </button>
      </div>
      <p id={id + "-hint"} aria-live="polite" className="bp-amount-hint">
        {error ? "مبلغ را حداکثر در ۹ رقم وارد کنید." : numeric ? description : "مبلغ را وارد کنید یا از گزینه‌های زیر انتخاب کنید"}
      </p>
      </div>
      <div className="bitpin-card-amount__presets">
        {[2,5,15,25].map(millions => (
          <button type="button" key={millions} aria-pressed={numeric === millions * 1_000_000}
            onClick={()=>update(String(millions * 1_000_000))}>{faNumber.format(millions)} میلیون</button>
        ))}
      </div>
      <AmountKeypad onPress={press}/>
      <button type="submit" className="bitpin-card-transfer__copy" disabled={!numeric || error}>
        انتخاب کارت مبدأ
      </button>
    </form>
  );
}

function CardTransferScreenContent({ startAtGuide, initialMethod, bankHandoff, stage, setStage, amount, setAmount }) {
  const [method, setMethod] = useState(initialMethod ?? (bankHandoff ? "sheba" : "card"));
  const [source, setSource] = useState(stage === "transfer" ? cardTransferBanks.source[bankHandoff ? 2 : cardTransferBankDefaults[method].source] : null);
  const [guide, setGuide] = useState(startAtGuide && stage === "transfer");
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
  const historyOpen = chooser === "history";
  const choosingCard = stage === "amount" && !historyOpen;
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
      <Header title="واریز بانکی" animatedIcons onBack={onBack} onHelp={() => setGuide(true)} onHistory={() => setChooser("history")} />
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
        <motion.div variants={cardTransferReveal} custom={0}><DepositInstructions method={method} bank={source.name} container={screenRef} /></motion.div>
        <div className="bitpin-card-transfer__stack">
          {[["source", method === "card" ? "کارت مبدأ" : "حساب مبدأ", source], ["destination", method === "card" ? "کارت بیت‌پین" : method === "account" ? "حساب بیت‌پین" : "شبای بیت‌پین", destination]].map(([type, label, bank], index) => (
            <motion.div variants={cardTransferReveal} custom={index + 1} key={type} className="bitpin-card-transfer__item">
              <div className="bitpin-physical-card bp-bank-finish">
                <AccountWaves />
                <span className="bitpin-physical-card__top"><RippleButton type="button" className="bitpin-physical-card__select" onClick={() => setChooser(type)} aria-label={`${label}، ${bank.name}، تغییر کارت`}><BankLogo bank={bank.logo} size={29} /> {bank.name} <ArrowDown01 size={14} animateOnHover aria-hidden="true" /><RippleButtonRipples color="currentColor" /></RippleButton><span className="bitpin-physical-card__chip" /></span>
                <span className="bitpin-physical-card__number-row"><bdi dir="ltr" className={`bitpin-physical-card__number${type === "destination" && method !== "card" ? " bitpin-physical-card__number--sheba" : ""}`}>{type === "destination" ? destinationNumber : bank.number}</bdi>{type === "destination" && <CopyButton key={destinationNumber} type="button" content={destinationNumber} className="bitpin-physical-card__copy" aria-label={`کپی ${label}`} onCopiedChange={(value) => { if (value) toastManager.add({ title: "شماره کپی شد" }); }}><CopyButtonIcon icon={<Copy01 size={18} strokeWidth={1.75} />} copiedIcon={<CheckmarkCircle02 size={18} strokeWidth={1.75} />} /></CopyButton>}</span>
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
                <Drawer.Title>{historyOpen ? "تاریخچه واریز" : chooser === "source" ? "انتخاب کارت مبدأ" : "انتخاب بانک مقصد"}</Drawer.Title>
                <Drawer.Close aria-label="بستن"><Cancel01 size={20} animateOnHover aria-hidden="true" /></Drawer.Close>
              </div>
              {historyOpen && <div className="bp-deposit-history">
                <ClockCounterClockwise size={34} aria-hidden="true"/>
                <p>هنوز واریزی ثبت نشده است.</p>
              </div>}
              {choosingCard && <p className="bp-source-amount">مبلغ واریز <bdi>{faNumber.format(numericAmount)}</bdi> تومان</p>}
              <div className={chooser === "source" ? "bp-source-list" : undefined}>
                {options.map(bank => {
                  const selected = !choosingCard && (chooser === "source" ? source : destination) === bank;
                  if (chooser === "source") {
                    const suggested = choosingCard && bank === recommended;
                    return (
                      <button type="button" className="bp-source-card bp-bank-finish" key={bank.logo}
                        onClick={()=>chooseBank(bank)}
                        aria-pressed={choosingCard ? undefined : selected}>
                        <AccountWaves />
                        <BankLogo bank={bank.logo} size={34} />
                        <span className="bp-source-identity">
                          <strong>{bank.name}</strong>
                          <bdi dir="ltr">{bank.number.slice(0,4)} •••• •••• {bank.number.slice(-4)}</bdi>
                        </span>
                        {suggested && <small><Lightning size={13} weight="fill" aria-hidden="true"/>سریع‌تر</small>}
                        {selected ? <CheckCircle weight="fill" size={19} color={BP.greenText}/> :
                          <CaretLeft size={15} color="var(--bp-faint)" aria-hidden="true"/>}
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


function BankingArt({ direct = false }) {
  const id = useId();
  return (
    <svg className="bp-empty-cards self-center shrink-0" viewBox="0 0 300 230" width="234" aria-hidden="true">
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
      {direct ? <>
        <g className="bp-card-art-front">
          <g transform="rotate(9 172 114)">
            <path d="M128 37h67l31 31v105q0 14-14 14h-84q-14 0-14-14V51q0-14 14-14Z" fill={`url(#${id})`}/>
            <path d="M195 37v20q0 11 11 11h20" fill="currentColor" opacity=".53"/>
            <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none" strokeWidth="3">
              <path d="m134 73 15-9 15 9Zm4 5v10m11-10v10m11-10v10m-26 5h30"/>
              <path d="M135 111h68m-68 13h51" opacity=".55" strokeWidth="4"/>
              <path d="M135 161q25-35 22-18t-5 10q5-7 10-1t10-1l9-1" opacity=".85"/>
            </g>
          </g>
        </g>
        <g className="bp-card-art-badge">
          <circle cx="211" cy="170" r="26" fill="var(--art-badge, #e1e8e5)" stroke={BP.bg} strokeWidth="4"/>
          <path d="M214 155 200 172h9l-2 13 15-18h-10Z" fill="var(--art-plus, #00875d)" stroke="var(--art-plus, #00875d)" strokeWidth="2" strokeLinejoin="round"/>
        </g>
      </> : <>
        <g className="bp-card-art-front">
          <g transform="rotate(8 169 132)">
            <rect x="81" y="76" width="176" height="110" rx="16" fill={`url(#${id})`}/>
            <rect x="98" y="95" width="28" height="21" rx="5" fill="currentColor" opacity=".62"/>
            <path d="M99 143h22m9 0h22m9 0h22m9 0h22M99 162h50" stroke="var(--art-number, #313937)" opacity=".55" strokeWidth="4" strokeLinecap="round"/>
            <circle cx="220" cy="105" r="11" fill="currentColor" opacity=".45"/>
            <circle cx="232" cy="105" r="11" fill="currentColor" opacity=".75"/>
          </g>
        </g>
        <g className="bp-card-art-badge">
          <circle cx="225" cy="176" r="22" fill="var(--art-badge, #e1e8e5)" stroke={BP.bg} strokeWidth="4"/>
          <path d="M216 176h18m-9-9v18" stroke="var(--art-plus, #00875d)" strokeWidth="3" strokeLinecap="round"/>
        </g>
      </>}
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
      <span className="mx-auto mb-4 block h-1 w-10 rounded-full" style={{ background: "var(--bp-grip, var(--bp-line))" }} />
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
    <div className="bp-enquiry">
      <button type="button" aria-label="توقف استعلام و ویرایش شماره" onClick={onEdit}>
        <X size={17}/>
      </button>
      <div className="bp-enquiry-art"><EnquiryAnimation /></div>
      <div role="status">
        <h3>در حال بررسی مالکیت {subject}</h3>
        <p>نتیجهٔ استعلام تا چند لحظهٔ دیگر نمایش داده می‌شود.</p>
      </div>
      <div className="bp-enquiry-bank">
        {item.bank ? <BankLogo bank={item.bank} size={20}/> : <Bank size={17}/>}
        <span>{item.bank ? item.name : item.method === "card" ? "کارت بانکی" : "شماره شبا"}</span>
        <bdi dir="ltr">•••• {item.digits.slice(-4)}</bdi>
      </div>
    </div>
  );
}

function AccountMark({ bank, iban, reduced }) {
  return <div className="bp-entry-mark" aria-hidden="true">
    <motion.div className="bp-entry-back" initial={reduced ? false : {rotate:0,y:8}}
      animate={{rotate:-14,y:0}} transition={{delay:.21,duration:.4,ease:UI_ENTER}}/>
    <motion.div className="bp-entry-front" initial={reduced ? false : {rotate:0,y:12}}
      animate={{rotate:7,y:0}} transition={{delay:.26,duration:.42,ease:UI_ENTER}}>
      <AccountWaves />
      <motion.span key={bank?.bank || (iban ? "iban" : "card")}
        initial={reduced ? false : {opacity:0,scale:.72}} animate={{opacity:1,scale:1}}>
        {bank?.bank ? <BankLogo bank={bank.bank} size={22}/> : iban ? <Bank size={17}/> :
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
            <rect width="16" height="12" rx="3" fill="currentColor" opacity=".65"/>
            <path d="M0 4h5l2-4m2 0 2 4h5M0 8h5l2 4m2 0 2-4h5" stroke="var(--bp-raised)"/>
          </svg>}
      </motion.span>
      <i/>
    </motion.div>
    <div className="bp-entry-badge"><ShieldCheck size={17} weight="bold"/></div>
  </div>;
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
  const knownCard = !iban && (bank || complete);
  const item = { ...(bank ?? genericAccount), method, digits, rejected: false };
  const formatted = formatAccount(method, digits);

  function change({ value, selectionStart = value.length, replace = false }) {
    const next = latinDigits(value);
    if (next.length > 24) {
      setError("شماره شبا باید ۲۴ رقم باشد.");
      return;
    }
    const prefix = !!next && (/^\s*IR/i.test(value) || (!replace && hasPrefix));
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
                <header className="bp-entry-head">
                  <button type="button" aria-label="بستن" onClick={back}><X size={17}/></button>
                  <AccountMark bank={bank} iban={iban} reduced={reduced}/>
                  <h2>افزودن کارت یا شبا</h2>
                  <p>کارت یا حساب بانکی باید به نام خودتان باشد.</p>
                </header>
                <div className="bp-entry-meta">
                  <label htmlFor={id}>{iban ? "شماره شبا" : knownCard ? "شماره کارت" : "شماره کارت یا شبا"}</label>
                  <span aria-live="polite">{bank?.name}</span>
                </div>
                <div className="bp-account-field" data-error={!!error} dir="ltr">
                  {iban && <span className="text-sm font-bold">IR</span>}
                  <input id={id} ref={input} type="text" inputMode="numeric" autoComplete="off" spellCheck={false}
                    dir="ltr" placeholder="۱۶ رقم کارت یا ۲۴ رقم شبا" value={formatted} onChange={e=>change(e.target)}
                    onPaste={e=>{
                      const value = e.clipboardData.getData("text");
                      if (e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === formatted.length && latinDigits(value)) {
                        e.preventDefault();
                        change({value, replace:true});
                      }
                    }}
                    style={{fontSize: iban ? 14 : digits ? 20 : 16, textAlign: digits ? "left" : "right"}}
                    aria-describedby={id + "-hint"} aria-invalid={!!error}
                    onKeyDown={e => {
                      const pos = e.currentTarget.selectionStart;
                      if (e.key === "Backspace" && pos === e.currentTarget.selectionEnd && formatted[pos-1] === " ") {
                        e.currentTarget.setSelectionRange(pos-2, pos);
                      }
                    }}/>
                  {digits ? <button type="button" aria-label="پاک کردن شماره" onClick={()=>{change({value:""});input.current?.focus({preventScroll:true})}}><X size={15}/></button>
                    : <CreditCard size={22} color={BP.muted}/>}
                </div>
                <div className="bp-bank-hint" id={id + "-hint"} aria-live="polite">
                  {error ? <span role="alert">{error}</span> : digits && <>
                    <span>{complete ? "شماره کامل است" : iban ? "شبا باید ۲۴ رقم باشد" : knownCard ? "شماره کارت باید ۱۶ رقم باشد" : "کارت ۱۶ رقمی یا شبای ۲۴ رقمی"}</span>
                    <bdi dir="ltr">{faNumber.format(digits.length)}{iban ? " / ۲۴" : knownCard ? " / ۱۶" : ""}</bdi>
                  </>}
                </div>
                <button type="submit" className="bp-account-cta" disabled={!complete || !!error}>بررسی مالکیت</button>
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
    { label: "مشخصات کاربری", icon: User, detail: "سامان نادری · سطح پیشرفته" },
    { label: "امنیت حساب", icon: ShieldCheck, detail: "مدیریت رمز عبور، ورود دومرحله‌ای و دستگاه‌های متصل" },
    { label: "اطلاعات بانکی", icon: CreditCard, accounts: true },
    { label: "تنظیمات", icon: SlidersHorizontal, detail: "زبان فارسی · نمایش مطابق با تم صفحه" },
  ],
  [
    { label: "جوایز و تخفیف‌ها", icon: Percent, detail: "در حال حاضر تخفیف فعالی ندارید." },
    { label: "تیکت‌های من", icon: Ticket, detail: "تیکت بازی ندارید." },
    { label: "آدرس‌های منتخب", icon: AddressBook, detail: "هنوز آدرسی برای برداشت رمزارز ذخیره نکرده‌اید." },
    { label: "مدیریت API", icon: Code, detail: "هنوز کلید API ایجاد نکرده‌اید." },
  ],
];

function BankProfile({ count, onAccounts, onHome }) {
  const [detail, setDetail] = useState(null);
  const surface = useRef(null);
  return (
    <div className="bp-profile" data-profile-dashboard ref={surface}>
      <section className="bp-profile-summary" aria-label="خلاصه حساب">
        <div className="bp-profile-hero">
          <div className="bp-profile-avatar" aria-hidden="true"><User size={28} weight="light"/></div>
          <div className="bp-profile-identity">
            <strong>سامان نادری</strong>
            <bdi dir="ltr">۰۹۱۲ ۶۴۸ ۳۷۵۱</bdi>
          </div>
          <span className="bp-profile-level"><Star size={13} weight="fill" aria-hidden="true"/>سطح پیشرفته</span>
        </div>
        <div className="bp-profile-fees">
          <span>کارمزد ریال و تتر</span>
          <span>میکر <bdi>۰٫۳٪</bdi></span><span>تیکر <bdi>۰٫۳۵٪</bdi></span>
        </div>
      </section>
      {profileSections.map((group,index)=>(
        <div key={index} className="bp-profile-group" role="group" aria-label={index ? "خدمات و ابزارها" : "حساب کاربری"}>
          {group.map(item=>{
            const {label,icon:Icon,accounts}=item;
            return <button type="button" key={label} onClick={()=>accounts ? onAccounts() : setDetail(item)}>
              <Icon size={20} weight="light" aria-hidden="true"/><span>{label}</span>
              {accounts && count > 0 && <small>{faNumber.format(count)} حساب</small>}
              <CaretLeft size={14}/>
            </button>;
          })}
        </div>
      ))}
      <button type="button" className="bp-profile-signout" onClick={()=>setDetail({label:"خروج از حساب",detail:"این یک پیش‌نمایش است. به صفحهٔ خانه برمی‌گردید.",exit:true})}>
        <SignOut size={18}/>خروج از حساب
      </button>
      <Drawer.Root open={!!detail} onOpenChange={open=>{if(!open)setDetail(null)}} modal={false}>
        <Drawer.Portal container={surface.current?.closest(".bitpin-screen")}>
          <Drawer.Backdrop className="bitpin-card-transfer__backdrop" onClick={()=>setDetail(null)}/>
          <Drawer.Viewport className="bitpin-card-transfer__drawer-viewport">
            <Drawer.Popup className="bitpin-card-transfer__sheet bw-sheet">
              <span className="bitpin-card-transfer__handle"/>
              <div className="bitpin-card-transfer__sheet-head">
                <Drawer.Title>{detail?.label}</Drawer.Title>
                <Drawer.Close aria-label="بستن"><X size={20}/></Drawer.Close>
              </div>
              <p>{detail?.detail}</p>
              {detail?.exit && <button className="bp-account-cta mt-4" type="button" onClick={onHome}>بازگشت به خانه</button>}
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}

function DirectDepositPanel({ saved, contract, onSelect, onAdd, onAccounts }) {
  const [choosing, setChoosing] = useState(false);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 text-center">
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3" data-bank-empty={!contract && !choosing || undefined}>
        {contract || choosing ? (
          <div className="bp-direct-illustration" aria-hidden="true">
            {contract ? <CheckCircle size={36} /> : <Bank size={32} />}
          </div>
        ) : <BankingArt direct />}
        <strong>{contract ? "واریز مستقیم فعال شد" : choosing ? "حساب مبدأ را انتخاب کنید" : "هنوز قراردادی ندارید"}</strong>
        <div className="text-sm leading-6" style={{ color: BP.muted }}>
          {contract ? <>{contract.name} · <bdi>{contract.digits.slice(-4)}</bdi></> :
            !choosing && (saved.length ? "برای فعال‌سازی، حساب مبدأ را انتخاب کنید." : "برای واریز مستقیم، یک حساب اضافه کنید.")}
        </div>
        {!contract && !choosing && (
          <button type="button" className="bp-account-cta" onClick={saved.length ? () => setChoosing(true) : onAdd}>
            {saved.length ? "فعال‌سازی" : <><Plus size={16}/>افزودن حساب</>}
          </button>
        )}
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
      ) : choosing && (
        <button type="button" className="bp-account-cta" onClick={() => setChoosing(false)}>انصراف</button>
      )}
    </div>
  );
}

// Show the list insertion on the first save without pre-filling the empty state.
const exampleAccounts = ["6219861900001234", "6274120000005678", "5892100000003456"].map(digits => ({
  ...identifyBank("card", digits), method:"card", digits,
}));

export function AddCardScreen({ onExit, startAtProfile = false }) {
  const reduced = useReducedMotion();
  const list = useRef(null);
  const [selected, setSelected] = useState(null);
  const optionsTrigger = useRef(null);
  const addButton = useRef(null);
  const seeded = useRef(false);
  const [page, setPage] = useState(startAtProfile ? "profile" : "list");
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
    if (onExit && (!startAtProfile || profile)) return onExit();
    if (profile) return setPage("home");
    setActiveTab("accounts");
    setPage("profile");
  }
  if (page === "home") return <WalletScreen startPage="خانه"/>;
  return (
    <ProductScreen>
      <div inert={!!selected} className="contents">
      <Header title={title} actions={false} back onBack={goBack}/>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} mode="wait">
          {profile ? (
            <motion.div key="profile" className="absolute inset-0 px-5 pb-6" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
              <BankProfile onHome={goBack} count={saved.length} onAccounts={() => setPage("list")} />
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
                    <div data-bank-empty="" className="flex h-full flex-col items-center justify-center gap-3 text-center">
                      <BankingArt />
                      <strong>هنوز حسابی اضافه نکرده‌اید</strong>
                      <span className="text-sm leading-6" style={{ color: BP.muted }}>برای واریز، کارت یا شبای خود را ثبت کنید.</span>
                      <button ref={addButton} type="button" className="bp-account-cta" onClick={()=>setAccountOpen(true)}><Plus size={16}/>افزودن حساب</button>
                    </div>
                  )}
                </div>
                {saved.length > 0 && <button ref={addButton} type="button" className="bp-account-cta mt-3" onClick={()=>setAccountOpen(true)}><Plus size={19} weight="bold"/>افزودن حساب</button>}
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
