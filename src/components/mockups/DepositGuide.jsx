import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, CaretDown, Bank, Check, Copy, CreditCard, Lightning, ShieldCheck, Wallet } from "@phosphor-icons/react";
import "./DepositGuide.css";

export const depositMethods = [
  { id: "direct", label: "واریز مستقیم" },
  { id: "card", label: "کارت‌به‌کارت" },
  { id: "sheba", label: "واریز با شبا" },
  { id: "account", label: "حساب‌به‌حساب" },
];

// Product references: bitpin.ir/help/{direct-debit-rial,rial-deposit-bank,rial-deposit-account}/
const guides = {
  card: [
    ["شماره کارت مقصد را کپی کنید", "در بیت‌پین کارت تأییدشدهٔ خود را انتخاب کنید. شماره کارت بیت‌پین را از بخش مقصد کپی کنید.", "کارت مقصد"],
    ["همراه‌بانک را باز کنید", "در «کارت‌به‌کارت» همان کارت مبدأ را انتخاب کنید. شماره مقصد را جای‌گذاری و مبلغ را وارد کنید.", "کارت‌به‌کارت"],
    ["مشخصات را بررسی کنید", "نام گیرنده و مبلغ را با اطلاعات واریز تطبیق دهید. پس از تأیید بانکی، رسید را تا شارژ کیف پول نگه دارید.", "رسید انتقال"],
  ],
  direct: [
    ["قرارداد را انتخاب کنید", "در «واریز مستقیم» قرارداد فعال خود را انتخاب کنید. بار اول، «قرارداد جدید» را بزنید و بانک خود را انتخاب کنید.", "قرارداد واریز"],
    ["مجوز را در بانک تأیید کنید", "برای قرارداد جدید، سقف برداشت و مدت اعتبار را بررسی کنید. مجوز را در سامانهٔ بانک تأیید کنید و به بیت‌پین برگردید.", "مجوز بانکی"],
    ["در بیت‌پین واریز کنید", "مبلغ را در محدودهٔ قرارداد وارد کنید. با تأیید شما، مبلغ از حساب مجاز برداشت و به کیف پول اضافه می‌شود.", "کیف پول"],
  ],
  sheba: [
    ["شبای مقصد را کپی کنید", "حساب تأییدشدهٔ خود را در بیت‌پین انتخاب کنید و شماره شبای مقصد را از صفحهٔ واریز کپی کنید.", "شبای مقصد"],
    ["پایا یا ساتنا را انتخاب کنید", "در همراه‌بانک از همان حساب، «انتقال با شبا» را باز کنید. شبا و مبلغ را وارد کنید. از روش «پل» استفاده نکنید.", "پایا یا ساتنا"],
    ["علت انتقال را مشخص کنید", "در بخش «بابت»، خرید کالا یا خدمات را انتخاب کنید. گیرنده و مبلغ را بررسی و رسید را تا تسویهٔ بانکی نگه دارید.", "رسید بانکی"],
  ],
  account: [
    ["بانک مشترک را پیدا کنید", "حساب شما و بیت‌پین باید در یک بانک باشند. از میان حساب‌های تأییدشده، حساب همان بانک را انتخاب کنید.", "بانک مشترک"],
    ["انتقال داخلی را باز کنید", "شماره حساب مقصد را در همراه‌بانک وارد کنید. در بلوبانک، شبای مقصد را وارد و «بلو به بلو» را انتخاب کنید.", "انتقال داخلی"],
    ["مبلغ و مقصد را بررسی کنید", "پیش از تأیید، نام گیرنده را با مشخصات مقصد در بیت‌پین تطبیق دهید. رسید را تا شارژ کیف پول نگه دارید.", "رسید انتقال"],
  ],
};

function Illustration({ method, step, caption }) {
  const id = useId();
  const reduced = useReducedMotion();
  const Icon = step === 2 ? Wallet : step === 1 ? Bank : { card:CreditCard, direct:Lightning, account:Bank, sheba:Bank }[method];
  const Badge = step === 2 ? Check : method === "direct" ? ShieldCheck : step === 1 ? ArrowLeft : Copy;
  const receipt = step === 2;
  const card = method === "card" && !step;
  const slide = (x,y,delay=0) => ({
    initial: reduced ? false : { opacity:0, x, y },
    animate:{opacity:1,x:0,y:0},
    transition:{duration:.36,delay,ease:[.2,.8,.24,1]},
  });
  return (
    <svg viewBox="0 0 320 194" aria-hidden="true" className="bp-guide-art">
      <defs>
        <linearGradient id={id+"graphite"} x2=".8" y2="1"><stop stopColor="#56565b"/><stop offset="1" stopColor="#2e2e32"/></linearGradient>
        <linearGradient id={id+"slate"} x2="1" y2=".8"><stop stopColor="#505054"/><stop offset="1" stopColor="#202023"/></linearGradient>
      </defs>
      <g fill="none" stroke="currentColor" opacity=".22">
        <circle cx="160" cy="97" r="88" strokeDasharray="2 7"/>
        <circle cx="160" cy="97" r="75"/>
      </g>
      <AnimatePresence mode="wait">
        <motion.g key={method+step} exit={reduced ? undefined : { opacity:0, y:-5, transition:{duration:.13,ease:"easeIn"} }}>
          <g transform="rotate(10 194 92)">
            <motion.g {...slide(10,6)}>
              <rect x="144" y="21" width="93" height="148" rx="19" fill={'url(#'+id+'slate)'} stroke="#68686c"/>
              <rect x="150" y="27" width="81" height="136" rx="14" fill="#171719"/>
              <rect x="177" y="32" width="27" height="4" rx="2" fill="#434346"/>
              <Icon x="176" y="46" size="29" color="#a2a2a8" weight="duotone"/>
              {[85,94,103].map(y=><rect key={y} x="163" y={y} width="55" height="4" rx="2" fill="#464649"/>)}
              <rect x="161" y="135" width="59" height="15" rx="6" fill="#76767b"/>
            </motion.g>
          </g>
          <g transform={card ? "rotate(-12 135 110)" : "rotate(-7 135 110)"}>
            <motion.g {...slide(-16,9,.09)}>
              {card ? <>
                <rect x="62" y="65" width="137" height="85" rx="13" fill={'url(#'+id+'graphite)'}/>
                <rect x="76" y="80" width="22" height="17" rx="4" fill="#aaaab0" opacity=".75"/>
                <path d="M76 88h22m-15-8v17m8-17v17" stroke="#66666a"/>
                {[0,1,2,3].map(i=><rect key={i} x={76+i*28} y="112" width="23" height="5" rx="2.5" fill="#a3a3aa" opacity=".65"/>)}
                <rect x="76" y="128" width="41" height="4" rx="2" fill="#a3a3aa" opacity=".4"/>
                <circle cx="168" cy="86" r="9" fill="#9a9aa0" opacity=".55"/><circle cx="178" cy="86" r="9" fill="#9a9aa0" opacity=".7"/>
              </> : step === 1 ? <>
                <rect x="61" y="59" width="136" height="93" rx="14" fill={'url(#'+id+'graphite)'}/>
                <Icon x="116" y="66" size="24" color="#bcbcc1"/>
                <text x="129" y="106" fontWeight="700" fontSize="12" textAnchor="middle" fill="#e1e1e4">{caption}</text>
                <rect x="86" y="115" width="99" height="24" rx="7" fill="#222225" opacity=".8"/>
                {Array.from({length:12},(_,i)=><motion.circle key={i} cx={100+i*6+(i>>2)*3} cy="127" r="1.7" fill="#acacb0"
                  initial={reduced ? false : {opacity:0}} animate={{opacity:1}} transition={{delay:.32+i*.032,duration:.12}}/>)}
              </> : !step && method === "account" ? <>
                <path d="M60 92L127 55L194 92Z" fill={'url(#'+id+'graphite)'}/>
                <circle cx="127" cy="78" r="6" fill="#99999d"/>
                {[77,107,137,167].map(x=><rect key={x} x={x} y="96" width="12" height="41" rx="3" fill="#535359"/>)}
                <rect x="63" y="141" width="129" height="10" rx="4" fill="#414146"/>
              </> : <>
                <path d="M82 61Q82 51 92 51H177Q187 51 187 61V154L176 148L166 154L155 148L145 154L134 148L124 154L114 148L103 154L93 148L82 154Z" fill={'url(#'+id+'graphite)'}/>
                <Icon x="122" y="60" size="25" color="#bcbcc1"/>
                <text x="134" y="103" fontSize="12" fontWeight="700" fill="#e1e1e4" textAnchor="middle">{caption}</text>
                <path d="M98 114H171" stroke="#c3c3c8" strokeDasharray="2 3" opacity=".55"/>
                {method === "sheba" && !step ? <text x="141" y="133" textAnchor="middle" direction="ltr" fill="#c3c3c8" fontSize="12">IR •••• ••••</text> :
                  <path d="M101 125h65m-48 9h48" stroke="#c3c3c8" strokeWidth="4" strokeLinecap="round" opacity=".45"/>}
              </>}
            </motion.g>
          </g>
          <motion.g {...slide(0,9,.18)}>
            <circle cx="87" cy="145" r="23" fill="#242427" stroke="#707075" strokeWidth="1.5"/>
            {receipt && !reduced ? <motion.path d="M77 145l7 7 14-15" fill="none" stroke="#79d7b1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{pathLength:0}} animate={{pathLength:1}} transition={{delay:.38,duration:.27}}/> : <Badge x="75" y="133" size="24" weight="bold" color="#79d7b1"/>}
          </motion.g>
          <motion.path {...slide(0,receipt ? 10 : 5,.27)} fill="currentColor" d="M92 26l2 7 7 2-7 2-2 7-2-7-7-2 7-2zm161 81 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
        </motion.g>
      </AnimatePresence>
    </svg>
  );
}

const shortLabels = { direct:"مستقیم", card:"کارت‌به‌کارت", sheba:"شبا", account:"حساب‌به‌حساب" };

export default function DepositGuide({ initialMethod }) {
  const [method, setMethod] = useState(initialMethod);
  const [step, setStep] = useState(0);
  const steps = guides[method];
  return <div className="bp-guide">
    <div className="bp-guide-tabs" role="group" aria-label="روش واریز">
      {depositMethods.map(item => <button key={item.id} type="button" aria-pressed={method===item.id}
        onClick={() => { if(method!==item.id){ setMethod(item.id); setStep(0); } }}>{shortLabels[item.id]}</button>)}
    </div>
    <div className="bp-guide-body">
      <Illustration method={method} step={step} caption={steps[step][2]}/>
      <div className="bp-guide-steps">
        {steps.map(([title, detail], index) => {
          const active = step === index;
          return <div key={title} className="bp-guide-step" data-active={active}>
            <button type="button" aria-current={active ? "step" : undefined} aria-expanded={active}
              aria-disabled={active} onClick={() => setStep(index)}>
              <span>{["۱","۲","۳"][index]}</span>{title}<CaretDown size={16} aria-hidden="true"/>
            </button>
            <div aria-hidden={!active}><p>{detail}</p></div>
          </div>;
        })}
      </div>
    </div>
  </div>;
}
