import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import {
  Bank, CaretDown, CaretLeft, Check, ClipboardText, Copy, CreditCard,
  FileText, SealCheck, SlidersHorizontal, ArrowsLeftRight,
  Lightning, Plus, ShieldCheck, Wallet,
} from "@phosphor-icons/react";
import "./DepositGuide.css";

gsap.registerPlugin(MotionPathPlugin);

export const depositMethods = [
  { id: "direct", label: "واریز مستقیم", shortLabel: "مستقیم" },
  { id: "card", label: "کارت‌به‌کارت" },
  { id: "sheba", label: "واریز با شبا", shortLabel: "شبا" },
  { id: "account", label: "حساب‌به‌حساب" },
];

const guideMethods = ["card", "sheba", "account", "direct"].map(
  id => depositMethods.find(method => method.id === id)
);

export const shebaReason = "امور روزمره و هزینه‌های عمومی";

const guides = {
  card: {
    chapters:[[CreditCard,"کارت مقصد"],[Bank,"همراه‌بانک"],[SealCheck,"تأیید"]], icon:CreditCard, field:"کارت مقصد",
    number:"۵۰۲۹ ۰۸۷۰ •••• ۲۴۸۵", transfer:"کارت‌به‌کارت",
    steps:[
      ["شماره کارت مقصد را کپی کنید", "کارت تأییدشده را انتخاب کنید. شماره کارت بیت‌پین را از بخش مقصد کپی کنید."],
      ["در همراه‌بانک، کارت‌به‌کارت را بزنید", "همان کارت مبدأ را انتخاب کنید. شماره مقصد را بچسبانید و مبلغ را وارد کنید."],
      ["انتقال را تأیید کنید", "نام گیرنده و مبلغ را بررسی کنید. رسید را تا شارژ کیف پول نگه دارید."],
    ],
  },
  direct: {
    chapters:[[FileText,"قرارداد"],[ShieldCheck,"مجوز"],[Wallet,"واریز"]], icon:Lightning, field:"قرارداد واریز مستقیم",
    transfer:"مجوز برداشت",
    steps:[
      ["قرارداد را انتخاب کنید", "اگر قرارداد فعال ندارید، «قرارداد جدید» را بزنید و بانک خود را انتخاب کنید."],
      ["مجوز قرارداد جدید را تأیید کنید", "در سامانهٔ بانک، سقف برداشت و مدت اعتبار را بررسی و مجوز را تأیید کنید."],
      ["در بیت‌پین واریز کنید", "مبلغ را در محدودهٔ قرارداد وارد کنید. بعد از بررسی حساب، «واریز» را بزنید."],
    ],
  },
  sheba: {
    chapters:[[Copy,"شبای مقصد"],[SlidersHorizontal,"روش و دلیل"],[SealCheck,"تأیید"]], icon:Bank, field:"شبای مقصد",
    number:"IR ۵۸ ۰۲۲۰ •••• ۰۰۱۶", transfer:"انتقال با شبا",
    steps:[
      ["شبای بیت‌پین را کپی کنید", "در همراه‌بانک، حساب تأییدشده را انتخاب کنید و شبا و مبلغ را وارد کنید."],
      ["پایا یا ساتنا را انتخاب کنید", "از «پل» استفاده نکنید. در بخش «بابت» گزینهٔ «" + shebaReason + "» را بزنید."],
      ["انتقال را تأیید کنید", "گیرنده و مبلغ را بررسی کنید. پس از تسویه، موجودی کیف پول را ببینید."],
    ],
  },
  account: {
    chapters:[[Bank,"حساب مقصد"],[ArrowsLeftRight,"انتقال"],[SealCheck,"تأیید"]], icon:ArrowsLeftRight, field:"حساب مقصد",
    number:"۲۴۱۴ •••• ۰۱", transfer:"انتقال داخلی",
    steps:[
      ["بانک مشترک را انتخاب کنید", "حساب شما و بیت‌پین باید در یک بانک باشند. شماره حساب مقصد را کپی کنید."],
      ["در همراه‌بانک، انتقال داخلی را بزنید", "شماره حساب و مبلغ را وارد کنید. در بلوبانک، شبا و «بلو به بلو» را بزنید."],
      ["انتقال را تأیید کنید", "گیرنده و مبلغ را با اطلاعات بیت‌پین تطبیق دهید و رسید را تا شارژ کیف پول نگه دارید."],
    ],
  },
};

function ShebaOptions() {
  return <div className="dg-panel dg-options">
    <div className="dg-title"><Bank weight="duotone"/>روش انتقال<small>همراه‌بانک</small></div>
    <div className="dg-rails">
      <span data-target="paya">پایا</span><span>ساتنا</span><s>پل</s>
    </div>
    <div className="dg-reason">
      <span>بابت</span>
      <div className="dg-select">
        <div className="dg-choice" data-target="reason">
          <span className="dg-prompt">انتخاب دلیل</span>
          <span className="dg-chosen">{shebaReason}</span>
          <CaretDown/>
        </div>
        <div className="dg-menu">
          <div>خرید کالا و خدمات</div>
          <div data-target="daily">{shebaReason}<Check weight="bold"/></div>
          <div>پرداخت اجاره</div>
        </div>
      </div>
    </div>
  </div>;
}

// These panels are illustrations. No clipboard access or payment is involved.
function Scenes({ guide, direct }) {
  const Icon = guide.icon;
  return <>
    <div className="dg-panel dg-origin">
      <div className="dg-title"><Icon weight="duotone"/>{guide.field}<small>بیت‌پین</small></div>
      <div className="dg-input">
        <bdi dir={direct?"rtl":"ltr"}>{direct?"قرارداد جدید · سامان":guide.number}</bdi>
        <span className="dg-icon" data-target="copy">
          {direct?<Plus/>:<Copy/>}
        </span>
      </div>
      <div className="dg-feedback"><Check weight="bold"/>{direct?"بانک انتخاب شد":"کپی شد"}</div>
    </div>
    <div className="dg-panel dg-bank">
      <div className="dg-title"><Bank weight="duotone"/>{guide.transfer}<small>همراه‌بانک</small></div>
      {direct ? <>
        <div className="dg-row">سقف برداشت<b>۵ میلیون تومان</b></div>
        <div className="dg-row">مدت اعتبار<b>۳ ماه</b></div>
      </> : <>
        <div className="dg-input">
          <span className="dg-placeholder">{guide.field}</span>
          <bdi dir="ltr" className="dg-pasted">
            {guide.number.split(" ").map((part,i)=><span key={i}>{part}</span>)}
          </bdi>
          <span className="dg-icon" data-target="paste"><ClipboardText/></span>
        </div>
        <div className="dg-row">مبلغ<b className="dg-amount">۱٬۰۰۰٬۰۰۰ تومان</b></div>
      </>}
      <div className="dg-action" data-target="next">{direct?"تأیید مجوز":"ادامه"}</div>
    </div>
    {guide===guides.sheba && <ShebaOptions/>}
    <div className="dg-panel dg-review">
      <div className="dg-title">{direct?<Wallet weight="duotone"/>:<ShieldCheck weight="duotone"/>}
        {direct?"واریز مستقیم":"بررسی انتقال"}<small>{direct?"بیت‌پین":"همراه‌بانک"}</small>
      </div>
      <div className="dg-row">{direct?"حساب مبدأ":"گیرنده"}<b>{direct?"سامان · ۶۴۰۷":"بیت‌پین"}</b></div>
      {guide===guides.sheba && <div className="dg-row">بابت<b>{shebaReason}</b></div>}
      <div className="dg-row">مبلغ<b>۱٬۰۰۰٬۰۰۰ تومان</b></div>
      <div className="dg-action" data-target="confirm">{direct?"واریز":"تأیید انتقال"}</div>
    </div>
    <div className="dg-panel dg-done">
      <div className="dg-check"><Check weight="bold"/></div>
      <strong>{direct?"واریز انجام شد":"رسید انتقال"}</strong>
      <bdi>۱٬۰۰۰٬۰۰۰ تومان</bdi>
    </div>
    {guide===guides.sheba && <div className="dg-panel dg-wallet">
      <div className="dg-title"><Wallet weight="duotone"/>کیف پول<small>بیت‌پین</small></div>
      <div className="dg-balance">
        <bdi dir="ltr"><span className="dg-millions"><span>۲</span><span>۳</span></span>٬۵۰۰٬۰۰۰</bdi>
        تومان
      </div>
      <div className="dg-credit">
        <span><Check weight="bold"/></span>واریز با شبا
        <bdi dir="ltr">+۱٬۰۰۰٬۰۰۰</bdi>
      </div>
    </div>}
    <div className="dg-pointer">
      <svg width="30" height="32" viewBox="0 0 30 32" strokeWidth="1.45" strokeLinejoin="round">
        <path d="M2.2 5.2C1.4 2.45 3.06 .98 5.45 2.51L26 15.58C28.62 17.25 28.1 19.4 25.04 19.87L18.6 20.86Q16.94 21.1 16.03 22.52L12.38 28.23C10.82 30.68 8.73 30.26 7.98 27.41Z"/>
      </svg>
    </div>
  </>;
}

// Layout coordinates stay in phone pixels even when the article scales the phone.
function targetPoint(element, stage) {
  let x=element.offsetWidth/2, y=element.offsetHeight/2;
  for (let node=element; node && node!==stage; node=node.offsetParent) {
    x+=node.offsetLeft+node.clientLeft;
    y+=node.offsetTop+node.clientTop;
  }
  return {x,y};
}

// Keep the full three-step copy for reduced motion. During playback, each
// caption follows the visible action. The final chapter includes settlement.
const shebaCues = [
  ["شبای بیت‌پین را کپی کنید"],
  ["شبا و مبلغ را وارد کنید", "در همراه‌بانک، از حساب تأییدشده استفاده کنید."],
  ["پایا یا ساتنا", "«پل» را انتخاب نکنید."],
  ["بابت انتقال", "«" + shebaReason + "» را انتخاب کنید."],
  ["گیرنده و مبلغ را بررسی کنید"],
  ["رسید را نگه دارید"],
  ["شارژ کیف پول پس از تسویه"],
];

function makeFilm(stage, method, onStep) {
  const direct=method==="direct";
  const sheba=method==="sheba";
  const find = gsap.utils.selector(stage);
  const pointer = find(".dg-pointer")[0];
  const tl = gsap.timeline({repeat:-1, onRepeat:()=>onStep(0)});
  const spring = "back.out(1.7)";
  const start = {x:stage.clientWidth-63,y:stage.clientHeight-58};
  tl.set(pointer,{...start,opacity:0,rotation:16,scale:.64});

  function reveal(selector,time,tilt) {
    const panel = find(selector)[0];
    const rows = panel.querySelectorAll(":scope > :not(.dg-feedback,.dg-menu)");
    tl.fromTo(panel,
      {autoAlpha:0,scaleX:.78,scaleY:.48,rotationX:-62,rotation:tilt,y:26},
      {autoAlpha:1,scaleX:1,scaleY:1,rotationX:0,rotation:0,y:0,duration:.64,ease:spring},time)
      .fromTo(rows,{opacity:0,y:11,rotationX:-18},
        {opacity:1,y:0,rotationX:0,duration:.4,stagger:.07,ease:"back.out(1.45)"},time+.12);
  }

  function fold(from,to,time,step) {
    const direction = step===1 ? 1 : -1;
    tl.to(from,{scaleX:1.025,scaleY:.96,y:4,duration:.12,ease:"power2.in"},time)
      .to(from,{rotationX:68,rotation:direction*5,scaleX:.8,scaleY:.46,y:-32,autoAlpha:0,
        duration:.29,ease:"power3.in"},time+.12);
    if(step!==undefined) {
      tl.addLabel("chapter"+step,time+.34);
      tl.call(()=>onStep(sheba?step*2:step),[],time+.34);
    }
    reveal(to,time+.35,-direction*6);
  }

  function splash(name,point,time) {
    const burst=find(".dg-burst-"+name)[0];
    const rays=burst.querySelectorAll("i");
    const ring=burst.firstChild;
    const radial=(i,radius)=>({
      x:Math.sin(i*Math.PI/4)*radius,
      y:-Math.cos(i*Math.PI/4)*radius,
      rotation:45*i,
    });
    tl.set(burst,point,0)
      .fromTo(ring,{opacity:.95,scale:.1},
        {immediateRender:false,scale:sheba?1.38:1.6,duration:.48,ease:"power2.out"},time)
      .to(ring,{opacity:0,duration:sheba ? .37 : .48,ease:sheba?"sine.out":"power2.out"},time+(sheba ? .11 : 0));
    rays.forEach((ray,i)=>{
      const radius = sheba ? (i%2 ? 31 : 40) : (i%2 ? 25 : 34);
      const launch = time + (sheba && i%2 ? .035 : 0);
      tl.fromTo(ray,{...radial(i,sheba ? 12 : 0),scaleY:.15,opacity:1},
        {...radial(i,radius),immediateRender:false,duration:.35,ease:"power3.out"},launch)
        .to(ray,{scaleY:1,duration:sheba ? .14 : .35,ease:sheba ? "sine.out" : "power3.out"},launch)
        .to(ray,{opacity:0,scaleY:0,duration:.24},launch+.17);
    });
  }

  const approach = sheba ? .36 : .57;
  const windup = sheba ? .11 : .2;
  const settle = sheba ? .29 : .5;
  // Each gesture follows its own arc. The cursor tip stays pinned during impact.
  function press(name,time,{via,rest,tilt}) {
    const target=find('[data-target="'+name+'"]')[0];
    const {x,y}=targetPoint(target,stage);
    const wide=target.offsetWidth>60;
    const lean = Math.sign(tilt);
    tl.to(pointer,{x:"-="+lean*7,y:"+=6",rotation:-tilt*.5,scale:1.06,opacity:1,
        duration:windup,ease:"sine.inOut"},time-.34-approach-windup)
      .to(pointer,{motionPath:{path:[via,{x:x+lean*4,y:y-3}],curviness:1.4},
        rotation:tilt,scaleX:.94,scaleY:1.14,duration:approach,ease:"power2.inOut"},time-.34-approach)
      .to(pointer,{x,y,rotation:0,scale:1,duration:.18,ease:"sine.inOut"},time-.34)
      .to(pointer,{scaleX:1.08,scaleY:.73,rotation:-4,duration:.09,ease:"power2.in"},time-.09)
      .to(pointer,{scaleX:1,scaleY:1,rotation:0,duration:.44,ease:"elastic.out(1.15,.42)"},time)
      .to(target,{scaleX:wide?1.025:.91,scaleY:wide ? .82 : .74,duration:.095,ease:"power2.in"},time-.095)
      .to(target,{scaleX:1,scaleY:1,duration:.54,ease:"elastic.out(1.25,.44)"},time)
      .to(pointer,{x:rest.x,y:rest.y,rotation:lean*9,duration:settle,ease:"back.out(1.3)"},time+.14);
    if (sheba) {
      // The control catches the light as it compresses, then releases with the ripple.
      tl.to(target,{"--press":1,duration:.095,ease:"sine.in"},time-.095)
        .to(target,{"--press":0,duration:.4,ease:"sine.out"},time);
    }
    splash(name,{x,y},time);
  }

  tl.addLabel("chapter0",0);
  reveal(".dg-origin",0,-5);
  const copy=sheba ? 1.08 : 1.65;
  const bank=sheba ? 1.62 : 2.63;
  press("copy",copy,{via:{x:149,y:start.y-6},rest:{x:34,y:186},tilt:-15});
  tl.fromTo(".dg-feedback",{opacity:0,scale:.6,y:9,rotation:-5},
      {opacity:1,scale:1,y:0,rotation:0,duration:.44,ease:"back.out(2.2)"},copy+.05)
    .to(".dg-origin .dg-icon svg",{rotation:12,scale:1.18,duration:.14,yoyo:true,repeat:1},copy+.01);
  fold(".dg-origin",".dg-bank",bank,sheba?undefined:1);
  if(sheba) {
    tl.to(pointer,{opacity:0,duration:.16},bank)
      .call(()=>onStep(1),[],bank+.34);
  }
  if(!direct) {
    const paste=bank+(sheba ? 1.26 : 2.01);
    press("paste",paste,{via:{x:27,y:111},rest:{x:27,y:139},tilt:14});
    tl.to(".dg-placeholder",{opacity:0,x:7,duration:.12},paste)
      .fromTo(".dg-pasted span",{opacity:0,y:7,scale:.8},
        {opacity:1,y:0,scale:1,duration:.32,stagger:.05,ease:spring},paste+.09)
      .fromTo(".dg-amount",{opacity:0,y:6},{opacity:1,y:0,duration:.34,ease:spring},paste+(sheba ? .37 : .6));
  }
  const next=sheba ? 4.12 : direct ? 5.4 : 6.64;
  press("next",next,{via:{x:85,y:211},rest:{x:269,y:205},tilt:13});
  let review=next+.5;
  if(sheba) {
    const options=next+.33;
    fold(".dg-bank",".dg-options",options,1);
    const paya=options+1.29;
    const open=paya+1.2;
    const choose=open+1.26;
    const behindMenu=".dg-options .dg-title, .dg-rails, .dg-reason > span";
    press("paya",paya,{via:{x:289,y:125},rest:{x:281,y:130},tilt:-12});
    tl.to('[data-target="paya"]',{"--selected":1,duration:.28,ease:"sine.inOut"},paya);
    tl.call(()=>onStep(3),[],open-.24);
    press("reason",open,{via:{x:222,y:184},rest:{x:283,y:174},tilt:-10});
    tl.to(".dg-choice svg",{rotation:180,duration:.25},open)
      .to(behindMenu,{opacity:0,duration:.2},open+.08)
      .fromTo(".dg-menu",{autoAlpha:0,y:6,clipPath:"inset(85% 0% 0% 0% round 18px)"},
        {autoAlpha:1,y:0,clipPath:"inset(0% 0% 0% 0% round 18px)",duration:.32,ease:"power2.out"},open+.08)
      .set(".dg-menu",{clipPath:"none"},open+.4)
      .fromTo(".dg-menu>div",{opacity:0,y:3},{opacity:1,y:0,stagger:{each:.04,from:"end"},duration:.18},open+.14);
    press("daily",choose,{via:{x:245,y:95},rest:{x:305,y:144},tilt:-15});
    // Clear the pointer while the reason and review details are being read.
    tl.to(pointer,{opacity:0,duration:.18},choose+.45)
      .to('[data-target="daily"]',{"--selected":1,duration:.28,ease:"sine.inOut"},choose-.26)
      .fromTo(".dg-menu svg",{scale:0},{scale:1,duration:.31,ease:spring},choose+.05)
      .to(".dg-menu",{autoAlpha:0,y:6,duration:.2,ease:"sine.inOut"},choose+.6)
      .to(".dg-choice svg",{rotation:0,duration:.2},choose+.6)
      .to(behindMenu,{opacity:1,duration:.2},choose+.66)
      .set(".dg-prompt",{opacity:0},choose+.6)
      .fromTo(".dg-chosen",{opacity:0,y:5},{opacity:1,y:0,duration:.23},choose+.7);
    review=choose+1.21;
  }
  fold(sheba?".dg-options":".dg-bank",".dg-review",review,2);
  const confirm=review+(sheba ? 1.44 : 2.66);
  press("confirm",confirm,{via:{x:248,y:174},rest:{x:245,y:211},tilt:-12});
  const receipt=confirm+(sheba ? .32 : .54);
  tl.to(pointer,{opacity:0,scale:.65,duration:.25},receipt+.03);
  fold(".dg-review",".dg-done",receipt);
  if(sheba) tl.call(()=>onStep(5),[],receipt+.34);
  tl.fromTo(".dg-check svg",{scale:0,rotation:-48},
      {scale:1,rotation:0,duration:sheba ? .36 : .56,ease:"elastic.out(1,.54)"},receipt+.52);
  const endReceipt=receipt+(sheba ? 1.08 : 2.3);
  if(sheba) {
    fold(".dg-done",".dg-wallet",endReceipt);
    tl.call(()=>onStep(6),[],endReceipt+.34)
      .fromTo(".dg-credit span",{scale:0,rotation:-20},
        {scale:1,rotation:0,duration:.4,ease:spring},endReceipt+.86)
      .to(".dg-millions span",{yPercent:6,duration:.11},endReceipt+.92)
      .to(".dg-millions span",{yPercent:-100,duration:.45,ease:"back.out(1.15)"},endReceipt+1.03)
      .to(".dg-balance",{scale:1.04,duration:.17,yoyo:true,repeat:1,ease:"sine.inOut"},endReceipt+1.22);
  }
  tl.to(sheba?".dg-wallet":".dg-done",
    {autoAlpha:0,scale:.86,y:-15,rotationX:40,duration:.35,ease:"power2.in"},endReceipt+(sheba ? 2.32 : 0));
  // Slow the whole demonstration so clicks, captions and feedback keep their relative timing.
  if (sheba) tl.timeScale(.88);
  return tl;
}

function Walkthrough({ method }) {
  const reduced=useReducedMotion();
  const root=useRef(null);
  const film=useRef(null);
  const [cue,setCue]=useState(0);
  const split=method==="sheba"&&!reduced;
  const step=Math.min(2,split?Math.floor(cue/2):cue);
  const guide=guides[method];
  const direct=method==="direct";
  useLayoutEffect(()=>{
    setCue(0);
    if(reduced) return;
    const stage=root.current;
    // The phone can mount under a hidden ancestor. Wait for layout before
    // capturing the fixed endpoints used by both motion paths and ripples.
    let context;
    let geometry;
    function measure() {
      if (!stage.clientWidth || !stage.clientHeight) return;
      const targets=Array.from(stage.querySelectorAll("[data-target]"));
      if (targets.some(el=>!el.offsetWidth || !el.offsetHeight)) return;
      const next=JSON.stringify([stage.clientWidth,stage.clientHeight,
        ...targets.map(el=>targetPoint(el,stage))]);
      if (geometry===next) return;
      geometry=next;
      const progress=film.current?.progress() ?? 0;
      context?.revert();
      context=gsap.context(()=>{
        film.current=makeFilm(stage,method,setCue);
        if (progress) film.current.progress(progress,true);
      },stage);
    }
    const observer=new ResizeObserver(measure);
    observer.observe(stage);
    stage.querySelectorAll(".dg-panel,[data-target]").forEach(el=>observer.observe(el));
    return ()=>{
      observer.disconnect();
      context?.revert();
      film.current=null;
    };
  },[method,reduced]);
  function jump(index) {
    setCue(split?index*2:index);
    const timeline=film.current;
    // Seek within this loop without firing skipped chapters.
    if(timeline) timeline.time(timeline.labels["chapter"+index]+.15,true);
  }
  const [title,detail]=split?shebaCues[cue]:guide.steps[step];
  return <div className="bp-guide-body">
    <div className="dg-stage" data-method={method} data-static={reduced?step:undefined} ref={root}>
      <div aria-hidden="true" className="dg-scenes">
        <Scenes guide={guide} direct={direct}/>
        {["copy","paste","next","confirm",...(method==="sheba"?["paya","reason","daily"]:[])].map(name=>
          <div className={"dg-burst dg-burst-"+name} key={name}><span/>{Array.from({length:8},(_,i)=><i key={i}/>)}</div>)}
      </div>
    </div>
    <div className="dg-caption" key={cue}>
      <h3>{title}</h3>
      {detail && <p>{detail}</p>}
    </div>
    <div className="dg-chapters" role="group" aria-label="مراحل واریز" style={{"--current":step}}>
      <div className="dg-highlight" aria-hidden="true"/>
      {guide.chapters.map(([Icon,label],index)=>
        <button key={label} type="button" aria-current={step===index?"step":undefined}
          onClick={()=>jump(index)}>
          <Icon className="dg-step-icon" aria-hidden="true" size={22} weight={step===index?"duotone":"regular"}/>
          <span>{label}</span>
          {index<2 && <CaretLeft className="dg-step-arrow" size={13} aria-hidden="true"/>}
        </button>
      )}
    </div>
  </div>;
}

export default function DepositGuide({ initialMethod }) {
  const [method, setMethod] = useState(initialMethod ?? "card");
  const selected = useRef(null);
  const reduced = useReducedMotion();

  function revealChip(chip, smooth) {
    const row = chip.parentElement;
    const start = chip.offsetLeft - row.scrollLeft;
    const end = start + chip.offsetWidth;
    const inset = 20;
    const shift = Math.min(0, start - inset) + Math.max(0, end + inset - row.clientWidth);
    if (shift) row.scrollBy({ left: shift, behavior: smooth && !reduced ? "smooth" : "instant" });
  }

  useLayoutEffect(() => {
    if (selected.current) revealChip(selected.current, false);
  }, []);

  return <div className="bp-guide">
    <div className="dg-methods" role="group" aria-label="روش واریز" dir="rtl">
      {guideMethods.map(({ id, label, shortLabel }) => {
        const Icon = guides[id].icon;
        const active = method === id;
        return (
          <button key={id} type="button" ref={active ? selected : null} aria-pressed={active}
            onClick={event => {
              revealChip(event.currentTarget, true);
              setMethod(id);
            }}>
            <Icon size={18} aria-hidden="true" />
            {shortLabel ?? label}
          </button>
        );
      })}
    </div>
    <Walkthrough key={method} method={method}/>
  </div>;
}
