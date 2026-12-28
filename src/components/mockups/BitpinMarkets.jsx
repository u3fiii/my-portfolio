import { useId, useState } from "react";
import { ArrowDown, ArrowUp, ArrowsDownUp, List, MagnifyingGlass, SquaresFour, Star, X } from "@phosphor-icons/react";
import { markets } from "./BitpinHome";
import "./BitpinMarkets.css";

const format = value => value.toLocaleString("fa-IR");
const filters = ["همه", "رشد", "افت", "دیده‌بان"];
const clean = text => text.replace(/[\s‌-]/g, "").replaceAll("ي","ی").replaceAll("ك","ک").toLowerCase();
const featured = [markets[0], markets[3]];

function Trend({coin, large=false}) {
  const id = useId();
  const values = [...coin.line].map(Number);
  const min = Math.min(...values);
  const range = Math.max(...values)-min || 1;
  const points = values.map((n,i)=>[4+i*10,44-(n-min)*36/range]);
  const path = points.reduce((d,[x,y],i)=>{
    if (!i) return "M"+x+" "+y;
    const prev = points[i-1][1];
    return d+" C"+(x-6)+" "+prev+" "+(x-4)+" "+y+" "+x+" "+y;
  },"");
  const [x,y] = points.at(-1);
  return <svg className="bm-line" viewBox="0 0 148 56" preserveAspectRatio="none" aria-hidden="true">
    {large && <>
      <defs><linearGradient id={id} x2="0" y2="1">
        <stop stopColor="currentColor" stopOpacity=".29"/>
        <stop offset="1" stopColor="currentColor" stopOpacity="0"/>
      </linearGradient></defs>
      <path d="M4 13H144M4 29H144M4 45H144" stroke="currentColor" opacity=".17" strokeDasharray="2 4"/>
      <path d={path+" V56H4Z"} fill={"url(#"+id+")"}/>
    </>}
    <path className="bm-trace" pathLength="1" d={path} fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={large?1.8:1.35} vectorEffect="non-scaling-stroke"/>
    {large && <><circle cx={x} cy={y} r="5" opacity=".2" fill="currentColor"/><circle cx={x} cy={y} r="2.6" fill="currentColor"/></>}
  </svg>;
}

function Change({coin}) {
  return <bdi className="bm-delta" dir="ltr">{coin.change>0?"+":"−"}{format(Math.abs(coin.change))}٪</bdi>;
}

export function MarketPage({stars, save, onTrade}) {
  const [query, search] = useState("");
  const [searching, setSearching] = useState(false);
  const [filter, setFilter] = useState(0);
  const [tiles, setTiles] = useState(false);
  const [sort,setSort] = useState(null);
  const results = markets.filter(coin => {
    if (!clean(coin.name + coin.symbol).includes(clean(query))) return false;
    return [true, coin.change > 0, coin.change < 0, stars.includes(coin.symbol)][filter];
  });
  if (sort) results.sort((a,b)=>sort.direction*(a[sort.key]-b[sort.key]));
  function sortButton(key,title) {
    const active = sort?.key===key;
    const Icon = active ? (sort.direction===1?ArrowUp:ArrowDown) : ArrowsDownUp;
    return <button aria-pressed={active} onClick={()=>setSort(active&&sort.direction===1?null:{key,direction:active?1:-1})}>
      {title}<Icon size={12}/>
    </button>;
  }
  function closeSearch() {
    search(""); setSearching(false);
  }
  return <main className="bp-exchange" data-lenis-prevent>
    <header>
      {searching ? <label>
        <MagnifyingGlass size={18}/>
        <input autoFocus type="text" placeholder="نام یا نماد رمزارز" aria-label="جست‌وجوی بازار" value={query}
          onKeyDown={e=>{if(e.key==="Escape")closeSearch()}} onChange={event=>search(event.target.value)}/>
      </label> : <><h1>بازارها</h1><small>دادهٔ نمونه</small></>}
      <button aria-label={searching?"بستن جست‌وجو":"جست‌وجوی بازار"} onClick={searching?closeSearch:()=>setSearching(true)}>
        {searching?<X size={18}/>:<MagnifyingGlass size={19}/>}
      </button>
      <button aria-label={tiles?"نمای فهرست":"نمای کارتی"} onClick={()=>setTiles(!tiles)}>
        {tiles?<List size={19}/>:<SquaresFour size={19}/>}
      </button>
    </header>
    {!searching && !tiles && <section className="bm-feature" aria-label="بازارهای منتخب">
      {featured.map(coin=><button key={coin.symbol} onClick={()=>onTrade(coin)} aria-label={"معامله "+coin.name}>
        <span><img src={coin.logo} alt=""/>{coin.symbol}<Change coin={coin}/></span>
        <strong>{format(coin.value)} <small>تومان</small></strong>
        <Trend coin={coin} large/>
      </button>)}
    </section>}
    <div className="bp-filters">{filters.map((name,index)=>
      <button key={name} aria-pressed={filter===index} onClick={()=>{
        setFilter(index);
        setSort(index===1||index===2?{key:"change",direction:index===1?-1:1}:null);
      }}>{index===3&&<Star weight={filter===3?"fill":"regular"} size={14}/>}{name}</button>)}</div>
    <div className="bm-sort">
      <span>رمزارز</span>{sortButton("value","قیمت (تومان)")}{sortButton("change","۲۴ ساعت")}
    </div>
    <div className="bm-results" data-tiles={tiles} key={filter+":"+tiles}>
      {results.map((coin,index)=>{
        const favorite = stars.includes(coin.symbol);
        return <div key={coin.symbol} className="bp-market-line" style={{"--bm-index":index}} data-up={coin.change>0}>
          <button aria-pressed={favorite} aria-label={"دیده‌بان "+coin.name} onClick={()=>save(favorite?stars.filter(item=>item!==coin.symbol):[...stars,coin.symbol])}>
            <Star size={16} weight={favorite?"fill":"regular"}/>
          </button>
          <button className="bm-quote" onClick={()=>onTrade(coin)}>
            <img src={coin.logo} alt=""/><span>{coin.name}<small>{coin.symbol}</small></span>
            <Trend coin={coin}/><bdi>{format(coin.value)}</bdi><Change coin={coin}/>
          </button>
        </div>;
      })}
      {!results.length && <section className="bm-empty">
        {filter===3&&!query?<><Star size={30}/>برای ساخت دیده‌بان، ستارهٔ کنار رمزارز را بزنید.</>:<>بازاری پیدا نشد.</>}
        <button onClick={()=>{closeSearch();setFilter(0);setSort(null)}}>همهٔ بازارها</button>
      </section>}
    </div>
  </main>;
}

export { TradePage, goldPair } from "./BitpinSpot";
