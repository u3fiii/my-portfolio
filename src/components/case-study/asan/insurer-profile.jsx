import React, { useEffect, useRef, useState } from 'react';
import { Tabs } from 'radix-ui';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpLeft, ChevronDown, ChevronLeft, CreditCard, MapPin, Search, X } from 'lucide-react';
import { Button } from './ui/button';
import { InstallmentSchedule } from './installment-schedule';
import { formatCoverageAmount } from './coverage-amount-slider';
import { toman } from '../lib/purchase-format';
import { branchesByInsurer, claimsCenterCounts, searchBranches } from '../lib/branches.js';
import { RatingLink, Reviews } from './InsurerReviews.jsx';
import './insurer-profile.css';
import './InsurerProfile.css';

const profiles = {
  a: ['www.taavon-ins.ir', 'نخستین بیمه‌گر بخش تعاون ایران، فعال از ۱۳۹۲.'],
  b: ['www.si24.ir', 'سامان از ۱۳۸۳ در حوزهٔ بیمه‌های اموال، اشخاص و مسئولیت فعال است.'],
  c: ['razi24.ir', 'رازی در ۱۳۸۲ از بیمه مرکزی مجوز گرفت.'],
  d: ['www.iraninsurance.ir', 'نخستین شرکت بیمهٔ ایرانی، تأسیس آبان ۱۳۱۴.'],
  e: ['www.bimehasia.com', 'آسیا در ۱۳۳۸ تأسیس و در ۱۳۸۸ خصوصی شد.'],
  f: ['www.dana-insurance.com', 'دانا در ۱۳۵۳ تأسیس و در ۱۳۵۸ ملی شد.'],
  g: ['www.alborzinsurance.ir', 'البرز از تیر ۱۳۳۸ فعالیت می‌کند و بیمه‌های خودرو، باربری و مهندسی ارائه می‌دهد.'],
  h: ['www.insurancepasargad.com', 'گروه مالی پاسارگاد این شرکت را در ۱۳۸۵ تأسیس کرد.'],
  i: ['melat.ir', 'ملت از ۱۳۸۲ فعال است و بیمهٔ اتکایی هم ارائه می‌دهد.'],
  j: ['mic.co.ir', 'از ۱۳۷۳ با نام «بیمه صادرات و سرمایه‌گذاری» و از ۱۳۸۶ با نام «معلم» فعالیت می‌کند.'],
};
const maxCount = Math.max(...Object.values(branchesByInsurer).flat().map(row => row.count));

const number = new Intl.NumberFormat('fa-IR');
const sections = [
  ['payment', 'پرداخت'],
  ['reviews', 'نظرات'],
  ['branches', 'شعب خسارت'],
];

function SourceLink({ href, children }) {
  return <a className="insurer-source" href={href} target="_blank" rel="noreferrer">{children}<ArrowUpLeft size={16} aria-hidden="true" /></a>;
}

function BranchDirectory({ offer, query, setQuery }) {
  const inputRef = useRef(null);
  const [entering, setEntering] = useState(!query);
  const matches = searchBranches(branchesByInsurer[offer.id], query);
  const city = matches[0];
  function clearSearch() {
    setQuery('');
    inputRef.current?.focus();
  }
  return <>
    <div className="insurer-subhead"><h2>مراکز پرداخت خسارت</h2>
      <span role="status" aria-atomic="true">{number.format(matches.length)} شهر
        {city && query.trim() && <span className="sr-only">، {city.city}، {number.format(city.count)} شعبه</span>}
      </span>
    </div>
    <div className="insurer-search"><Search size={18} aria-hidden="true" />
      <input ref={inputRef} aria-label="جستجوی شهر یا استان" placeholder="نام شهر یا استان" autoComplete="off"
        enterKeyHint="search" value={query} onInput={() => setEntering(false)} onChange={event => setQuery(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Escape') clearSearch();
          if (event.key === 'Enter') event.currentTarget.blur();
        }} />
      {query && <button onClick={clearSearch} aria-label="پاک کردن جستجو"><X size={16} /></button>}
    </div>
    {city && <ul className="branch-cities" data-enter={entering} aria-label="شعب پرداخت خسارت">
      {matches.map(item => <li key={item.province + item.city}>
        <div><strong>{item.city}</strong><span>استان {item.province}</span></div>
        <span className="branch-meter" aria-hidden><i style={{width: item.count / maxCount * 100 + '%'}}/></span>
        <span className="branch-count">{number.format(item.count)} شعبه</span>
      </li>)}
    </ul>}
    {!matches.length && <div className="insurer-empty"><MapPin size={24} /><p>شهر یا استانی با این نام در فهرست پیدا نشد.</p><button onClick={clearSearch}>نمایش همهٔ شهرها</button></div>}
    {offer.id === 'a' && <SourceLink href={offer.extraUrl}>فهرست مراکز خدمات {offer.name}</SourceLink>}
  </>;
}

export function InsurerDetails({ initialTab = 'payment', offer, choose }) {
  const [tab, setTab] = useState(initialTab);
  const [query, setQuery] = useState('');
  const titleRef = useRef(null);
  const [site, intro] = profiles[offer.id];
  const still = useReducedMotion();
  useEffect(() => { titleRef.current?.focus({ preventScroll: true }); }, []);
  function openTab(value) {
    // When switching from a long list, keep the beginning of the next panel visible.
    if (value !== tab && window.scrollY > 0) window.scrollTo(0, 0);
    setTab(value);
  }
  return <Tabs.Root value={tab} onValueChange={openTab} dir="rtl" asChild>
    <main className="insurer-profile">
      <header className="insurer-overview">
        <div className="insurer-nameplate">
          <img src={'/assets/insurers/' + offer.logo} alt="" />
          <div>
            <h1 ref={titleRef} tabIndex={-1}>{offer.name}</h1>
            <RatingLink offer={offer} onClick={() => openTab('reviews')} />
          </div>
          <SourceLink href={'https://' + site + '/'}>سایت رسمی</SourceLink>
        </div>
        <p>{intro}</p>
        <div className="profile-facts">
          <details>
            <summary><span>سقف تعهد مالی<ChevronDown size={13} aria-hidden /></span>
              <strong>{formatCoverageAmount(offer.limit / 1e6)}</strong>
            </summary>
            <p>این مبلغ سقف جبران خسارت مالی به اموال دیگران است و هزینهٔ تعمیر خودروی رانندهٔ مقصر را پوشش نمی‌دهد.</p>
          </details>
          <button type="button" onClick={() => openTab('branches')}>
            <span>مراکز پرداخت خسارت<ChevronLeft size={13} aria-hidden /></span>
            <strong>{number.format(claimsCenterCounts[offer.id])} مرکز</strong>
          </button>
        </div>
      </header>
      <Tabs.List className="insurer-navigation" aria-label="اطلاعات بیمه‌گر">
        {sections.map(([id, name]) => <Tabs.Trigger key={id} value={id}>
          {id === tab && <motion.span aria-hidden="true" className="profile-underline" layoutId={'insurer-tab-' + offer.id}
            transition={still ? { duration: 0 } : { type: 'spring', stiffness: 440, damping: 39 }} />}
          <span>{name}</span>
        </Tabs.Trigger>)}
      </Tabs.List>
      <Tabs.Content value="reviews" className="insurer-content"><Reviews offer={offer}/></Tabs.Content>
      <Tabs.Content value="payment" className="insurer-content">
        {!offer.installments && <div className="insurer-subhead"><h2>شرایط پرداخت</h2><span>نقدی</span></div>}
        {offer.installments ? <InstallmentSchedule total={offer.price} /> :
          <div className="insurer-payment-now">
            <span className="insurer-payment-icon"><CreditCard size={22} /></span>
            <div><small>پرداخت یک‌جا</small><strong>{toman(offer.price)}</strong></div>
          </div>}
      </Tabs.Content>
      <Tabs.Content value="branches" className="insurer-content"><BranchDirectory {...{ offer, query, setQuery }} /></Tabs.Content>
      <footer className="profile-purchase"><div><small>حق بیمه کل</small><strong>{toman(offer.price)}</strong></div>
        <Button className="primary" onClick={() => choose(offer)}>انتخاب و خرید<ChevronLeft size={16} /></Button>
      </footer>
    </main>
  </Tabs.Root>;
}
