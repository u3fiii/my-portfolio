import { useState } from "react";
import { MagnifyingGlass, Star, CaretDown, ChartLineUp, Receipt } from "@phosphor-icons/react";
import { markets, PriceRow, CoinTrend } from "./BitpinHome";
import "./BitpinMarkets.css";

const format = value => value.toLocaleString("fa-IR", {maximumFractionDigits:8});
const filters = ["همه", "پرسودها", "پرضررها", "دیده‌بان"];

export function MarketPage({stars, save, onTrade}) {
  const [query, search] = useState("");
  const [filter, setFilter] = useState(0);
  const clean = text => text.replace(/[\s‌]/g, "").toLowerCase();
  const results = markets.filter(coin => {
    if (!clean(coin.name + coin.symbol).includes(clean(query))) return false;
    return [true, coin.change > 0, coin.change < 0, stars.includes(coin.symbol)][filter];
  });
  return <main className="bp-exchange" data-lenis-prevent>
    <h1>بازارها</h1>
    <label className="bp-market-search">
      <MagnifyingGlass size={20}/>
      <input type="search" placeholder="نام یا نماد رمزارز" aria-label="جست‌وجوی بازار" value={query} onChange={event=>search(event.target.value)}/>
    </label>
    {!query && <section className="bp-popular">
      <strong>محبوب‌ترین‌ها</strong>
      <div>{[markets[2], markets[0], markets[1]].map(coin=>
        <button key={coin.symbol} onClick={()=>onTrade(coin)}>
          <img src={coin.logo} alt=""/>{coin.name}
          <bdi dir="ltr" data-up={coin.change>0}>{coin.change>0?"+":""}{format(coin.change)}٪</bdi>
        </button>)}</div>
    </section>}
    <div className="bp-filters">{filters.map((name,index)=>
      <button key={name} aria-pressed={filter===index} onClick={()=>setFilter(index)}>{name}</button>)}</div>
    <small>قیمت به تومان · تغییر ۲۴ ساعت · دادهٔ نمونه</small>
    {results.map(coin=>{
      const favorite = stars.includes(coin.symbol);
      return <div key={coin.symbol} className="bp-market-line">
        <button aria-pressed={favorite} aria-label={"دیده‌بان "+coin.name} onClick={()=>save(favorite?stars.filter(item=>item!==coin.symbol):[...stars,coin.symbol])}>
          <Star size={18} weight={favorite?"fill":"regular"}/>
        </button>
        <PriceRow coin={coin} open={onTrade}/>
      </div>;
    })}
    {!results.length && <p>بازاری پیدا نشد.</p>}
  </main>;
}

export function TradePage({coin, select}) {
  const [sell, setSell] = useState(false);
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState(String(coin.value));
  const [chart, showChart] = useState(false);
  const [order, setOrder] = useState(null);
  const balance = sell ? (coin.symbol==="BTC" ? .01775 : 0) : 2500000;
  const total = Number(price)*Number(quantity);
  const valid = total>0 && (sell?Number(quantity):total)<=balance;
  const side = sell?"فروش":"خرید";
  function changePair(symbol) {
    const next = markets.find(item=>item.symbol===symbol);
    select(next);
    setPrice(String(next.value));
    setQuantity("");
  }
  return <main className="bp-exchange bp-trade" data-lenis-prevent>
    <h1>معامله <small>اسپات · نمایشی</small></h1>
    <div className="bp-pair">
      <img src={coin.logo} alt=""/>
      <label dir="ltr">{coin.symbol} / IRT <CaretDown size={14}/>
        <select value={coin.symbol} aria-label="جفت ارز" onChange={event=>changePair(event.target.value)}>
          {markets.map(item=><option key={item.symbol} value={item.symbol}>{item.symbol} / IRT</option>)}
        </select>
      </label>
      <button aria-label="نمودار قیمت" aria-pressed={chart} onClick={()=>showChart(!chart)}><ChartLineUp size={21}/></button>
    </div>
    {chart && <CoinTrend coin={coin}/>}
    <div className="otc-tabs" data-sell={sell}>{["خرید","فروش"].map((name,index)=>
      <button key={name} aria-pressed={sell===Boolean(index)} onClick={()=>{setSell(Boolean(index));setQuantity("")}}>{name}</button>)}</div>
    <div className="bp-order-entry">
      <div className="bp-fields">
        <label>قیمت (تومان)<input dir="ltr" inputMode="numeric" value={price} onChange={event=>setPrice(event.target.value.replace(/\D/g,"").slice(0,12))}/></label>
        <label>مقدار ({coin.symbol})<input dir="ltr" inputMode="decimal" placeholder="۰" value={quantity} onChange={event=>{if(/^\d{0,9}(\.\d{0,8})?$/.test(event.target.value))setQuantity(event.target.value)}}/></label>
        <div className="bp-filters">{[25,50,75,100].map(percent=>
          <button key={percent} disabled={!Number(price)} onClick={()=>setQuantity(String(Math.floor(balance*percent*1e6/(sell?1:Number(price)))/1e8))}>{format(percent)}٪</button>)}</div>
        <small>کل سفارش</small><strong>{format(total)} تومان</strong>
      </div>
      <div className="bp-book">
        <small>قیمت · تومان</small>
        {[3,2,1,0,-1,-2,-3].map(step=><button key={step} data-step={Math.sign(step)} onClick={()=>setPrice(String(Math.round(coin.value*(1+step*.001))))}>{format(Math.round(coin.value*(1+step*.001)))}</button>)}
      </div>
    </div>
    <small>موجودی {format(balance)} {sell?coin.symbol:"تومان"}</small>
    {total>0 && !valid && <small role="alert">موجودی کافی نیست.</small>}
    <button className="bp-order-submit" disabled={!valid} onClick={()=>setOrder({side,quantity,symbol:coin.symbol,total})}>{side} {coin.name}</button>
    <section className="bp-orders">
      <strong>سفارش‌های باز</strong>
      {order ? <p>{order.side} {format(Number(order.quantity))} {order.symbol} · {format(order.total)} تومان <button onClick={()=>setOrder(null)}>لغو</button></p> :
        <small><Receipt size={22}/> هنوز سفارش بازی ندارید</small>}
    </section>
  </main>;
}
