import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import PhoneFrame from "../mockups/PhoneFrame.jsx";
import { SheypoorPricePreview, TAGS } from "../mockups/sheypoor.jsx";

const bands = [
  { label: "Good deal", tag: TAGS.great, from: 120, color: "#45b889" },
  { label: "Fair price", tag: TAGS.fairBlue, from: 138, color: "#448bee" },
  { label: "High price", tag: TAGS.high, from: 162, color: "#e7a334" },
  { label: "Too high", tag: TAGS.veryHigh, from: 180, color: "#ed727a" },
];
const maxPrice = 210;
const baseline = 150;

// The four labels share the track equally, but represent different price ranges.
const upperBound = index => bands[index + 1]?.from ?? maxPrice;
function priceAt(position) {
  if (position >= bands.length) return maxPrice;
  const index = Math.floor(position);
  const start = bands[index].from;
  return Math.floor(start + (position - index) * (upperBound(index) - start));
}

function EstimateComparison({ price, index }) {
  const difference = price - baseline;
  const percent = Math.round(Math.abs(difference) / baseline * 100);
  const band = bands[index];
  const range = index === 0 ? `less than ${upperBound(index)}M toman`
    : index === bands.length - 1 ? `${band.from}M toman or more`
    : `${band.from}M to ${upperBound(index) - 1}M toman`;
  return (
    <div className="sp-estimate">
      <h4>{difference === 0 ? "Matches the estimate" : `${percent}% ${difference < 0 ? "below" : "above"} the estimate`}</h4>
      <p>Buyers see “{band.label}” when the seller asks {range}.</p>
    </div>
  );
}

export default function SheypoorFeedComparison() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const visible = useInView(ref, { amount: .45, once: true });
  const [price, setPrice] = useState(reduce ? baseline : 195);
  const animation = useRef(null);
  const touched = useRef(false);
  const index = bands.findLastIndex(band => price >= band.from);
  const active = bands[index];
  const position = index + (price - active.from) / (upperBound(index) - active.from);

  function stop() {
    touched.current = true;
    animation.current?.stop();
  }

  useEffect(() => {
    if (!visible || reduce || touched.current) return;
    animation.current = animate(195, baseline, {
      delay: .5, duration: 1.15, ease: [.45, 0, .2, 1],
      onUpdate: value => setPrice(Math.round(value)),
    });
    return () => animation.current?.stop();
  }, [visible, reduce]);
  useEffect(() => () => animation.current?.stop(), []);

  function change(next, glide = false) {
    stop();
    if (reduce || !glide) return setPrice(next);
    animation.current = animate(price, next, {
      duration: .43, ease: [.22, 1, .36, 1], onUpdate: value => setPrice(Math.round(value)),
    });
  }

  return (
    <figure ref={ref} className="case-study__ui case-study-block sp-buyer" aria-label="Price labels in the buyer’s feed">
      <div className="sp-comparison-inner">
        <div className="sp-compare-copy" style={{ "--signal": active.color }}>
          <span className="sp-eyebrow">Pride 111 · 40,000 km · Tehran</span>
          <div className="sp-compare-note">
            <h3>One car, four price labels</h3>
            <p>The sample estimate is {baseline}M toman. Move the slider to see when the price label changes.</p>
          </div>
          <div className="sp-signal-price">
            <div>
              <p>Asking price</p>
              <strong>{price}M <small>toman</small></strong>
            </div>
            <span style={{ background: active.tag.bg, color: active.tag.fg }}>{active.label}</span>
          </div>
          <div className="sp-band-track">
            <div className="sp-bands" aria-hidden="true">
              {bands.map(band => <i key={band.label} style={{
                background: band.color, opacity: active === band ? 1 : .4,
              }} />)}
              <span className="cs-range__thumb" style={{ left: position / bands.length * 100 + "%" }} />
            </div>
            <input type="range" min={0} max={bands.length} step="any" value={position}
              className="cs-range" aria-label="Asking price" aria-valuetext={price + " million toman, " + active.label}
              onChange={event => change(priceAt(event.target.valueAsNumber))} onPointerDown={stop} onFocus={stop}
              onKeyDown={event => {
                const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
                if (!step) return;
                event.preventDefault();
                change(Math.max(bands[0].from, Math.min(maxPrice, price + step)));
              }} />
          </div>
          <div className="sp-band-options" role="group" aria-label="Try a price label">
            {bands.map((band, i) => <button key={band.label} type="button" aria-pressed={band === active}
              onClick={() => change(priceAt(i + .5), true)}>
              {band.label}
            </button>)}
          </div>
          <EstimateComparison price={price} index={index} />
        </div>
        <div className="sp-compare-phone">
          <PhoneFrame label={`Pride 111 in search results, ${price} million toman, ${active.label}`} width={272}>
            <SheypoorPricePreview price={price * 1e6} tag={active.tag} />
          </PhoneFrame>
        </div>
      </div>
    </figure>
  );
}
