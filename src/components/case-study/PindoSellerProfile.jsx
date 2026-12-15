import { useId, useState } from "react";
import { ArrowRight, Bag, CaretLeft, CheckCircle, Heart, MapPin, Moped, Package, PencilSimple, SignOut, Storefront, Wallet, XCircle } from "@phosphor-icons/react";
import { StatusBar } from "../mockups/PhoneFrame.jsx";
import PindoBottomNav from "./PindoBottomNav.jsx";
import portraits from "../../assets/illustrations/pindo-story-portraits.png";
import camera from "../../assets/pindo-products/retro-camera.png";
import cassette from "../../assets/pindo-products/retro-cassette.jpg";
import consoleImage from "../../assets/pindo-products/retro-console.jpg";
import radio from "../../assets/pindo-products/retro-radio.png";
import player from "../../assets/pindo-products/retro-player.png";
import tv from "../../assets/pindo-products/retro-tv.png";
import "./PindoSellerFlow.css";

export const orders = [
  { id: "۴۸۲۱۳", name: "دوربین چاپ فوری رترو", image: camera, buyer: "سارا ک.", amount: "۳٬۲۰۰٬۰۰۰", status: "preparing" },
  { id: "۴۸۱۹۲", name: "پخش‌کننده کاست رترو", image: cassette, buyer: "امیر ک.", amount: "۲٬۷۰۰٬۰۰۰", status: "preparing" },
  { id: "۴۸۰۶۴", name: "کنسول بازی دستی رترو", image: consoleImage, buyer: "نیما الف.", eventDate: "۲۲ مهر", status: "delivered" },
  { id: "۴۸۰۳۹", name: "رادیوی قابل حمل رترو", image: radio, buyer: "مهسا ر.", eventDate: "۲۰ مهر", status: "delivered" },
  { id: "۴۷۹۲۶", name: "پخش‌کننده موسیقی", image: player, buyer: "آوا م.", amount: "۲٬۷۰۰٬۰۰۰", eventDate: "۱۸ مهر", status: "settled" },
  { id: "۴۷۸۵۱", name: "تلویزیون رومیزی رترو", image: tv, buyer: "علی ن.", amount: "۴٬۱۵۰٬۰۰۰", eventDate: "۱۵ مهر", status: "settled" },
  { id: "۴۸۱۸۰", name: "کنسول بازی دستی رترو", image: consoleImage, buyer: "رویا م.", amount: "۲٬۴۵۰٬۰۰۰", status: "shipping" },
  { id: "۴۸۱۷۳", name: "رادیوی قابل حمل رترو", image: radio, buyer: "رضا ح.", amount: "۱٬۸۵۰٬۰۰۰", status: "shipping" },
  { id: "۴۸۱۶۶", name: "پخش‌کننده موسیقی", image: player, buyer: "نازنین ر.", amount: "۲٬۷۰۰٬۰۰۰", status: "shipping" },
  { id: "۴۸۱۵۹", name: "تلویزیون رومیزی رترو", image: tv, buyer: "مهدی ص.", amount: "۴٬۱۵۰٬۰۰۰", status: "shipping" },
  { id: "۴۸۱۵۲", name: "دوربین چاپ فوری رترو", image: camera, buyer: "یلدا س.", amount: "۳٬۲۰۰٬۰۰۰", status: "shipping" },
  { id: "۴۷۸۸۰", name: "رادیوی قابل حمل رترو", image: radio, buyer: "رویا م.", eventDate: "۱۷ مهر", status: "delivered" },
  { id: "۴۷۸۷۳", name: "پخش‌کننده موسیقی", image: player, buyer: "رضا ح.", eventDate: "۱۶ مهر", status: "delivered" },
  { id: "۴۷۸۶۶", name: "تلویزیون رومیزی رترو", image: tv, buyer: "نازنین ر.", eventDate: "۱۵ مهر", status: "delivered" },
  { id: "۴۷۸۵۹", name: "دوربین چاپ فوری رترو", image: camera, buyer: "مهدی ص.", eventDate: "۱۴ مهر", status: "delivered" },
  { id: "۴۷۸۵۲", name: "کنسول بازی دستی رترو", image: consoleImage, buyer: "یلدا س.", eventDate: "۱۳ مهر", status: "delivered" },
  { id: "۴۷۵۸۰", name: "پخش‌کننده موسیقی", image: player, buyer: "رویا م.", amount: "۲٬۷۰۰٬۰۰۰", eventDate: "۱۵ مهر", status: "settled" },
  { id: "۴۷۵۷۳", name: "تلویزیون رومیزی رترو", image: tv, buyer: "رضا ح.", amount: "۴٬۱۵۰٬۰۰۰", eventDate: "۱۴ مهر", status: "settled" },
  { id: "۴۷۵۶۶", name: "دوربین چاپ فوری رترو", image: camera, buyer: "نازنین ر.", amount: "۳٬۲۰۰٬۰۰۰", eventDate: "۱۳ مهر", status: "settled" },
  { id: "۴۷۵۵۹", name: "کنسول بازی دستی رترو", image: consoleImage, buyer: "مهدی ص.", amount: "۲٬۴۵۰٬۰۰۰", eventDate: "۱۲ مهر", status: "settled" },
  { id: "۴۷۵۵۲", name: "رادیوی قابل حمل رترو", image: radio, buyer: "یلدا س.", amount: "۱٬۸۵۰٬۰۰۰", eventDate: "۱۱ مهر", status: "settled" },
];

export function getSaleStatus(order, deliveryStatuses = {}) {
  return deliveryStatuses[order.id] ?? order.status;
}

const salesTabs = [
  { id: "current", label: "جاری", statuses: ["preparing", "shipping"] },
  { id: "delivered", label: "تحویل‌شده", statuses: ["delivered"] },
  { id: "settled", label: "تسویه‌شده", statuses: ["settled"] },
  { id: "canceled", label: "لغوشده", statuses: ["canceled"] },
];
const saleDetails = {
  canceled: { label: "لغو شده", icon: XCircle, caption: "مبلغ سفارش" },
  preparing: { label: "در انتظار ارسال", icon: Package, caption: "مبلغ سفارش" },
  shipping: { label: "در مسیر تحویل", icon: Moped, caption: "مبلغ سفارش" },
  delivered: { label: "تحویل به خریدار", icon: CheckCircle, caption: "تاریخ تحویل" },
  settled: { label: "واریز انجام شد", icon: Wallet, caption: "مبلغ واریزشده" },
};

function SellerSales({ deliveryStatuses, selected, onOrderSelect }) {
  const id = useId();
  const [activeTab, setActiveTab] = useState(0);
  const tab = salesTabs[activeTab];
  const visibleOrders = orders.filter((order) => tab.statuses.includes(getSaleStatus(order, deliveryStatuses)));

  function handleTabKey(event) {
    const destinations = {
      ArrowLeft: (activeTab + 1) % salesTabs.length,
      ArrowRight: (activeTab + salesTabs.length - 1) % salesTabs.length,
      Home: 0,
      End: salesTabs.length - 1,
    };
    const next = destinations[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    setActiveTab(next);
    event.currentTarget.children[next]?.focus();
  }

  function renderOrder(order) {
    const status = getSaleStatus(order, deliveryStatuses);
    const { label, icon: Icon, caption } = saleDetails[status];
    const orderIndex = orders.indexOf(order);
    const content = <>
      <span className="pindo-seller-sales__card-top">
        <OrderInfo order={order} />
        {onOrderSelect && <CaretLeft size={16} aria-hidden="true" />}
      </span>
      <span className="pindo-seller-sales__card-meta">
        <span className="pindo-seller-sales__status" data-status={status}>
          <Icon size={16} aria-hidden="true" />{label}
        </span>
        <span className="pindo-seller-sales__value">
          <small>{caption}</small>
          <strong>{order.amount ? `${order.amount} تومان` : order.eventDate}</strong>
          {status === "settled" && <small>{order.eventDate}</small>}
        </span>
      </span>
    </>;
    return onOrderSelect ? (
      <button key={order.id} type="button" className="pindo-seller-sales__card"
        aria-pressed={selected === orderIndex} onClick={() => onOrderSelect(orderIndex)}>{content}</button>
    ) : <article key={order.id} className="pindo-seller-sales__card">{content}</article>;
  }

  return <>
    <div className="pindo-seller-sales__tabs" role="tablist" style={{ "--active-sales-tab": activeTab }} aria-label="وضعیت فروش‌ها" onKeyDown={handleTabKey}>
      {salesTabs.map(({ id: tabId, label }, index) => (
        <button key={tabId} id={`${id}-${tabId}`} type="button" role="tab"
          aria-controls={`${id}-panel`} aria-selected={index === activeTab}
          tabIndex={index === activeTab ? 0 : -1} onClick={() => setActiveTab(index)}>{label}</button>
      ))}
    </div>
    <div key={tab.id} className="pindo-seller-sales__list" id={`${id}-panel`} role="tabpanel"
      aria-labelledby={`${id}-${tab.id}`} tabIndex={0} data-pindo-stagger>
      {visibleOrders.length ? visibleOrders.map(renderOrder) : <p>سفارشی در این وضعیت نیست.</p>}
    </div>
  </>;
}

export function SellerScreen({ title, onBack, children, footer, profile = false, dispatch = false, headerEnd, previewBack = false, overlay, overlayOpen = false, stagger = profile, animationDelay = 0, backLabel = "بازگشت به پروفایل" }) {
  return (
    <div className="pindo-screen pindo-review-flow__screen pindo-seller-flow__screen" dir="rtl" lang="fa" style={{ "--pindo-screen-animation-delay": `${animationDelay}ms` }} data-profile={profile || undefined} data-dispatch={dispatch || undefined}>
      <StatusBar color="var(--pindo-ink)" />
      <header className="pindo-review-flow__header" inert={overlayOpen}>
        {(onBack || previewBack) && <button className="pindo-seller-flow__back" data-preview-back={previewBack || undefined} type="button" aria-label={previewBack ? "پیش‌نمایش دکمهٔ بازگشت" : backLabel} onClick={onBack}><ArrowRight size={20} /></button>}
        <strong>{title}</strong>
        {headerEnd}
      </header>
      <div className="pindo-review-flow__body" data-pindo-stagger={stagger || undefined} data-lenis-prevent inert={overlayOpen}>{children}</div>
      {footer && <div className="pindo-seller-flow__footer" inert={overlayOpen}>{footer}</div>}
      {overlay}
    </div>
  );
}

export function OrderInfo({ order }) {
  return (
    <span className="pindo-seller-flow__order">
      <img src={order.image} alt="" />
      <span><strong>{order.name}</strong><small>سفارش {order.id}</small></span>
    </span>
  );
}

const initialAccount = { name: "آرش نادری", phone: "۰۹۱۲ ۵۸۳ ۷۴۲۶" };
const accountItems = [
  { id: "listings", label: "آگهی‌های من", icon: Storefront },
  { id: "sales", label: "فروش‌های من", icon: Package },
  { id: "purchases", label: "سفارش‌های من", icon: Bag },
  { id: "favorites", label: "موردعلاقه‌ها", icon: Heart },
  { id: "addresses", label: "آدرس‌های من", icon: MapPin },
];

export default function PindoSellerProfile({ home, initialPage = "profile", deliveryStatuses, selected, onOrderSelect }) {
  const [detail, setDetail] = useState(null);
  const [account, setAccount] = useState(initialAccount);
  const [signedIn, setSignedIn] = useState(true);
  const [sellerPage, setSellerPage] = useState(initialPage);

  const pendingCount = orders.filter((order) => getSaleStatus(order, deliveryStatuses) === "preparing").length;
  const returnToProfile = () => setDetail(null);
  const title = accountItems.find(({ id }) => id === detail)?.label ??
    (detail === "edit" ? "ویرایش پروفایل" : detail === "logout" ? "خروج از حساب" : "پروفایل");

  return (
    <div className="pindo-seller-flow__main" dir="rtl" lang="fa">
      {sellerPage === "home" ? home : (
        <SellerScreen key={detail ?? "profile"} profile={!detail} title={title} onBack={detail ? returnToProfile : undefined}>
          {detail === "sales" && <SellerSales deliveryStatuses={deliveryStatuses} selected={selected} onOrderSelect={onOrderSelect} />}
          {detail === "listings" && orders.slice(0, 2).map((order) => (
            <div className="pindo-seller-flow__panel pindo-seller-flow__listing" key={order.id}>
              <img src={order.image} alt="" /><strong>{order.name}</strong>
            </div>
          ))}
          {detail === "purchases" && <div className="pindo-seller-flow__panel">
            <OrderInfo order={{ id: "۴۷۵۱۳", name: orders[0].name, image: camera }} />
            <small>تحویل داده شد</small>
          </div>}
          {detail === "favorites" && <p className="pindo-seller-flow__panel">هنوز آگهی‌ای ذخیره نکرده‌ای.</p>}
          {detail === "addresses" && <div className="pindo-seller-flow__panel">
            <h3><MapPin size={18} aria-hidden="true" /> خانه</h3>
            <p>تهران، خیابان پیروزی، کوچه نیلوفر، پلاک ۱۲</p>
          </div>}
          {detail === "edit" && <form className="pindo-seller-flow__panel pindo-seller-flow__edit-form" onSubmit={(event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            const name = fields.get("name").trim();
            const phone = fields.get("phone").trim();
            if (!name || !phone) return;
            setAccount({ name, phone });
            returnToProfile();
          }}>
            <label>نام و نام خانوادگی<input name="name" defaultValue={account.name} maxLength={40} required /></label>
            <label>شماره تلفن<input type="tel" name="phone" dir="ltr" defaultValue={account.phone} maxLength={18} required /></label>
            <button type="submit" className="pindo-review-flow__primary">ذخیره تغییرات</button>
          </form>}
          {detail === "logout" && <div className="pindo-seller-flow__panel">
            <h3>از حساب کاربری خارج می‌شوی؟</h3>
            <button type="button" className="pindo-seller-flow__logout" onClick={() => {
              setSignedIn(false);
              returnToProfile();
            }}><SignOut size={18} aria-hidden="true" /> خروج از حساب</button>
          </div>}
          {!detail && (signedIn ? <>
            <div className="pindo-seller-flow__profile">
              <span className="pindo-seller-flow__avatar" style={{ backgroundImage: `url(${portraits})` }} aria-hidden="true" />
              <div className="pindo-seller-flow__identity">
                <h2>{account.name}</h2>
                <small><bdi dir="ltr">{account.phone}</bdi></small>
              </div>
              <button type="button" className="pindo-seller-flow__edit" onClick={() => setDetail("edit")}>
                <PencilSimple size={15} aria-hidden="true" /> ویرایش
              </button>
            </div>
            <ul className="pindo-seller-flow__account-menu" aria-label="امکانات حساب" data-pindo-stagger>
              {accountItems.map(({ id, label, icon: Icon }) => (
                <li key={id}>
                  <button type="button" onClick={() => setDetail(id)}>
                    <span className="pindo-seller-flow__tile-icon"><Icon size={20} aria-hidden="true" /></span>
                    <strong>{label}</strong>
                    {id === "sales" && pendingCount > 0 && <span className="pindo-seller-flow__pending"
                      role="img" aria-label={`${pendingCount.toLocaleString("fa-IR")} سفارش در انتظار ارسال`} />}
                    <CaretLeft size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="pindo-seller-flow__logout" onClick={() => setDetail("logout")}>
              <SignOut size={18} aria-hidden="true" /> خروج از حساب
            </button>
          </> : <div className="pindo-seller-flow__panel">
            <p>از حساب کاربری خارج شدی.</p>
            <button type="button" className="pindo-review-flow__primary" onClick={() => setSignedIn(true)}>ورود به حساب</button>
          </div>)}
        </SellerScreen>
      )}
      {!detail && <PindoBottomNav defaultTab={initialPage} onTabChange={(tab) => {
        if (tab === "home" || tab === "profile") setSellerPage(tab);
      }} />}
    </div>
  );
}
