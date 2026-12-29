import React, { useState } from 'react';
import { ArrowDownUp, ChevronLeft, Star } from 'lucide-react';

// Illustrative feedback only. The quote, profile and breakdown use the same records.
const criteria = ['حق بیمه', 'پرداخت خسارت', 'پوشش‌ها', 'پشتیبانی'];
const examples = [
  ['مریم', 'قبل از خرید، مبلغ هر قسط و تاریخش مشخص بود. برای تمدید راحت‌تر تصمیم گرفتم.', [5,4,4,5]],
  ['نوید', 'آدرس مرکز نزدیک محل کارم رو پیدا کردم، ولی برای ارزیابی خسارت دو بار مراجعه کردم.', [4,3,4,3]],
  ['سارا', 'برای انتخاب سقف تعهد سؤال داشتم. پشتیبانی با یک مثال ساده توضیح داد.', [4,4,5,5]],
  ['آرمان', 'مبلغ نهایی با چیزی که موقع مقایسه دیدم یکی بود. نسخهٔ بیمه‌نامه هم همون روز رسید.', [5,4,4,4]],
  ['نیلوفر', 'کاش قبل از مراجعه به شعبه، فهرست کامل مدارک رو می‌فرستادن.', [4,3,4,2]],
  ['علی', 'برای تمدید، تخفیف سال قبل روی مبلغ نهایی حساب شد. روند خرید کوتاه بود.', [5,4,5,4]],
  ['آوا', 'شعبه به خونه‌م نزدیک بود و همهٔ کارهای پرونده رو توی یک مراجعه انجام دادم.', [4,5,4,5]],
  ['امیر', 'قیمت خوب بود، فقط برای پیگیری پرونده مدتی پشت خط موندم.', [5,3,4,3]],
  ['شادی', 'موقع خرید نقدی تونستم مبلغ رو برای چند سقف پوشش مختلف بررسی کنم.', [4,4,5,4]],
  ['رضا', 'بعد از ارزیابی، مرحله‌های بعدی دریافت خسارت رو برام توضیح دادن.', [4,5,4,4]],
  ['مهسا', 'پیامک صدور دیر رسید و برای گرفتن نسخهٔ بیمه‌نامه با پشتیبانی تماس گرفتم.', [4,4,4,3]],
  ['پویا', 'برای ثبت خسارت، مدارک رو از قبل آماده کردم. کارشناس همون روز پرونده رو بررسی کرد.', [4,5,5,5]],
];
const samples = {
  a: [0,1,2,3,4,6], b: [3,8,2,10,7], c: [7,0,9,2,4,3,11], d: [6,4,9,8,1,2],
  e: [2,6,0,7,5,11,3,10], f: [1,2,5,4,9], g: [5,9,1,0,3,6,2], h: [4,3,6,2,0],
  i: [8,7,11,9,2,3], j: [11,5,10,1,0,2,7],
};
const average = values => values.reduce((total, value) => total + value, 0) / values.length;
const number = new Intl.NumberFormat('fa-IR');
const score = new Intl.NumberFormat('fa-IR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const summaries = Object.fromEntries(Object.entries(samples).map(([id, indices]) => {
  const rows = indices.map((index, i) => {
    const [name, text, values] = examples[index];
    return { name, text, values, rating: average(values), days: [1,3,6,10,15,20,23,29][i] };
  });
  const breakdown = criteria.map((_, i) => average(rows.map(row => row.values[i])));
  return [id, { rows, breakdown, rating: score.format(average(rows.map(row => row.rating))) }];
}));

export function RatingLink({ offer, onClick }) {
  const { rating, rows } = summaries[offer.id];
  const count = number.format(rows.length) + ' نظر';
  return <button type="button" className="rating-link" onClick={onClick}
    aria-label={offer.name + '، امتیاز ' + rating + ' از ۵، ' + count + ' نمونه'}>
    <Star size={14} fill="currentColor" aria-hidden/><b>{rating}</b>
    <span>{count}</span><ChevronLeft size={13} aria-hidden/>
  </button>;
}

export function Reviews({ offer }) {
  const [sort, setSort] = useState('new');
  const { rows, breakdown } = summaries[offer.id];
  const sorted = sort === 'new' ? rows : [...rows].sort((a,b) =>
    sort === 'high' ? b.rating - a.rating : a.rating - b.rating);
  return <div className="insurer-reviews">
    <div className="review-heading"><h2>امتیازها از ۵</h2><small>امتیازها و نظرات نمونه‌اند</small></div>
    <dl className="review-chart">
      {criteria.map((label, i) => <div key={label}>
        <dt>{label}</dt>
        <dd><span className="review-meter" aria-hidden><i style={{width: breakdown[i] * 20 + '%'}}/></span>
          <b>{score.format(breakdown[i])}</b></dd>
      </div>)}
    </dl>
    <div className="review-heading">
      <h2>نظرها ({number.format(rows.length)})</h2>
      <label className="review-sort"><ArrowDownUp size={14} aria-hidden/>
        <select value={sort} aria-label="ترتیب نظرها" onChange={event => setSort(event.target.value)}>
          <option value="new">جدیدترین</option>
          <option value="high">بالاترین امتیاز</option>
          <option value="low">پایین‌ترین امتیاز</option>
        </select>
      </label>
    </div>
    <ol className="review-list">
      {sorted.map(({ name, text, rating, days }) => <li key={name}>
        <div><strong>{name}</strong><small>{days === 1 ? 'دیروز' : number.format(days) + ' روز پیش'}</small>
          <b><Star size={13} fill="currentColor" aria-hidden/>{score.format(rating)}</b>
        </div>
        <p>{text}</p>
      </li>)}
    </ol>
  </div>;
}
