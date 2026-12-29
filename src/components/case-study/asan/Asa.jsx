import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './Asa.css';

const shell = 'M40 6C68 6 76 12 76 39S68 72 40 72 4 66 4 39 12 6 40 6Z';
const visor = 'M40 14C64 14 69 18 69 40S64 65 40 65 11 62 11 40 16 14 40 14Z';

// The hop ends early. Keep the smile, then relax the mouth just ahead of the eyes.
const smileMs = 2150;

// Keep matching cubic segments from the open eye to the smiling arc.
const happyEye = 'M-6.6 0 C-5-3.1-2.7-4.6 0-4.6 C2.7-4.6 5-3.1 6.6 0 C7.7 2.4 4.8 4 3.2 2 C1.4-.5-1.4-.5-3.2 2 C-4.8 4-7.7 2.4-6.6 0Z';
const openEye = 'M-5.2 0 C-5.2-6.9-4.9-7.2 0-7.2 C4.9-7.2 5.2-6.9 5.2 0 C5.2 5.1 5.1 7.2 2 7.2 C1 7.2-1 7.2-2 7.2 C-5.1 7.2-5.2 5.1-5.2 0Z';

export function AsaPortrait({ className, label, mood = 'idle' }) {
  const button = useRef(null);
  const [reaction, setReaction] = useState('');
  useEffect(() => {
    if (!reaction) return;
    const timer = setTimeout(() => setReaction(''), reaction === 'delighted' ? smileMs : 660);
    return () => clearTimeout(timer);
  }, [reaction]);

  useEffect(() => {
    const node = button.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame, pointer;
    function rest() {
      cancelAnimationFrame(frame);
      frame = null;
      pointer = null;
      node.removeAttribute('data-near');
      node.style.removeProperty('--asa-x');
      node.style.removeProperty('--asa-y');
      node.style.removeProperty('--asa-turn');
    }
    function follow() {
      frame = null;
      const rect = node.getBoundingClientRect();
      const radius = rect.height * 1.65;
      const x = pointer.clientX - rect.x - rect.width / 2;
      const y = pointer.clientY - rect.y - rect.height / 2;
      const distance = Math.hypot(x, y);
      if (distance >= radius || !radius) {
        if (node.hasAttribute('data-near')) rest();
        return;
      }
      // Ease into the tracking zone and soften the response near the face center.
      const weight = Math.min(1, (1 - distance / radius) * 2.6) / Math.max(distance, radius * .4);
      node.setAttribute('data-near', '');
      node.style.setProperty('--asa-x', (x * weight * 3.6).toFixed(2) + 'px');
      node.style.setProperty('--asa-y', (y * weight * 2.6).toFixed(2) + 'px');
      node.style.setProperty('--asa-turn', (x * weight * 2.7).toFixed(2) + 'deg');
    }
    function move(event) {
      if (event.pointerType !== 'mouse' || motion.matches) return;
      pointer = event;
      if (frame == null) frame = requestAnimationFrame(follow);
    }
    const controller = new AbortController();
    const options = { signal:controller.signal, passive:true };
    window.addEventListener('pointermove', move, options);
    window.addEventListener('blur', rest, options);
    window.addEventListener('scroll', rest, { ...options, capture:true });
    document.documentElement.addEventListener('pointerleave', rest, options);
    motion.addEventListener('change', rest, options);
    return () => { controller.abort(); rest(); };
  }, []);

  return <button type="button" ref={button} className={className} aria-label={label}
    onPointerEnter={event => {
      if (event.pointerType === 'mouse' && !reaction && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setReaction('surprised');
    }}
    onClick={() => setReaction('delighted')}>
    <Asa mood={mood} reaction={reaction}/>
  </button>;
}

export default function Asa({ mood = 'idle', reaction }) {
  const id = useId();
  const face = useRef(null);
  const smiling = reaction === 'delighted';
  const stillSmile = smiling && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useLayoutEffect(() => {
    if (smiling && !stillSmile) {
      face.current.querySelectorAll('animate').forEach(eye => eye.beginElement());
    }
  }, [smiling, stillSmile]);
  const paint = name => `url(#${id}-${name})`;
  return <svg viewBox="0 0 80 80" aria-hidden="true" className="asa" ref={face} style={reaction !== undefined ? { '--smile-duration': smileMs + 'ms' } : undefined} data-mood={mood} data-reaction={reaction}>
    <defs>
      <radialGradient id={id+'-shell'} cx=".34" cy="0" r="1.02">
        <stop stopColor="#c0ebff"/>
        <stop offset=".32" stopColor="#77baff"/>
        <stop offset=".72" stopColor="#477cff"/>
        <stop offset=".95" stopColor="#274ecd"/>
        <stop offset="1" stopColor="#385dea"/>
      </radialGradient>
      <linearGradient id={id+'-rim'} x2=".22" y2="1">
        <stop stopColor="#4276df"/><stop offset=".58" stopColor="#2044bd"/>
        <stop offset="1" stopColor="#82baff"/>
      </linearGradient>
      <radialGradient id={id+'-glass'} cx=".54" cy=".29" r=".75">
        <stop stopColor="#204791"/><stop offset=".7" stopColor="#112459"/>
        <stop offset=".94" stopColor="#14296a"/><stop offset="1" stopColor="#274698"/>
      </radialGradient>
      <radialGradient id={id+'-reflection'} cx=".56" cy=".03" r=".74">
        <stop stopColor="#d2eaff" stopOpacity=".31"/><stop offset="1" stopColor="#80aeff" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={id+'-aura'}>
        <stop stopColor="#97fff0" stopOpacity=".62"/><stop offset=".48" stopColor="#5af2df" stopOpacity=".20"/>
        <stop offset="1" stopColor="#24cec1" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={id+'-light'} x2=".18" y2="1">
        <stop stopColor="#bafff5"/><stop offset=".45" stopColor="#97fff0"/><stop offset="1" stopColor="#74eddb"/>
      </linearGradient>
    </defs>
    <g className="asa-turn-head"><g className="asa-reaction"><g className="asa-head">
      <path d={shell} fill={paint('shell')}/>
      <path d={visor} fill={paint('glass')} stroke={paint('rim')} strokeWidth="1.6"/>
      <path className="asa-reflection" d="M14 36C14 20 20 16 40 16S66 20 66 36Q43 24 14 36Z" fill={paint('reflection')}/>
      <g className="asa-gaze"><g className="asa-look">
        <g className="asa-eyes">
          {[27,53].map(x => <g key={x} transform={`translate(${x} 40)`}>
            <ellipse className="asa-aura" rx="10.5" ry="13" fill={paint('aura')}/>
            <path d={stillSmile ? happyEye : openEye} fill={paint('light')} stroke="#75f9e3" strokeOpacity=".16" strokeWidth="1">
              {reaction !== undefined && <animate attributeName="d" begin="indefinite" dur={smileMs + 'ms'}
                values={[openEye, openEye, happyEye, happyEye, openEye].join(';')}
                calcMode="spline" keyTimes="0;.035;.16;.73;1"
                keySplines="0 0 1 1;.2 .65 .2 1;0 0 1 1;.44 0 .34 1"/>}
            </path>
          </g>)}
        </g>
        <path className="asa-smile" d="M35.5 49.5Q40 55 44.5 49.5" strokeLinecap="round" fill="none" stroke="#97fff0" strokeWidth="2.6"/>
        <ellipse className="asa-mouth" cx="40" cy="51" rx="3.1" ry="3.4" fill="#97fff0"/>
      </g></g>
    </g></g></g>
  </svg>;
}
