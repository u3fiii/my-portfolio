import {
  CalendarBlank, Gauge, Drop, GearSix, GasPump, Wallet, ShieldCheck, Flag, Copy, Check, ArrowRight, ArrowUp, BookmarkSimple, CameraPlus, X, CaretDown as Caret, CaretLeft, ChatCircleDots, House, Plus, User,
  MagnifyingGlass, MapPin, Phone, XCircle, CheckCircle, Image as ImageIcon,
} from "@phosphor-icons/react";
import { motion, useReducedMotion } from "framer-motion";
import { RippleButton, RippleButtonRipples } from "@animate-ui/react/primitives/buttons/ripple";
import { StatusBar } from "./PhoneFrame.jsx";
import peugeot from "../../assets/illustrations/price-signal-206.webp";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Screen } from "./interaction.jsx";
import "./sheypoor.css";

const faNumber = new Intl.NumberFormat("fa-IR");
const faYear = new Intl.NumberFormat("fa-IR", { useGrouping: false });

/** Price tags: label + colours, per variant. */
export const TAGS = {
  fairBlue: { text: "منصفانه", hint: "قیمت این آگهی در محدودهٔ قیمت خودروهای مشابه است.", bg: "var(--sp-blue-tint)", fg: "var(--sp-blue-ink)" },
  fair: { text: "منصفانه", hint: "قیمت این آگهی در محدودهٔ قیمت خودروهای مشابه است.", bg: "var(--sp-green-tint)", fg: "var(--sp-green-ink)" },
  high: { text: "بالاتر از بازار", hint: "قیمت این آگهی بالاتر از بیشتر خودروهای مشابه است.", bg: "var(--sp-amber-tint)", fg: "var(--sp-amber-ink)" },
  veryHigh: { text: "خیلی بالا", hint: "این قیمت با قیمت خودروهای مشابه فاصلهٔ زیادی دارد.", bg: "var(--sp-red-tint)", fg: "var(--sp-red-ink)" },
  great: { text: "زیر قیمت بازار", hint: "این خودرو از بیشتر خودروهای مشابه ارزان‌تر است.", bg: "var(--sp-green-tint)", fg: "var(--sp-green-ink)" },
};

function photosFor(count) {
  const photos = Array.from({ length: count }, (_, id) => ({ id }));
  return { photos, cover: 0, photo: photos[0] };
}

const LISTINGS = [
  ["پژو ۲۰۷", "۱۳۹۸", 150, 85000, "تهران", 0, "p207white", 3, "پاسداران", "۱ ساعت پیش"],
  ["پژو ۲۰۶ تیپ ۵", "۱۳۹۳", 150, 112000, "تهران", 0, "p206black", 2, "صادقیه", "۲ روز پیش"],
  ["دنا پلاس", "۱۳۹۹", 180, 64000, "تهران", 1, "dena", 3, "جنت‌آباد", "۲ روز پیش"],
  ["تیبا", "۱۳۹۳", 150, 72000, "تهران", 1, "tiba", 1, "ونک", "۳ روز پیش"],
  ["پراید ۱۱۱", "۱۳۹۰", 110, 142000, "کرج", 0, "prideblue", 2, "گوهردشت", "۴ روز پیش"],
  ["پژو ۲۰۶ اتوماتیک", "۱۳۹۶", 220, 91000, "کرج", 0, "p206auto", 2, "عظیمیه", "۵ روز پیش"],
  ["دنا پلاس توربو", "۱۳۹۹", 450, 48000, "تهران", 1, "denablack", 2, "تهرانپارس", "۶ روز پیش"],
  ["تیبا ۲", "۱۳۹۴", 130, 123000, "تهران", 0, "tiba2", 1, "پونک", "یک هفته پیش"],
  ["سمند ال‌ایکس", "۱۳۹۵", 240, 96000, "کرج", 1, "samand", 3, "مهرشهر", "یک هفته پیش"],
  ["پژو پارس", "۱۳۹۷", 310, 84000, "تهران", 1, "pars", 1, "یوسف‌آباد", "۸ روز پیش"],
  ["کوییک آر", "۱۳۹۹", 390, 32000, "تهران", 0, "quick", 1, "اکباتان", "۹ روز پیش"],
  ["پژو ۲۰۷ اتوماتیک", "۱۳۹۹", 260, 12000, "کرج", 0, "p207", 3, "جهانشهر", "۱۰ روز پیش"],
  ["پژو ۲۰۶ تیپ ۲", "۱۳۹۸", 195, 58000, "تهران", 0, "p206", 3, "سعادت‌آباد", "۱۲ روز پیش"],
  ["پراید صبا", "۱۳۸۷", 95, 186000, "تهران", 1, "saba", 1, "نارمک", "دو هفته پیش"],
].map(([title, year, millions, mileage, city, model, album, count, district, age], id) => ({
  id, title, year, price: millions * 1e6, mileage, city, model, album, district, age, ...photosFor(count),
}));

// Fixed examples for the case study. No market data or pricing API.
const vehicles = [
  { title: "پراید ۱۱۱", model: 0, base: 150, album: "pride" },
  { title: "پژو ۲۰۶ تیپ ۵", model: 0, base: 195, album: "p206" },
  { title: "پژو ۲۰۷", model: 0, base: 220, album: "p207" },
  { title: "دنا پلاس", model: 1, base: 260, album: "dena" },
  { title: "سمند ال‌ایکس", model: 2, base: 185, album: "samand" },
];
const conditions = ["سالم و بدون خط‌وخش", "خط‌وخش جزئی", "رنگ‌شده", "تصادفی"];
const years = Array.from({ length: 10 }, (_, i) => String(1399 - i));
const photoLimit = 6;
export function createListingDraft() {
  return {
    vehicle: 0, year: "1398", mileage: 40000, condition: 0, customPrice: null,
    photos: photosFor(3).photos,
    cover: 0,
    description: "سرویس‌ها به‌موقع انجام شده. لطفاً برای بازدید از قبل هماهنگ کنید.",
  };
}

export function demoEstimate(draft) {
  const age = 1398 - Number(draft.year);
  const usage = (draft.mileage - 40000) / 10000;
  const adjustment = 1 - age * .035 - usage * .012 - [0, .03, .08, .18][draft.condition];
  return Math.round(vehicles[draft.vehicle].base * Math.max(.35, adjustment)) * 1e6;
}

function priceTag(price, firstTest, suggestedPrice) {
  if (!price) return null;
  if (price >= suggestedPrice * 1.2) return TAGS.veryHigh;
  if (price >= suggestedPrice * 1.08) return TAGS.high;
  if (!firstTest) return TAGS.fair;
  return price < suggestedPrice * .92 ? TAGS.great : TAGS.fairBlue;
}

// Keep the capsule mounted when the label changes. Only the text enters,
// so a quick sweep across price bands never queues up old labels.
function Tag({ tag, show, delay = 0 }) {
  const reduce = useReducedMotion();
  const pill = useRef(null);
  const label = useRef(null);
  useLayoutEffect(() => {
    const node = pill.current;
    const text = label.current;
    if (!node || !text) return;
    // Measure in phone pixels, including after font loading or a hidden tab opens.
    const measure = () => {
      if (text.offsetWidth) node.style.width = text.offsetWidth + "px";
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(text);
    return () => observer.disconnect();
  }, [tag]);

  return (
    <motion.span ref={pill}
      initial={reduce || show ? false : { opacity: 0 }}
      animate={{ opacity: show ? 1 : 0 }}
      transition={reduce ? { duration: 0 } : { duration: .18, delay }}
      className="cs-tag sp-tag"
      style={{ backgroundColor: tag.bg, color: tag.fg }}
    >
      <span ref={label} key={tag.text}>{tag.text}</span>
    </motion.span>
  );
}

function LocalPhoto({ file }) {
  const [src, setSrc] = useState();
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img src={src} alt="" draggable={false} className="h-full w-full object-cover" />;
}

function CarPhoto({ car, className }) {
  const photo = car.photo;
  return (
    <div className={className}>
      {photo?.file ? <LocalPhoto file={photo.file} /> : photo ?
        <img src={`/images/sheypoor/${car.album}-${photo.id}.jpg`}
          className="h-full w-full object-cover" alt="" draggable={false} loading="lazy" /> :
        <span className="sp-missing"><ImageIcon size={28} /></span>}
    </div>
  );
}

function Amount({ price }) {
  return <strong className="sp-amount">{faNumber.format(price)} <small>تومان</small></strong>;
}

function ListingCard({ car, onOpen, showTags, index }) {
  const Card = onOpen ? "button" : "div";
  return (
    <Card className="sp-listing" type={onOpen ? "button" : undefined} onClick={onOpen}
      data-highlighted={car.highlighted} data-reaction={car.tag === TAGS.great ? "deal" : car.tag === TAGS.fairBlue ? "fair" : undefined}>
      <CarPhoto car={car} className="sp-photo" />
      <div className="sp-listing-info">
        <p className="sp-title">{car.title}</p>
        <p className="sp-meta">مدل {car.year} · {faNumber.format(car.mileage)} کیلومتر</p>
        <Amount price={car.price} />
        {car.tag && <Tag tag={car.tag} show={showTags} delay={car.highlighted ? 0 : Math.min(index, 3) * .09} />}
        <p className="sp-listing-location">{car.city}{car.district && `، ${car.district}`} · {car.age ?? "لحظاتی پیش"}</p>
      </div>
    </Card>
  );
}

const cities = ["تهران", "کرج", "همهٔ شهرها"];
const categories = [
  { label: "همه", matches: () => true },
  { label: "هاچ‌بک", matches: car => car.model === 0 },
  { label: "صندوق‌دار", matches: car => car.model !== 0 },
  { label: "تا ۲۰۰ میلیون", matches: car => car.price <= 200_000_000 },
  { label: "مدل ۹۷ به بعد", matches: car => car.year >= "۱۳۹۷" },
];

function normalize(text) {
  return text.replace(/[۰-۹]/g, digit => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    .replace(/[\s\u200c]/g, "").replaceAll("ي", "ی").replaceAll("ك", "ک");
}

function CityPicker({ city, onChange }) {
  return (
    <label className="sp-city">
      <MapPin size={17} />{city}<Caret size={12} weight="bold" />
      <select aria-label="انتخاب شهر" value={city} onChange={event => onChange?.(event.target.value)}>
        {cities.map(name => <option key={name}>{name}</option>)}
      </select>
    </label>
  );
}

function FilterChips({ filter, onSelect }) {
  const reduce = useReducedMotion();
  return (
    <div className="sp-chips" role="group" aria-label="فیلتر آگهی‌ها">
      {categories.map(category => (
        <RippleButton key={category.label} type="button" aria-pressed={category === filter}
          className="sp-chip" onClick={() => onSelect?.(category)}>
          {category.label}
          {!reduce && <RippleButtonRipples color="currentColor" />}
        </RippleButton>
      ))}
    </div>
  );
}

function Back({ onClick, label }) {
  return (
    <button className="sp-icon" type="button" onClick={onClick} aria-label={label}>
      <ArrowRight size={23} />
    </button>
  );
}

function ListingHeader({ search, query = "", city = cities[0], filter = categories[0], onBack, onCity, onQuery, onFilter }) {
  return <>
    <div className="sp-top">
      <Back onClick={onBack} label="بازگشت به خانهٔ شیپور" />
      <div className="sp-search">
        <MagnifyingGlass size={19} />
        <input ref={search} placeholder="جست‌وجو در خودرو" aria-label="جست‌وجو در خودرو" value={query}
          readOnly={!onQuery} onChange={event => onQuery?.(event.target.value)} />
        {query && <button type="button" aria-label="پاک کردن جست‌وجو" onClick={() => {
          onQuery(""); search.current.focus();
        }}><XCircle size={18} /></button>}
        <CityPicker city={city} onChange={onCity} />
      </div>
    </div>
    <FilterChips filter={filter} onSelect={onFilter} />
  </>;
}

// This figure is controlled only by the article's slider. It has no app navigation state.
export function SheypoorPricePreview({ price, tag }) {
  const sample = {
    ...vehicles[0], ...photosFor(3), year: "۱۳۹۸", mileage: 40000, city: "تهران",
    district: "پونک", age: "۳ ساعت پیش", highlighted: true, price, tag,
  };
  return (
    <div inert dir="rtl" lang="fa" className="sheypoor-artwork sp-price-preview flex h-full flex-col bg-[var(--sp-surface)]">
      <StatusBar time="۹:۴۱" color="var(--sp-ink)" />
      <div className="sp-view">
        <ListingHeader />
        <div className="sp-scroll sp-results" data-spotlight>
          <ListingCard car={LISTINGS[0]} />
          <ListingCard car={sample} showTags />
          <ListingCard car={LISTINGS[1]} />
          <ListingCard car={LISTINGS[2]} />
        </div>
      </div>
      <BottomNav active="ads" />
    </div>
  );
}

function ListingGallery({ car }) {
  const track = useRef(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const photos = car.photos;
  if (!photos || photos.length < 2) return <CarPhoto car={car} className="sp-gallery" />;

  const ordered = [car.photo, ...photos.filter(photo => photo.id !== car.cover)];
  return (
    <div className="sp-gallery sp-gallery-viewer" role="group" aria-label="عکس‌های آگهی">
      <div className="sp-gallery-track" ref={track}
        onScroll={event => {
          const el = event.currentTarget;
          if (el.clientWidth) setIndex(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
        }}>
        {ordered.map(photo => <CarPhoto key={photo.id} className="sp-gallery-view" car={{ ...car, photo }} />)}
      </div>
      <div className="sp-gallery-dots">
        {ordered.map((photo, i) => <button type="button" key={photo.id}
          aria-label={`عکس ${faNumber.format(i+1)}`} aria-pressed={i === index}
          onClick={() => track.current.scrollTo({ left: -i * track.current.clientWidth, behavior: reduce ? "instant" : "smooth" })} />)}
      </div>
    </div>
  );
}

const paintNames = {
  p206black: "مشکی", p207: "مشکی", denablack: "مشکی", prideblue: "سرمه‌ای",
  tiba: "قرمز", quick: "خاکستری", samand: "خاکستری", saba: "نقره‌ای", p206auto: "نقره‌ای",
};
const questions = ["هنوز موجوده؟", "امکان بازدید هست؟", "شاسی سالمه؟", "تخفیف هم می‌دید؟"];

function ListingDetail({ car, onBack, saved, toggleSave, preview = false, onPublish, messages, onSend, startChat = false }) {
  const [contact, setContact] = useState(false);
  const [chat, setChat] = useState(startChat);
  const [text, setText] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [copyState, setCopyState] = useState("");
  const [reported, setReported] = useState(false);
  const chatLog = useRef(null);
  const detail = useRef(null);
  const savedScroll = useRef(0);

  useLayoutEffect(() => {
    if (chat) chatLog.current.scrollTop = chatLog.current.scrollHeight;
    else detail.current.scrollTop = savedScroll.current;
  }, [chat, messages]);

  useEffect(() => {
    if (!copyState) return;
    const id = setTimeout(() => setCopyState(""), 1800);
    return () => clearTimeout(id);
  }, [copyState]);

  function openChat(question = "") {
    savedScroll.current = detail.current.scrollTop;
    setContact(false);
    setText(question);
    setChat(true);
  }

  async function copyInfo() {
    try {
      await navigator.clipboard.writeText(`${car.title} مدل ${car.year} · ${car.city} · ${faNumber.format(car.price)} تومان (آگهی نمونه)`);
      setCopyState("کپی شد");
    } catch {
      setCopyState("کپی ممکن نیست");
    }
  }

  if (chat) return <>
    <div className="sp-top">
      <Back onClick={() => startChat ? onBack() : setChat(false)} label={startChat ? "بازگشت به پیام‌ها" : "بازگشت به آگهی"} />
      <strong>{car.title} · چت با فروشنده</strong>
    </div>
    <div className="sp-scroll sp-chat" ref={chatLog}>
      <div className="sp-chat-ad"><CarPhoto car={car} className="sp-photo" /><Amount price={car.price} /></div>
      <small>گفت‌وگوی آزمایشی است و پیامی برای فروشنده ارسال نمی‌شود.</small>
      {messages?.map((message, i) => <p key={i} data-mine="true">{message}</p>)}
    </div>
    <form className="sp-composer" onSubmit={event => {
      event.preventDefault();
      if (text.trim()) { onSend(text.trim()); setText(""); }
    }}>
      <input placeholder="پیام شما" aria-label="پیام شما" value={text} onChange={event => setText(event.target.value)} />
      <button type="submit" disabled={!text.trim()} aria-label="ارسال"><ArrowUp size={19} /></button>
    </form>
  </>;

  const specs = [
    [CalendarBlank, "سال تولید", car.year],
    [Gauge, "کارکرد", faNumber.format(car.mileage) + " کیلومتر"],
    [Drop, "رنگ", paintNames[car.album] ?? "سفید"],
    [GearSix, "گیربکس", car.title.includes("اتوماتیک") ? "اتوماتیک" : "دنده‌ای"],
    [Wallet, "نوع فروش", "نقدی"],
    [GasPump, "سوخت", "بنزین"],
  ];
  return (
    <>
      <div className="sp-scroll sp-detail" ref={detail} data-scrolled={scrolled}
        onScroll={event => setScrolled(event.currentTarget.scrollTop > 180)}>
        <div className="sp-detail-tools">
          <Back onClick={onBack} label="بازگشت" />
          {preview ? <strong>پیش‌نمایش آگهی</strong> : <div>
            <button type="button" className="sp-icon" onClick={copyInfo} aria-label="کپی مشخصات آگهی">
              {copyState === "کپی شد" ? <Check size={19}/> : <Copy size={19} />}
            </button>
            <button type="button" className="sp-icon" aria-pressed={saved} aria-label="ذخیرهٔ آگهی" onClick={toggleSave}>
              <BookmarkSimple weight={saved ? "fill" : "regular"} size={21} />
            </button>
          </div>}
          {copyState && <span className="sp-copy-state" role="status">{copyState}</span>}
        </div>
        <div className="sp-detail-media">
          <ListingGallery key={car.cover} car={car} />
        </div>
        <h3>{car.title} مدل {car.year}</h3>
        <p className="sp-meta">{car.city}{car.district && `، ${car.district}`} · {car.age ?? "لحظاتی پیش"}</p>
        <div className="sp-detail-price">
          <div><Amount price={car.price} />{car.tag && <Tag tag={car.tag} show />}</div>
          {car.tag && <p className="sp-explain">{car.tag.hint}</p>}
        </div>
        <dl className="sp-specs">
          {specs.map(([Icon, name, value]) => <div key={name}>
            <dt><Icon size={20} />{name}</dt><dd>{value}</dd>
          </div>)}
        </dl>
        <dl className="sp-spec-rows">
          <div><dt>نوع شاسی</dt><dd>{car.model === 0 ? "هاچ‌بک" : "سدان"}</dd></div>
          <div><dt>وضعیت بدنه</dt><dd>{conditions[car.condition ?? 0]}</dd></div>
          <div><dt>شاسی جلو و عقب</dt><dd>سالم و پلمپ</dd></div>
        </dl>
        {car.description?.trim() !== "" && <>
          <h4>توضیحات فروشنده</h4>
          <p className="sp-description">{car.description ?? "موتور و گیربکس سالمه. سرویس‌ها رو به‌موقع انجام دادم. برای بازدید لطفاً از قبل هماهنگ کنید."}</p>
        </>}
        {!preview && <>
          <h4>از فروشنده بپرسید</h4>
          <div className="sp-questions">{questions.map(question => <button key={question} type="button"
            onClick={() => openChat(question)}>{question}</button>)}</div>
          <details className="sp-safety">
            <summary><ShieldCheck size={19} />راهنمای خرید امن<Caret size={16} /></summary>
            <p className="sp-description">قبل از پرداخت، خودرو را از نزدیک ببینید و مدارک مالکیت را بررسی کنید.</p>
          </details>
          <button className="sp-report" type="button" disabled={reported} onClick={() => setReported(true)}>
            <Flag size={17} />{reported ? "گزارش فقط در این دمو ثبت شد" : "گزارش آگهی"}
          </button>
        </>}
      </div>
      {preview ? <div className="sp-actions sp-preview-actions">
        <button type="button" onClick={onBack}>ویرایش آگهی</button>
        <button type="button" onClick={onPublish}>ثبت آگهی</button>
      </div> : <div className="sp-actions">
        {contact && <div className="sp-contact" role="status">
          <span>شمارهٔ نمونهٔ فروشنده</span><b dir="ltr">۰۹۱۲ ••• ••••</b>
        </div>}
        <div className="sp-detail-actions">
          <button type="button" aria-expanded={contact} onClick={() => setContact(!contact)}>
            <Phone size={19} />{contact ? "بستن" : "اطلاعات تماس"}
          </button>
          <button type="button" onClick={() => openChat()}><ChatCircleDots size={20} />چت</button>
        </div>
      </div>}
    </>
  );
}

function Home({ featured, onBrowse, onOpen, city, changeCity, homeRef }) {
  return (
    <>
      <div className="sp-top sp-home-top">
        <strong>شیپور</strong>
        <CityPicker city={city} onChange={changeCity} />
      </div>
      <div ref={homeRef} className="sp-scroll sp-home">
        <button type="button" className="sp-search" onClick={() => onBrowse(true)}>
          <MagnifyingGlass size={20} />جست‌وجو در آگهی‌ها
        </button>
        <button type="button" className="sp-feature" onClick={() => onBrowse(false)}>
          <div>
            <span>خرید و فروش</span>
            <strong>خودرو</strong>
            <span>همهٔ آگهی‌ها <CaretLeft size={14} weight="bold" /></span>
          </div>
          <img className="sp-feature-car" src={peugeot} alt="" draggable={false} />
        </button>
        <div className="sp-section">
          <h3>تازه‌ترین آگهی‌ها</h3>
          <button type="button" onClick={() => onBrowse(false)}>مشاهدهٔ همه <CaretLeft size={13} /></button>
        </div>
        {featured.map((car, index) => <ListingCard key={car.id} car={car} index={index} showTags onOpen={() => onOpen(car)} />)}
      </div>
    </>
  );
}

const destinations = [
  ["ads", "آگهی‌ها", House],
  ["saved", "ذخیره‌ها", BookmarkSimple],
  ["post", "ثبت آگهی", Plus],
  ["messages", "پیام‌ها", ChatCircleDots],
  ["account", "حساب من", User],
];

function BottomNav({ active, navigate }) {
  return (
    <nav className="sp-nav" aria-label="صفحه‌های شیپور">
      {destinations.map(([id, label, Icon]) => (
        <button key={id} type="button" className={id === "post" ? "sp-primary-tab" : undefined}
          aria-current={active === id ? "page" : undefined} onClick={() => navigate?.(id)}>
          <span><Icon size={id === "post" ? 27 : 24} weight={id === "post" ? "bold" : active === id ? "fill" : "regular"} /></span>
          {label}
        </button>
      ))}
    </nav>
  );
}

function Saved({ cars, onOpen, onBrowse }) {
  return (
    <div className="sp-scroll sp-tab">
      <h3>ذخیره‌ها</h3>
      {cars.map((car, index) => <ListingCard key={car.id} car={car} index={index} showTags onOpen={() => onOpen(car)} />)}
      {!cars.length && <div className="sp-empty">
        <BookmarkSimple size={34} />
        <p>هنوز آگهی ذخیره نکرده‌اید.</p>
        <button type="button" onClick={onBrowse}>دیدن آگهی‌ها</button>
      </div>}
    </div>
  );
}

function PhotoStrip({ car, draft, update }) {
  const input = useRef(null);
  const rail = useRef(null);
  const [error, setError] = useState("");
  const { photos, cover } = draft;

  function add(event) {
    const files = Array.from(event.target.files);
    event.target.value = "";
    if (!files.length) return;
    const valid = files.filter(file => /^image\/(jpeg|png|webp)$/.test(file.type) && file.size <= 10 * 1024 * 1024);
    const added = valid.slice(0, photoLimit - photos.length).map(file => ({
      id: crypto.randomUUID(), file,
    }));
    setError(valid.length < files.length ? "عکس JPG، PNG یا WebP تا ۱۰ مگابایت انتخاب کنید."
      : added.length < valid.length ? "حداکثر ۶ عکس می‌توانید اضافه کنید." : "");
    if (added.length) {
      update({ photos: [...added, ...photos], cover: added[0].id });
      rail.current.scrollLeft = 0;
    }
  }

  function remove(id) {
    const remaining = photos.filter(photo => photo.id !== id);
    update({ photos: remaining, cover: cover === id ? remaining[0]?.id : cover });
    setError("");
  }

  return (
    <div className="sp-media">
      <div className="sp-media-heading">
        <strong>عکس‌های خودرو</strong>
        <span>{faNumber.format(photos.length)} از {faNumber.format(photoLimit)}</span>
      </div>
      <div className="sp-photos" ref={rail} role="group" aria-label="انتخاب عکس اصلی">
        <input ref={input} hidden type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={add} />
        {photos.length < photoLimit && <button className="sp-add-photo" type="button" onClick={() => input.current.click()}>
          <CameraPlus size={25} />افزودن عکس
        </button>}
        {photos.map((photo, i) => (
          <div className="sp-photo-item" key={photo.id}>
            <button type="button" aria-pressed={cover === photo.id} aria-label={`انتخاب عکس ${faNumber.format(i+1)} به‌عنوان عکس اصلی`}
              onClick={() => update({ cover: photo.id })}>
              <CarPhoto car={{ ...car, photo }} className="sp-thumb" />
              {cover === photo.id && <span>عکس اصلی</span>}
            </button>
            <button type="button" aria-label={`حذف عکس ${faNumber.format(i+1)}`} onClick={() => remove(photo.id)}>
              <X size={13} weight="bold" />
            </button>
          </div>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

function SelectCell({ label, value, options, onChange }) {
  return (
    <label className="sp-select-cell">
      <span>{label}</span>
      <select value={value} onChange={event => onChange(event.target.value)}>
        {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      <CaretLeft size={17} />
    </label>
  );
}

function PostAd({ draft, setDraft, preview, onPreview, firstTest, onBack, comparison }) {
  const [empty, setEmpty] = useState(false);
  const [emptyMileage, setEmptyMileage] = useState(false);
  const price = empty ? 0 : preview.price;
  const suggestedPrice = preview.estimate;
  const tag = !emptyMileage && price ? preview.tag : null;
  const update = changes => setDraft({ ...draft, ...changes });

  function choose(value) {
    setEmpty(value === 0);
    if (value !== 0) update({ customPrice: value });
  }

  return (
    <>
      <div className="sp-top sp-post-header">
        <Back label="بازگشت به آگهی‌ها" onClick={onBack} />
        <h3>ثبت آگهی خودرو</h3>
        <span><MapPin size={16} />{preview.city}</span>
      </div>
      <div className="sp-scroll sp-post" data-first={firstTest} data-comparison={comparison}>
        <PhotoStrip draft={draft} car={preview} update={update} />
        <div className="sp-post-order">
          <div className="sp-car-details">
            <SelectCell label="برند و مدل" value={draft.vehicle} options={vehicles.map((v, i) => [i, v.title])}
              onChange={value => update({ vehicle: Number(value) })} />
            <div className="sp-pair">
              <SelectCell label="سال تولید" value={draft.year} options={years.map(year => [year, faYear.format(year)])}
                onChange={year => update({ year })} />
              <label className="sp-mileage">
                <span>کارکرد (کیلومتر)</span>
                <input inputMode="numeric" placeholder="کیلومتر" value={emptyMileage ? "" : faNumber.format(draft.mileage)}
                  onChange={event => {
                    const value = normalize(event.target.value).replace(/[^0-9]/g, "").slice(0, 6);
                    setEmptyMileage(!value);
                    if (value) update({ mileage: Number(value) });
                  }} />
              </label>
            </div>
            <SelectCell label="وضعیت بدنه" value={draft.condition} options={conditions.map((name, i) => [i, name])}
              onChange={value => update({ condition: Number(value) })} />
          </div>
          <label className="sp-asking">
            <span>قیمت آگهی</span>
            <input aria-label="قیمت (تومان)" inputMode="numeric"
              value={price && !(emptyMileage && !firstTest && draft.customPrice === null) ? faNumber.format(price) : ""}
              placeholder="قیمت را وارد کنید" onChange={event => {
                const digits = normalize(event.target.value).replace(/[^0-9]/g, "").slice(0, 12);
                choose(Number(digits));
              }} />
            <small>تومان</small>
          </label>
        </div>
        <div className="sp-feedback-slot" aria-hidden={firstTest}>
          {!firstTest && <div className="sp-price-info">
            <div className="sp-suggestion">
              {emptyMileage ? <span>برای برآورد قیمت، کارکرد را وارد کنید.</span> :
                <button type="button" onClick={() => choose(null)}>
                  پیشنهاد شیپور · {faNumber.format(suggestedPrice / 1e6)} میلیون تومان
                </button>}
              <div role="status">{tag && <Tag tag={tag} show />}</div>
            </div>
            {!comparison && !emptyMileage && <div className="sp-price-steps" role="group" aria-label="تغییر قیمت">
              {[1, 17 / 15, 19 / 15].map(ratio => {
                const millions = Math.round(suggestedPrice * ratio / 1e6);
                return <button type="button" key={ratio} aria-pressed={price === millions * 1e6}
                  onClick={() => choose(ratio === 1 ? null : millions * 1e6)}>{faNumber.format(millions)} میلیون</button>;
              })}
            </div>}
            {!emptyMileage && (comparison || tag !== TAGS.fair) && <p className="sp-guidance">
              {tag === TAGS.fair ? "بر اساس مدل، سال، کارکرد و وضعیت بدنه"
                : tag ? <>برچسب آگهی برای خریدار «{tag.text}» است.</>
                : "برای دیدن برچسب، قیمت را وارد کنید."}
            </p>}
          </div>}
        </div>
        <label className="sp-draft-field">توضیحات
          <textarea rows={2} value={draft.description} onChange={event => update({ description: event.target.value })} />
        </label>
      </div>
      <div className="sp-actions sp-post-action">
        <button className="sp-cta" type="button" disabled={!price || emptyMileage} onClick={onPreview}>{firstTest ? "ثبت آگهی" : "پیش‌نمایش آگهی"}</button>
      </div>
    </>
  );
}

function MyListing({ car, onEdit, onOpen, onBack }) {
  return (
    <>
      <div className="sp-top"><Back label="بازگشت به حساب من" onClick={onBack} /><strong>آگهی‌های من</strong></div>
      <div className="sp-scroll sp-manage">
        <ListingGallery key={car.cover} car={car} />
        <p className="sp-live"><CheckCircle size={18} weight="fill" /> منتشر شده</p>
        <h3>{car.title} مدل {car.year}</h3>
        <p className="sp-meta">{car.city}{car.district && `، ${car.district}`} · {car.age ?? "لحظاتی پیش"}</p>
        <Amount price={car.price} />
        <p className="sp-description">{car.description}</p>
        <button type="button" className="sp-cta" onClick={onOpen}>مشاهدهٔ آگهی</button>
        <button type="button" className="sp-edit" onClick={onEdit}>ویرایش آگهی</button>
      </div>
    </>
  );
}

const conversations = [
  { name: "سارا", time: "۱۰:۲۵", messages: ["سلام، خودرو هنوز موجوده؟", "سلام، بله. برای بازدید چه ساعتی می‌تونید بیاید؟"] },
  { name: "امیر", time: "دیروز", messages: ["امکان کارشناسی هست؟", "بله، مشکلی نیست."] },
];

function Messages({ cars, threads, setThreads, chats, onOpen }) {
  const [thread, setThread] = useState(null);
  const [text, setText] = useState("");
  const chat = useRef(null);
  useLayoutEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [thread, threads]);
  if (thread === null) return (
    <div className="sp-scroll sp-tab">
      <h3>پیام‌ها</h3>
      {cars.filter(car => chats[car.id]).map(car => (
        <button key={car.id} type="button" className="sp-thread" onClick={() => onOpen(car)}>
          <CarPhoto car={car} className="sp-photo" />
          <span><strong>{car.title}</strong><span className="sp-meta">{chats[car.id].at(-1)}</span></span>
          <small>الان</small>
        </button>
      ))}
      {conversations.map(({ name, time }, index) => (
        <button key={name} type="button" className="sp-thread" onClick={() => setThread(index)}>
          <CarPhoto car={cars[index]} className="sp-photo" />
          <span>
            <strong>{name} · {cars[index].title}</strong>
            <span className="sp-meta">{threads[index].at(-1)}</span>
          </span>
          <small>{threads[index].length > 2 ? "الان" : time}</small>
        </button>
      ))}
    </div>
  );
  return (
    <>
      <div className="sp-top">
        <Back label="بازگشت به پیام‌ها" onClick={() => { setText(""); setThread(null); }} />
        <strong>{conversations[thread].name} · {cars[thread].title}</strong>
      </div>
      <div className="sp-scroll sp-chat" ref={chat}>
        {threads[thread].map((message, i) => <p key={i} data-mine={i !== 1}>{message}</p>)}
      </div>
      <form className="sp-composer" onSubmit={event => {
        event.preventDefault();
        if (!text.trim()) return;
        setThreads(threads.map((messages, i) => i === thread ? [...messages, text.trim()] : messages));
        setText("");
      }}>
        <input placeholder="پیام شما" aria-label="پیام شما" value={text} onChange={event => setText(event.target.value)} />
        <button type="submit" disabled={!text.trim()} aria-label="ارسال"><ArrowUp weight="bold" size={20} /></button>
      </form>
    </>
  );
}

function Account({ navigate, savedCount, city, changeCity, preview, posted }) {
  return (
    <div className="sp-scroll sp-tab">
      <h3>حساب من</h3>
      <div className="sp-profile">
        <User size={28} weight="fill" />
        <div><strong>کاربر شیپور</strong><p dir="ltr" className="sp-meta">۰۹۱۲ ••• ••••</p></div>
      </div>
      <div className="sp-account-row"><span>شهر من</span><CityPicker city={city} onChange={changeCity} /></div>
      <button className="sp-account-row" type="button" onClick={() => navigate("saved")}>
        <BookmarkSimple size={21} /><span>ذخیره‌ها</span>{faNumber.format(savedCount)}<CaretLeft size={16} />
      </button>
      <button className="sp-account-row" type="button" onClick={() => navigate("messages")}>
        <ChatCircleDots size={21} /><span>پیام‌ها</span><CaretLeft size={16} />
      </button>
      {posted && <button className="sp-account-row" type="button" onClick={() => navigate("manage")}>
        <House size={21} /><span>آگهی‌های من</span><CaretLeft size={16} />
      </button>}
      <h4>پیش‌نویس من</h4>
      <button type="button" className="sp-draft-car" onClick={() => navigate("post")}>
        <CarPhoto car={preview} className="sp-photo" />
        <div><strong>{preview.title} مدل {preview.year}</strong><p className="sp-meta">ادامهٔ ثبت آگهی</p></div>
        <CaretLeft size={16} className="mr-auto" />
      </button>
    </div>
  );
}

export function SheypoorFeed({
  tags = [], showTags = true, initialPage = "list", firstTest = false,
  listing, onChangeListing, comparison,
}) {
  const [localPage, setLocalPage] = useState(initialPage);
  const page = comparison?.page ?? localPage;
  const setPage = comparison?.setPage ?? setLocalPage;
  const [city, setCity] = useState(cities[0]);
  const [selected, setSelected] = useState(0);
  const [filter, setFilter] = useState(categories[0]);
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState([]);
  const [origin, setOrigin] = useState("list");
  const [chats, setChats] = useState({});
  const [threads, setThreads] = useState(() => conversations.map(item => item.messages));
  const [localDraft, setLocalDraft] = useState(() => createListingDraft());
  const [published, setPublished] = useState(false);
  const draft = listing ?? localDraft;
  const setDraft = onChangeListing ?? setLocalDraft;
  const adsPage = useRef(initialPage === "home" ? "home" : "list");
  const search = useRef(null);
  const list = useRef(null);
  const scrollTop = useRef(0);
  const home = useRef(null);
  const homeScroll = useRef(0);
  const focusSearch = useRef(false);
  const reduce = useReducedMotion();
  const estimate = demoEstimate(draft);
  const price = draft.customPrice ?? (firstTest ? 250_000_000 : estimate);
  const preview = {
    ...draft, ...vehicles[draft.vehicle], id: "seller", index: 0,
    price, estimate, year: faYear.format(draft.year),
    photo: draft.photos.find(photo => photo.id === draft.cover),
    city: listing || city === cities[2] ? cities[0] : city,
    tag: priceTag(price, firstTest, estimate),
  };
  const posted = Boolean((listing && !comparison) || published);
  const cars = LISTINGS.map((car, index) => ({
    ...car, index: index + Number(posted),
    tag: tags.length ? TAGS[tags[index % tags.length]] : null,
  }));
  if (posted) cars.unshift(preview);
  const current = cars[selected];
  const local = cars.filter(car => city === cities[2] || car.city === city);
  const matches = local.filter(car => filter.matches(car) && normalize(car.title + car.year).includes(normalize(query)));

  useLayoutEffect(() => {
    if (home.current) home.current.scrollTop = homeScroll.current;
    if (page !== "list") return;
    if (list.current) list.current.scrollTop = scrollTop.current;
    if (focusSearch.current) search.current?.focus({ preventScroll: true });
    focusSearch.current = false;
  }, [page]);

  function navigate(next) {
    if (home.current) homeScroll.current = home.current.scrollTop;
    if (list.current) scrollTop.current = list.current.scrollTop;
    if (next === "list" || next === "home") adsPage.current = next;
    setPage(next === "ads" ? adsPage.current : next);
  }

  function publish() {
    setPublished(true);
    navigate("manage");
  }

  function open(car) {
    setOrigin(page);
    setSelected(car.index);
    navigate("detail");
  }

  function resetScroll() {
    scrollTop.current = 0;
    if (list.current) list.current.scrollTop = 0;
  }

  function changeCity(next) {
    resetScroll();
    setCity(next);
  }

  function browse(focus) {
    resetScroll();
    homeScroll.current = 0;
    adsPage.current = "list";
    setQuery("");
    setFilter(categories[0]);
    focusSearch.current = focus;
    setPage("list");
  }

  return (
    <Screen className="sheypoor-artwork flex h-full flex-col bg-[var(--sp-surface)]" ripple={false}>
      <StatusBar time="۹:۴۱" color="var(--sp-ink)" />
      <motion.div key={page} className="sp-view" initial={reduce || page === initialPage ? false : { opacity: .5, x: -9 }}
        animate={{ opacity: 1, x: 0 }} transition={{ duration: .22, ease: [.22, 1, .36, 1] }}>
        {page === "saved" ? (
          <Saved cars={cars.filter(car => saved.includes(car.id))} onOpen={open} onBrowse={() => browse(false)} />
        ) : page === "messages" ? (
          <Messages cars={cars} chats={chats} onOpen={open} threads={threads} setThreads={setThreads} />
        ) : page === "post" ? (
          <PostAd draft={draft} setDraft={setDraft} preview={preview} firstTest={firstTest}
            comparison={Boolean(comparison)} onBack={() => navigate("ads")}
            onPreview={firstTest ? publish : () => navigate("preview")} />
        ) : page === "manage" ? (
          <MyListing car={preview} onBack={() => navigate("account")} onEdit={() => navigate("post")} onOpen={() => open(preview)} />
        ) : page === "preview" ? (
          <ListingDetail car={preview} preview onPublish={publish} onBack={() => navigate("post")} />
        ) : page === "account" ? (
          <Account posted={posted} navigate={navigate} savedCount={saved.length} city={city} changeCity={changeCity} preview={preview} />
        ) : page === "detail" ? (
          <ListingDetail car={current} startChat={origin === "messages"} messages={chats[current.id]}
            onSend={message => setChats(previous => ({ ...previous, [current.id]: [...(previous[current.id] || []), message] }))}
            saved={saved.includes(current.id)}
            toggleSave={() => setSaved(items => items.includes(current.id) ? items.filter(t => t !== current.id) : [...items, current.id])}
            onBack={() => navigate(origin)} />
        ) : page === "home" ? (
          <Home featured={local} homeRef={home}
            onBrowse={browse} onOpen={open} city={city} changeCity={changeCity} />
        ) : (
          <>
            <ListingHeader search={search} query={query} city={city} filter={filter}
              onBack={() => navigate("home")} onCity={changeCity}
              onQuery={next => { resetScroll(); setQuery(next); }}
              onFilter={next => { resetScroll(); setFilter(next); }} />
            <div className="sp-scroll sp-results" ref={list}>
              {matches.map((car, index) => (
                <ListingCard key={car.id} car={car} index={index} showTags={showTags} onOpen={() => open(car)} />
              ))}
              {!matches.length && <div className="sp-empty">
                <p>آگهی با این مشخصات پیدا نشد.</p>
                <button type="button" onClick={() => browse(false)}>پاک کردن فیلترها و جست‌وجو</button>
              </div>}
            </div>
          </>
        )}
      </motion.div>
      {page !== "detail" && page !== "preview" && page !== "manage" && page !== "post" && (
        <BottomNav active={page === "home" || page === "list" ? "ads" : page} navigate={navigate} />
      )}
    </Screen>
  );
}
