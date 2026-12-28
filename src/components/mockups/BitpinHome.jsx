import { useEffect, useId, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { motion, useReducedMotion } from "framer-motion";
import { Drawer } from "@animate-ui/react/primitives/base-ui/drawer";
import {
  UserCircle, MagnifyingGlass, Bell, Eye, EyeSlash, Headset, ArrowDownLeft, CaretLeft,
  Users, CalendarBlank, CreditCard, SquaresFour, Trophy, Coins, Basket, HandCoins,
  X, Star, Clock, ArrowRight,
} from "@phosphor-icons/react";
import mark from "../../assets/illustrations/bitpin-mark.svg";
import { bitpinPurchase } from "./bitpinPurchase.js";
import "./BitpinHome.css";

const logos = import.meta.glob("../../assets/crypto/*.svg", { eager:true, import:"default" });
const fa = n => n.toLocaleString("fa-IR");
const price = Math.round(1 / bitpinPurchase.bitcoinFor(1));
export const markets = [
  ["BTC","بیت‌کوین",price,2.38,"124315456476989"],
  ["ETH","اتریوم",38124500,-1.16,"987958643562431"],
  ["USDT","تتر",12480,.09,"364562247658569"],
  ["SOL","سولانا",1872000,4.87,"312546432556789"],
  ["XRP","ریپل",28300,-2.62,"879865753454321"],
  ["BNB","بایننس کوین",8120000,1.34,"143554763465789"],
  ["ADA","کاردانو",9820,-.72,"863987534263412"],
].map(([symbol,name,value,change,line])=>({symbol,name,value,change,line,logo:logos["../../assets/crypto/"+symbol.toLowerCase()+".svg"]}));

const services = [
  ["دعوت دوست",Users,"با لینک دعوت می‌توانید دوستانتان را به بیت‌پین معرفی کنید."],
  ["پین‌کلاب",Trophy,"در پین‌کلاب با انجام مأموریت‌ها امتیاز می‌گیرید. امتیاز نمونهٔ شما ۲۴۰ است."],
  ["تاریخچه",CalendarBlank,"خرید بیت‌کوین  ·  ۱۲٬۵۰۰٬۰۰۰ تومان  ·  موفق"],
  ["بیت‌پین کارت",CreditCard,"برای مدیریت کارت‌های بانکی، از بخش «کارت» در کیف پول وارد شوید."],
  ["کسب درآمد",HandCoins,"دورهٔ نگهداری و شرایط آزادسازی دارایی در هر طرح متفاوت است. در این نمونه طرح فعالی ندارید."],
  ["سبدهای منتخب",Basket,"سبد نمونه شامل ۵۰٪ بیت‌کوین، ۳۰٪ اتریوم و ۲۰٪ تتر است."],
  ["خرید طلا",Coins,"در این بخش می‌توانید ارزش طلای دیجیتال را به تومان دنبال کنید."],
];
const stories = [
  [
    ["بیت‌کوین در صدر معاملات امروز", "در نمای نمونهٔ بازار، بیت‌کوین بیشترین حجم معامله را دارد. تغییر قیمت آن در ۲۴ ساعت گذشته مثبت بوده است.", "۱۰:۲۵",0],
    ["سولانا در صدر فهرست پرسودها", "در میان هفت بازار این نمونه، سولانا با رشد ۴٫۸۷ درصدی بیشترین تغییر مثبت را ثبت کرده است.", "۰۹:۴۰",1],
    ["به‌روزرسانی دیده‌بان بیت‌پین", "با لمس ستاره در صفحهٔ هر رمزارز، آن را به فهرست شخصی خود در خانه اضافه کنید.", "۰۸:۱۵",2],
  ],
  [
    ["چرا جهت حرکت بیت‌کوین و اتریوم متفاوت است؟","در این نمونه بیت‌کوین ۲٫۳۸ درصد رشد کرده، اما اتریوم ۱٫۱۶ درصد افت داشته است. برای مقایسه، بازهٔ زمانی و ارز پایهٔ هر دو نمودار را یکسان نگه دارید.","۲ دقیقه",8],
    ["یک روز پرنوسان برای سولانا","نمودار کوتاه سولانا چند افت میان‌روزی دارد. درصد سبز فقط اختلاف قیمت ابتدا و انتهای بازه را نشان می‌دهد.","۱ دقیقه",9],
    ["مقایسهٔ تغییر قیمت تتر و ریپل","تتر در این نمونه کمتر از یک دهم درصد تغییر کرده است. تغییرات درصدی به مقایسهٔ دارایی‌هایی با قیمت‌های متفاوت کمک می‌کند.","۱ دقیقه",10],
  ],
  [
    ["چطور نمودار شمعی را بخوانیم؟","هر شمع یک بازهٔ زمانی را نشان می‌دهد. دو سر بدنه قیمت آغاز و پایان و دو سر سایه بالاترین و پایین‌ترین قیمت آن بازه‌اند.","۲ دقیقه",5],
    ["چطور دیده‌بان بسازیم؟","یک رمزارز را در بازار باز کنید و روی ستاره بزنید. حالا با انتخاب «دیده‌بان» در «همهٔ بازارها»، فقط رمزارزهای منتخب را می‌بینید.","۱ دقیقه",6],
    ["از کجا موجودی کیف پول را ببینیم؟","از نوار پایین، کیف پول را باز کنید. با لمس مبلغ می‌توانید واحد نمایش را تغییر دهید و با آیکن چشم، موجودی را پنهان کنید.","۱ دقیقه",7],
  ],
];
const banners = [
  ["نبض بازار در یک نگاه","بررسی بازار",0,"بازارها"],
  ["یک سبد، چند رمزارز","مشاهدهٔ سبد",1,"سبدهای منتخب"],
  ["امتیازهای پین‌کلاب","ورود به باشگاه",2,"پین‌کلاب"],
  ["طلای دیجیتال","آشنایی با طلا",3,"خرید طلا"],
  ["دوستانت را دعوت کن","دعوت دوست",4,"دعوت دوست"],
];

function Artwork({type}) {
  const key=useId();
  const [light,mid,dark]=[
    ["#aaffdf","#12c694","#06463e"],["#ded7ff","#9382f4","#403477"],["#b6e4ff","#5a9df7","#163473"],
    ["#fff0bb","#e6a547","#7d4416"],["#ffd5da","#ea7b8e","#733643"],
  ][[0,1,2,3,4,2,3,1,3,1,0][type]];
  const metal = "url(#"+key+")";
  return <svg viewBox="0 0 164 112" aria-hidden="true">
    <defs>
      <linearGradient id={key} x2=".8" y2="1">
        <stop stopColor={light}/><stop offset=".35" stopColor={mid}/><stop offset=".8" stopColor={dark}/><stop offset="1" stopColor={mid}/>
      </linearGradient>
    </defs>
    <g fill="none" stroke={light} strokeOpacity=".17" transform="rotate(-22 78 63)">
      {[0,1,2].map(n=><ellipse key={n} cx="78" cy="63" rx={72+n*8} ry={23+n*8}/>)}
    </g>
    {type===0 && <g transform="skewY(-7) translate(0 9)">
      {[ [29,51,29],[53,25,48],[77,47,38],[101,19,44] ].map(([x,y,h],i)=>
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d={`M9 -11V${h+12}`} stroke={i===2?"#ec9c92":light} strokeWidth="2"/>
          <rect width="18" height={h} rx="4" fill={i===2?"#cd6766":metal} stroke="white" strokeOpacity=".35"/>
          <path d={`M4 3v${h-7}`} stroke="white" opacity=".55" strokeLinecap="round"/>
          <path d={`M15 4v${h-8}`} stroke="#000" opacity=".22" strokeWidth="4"/>
        </g>)}
    </g>}
    {type===1 && [0,1,2].map(i=><g key={i} transform={`translate(${30+i*24} ${31-i*6}) rotate(${i*16-15} 25 32)`}>
      <rect width="50" height="65" rx="9" fill={metal} stroke={light}/>
      <image href={markets[2-i].logo} x="10" y="16" width="30" height="30"/>
    </g>)}
    {type===2 && <g fill={metal} stroke={light}>
      <path d="M56 32H39q1 32 28 28m32-28h18q-1 32-28 28" strokeWidth="5" fill="none"/>
      <path d="M51 21h54q-1 41-22 46v13l14 5v6H59v-6l14-5V67Q52 62 51 21Z"/>
      <path d="M78 30l4 9 10 1-8 7 2 10-8-5-9 5 2-10-7-7 10-1Z" fill={light}/>
    </g>}
    {type===3 && [0,1,2].map(i=><path key={i} transform={`translate(${25+i*32} ${66-i*16})`} d="M0 13 8 0h36l9 13-9 9H8Z" fill={metal} stroke={light}/>)}
    {type===4 && <g transform="rotate(-10 80 60)" stroke={light}>
      <path d="M80 42Q37 33 60 17Q74 12 80 42Q91 9 103 20Q116 36 80 42" strokeWidth="5" fill="none"/>
      <rect x="47" y="44" width="66" height="49" fill={metal} rx="6"/><rect x="42" y="37" width="76" height="16" rx="4" fill={metal}/>
      <rect x="74" y="37" width="12" height="56" fill={light}/>
    </g>}
    {type===5&&<g transform="rotate(-8 80 55)" stroke={light}>
      <path d="M30 34Q54 22 80 38Q104 22 130 34V87Q105 76 80 92Q54 76 30 87Z" fill={metal}/>
      <path d="M80 38V92M40 43h25M40 51h20M40 59h23M40 67h15" opacity=".8"/>
      <path d="M92 68l9-13 9 5 10-17" strokeWidth="4" fill="none"/>
    </g>}
    {type===6&&<path d="m80 14 13 25 29 5-21 21 5 29-26-14-26 14 5-29-21-21 29-5Z" fill={metal} stroke={light} strokeWidth="2"/>}
    {type===7&&<g stroke={light}>
      <rect x="36" y="24" width="87" height="62" rx="12" fill={metal} transform="rotate(-13 80 55)"/>
      <rect x="34" y="37" width="94" height="55" rx="10" fill={metal}/>
      <rect x="98" y="52" width="34" height="21" rx="7" fill={dark}/><circle cx="109" cy="62" r="3" fill={light}/>
    </g>}
    {type>=8&&<g>
      <path d="M18 88 47 51 62 70 86 41 102 53 131 18" stroke={mid} strokeWidth="4" strokeLinejoin="round" fill="none"/>
      <path d="M18 39 48 67 66 44 100 78 132 55" stroke={light} strokeOpacity=".6" strokeWidth="3" fill="none"/>
      <circle cx="78" cy="55" r="31" fill={metal} stroke={light}/>
      <image href={markets[[0,3,6][type-8]].logo} width="50" height="50" x="53" y="30"/>
    </g>}
    <path d="M30 14q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8M131 65q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6" fill={light}/>
  </svg>;
}

function Posters({items,open,label}) {
  const reduce = useReducedMotion();
  const [ref,api] = useEmblaCarousel({
    direction: "rtl", align: "center", loop: true, duration: reduce ? 0 : 25,
    skipSnaps: false, watchFocus: false,
  });
  const [index,setIndex] = useState(0);
  useEffect(() => {
    if (!api) return;
    const sync = () => setIndex(api.selectedScrollSnap());
    sync();
    api.on("select",sync).on("reInit",sync);
    return () => { api.off("select",sync).off("reInit",sync); };
  },[api]);

  function handleKey(event) {
    if (!api || !["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Home") api.scrollTo(0);
    if (event.key === "End") api.scrollTo(items.length - 1);
    if (event.key === "ArrowLeft") api.scrollNext();
    if (event.key === "ArrowRight") api.scrollPrev();
    if (event.target.closest(".bh-slide")) {
      api.slideNodes()[api.selectedScrollSnap()].querySelector("button").focus({preventScroll:true});
    }
  }

  return <section className={items===learn?"bh-learn":undefined} aria-label={label} aria-roledescription="کاروسل" onKeyDown={handleKey}>
    <div ref={ref} className="bh-window">
      <div className="bh-track">
        {items.map(([title,action,type,target],i) =>
          <div className="bh-slide" key={title} data-current={i===index}>
            <button type="button" className="bh-poster" data-art={type} tabIndex={i===index?0:-1}
              onClick={()=>i===index ? open(target) : api?.scrollTo(i)}>
              <div>{items===learn&&<small>آکادمی بیت‌پین · {fa(i+1)} از {fa(items.length)}</small>}<strong>{title}</strong><span>{action} <CaretLeft size={12}/></span></div>
              <Artwork type={type}/>
            </button>
          </div>)}
      </div>
    </div>
    <div className="bh-dots">
      {items.map(([title],i)=><button type="button" key={title} aria-label={title} aria-pressed={i===index}
        onClick={()=>api?.scrollTo(i)}/>)}
    </div>
    <span className="sr-only" aria-live="polite">{fa(index+1)} از {fa(items.length)}، {items[index][0]}</span>
  </section>;
}
function CoinTile({coin,open}) {
  const {name,symbol,value,change,logo}=coin;
  return <button type="button" className="bh-tile" data-up={change>0} onClick={()=>open(coin)}>
    <span className="bh-identity">
      <img src={logo} alt=""/>
      <span>{name}<small>{symbol}</small></span>
    </span>
    <span className="bh-rate">
      <strong>{fa(value)}</strong>
      <bdi dir="ltr">{change>0?"+":""}{fa(change)}٪</bdi>
    </span>
  </button>
}

export function CoinTrend({coin}) {
  const id=useId();
  const reduce=useReducedMotion();
  const points=[...coin.line].map((n,i)=>[6+i*22,89-Number(n)*8]);
  const path=points.reduce((d,[x,y],i)=>{
    if(!i) return "M6 "+y;
    const mid=x-11;
    return d+` C${mid} ${points[i-1][1]} ${mid} ${y} ${x} ${y}`;
  },"");
  const [x,y]=points.at(-1);
  return <svg className="bh-trend" data-up={coin.change>0} viewBox="0 0 320 108" role="img"
    aria-label={`روند نمونهٔ قیمت ${coin.name} در ۲۴ ساعت گذشته`}>
    <defs><linearGradient id={id} x2="0" y2="1">
      <stop stopColor="currentColor" stopOpacity=".17"/>
      <stop offset="1" stopColor="currentColor" stopOpacity="0"/>
    </linearGradient></defs>
    <path d="M6 22H314M6 54H314M6 86H314" stroke="var(--bp-line)" strokeDasharray="2 5"/>
    <path d={path+" V104H6Z"} fill={`url(#${id})`}/>
    <motion.path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      initial={reduce?false:{pathLength:0}} animate={{pathLength:1}} transition={{duration:.48,ease:"easeOut"}}/>
    <motion.g initial={reduce?false:{opacity:0}} animate={{opacity:1}} transition={{delay:.37}}>
      <circle cx={x} cy={y} r="6" fill="currentColor" opacity=".2"/>
      <circle cx={x} cy={y} r="3" fill="currentColor"/>
    </motion.g>
  </svg>
}

function PriceRow({coin,open}) {
  const {name,symbol,value,change,line,logo}=coin;
  return <button className="bh-row" onClick={()=>open(coin)} data-up={change>0}>
    <img src={logo} alt=""/><span>{name}<small>{symbol}</small></span>
    <svg viewBox="0 0 72 30" aria-hidden="true"><polyline points={[...line].map((n,i)=>i*5+","+(28-n*2.7)).join(" ")} stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinejoin="round"/></svg>
    <span>{fa(value)}<small dir="ltr">{change>0?"+":""}{fa(change)}٪</small></span>
  </button>
}
const learn = stories[2].map((story,i)=>[story[0],"مطالعهٔ آموزش",5+i,story]);
const info = {

  "اعلان‌ها":"خرید بیت‌کوین انجام شد. جزئیات را در تاریخچه ببینید.",
  "پشتیبانی":"برای بررسی یک واریز، ابتدا وضعیت آن را در تاریخچه ببینید. در این نسخه امکان ارسال پیام وجود ندارد.",
  "معامله":"برای مشاهدهٔ جزئیات، یک بازار را انتخاب کنید.",
  ...Object.fromEntries(services.map(([title,,text])=>[title,text])),
};
const tabs=["همه","پرسودها","پرضررها","دیده‌بان"];
const feed=["اخبار","تحلیل","آموزش"];
function Options({items,value,select}) {
  return <div className="bh-options">{items.map((label,i)=><button key={label} aria-pressed={i===value} onClick={()=>select(i)}>{label}</button>)}</div>
}

export default function BitpinHome({navigate,TabBar,initialPanel}) {
  const box=useRef(null);
  const reduce=useReducedMotion();
  const [hidden,hide]=useState(false);
  const [panel,set]=useState(null);
  useEffect(()=>{set(initialPanel)},[initialPanel]);
  const [market,filter]=useState(0);
  const [news,choose]=useState(0);
  const [read,seen]=useState(false);
  const [query,search]=useState("");
  const [stars,save]=useState(["BTC","ETH"]);
  const [previous,remember]=useState(null);
  useEffect(()=>{if(!panel)remember(null)},[panel]);
  const list=[markets,markets.filter(c=>c.change>0).sort((a,b)=>b.change-a.change),markets.filter(c=>c.change<0).sort((a,b)=>a.change-b.change),markets.filter(c=>stars.includes(c.symbol))][market];
  const clean=s=>s.toLowerCase().replace(/[\s‌]/g,"");
  const results=(panel==="بازارها"&&market!==0?list:markets).filter(c=>clean(c.symbol+c.name).includes(clean(query)));
  const enter=reduce?{}:{initial:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:.23}};
  function open(next){
    if(["کیف پول","واریز","خرید آسان","بیت‌پین کارت","حساب کاربری"].includes(next)){set(null);navigate(next);return}
    if(next==="خانه"){box.current.scrollTo({top:0,behavior:reduce?"instant":"smooth"});return}
    if(next==="اعلان‌ها")seen(true);
    if(next==="بازارها")filter(0);
    if(!panel)search("");
    remember(panel);
    set(next);
  }
  const coin=panel?.symbol?panel:null;
  const article=Array.isArray(panel)?panel:null;
  const cover=article?.[3];
  const listing=["بازارها","جست‌وجو","معامله"].includes(panel);
  const favorite=stars.includes(coin?.symbol);
  const tools=[["جست‌وجو",MagnifyingGlass],["اعلان‌ها",Bell],["حساب کاربری",UserCircle]];
  const shortcuts=services.concat([["بیشتر",SquaresFour]]);
  return <div className="bh">
    <header><img src={mark} alt="بیت‌پین"/>{tools.map(([name,Icon])=>
      <button key={name} aria-label={name} onClick={()=>open(name)}><Icon size={22}/>{name==="اعلان‌ها"&&!read&&<i/>}</button>)}</header>
    <div className="bh-scroll" ref={box} data-lenis-prevent>
      <section className="bh-total">
        <div>
          <button onClick={()=>hide(!hidden)} aria-label={hidden?"نمایش موجودی":"پنهان کردن موجودی"}>ارزش کل دارایی {hidden?<EyeSlash size={17}/>:<Eye size={17}/>}</button>
          <button onClick={()=>open("کیف پول")}><strong>{hidden?"••••••":fa(bitpinPurchase.purchaseToman)}</strong> تومان</button>
          <small dir="ltr">{hidden?"••••":'≈ '+fa(Math.round(bitpinPurchase.purchaseToman/12480))+' USDT'}</small>
        </div>
        <button className="bh-primary" onClick={()=>open("واریز")}><ArrowDownLeft size={18} weight="bold"/>واریز</button>
      </section>
      <div className="bh-links">{shortcuts.map(([n,Icon],index)=><button style={{"--order":index}} key={n} onClick={()=>open(n)}><span><Icon size={22}/></span>{n}</button>)}</div>
      <Posters label="پیشنهادهای بیت‌پین" items={banners} open={open}/>
      <section className="bh-block">
        <div className="bh-title"><h2>بازار</h2><button className="bh-all" onClick={()=>open("بازارها")}>همهٔ بازارها <CaretLeft size={14}/></button></div>
        <div className="bh-coins">
          {markets.slice(0,4).map(c=><CoinTile key={c.symbol} coin={c} open={open}/>)}
        </div>
        <small>قیمت‌ها به تومان · تغییر ۲۴ ساعته · دادهٔ نمونه</small>
      </section>
      <Posters label="آموزش‌های بیت‌پین" items={learn} open={open}/>
      <section className="bh-block">
        <div className="bh-title"><h2>مجلهٔ بیت‌پین</h2><small>محتوای نمونه</small></div>
        <Options items={feed} value={news} select={choose}/>
        <motion.div {...enter} key={news}>
          {stories[news].map(story=><button className="bh-story" key={story[0]} onClick={()=>open(story)}>
            {news!==0&&<div data-art={story[3]}><Artwork type={story[3]}/></div>}
            <span>{story[0]}<small><Clock size={13}/>{story[2]}</small></span><CaretLeft size={16}/>
          </button>)}
        </motion.div>
        <button className="bh-more" onClick={()=>open("پشتیبانی")}><Headset size={18}/>پشتیبانی بیت‌پین</button>
      </section>
    </div>
    <TabBar activeTab="خانه" onSelect={open}/>
    <Drawer.Root open={!!panel} onOpenChange={v=>{if(!v)set(null)}} modal={false}>
      <Drawer.Portal container={box.current?.closest(".bitpin-screen")}>
        <Drawer.Backdrop className="bitpin-card-transfer__backdrop" onClick={()=>set(null)}/>
        <Drawer.Viewport className="bitpin-card-transfer__drawer-viewport">
          <Drawer.Popup className="bitpin-card-transfer__sheet bh-sheet">
            <span className="bitpin-card-transfer__handle"/>
            <div className="bitpin-card-transfer__sheet-head">
              {previous&&<button aria-label="بازگشت" onClick={()=>{set(previous);remember(null)}}><ArrowRight size={20}/></button>}
              <Drawer.Title>{coin?.name||article?.[0]||panel}</Drawer.Title>
              <Drawer.Close aria-label="بستن"><X size={20}/></Drawer.Close>
            </div>
            <div className="bh-body" data-lenis-prevent>
              {listing&&<>
                <input type="search" aria-label="جست‌وجوی رمزارز" placeholder="نام یا نماد رمزارز" value={query} onChange={e=>search(e.target.value)}/>
                {panel==="بازارها"&&<Options items={tabs} value={market} select={filter}/>}
                {results.map(c=><PriceRow key={c.symbol} coin={c} open={open}/>)}
                {!results.length&&<p>رمزارزی پیدا نشد.</p>}
                <small>قیمت نمونه به تومان · تغییر ۲۴ ساعته</small>
              </>}
              {coin&&<>
                <div className="bh-quote"><img src={coin.logo} alt=""/>{fa(coin.value)} تومان <bdi dir="ltr" data-up={coin.change>0}>{coin.change>0?"+":""}{fa(coin.change)}٪</bdi></div>
                <small>قیمت نمونه · تغییر ۲۴ ساعته</small>
                <CoinTrend coin={coin}/>
                <button className="bh-more" aria-pressed={favorite} onClick={()=>save(favorite?stars.filter(s=>s!==coin.symbol):stars.concat(coin.symbol))}><Star weight={favorite?"fill":"regular"} size={20}/>{favorite?"حذف از دیده‌بان":"افزودن به دیده‌بان"}</button>
              </>}
              {article&&<><div className="bh-cover" data-art={cover}><Artwork type={cover}/></div><p>{article[1]}</p><small>محتوای نمونه · {article[2]}</small></>}
              {panel==="بیشتر"&&<div className="bh-links">{[...services,["پشتیبانی",Headset]].map(([n,Icon])=><button key={n} onClick={()=>open(n)}><span><Icon size={22}/></span>{n}</button>)}</div>}
              {info[panel]&&!listing&&<p>{info[panel]}</p>}
              {["اعلان‌ها","پشتیبانی"].includes(panel)&&<button className="bh-more" onClick={()=>open("تاریخچه")}>مشاهدهٔ تاریخچه</button>}
            </div>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  </div>
}
