import React, { useId } from 'react';
import './Asa.css';

export default function Asa({ mood = 'idle' }) {
  const id = useId();
  return <svg viewBox="0 0 80 80" aria-hidden="true" className="asa" data-mood={mood}>
    <defs>
      <linearGradient id={id} x1=".35" y1="0" x2=".6" y2="1">
        <stop stopColor="#8fc7ff"/><stop offset=".35" stopColor="#568afe"/>
        <stop offset=".85" stopColor="#315ee5"/><stop offset="1" stopColor="#2347bb"/>
      </linearGradient>
      <linearGradient id={id+'-glass'} x2=".3" y2="1">
        <stop stopColor="#243765"/><stop offset="1" stopColor="#0d1738"/>
      </linearGradient>
    </defs>
    <g className="asa-head">
      <g className="asa-ears" fill={`url(#${id})`}>
        <rect x="1" y="36" width="11" height="19" rx="5.5"/>
        <rect x="68" y="36" width="11" height="19" rx="5.5"/>
      </g>
      <path d="M40 17C62 17 73 25 73 45Q73 69 40 69T7 45C7 25 18 17 40 17Z" fill={`url(#${id})`}/>
      <path d="M40 25C58 25 67 31 67 45S57 62 40 62 13 59 13 45 22 25 40 25Z" fill={`url(#${id}-glass)`}/>
      <g className="asa-look">
        <g className="asa-eyes" fill="#97fff0">
          <rect x="24" y="35" rx="4" width="8" height="15"/>
          <rect x="48" y="35" rx="4" width="8" height="15"/>
        </g>
        <path className="asa-happy" d="M23 44q5-10 10 0m14 0q5-10 10 0" fill="none" stroke="#97fff0" strokeWidth="4" strokeLinecap="round"/>
        <path className="asa-smile" d="M36 49q4 5 8 0" stroke="#cafef9" strokeWidth="2.7" strokeLinecap="round" fill="none"/>
        <ellipse className="asa-mouth" cx="40" cy="50" rx="3.5" ry="3" fill="#cafef9"/>
      </g>
      <path className="asa-star" d="M51 0q1 0 1.7 2.4 1 4.1 5.2 5.1 3.6 1.2 0 2.5-4.2 1-5.2 5-1.6 4.5-3.1 0-1.1-4-5.3-5-3.5-1.3 0-2.5 4.2-1 5.3-5.1Q50 0 51 0" fill="#28cdb3"/>
    </g>
  </svg>;
}
