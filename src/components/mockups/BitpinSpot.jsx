import { useState } from "react";
import { ArrowClockwise, ArrowsLeftRight, CaretDown, ChartLineUp, ClockCounterClockwise, DotsThree, Info, Minus, Plus, Receipt, Sliders, X } from "@phosphor-icons/react";
import { markets, CoinTrend } from "./BitpinHome";
import "./BitpinSpot.css";

export const goldPair = {symbol:"PAXG", name:"پکس گلد", value:1047422443, change:-.22, line:"579643575432354"};
const pairs = [goldPair,...markets];
const fa = n => Number(n).toLocaleString("fa-IR",{maximumFractionDigits:8});
const decimal = n => n.toFixed(8).replace(/\.?0+$/, "");
const digits = s => s.replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]).replace(".","٫");
const floorQty = n => decimal(Math.floor(n*1e8 + 1e-7)/1e8);
const sides = ["خرید","فروش"];
const types = ["با تعیین قیمت","قیمت بازار"];
const volumes = [.08233,.01733,.0333,.034,.00761,.03458,.00335,.0213,.5965,.01555,.05603,.14846];
const depths = [82,3,7,9,13,31,4,8,66,74,89,98];

function Field({label,value,update,step,invalid,locked}) {
  const [focused,focus] = useState(false);
  function edit(raw) {
    const next = raw.replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)%16))
      .replace(/[,٬\s]/g,"").replace("٫",".").replace(/^\./,"0.").replace(/^0+(?=\d)/,"");
    if ((step===1 ? /^\d{0,12}$/ : /^\d{0,10}(\.\d{0,8})?$/).test(next)) update(next);
  }
  function bump(sign) {
    const n = Math.max(0,Number(value)+step*sign);
    edit(decimal(n));
  }
  return <div className="spot-field" data-invalid={invalid} data-locked={locked}>
    {step && <button aria-label={"افزایش "+label} disabled={locked} onClick={()=>bump(1)}><Plus/></button>}
    <label data-open={focused||!!value}>
      <span>{label}</span>
      <input aria-label={label} aria-invalid={invalid} readOnly={locked} dir="ltr" autoComplete="off"
        inputMode={step===1?"numeric":"decimal"} onFocus={()=>focus(true)} onBlur={()=>focus(false)}
        value={focused||!value?digits(value):fa(value)} onChange={e=>edit(e.target.value)}
        onKeyDown={e=>{if(step&&!locked&&["ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();bump(e.key==="ArrowUp"?1:-1)}}}/>
    </label>
    {step && <button aria-label={"کاهش "+label} disabled={locked||!Number(value)} onClick={()=>bump(-1)}><Minus/></button>}
  </div>;
}

function Book({coin,pick}) {
  const [mode,setMode]=useState(0);
  const [irt,swap]=useState(false);
  const rows = Array.from({length:12},(_,i)=>mode===1?-i-1:mode===2?12-i:i<6?6-i:5-i);
  return <div className="spot-book">
    <div><span>قیمت<br/>IRT</span><button aria-label="تغییر واحد مقدار" onClick={()=>swap(!irt)}>مقدار <ArrowsLeftRight size={12}/><br/>{irt?"IRT":coin.symbol}</button></div>
    {rows.map((n,i)=>{
      const rate=Math.round(coin.value*(1+n*.0005));
      return <button key={n} className="spot-depth" data-ask={n>0} style={{"--depth":depths[i]+"%"}} onClick={()=>pick(rate)}>
        <bdi>{fa(rate)}</bdi><bdi>{irt?fa(Math.round(volumes[i]*rate/1000))+"k":fa(volumes[i])}</bdi>
      </button>;
    })}
    <button className="spot-last" style={{gridRow:mode===1?2:mode===2?14:8}} onClick={()=>pick(coin.value)}>{fa(coin.value)}</button>
    <div className="spot-ratio"><span>۴۸٫۲٪</span><i/><span>۵۱٫۸٪</span></div>
    <div className="spot-view" dir="ltr">{["همه سفارش‌ها","فقط خرید","فقط فروش"].map((item,i)=>
      <button key={item} aria-label={item} aria-pressed={i===mode} onClick={()=>setMode(i)}><i/><i/></button>)}</div>
  </div>;
}

export function TradePage({coin,select,orders,setOrders,onDeposit}) {
  const [margin,setMargin]=useState(false);
  const [side,setSide]=useState(0);
  const [market,setMarket]=useState(0);
  const [price,setPrice]=useState(String(coin.value));
  const [qty,setQty]=useState("");
  const [budget,setBudget]=useState(null);
  const [pct,setPct]=useState(null);
  const [panel,show]=useState("");
  const [tab,setTab]=useState(0);
  const [closed,setClosed]=useState(false);
  const [only,setOnly]=useState(false);
  const [refresh,tick]=useState(0);
  const {symbol,value}=coin;
  const rate=market?value:Number(price);
  const unit=side?symbol:"IRT";
  const history=orders.filter(o=>o.margin===margin);
  function available(asset) {
    const initial=asset==="IRT"?2500000:asset==="BTC" ? .01775 : asset==="PAXG" ? .002 : 0;
    return Math.max(0,history.reduce((amount,o)=>{
      if(o.cancelled)return amount;
      if(asset===(o.side?o.symbol:"IRT"))return amount-(o.side?o.qty:o.total);
      if(o.market&&asset===(o.side?"IRT":o.symbol))return amount+(o.side?o.total:o.qty);
      return amount;
    },initial));
  }
  const balance=available(unit);
  const total=Math.round(Number(qty)*rate);
  const sum=budget??(qty&&rate?String(total):"");
  const low=side?Number(qty)>balance+1e-12:Math.max(+sum,total)>balance;
  const error=!rate?"قیمت را وارد کنید":low?"موجودی کافی نیست":(qty||sum)&&!total?"مبلغ خیلی کم است":"";
  const visible=history.filter(o=>(tab!==0||!only||o.symbol===symbol)&&(tab===2?o.market:!!(o.market||o.cancelled)===closed));
  function amount(next,percent=null) {
    setQty(next);setBudget(null);setPct(percent);
  }
  function reset(next=coin) {
    select(next);setPrice(String(next.value));amount("");show("");
  }
  function submit() {
    setOrders([{id:Date.now(),side,margin,market,qty:Number(qty),total,symbol,rate},...orders]);
    setTab(0);setClosed(!!market);amount("");show("");
  }
  function tabs(names,index,change) {
    return names.map((name,i)=><button key={name} aria-pressed={index===i} onClick={()=>{if(index!==i)change(i)}}>{name}</button>);
  }
  return <main className="bp-trade" data-side={side} data-lenis-prevent onKeyDown={e=>{if(e.key==="Escape")show("")}}>
    <div inert={!!panel} className="spot-content">
    <div className="spot-tabs">{tabs(["اسپات","تعهدی"],+margin,i=>{setMargin(!!i);reset();setTab(0);setClosed(false)})}<small>{margin?"تعهدی · نمونه بدون اهرم":"نمایشی"}</small></div>
    <div className="spot-head">
      <button onClick={()=>show("انتخاب بازار")}>{coin.logo?<img src={coin.logo} alt=""/>:<i/>}<bdi dir="ltr">{symbol} / IRT</bdi><CaretDown size={14} weight="fill"/></button>
      <bdi dir="ltr" data-down={coin.change<0}>{coin.change>0?"+":""}{fa(coin.change)}٪</bdi>
      {[["نمودار قیمت",ChartLineUp],["نمودار شمعی",Sliders],["بیشتر",DotsThree]].map(([label,Icon])=><button key={label} aria-label={label} onClick={()=>show(label)}><Icon size={21}/></button>)}
    </div>
    <div className="spot-grid">
      <div className="spot-form">
        <div className="spot-side">{tabs(sides,side,i=>{setSide(i);amount("")})}</div>
        <div className="spot-type"><button aria-label="راهنمای سفارش" onClick={()=>show("راهنمای سفارش")}><Info size={16}/></button>
          <button onClick={()=>show("نوع سفارش")}>{types[market]}<CaretDown size={14}/></button></div>
        <Field label="قیمت (IRT)" step={1} value={String(market?value:price)} locked={!!market} invalid={!rate} update={v=>{setPrice(v);amount(qty)}}/>
        <Field label={"مقدار ("+symbol+")"} step={.00001} value={qty} invalid={!!side&&low} update={v=>amount(v)}/>
        <div className="spot-pct" dir="ltr">{[25,50,75,100].map(n=><button key={n} disabled={!rate||!balance} aria-pressed={pct===n}
          onClick={()=>amount(floorQty(balance*n/100/(side?1:rate)),n)}>{fa(n)}٪</button>)}</div>
        <Field label="کل (IRT)" value={sum} invalid={!side&&low} update={v=>{setBudget(v);setQty(v&&rate?floorQty(+v/rate):"");setPct(null)}}/>
        <div className="spot-funds"><div><span role="status" data-error={!!error}>{error||(budget&&+budget!==total?"کل نهایی "+fa(total):"موجودی")}</span><bdi dir="ltr">{fa(balance)} {unit}</bdi></div>
          <button aria-label="به‌روزرسانی موجودی" onClick={()=>tick(refresh+1)}><ArrowClockwise key={refresh} className={refresh?"spot-refresh":""} size={17}/></button>
          <button aria-label="افزایش موجودی" onClick={side?()=>show("واریز رمزارز"):onDeposit}><Plus size={17}/></button></div>
        <button className="spot-send" disabled={!low&&(!!error||!total)} onClick={low?(side?()=>show("واریز رمزارز"):onDeposit):()=>show("تأیید سفارش نمایشی")}>{low?"افزایش موجودی":sides[side]}</button>
      </div>
      <Book coin={coin} pick={r=>{setMarket(0);setPrice(String(r));amount(qty)}}/>
    </div>
    <div className="spot-tabs">{tabs(["سفارش","دارایی","معامله"],tab,setTab)}<button aria-label="تاریخچه سفارش‌ها" onClick={()=>{setTab(0);setClosed(true)}}><ClockCounterClockwise size={20}/></button></div>
    {tab===0&&<div className="spot-filter">{tabs(["سفارش‌های باز","سفارش‌های بسته"],+closed,i=>setClosed(!!i))}
      <label><input type="checkbox" checked={only} onChange={()=>setOnly(!only)}/>فقط بازار کنونی</label></div>}
    <div className="spot-list" key={tab+"-"+closed}>
      {tab===1?[symbol,"IRT"].map(asset=><div key={asset}>{asset}<bdi>{fa(available(asset))}</bdi></div>):visible.length?visible.map(o=>
        <div key={o.id}><span>{sides[o.side]} <bdi dir="ltr">{fa(o.qty)} {o.symbol}</bdi></span><bdi>{fa(o.total)} تومان</bdi>
          {o.market?<span>انجام شد</span>:o.cancelled?<span>لغو شد</span>:<button onClick={()=>setOrders(orders.map(a=>a.id===o.id?{...a,cancelled:true}:a))}>لغو</button>}</div>):
        <section><Receipt size={35} weight="duotone"/>{tab===2?"هنوز معامله‌ای انجام نشده":closed?"سفارش بسته‌ای ندارید":"سفارش بازی ندارید"}</section>}
    </div>
    </div>
    {panel&&<div className="spot-layer" onClick={()=>show("")}>
      <section role="dialog" aria-label={panel} onClick={e=>e.stopPropagation()}>
        <header>{panel}<button autoFocus aria-label="بستن" onClick={()=>show("")}><X size={18}/></button></header>
        {panel==="انتخاب بازار"&&pairs.map(c=><button key={c.symbol} aria-pressed={symbol===c.symbol} onClick={()=>reset(c)}>{c.name}<bdi dir="ltr">{c.symbol} / IRT</bdi></button>)}
        {panel==="نوع سفارش"&&types.map((t,i)=><button key={t} aria-pressed={market===i} onClick={()=>{setMarket(i);amount(qty);show("")}}>{t}</button>)}
        {panel==="راهنمای سفارش"&&<p>با تعیین قیمت، سفارش در فهرست باز می‌ماند و قابل لغو است. سفارش بازار با قیمت نمونه بلافاصله انجام می‌شود. هیچ معاملهٔ واقعی انجام نمی‌شود.</p>}
        {panel==="بیشتر"&&["راهنمای سفارش","انتخاب بازار","نمودار قیمت"].map(t=><button key={t} onClick={()=>show(t)}>{t}</button>)}
        {panel==="واریز رمزارز"&&<p>واریز واقعی {symbol} در نسخهٔ نمایشی در دسترس نیست.</p>}
        {panel==="نمودار قیمت"&&<CoinTrend coin={coin}/>}
        {panel==="نمودار شمعی"&&<svg viewBox="0 0 300 130">{[...coin.line].map((n,i)=>{
          const a=110-coin.line[Math.max(i-1,0)]*10,b=110-n*10;
          return <g key={i} transform={'translate('+(10+i*20)+' 0)'} style={{color:b>a?"var(--red)":"var(--green)"}}><path d={'M0 '+(Math.min(a,b)-7)+'V'+(Math.max(a,b)+7)} stroke="currentColor"/><rect x="-5" y={Math.min(a,b)} width="10" height={Math.abs(a-b)||2} fill="currentColor"/></g>;
        })}</svg>}
        {panel.startsWith("نمودار")&&<p><bdi dir="ltr">{symbol} / IRT</bdi> · {fa(value)} تومان · ۲۴ ساعت</p>}
        {panel==="تأیید سفارش نمایشی"&&<>
          <p>{sides[side]} <bdi dir="ltr">{fa(qty)} {symbol}</bdi> · {types[market]}</p>
          <p>قیمت هر واحد {fa(rate)} تومان</p><p>کل {fa(total)} تومان</p>
          <button className="spot-send" onClick={submit}>تأیید {sides[side]}</button></>}
      </section>
    </div>}
  </main>;
}
