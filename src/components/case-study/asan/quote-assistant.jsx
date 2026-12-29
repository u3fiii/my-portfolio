// Loaded by refresh-asan.mjs in the embedded insurance app, with its own quote data and UI primitives.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Columns2, ChevronLeft, MapPin, CalendarDays, Coins, Square, X, SquarePen } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useReducedMotion } from 'motion/react';
import { answerQuoteQuestion } from '../lib/quote-assistant';
import { toman } from '../lib/purchase-format';
import Asa, { AsaPortrait } from './Asa';
import { QuotePair } from './quote-pair';
import './quote-assistant.css';

const pairQuestion = 'تعاون یا آسیا؟';
const prompts = [
  ['monthly', CalendarDays, 'کمترین قسط چقدره؟'],
  ['city', MapPin, 'کدوم بیمه تو مشهد شعبه بیشتری داره؟'],
];

function Chat({ quotes, coverage, messages, setMessages, showQuote, onClose }) {
  const suggestions = [
    ['a','e'].every(id => quotes.some(q => q.id === id))
      ? ['pair', Columns2, pairQuestion]
      : ['price', Coins, 'کدوم بیمه ارزون‌تره؟'],
    ...prompts,
  ];
  const input = useRef(null);
  const [draft, setDraft] = useState('');
  const [latest, setLatest] = useState(true);

  const dialog = useRef(null);
  const log = useRef(null);
  const follow = useRef(true);
  const still = useReducedMotion();
  const last = messages.at(-1);
  const busy = last && !last.done;
  const thinking = busy && !last.shown;

  // Mobile keyboards can resize only the visual viewport, leaving fixed elements underneath.
  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    function fit() {
      const sheet = dialog.current;
      if (!sheet) return;
      sheet.style.setProperty('--chat-height', viewport.height + 'px');
      sheet.style.setProperty('--chat-bottom', Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px');
      if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
    }
    fit();
    viewport.addEventListener('resize', fit);
    viewport.addEventListener('scroll', fit);
    return () => {
      viewport.removeEventListener('resize', fit);
      viewport.removeEventListener('scroll', fit);
    };
  }, []);

  // Keep the composer at one line when empty and let long drafts scroll after four.
  useLayoutEffect(() => {
    const field = input.current;
    if (CSS.supports('field-sizing', 'content')) return;
    field.style.height = 'auto';
    field.style.height = field.scrollHeight + 'px';
  }, [draft]);

  function send(text) {
    const question = text.trim();
    if (busy || !question) return;
    const answer = answerQuoteQuestion(question, quotes, coverage, last?.items[0]);
    setMessages(history => [...history, { ...answer, question, shown: 0, done: false }]);
    setDraft('');
    follow.current = true;
    setLatest(true);
  }
  function finish() {
    setMessages(history => history.map((turn, i) => i === history.length - 1
      ? { ...turn, shown: turn.text.length, done: true } : turn));
  }
  // One timer per turn. Closing the sheet or resetting the conversation cancels it.
  useEffect(() => {
    if (!busy) return;
    let timer;
    function advance() {
      setMessages(history => {
        const turn = history.at(-1);
        if (!turn || turn.done) return history;
        const end = turn.text.indexOf(' ', turn.shown + 3);
        const shown = still || end < 0 ? turn.text.length : end + 1;
        return [...history.slice(0, -1), { ...turn, shown, done: shown === turn.text.length }];
      });
      if (!still) timer = setTimeout(advance, 58);
    }
    timer = setTimeout(advance, still ? 0 : 680);
    return () => clearTimeout(timer);
  }, [busy, still, setMessages]);
  useLayoutEffect(() => {
    if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, draft]);
  function trackPosition() {
    const { scrollHeight, scrollTop, clientHeight } = log.current;
    follow.current = scrollHeight - scrollTop - clientHeight < 38;
    setLatest(follow.current);
  }
  function reset() {
    dialog.current.querySelector('h2')?.focus({ preventScroll:true });
    setMessages([]);
    setDraft('');
    setLatest(true);
    follow.current = true;
  }
  return <Dialog.Content ref={dialog} className="asa-chat" dir="rtl" aria-describedby={undefined}
    onCloseAutoFocus={onClose}
    onOpenAutoFocus={event => {
      event.preventDefault();
      event.target.querySelector('h2')?.focus({ preventScroll:true });
    }}>
    <header>
      <Dialog.Close aria-label="بستن گفتگو"><X size={19} /></Dialog.Close>
      <Dialog.Title tabIndex={-1}>آسا، دستیار بیمه</Dialog.Title>
      {messages.length > 0 && <button type="button" aria-label="گفت‌وگوی تازه" onClick={reset}><SquarePen size={18}/></button>}
    </header>
    <div className="asa-log" ref={log} onScroll={trackPosition}>
      {!messages.length ? <div className="asa-intro">
        <AsaPortrait className="asa-portrait" label="سلام به آسا" mood={draft.trim() ? 'listening' : 'idle'}/>
        <h3>چطور کمکت کنم؟</h3>
        <div className="asa-prompts" role="group" aria-label="سؤال‌های پیشنهادی">
          {suggestions.map(([topic, Icon, question]) =>
            <button type="button" key={topic} data-topic={topic} onClick={() => send(question)}>
              <Icon size={16} aria-hidden/>{question}
            </button>)}
        </div>
      </div> : messages.map((turn, i) => <div className="asa-turn" key={i}>
        <p className="asa-question" dir="auto">{turn.question}</p>
        <div className="asa-reply">
          <Asa mood={turn.done ? 'done' : turn.shown ? 'speaking' : 'thinking'}/>
          <div>
            {!turn.shown ? <span className="asa-thinking"><i/><i/><i/></span> :
              <p aria-hidden={!turn.done}>{turn.text.slice(0, turn.shown)}</p>}
            {turn.done && !turn.comparison && turn.items.map(item => <button type="button" className="asa-result" key={item.id} onClick={() => showQuote(item.id)}>
              <img src={'/assets/insurers/' + item.logo} alt=""/>
              <span>{item.name}<small>{toman(item.price)}</small></span><small className="asa-view">مشاهده<ChevronLeft size={16}/></small>
            </button>)}
          </div>
        </div>
        {turn.done && turn.comparison && <QuotePair inChat items={turn.items} initialCity={turn.city} onSelect={item => showQuote(item.id)}/>}
      </div>)}
    </div>
    <div role="status" className="sr-only">{thinking ? 'آسا در حال بررسیه' : last?.done ? last.text : ''}</div>
    <footer>
      {!latest && <button className="asa-latest" type="button" aria-label="آخرین پیام" onClick={() => { log.current.scrollTop = log.current.scrollHeight; trackPosition(); }}><ArrowDown size={17}/></button>}
      <form data-busy={!!busy} data-ready={!!draft.trim()} onSubmit={event => {
        event.preventDefault();
        event.stopPropagation();
        send(draft);
      }}>
        <textarea ref={input} rows={1} maxLength={500} placeholder="از آسا بپرس…" aria-label="سؤال شما"
          enterKeyHint="send" value={draft} onChange={event => setDraft(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault(); send(draft);
            }
          }}/>
        {busy
          ? <button type="button" key="finish" aria-label="نمایش کامل پاسخ" onClick={finish}><Square size={13} fill="currentColor"/></button>
          : <button type="submit" key="send" disabled={!draft.trim()} aria-label="ارسال"><ArrowUp size={21}/></button>}
      </form>
    </footer>
  </Dialog.Content>;
}

// Only count time on the visible list. The portfolio preloads neighbouring phones.
function FloatingTrigger({ active, resume, triggerRef }) {
  const [visible, setVisible] = useState(false);
  const anchor = useRef(null);
  useEffect(() => {
    if (!active || visible) return;
    let timer;
    function reveal() { setVisible(true); }
    function onScroll() {
      if (window.scrollY >= 100) reveal();
    }
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry.isIntersecting) timer = setTimeout(reveal, 4000);
    });
    observer.observe(anchor.current);
    window.addEventListener('scroll', onScroll, { passive:true });
    onScroll();
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [active, visible]);
  return <div ref={anchor} className="asa-dock">
    {visible && <Dialog.Trigger ref={triggerRef} className="asa-trigger"
      onBlur={event => { delete event.currentTarget.dataset.restored; }}
      aria-label={resume ? 'ادامهٔ گفت‌وگو با آسا' : 'از آسا بپرس'}>
      <Asa/>
    </Dialog.Trigger>}
  </div>;
}

export function QuoteAssistant({ active, preview, contextKey, quotes, coverage }) {
  const [open, setOpen] = useState(['chat', 'city', 'match'].includes(preview));
  const [messages, setMessages] = useState(() => {
    const question = { chat: pairQuestion, city: 'کدوم بیمه توی مشهد شعبه‌های بیشتری داره؟' }[preview];
    if (!question) return [];
    return [{ ...answerQuoteQuestion(question, quotes, coverage), question, done: false, shown: 0 }];
  });
  const still = useReducedMotion();
  const target = useRef(null);
  const triggerRef = useRef(null);
  // Invalidate stale answers without remounting the entry button on each price change.
  const previousContext = useRef(contextKey);
  useEffect(() => {
    if (previousContext.current !== contextKey) setMessages([]);
    previousContext.current = contextKey;
  }, [contextKey]);
  return <Dialog.Root open={open} onOpenChange={next => {
    if (!next && messages.at(-1)?.done === false) {
      const turn = messages.at(-1);
      setMessages([...messages.slice(0,-1), { ...turn, done:true, shown:turn.text.length }]);
    }
    setOpen(next);
  }}>
    <FloatingTrigger active={active} triggerRef={triggerRef} resume={messages.length > 0}/>
    <Dialog.Portal>
      <Dialog.Overlay className="asa-overlay" />
      <Chat quotes={quotes} coverage={coverage} messages={messages} setMessages={setMessages}
        showQuote={id => { target.current = id; setOpen(false); }}
        onClose={event => {
          if (!target.current) {
            // Let Radix restore focus without highlighting the launcher until the next Tab.
            if (triggerRef.current) triggerRef.current.dataset.restored = '';
            return;
          }
          const card = document.getElementById('quote-' + target.current);
          target.current = null;
          if (!card) return;
          event.preventDefault();
          card.querySelector('a').focus({ preventScroll: true });
          card.scrollIntoView({ behavior: still ? 'instant' : 'smooth', block: 'center' });
          if (!still) card.animate([{borderColor:'#4a7cdd'}, {borderColor:'#e2e8f1'}], {duration:1250});
        }} />
    </Dialog.Portal>
  </Dialog.Root>;
}
