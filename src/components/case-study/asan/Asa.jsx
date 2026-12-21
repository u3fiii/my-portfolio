import React, { useId } from 'react';
import './Asa.css';

export default function Asa({ mood = 'idle' }) {
  const id = useId();
  return <svg viewBox="0 0 80 80" aria-hidden="true" className="asa" data-mood={mood}>
    <defs>
      <linearGradient id={id} x2=".28" y2="1">
        <stop stopColor="#629aff"/><stop offset="1" stopColor="#315ee4"/>
      </linearGradient>
    </defs>
    <g className="asa-head">
      <g className="asa-aerial">
        <path d="M40 23Q39 14 48 10" fill="none" stroke="#4777ed" strokeWidth="3.5"/>
        <circle cx="49" cy="10" r="5" fill="#33ccb2"/>
      </g>
      <rect x="3" y="36" width="74" height="19" rx="8" fill="#76a5ff"/>
      <rect x="8" y="18" width="64" height="49" rx="22" fill={`url(#${id})`}/>
      <rect x="14" y="26" width="52" height="34" rx="16" fill="#101e46"/>
      <g className="asa-look">
        <g className="asa-eyes" fill="#aefff2">
          <rect x="25" y="35" rx="3.5" width="7" height="13"/>
          <rect x="48" y="35" rx="3.5" width="7" height="13"/>
        </g>
        <path className="asa-happy" d="M24 43q4-9 9 0m14 0q5-9 9 0" fill="none" stroke="#aefff2" strokeWidth="3.5" strokeLinecap="round"/>
        <path className="asa-smile" d="M36 48q4 5 8 0" stroke="#efffff" strokeWidth="2.6" strokeLinecap="round" fill="none"/>
        <ellipse className="asa-mouth" cx="40" cy="49" rx="3.4" ry="3" fill="#efffff"/>
      </g>
    </g>
  </svg>;
}
