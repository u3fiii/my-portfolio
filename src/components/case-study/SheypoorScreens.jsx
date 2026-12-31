import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import PhoneFrame, { PhoneDragScrollContext, PhoneResetContext } from "../mockups/PhoneFrame.jsx";

function Example({ active, label, render, width, interactive, onReset }) {
  const [reset, setReset] = useState(0);
  const ref = useRef(null);
  const visible = useInView(ref, { amount: 0.15 });
  return (
    <div ref={ref} className="sp-example" data-active={active}>
      <p className="sp-example-label">{label}</p>
      <PhoneResetContext.Provider value={() => {
        setReset(value => value + 1);
        onReset?.();
      }}>
        <PhoneFrame width={width} expandable interactive={interactive} label={label}>
          <div key={reset} dir="rtl" lang="fa" className="h-full">{render(visible)}</div>
        </PhoneFrame>
      </PhoneResetContext.Provider>
    </div>
  );
}

export default function SheypoorScreens({ label, examples, initial = 0, onReset }) {
  const [selected, setSelected] = useState(initial);
  return (
    <figure className="case-study__ui case-study-block sp-screens" data-count={examples.length} aria-label={label}>
      <div className="sp-switch" role="group" aria-label={label}>
        {examples.map(({ label, shortLabel }, index) => (
          <button key={label} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
            {shortLabel || label}
          </button>
        ))}
      </div>
      <PhoneDragScrollContext.Provider value={true}>
        <div className="sp-examples">
          {examples.map((example, index) => (
            <Example key={example.label} onReset={onReset} width={examples.length === 3 ? 254 : 270} active={selected === index} {...example} />
          ))}
        </div>
      </PhoneDragScrollContext.Provider>
    </figure>
  );
}
