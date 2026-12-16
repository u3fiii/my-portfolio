import { useEffect, useRef, useState, useId } from "react";
import { CalendarBlank, CaretLeft, Clock, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const timeZone = "Asia/Tehran";
const dayLabel = new Intl.DateTimeFormat("fa-IR", { weekday: "long", timeZone });
const dateLabel = new Intl.DateTimeFormat("fa-IR", { month: "long", day: "numeric", timeZone });
const timeLabel = new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });
const serviceDate = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone });
const dayMs = 86_400_000;

export function makeDispatchDays(now = Date.now(), firstDay = 1) {
  const today = Date.parse(`${serviceDate.format(now)}T00:00:00+03:30`);
  return Array.from({ length: 4 }, (_, index) => {
    const date = today + (firstDay + index) * dayMs;
    return {
      date,
      slots: [9, 12, 15, 18].map((hour) => ({
        start: date + hour * 3_600_000,
        end: date + (hour + 3) * 3_600_000,
      })),
    };
  });
}

export function formatDispatchSlot(slot) {
  return `${dayLabel.format(slot.start)} ${dateLabel.format(slot.start)}، ${formatHours(slot)}`;
}

function formatHours(slot) {
  return `${timeLabel.format(slot.start)} تا ${timeLabel.format(slot.end)}`;
}

export function DispatchScheduleButton({ slot, onClick }) {
  return <button type="button" className="pindo-dispatch-schedule__trigger" aria-haspopup="dialog" onClick={onClick}>
    <CalendarBlank size={20} aria-hidden="true" />
    <span><strong>{slot ? "زمان ارسال" : "انتخاب زمان ارسال"}</strong>
      {slot && <small>{formatDispatchSlot(slot)}</small>}</span>
    <CaretLeft size={17} aria-hidden="true" />
  </button>;
}

function ScheduleSheet({ name, slot, firstDay, onClose, onSave }) {
  const title = useId();
  const panel = useRef(null);
  const reduce = useReducedMotion();
  const [days] = useState(() => makeDispatchDays(Date.now(), firstDay));
  const [day, setDay] = useState(() => days.find((item) => item.slots.some(({ start }) => start === slot?.start)) ?? days[0]);
  const [draft, setDraft] = useState(() => day.slots.find(({ start }) => start === slot?.start) ?? null);

  useEffect(() => { panel.current?.focus({ preventScroll: true }); }, []);

  return <div className="pindo-dispatch-schedule__overlay" onKeyDown={(event) => {
    if (event.key === "Escape") { event.stopPropagation(); onClose(); }
    if (event.key !== "Tab") return;
    const buttons = [...panel.current.querySelectorAll("button:not(:disabled)")];
    const index = buttons.indexOf(document.activeElement);
    if (index >= 0 && (event.shiftKey ? index > 0 : index < buttons.length - 1)) return;
    event.preventDefault();
    (event.shiftKey ? buttons.at(-1) : buttons[0]).focus();
  }}>
    <motion.div className="pindo-dispatch-schedule__scrim" onClick={onClose} aria-hidden="true"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .22 }} />
    <motion.section ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={title}
      className="pindo-dispatch-schedule__sheet" initial={reduce ? false : { y: "100%" }} animate={{ y: 0 }}
      exit={reduce ? { opacity: 0 } : { y: "100%" }} transition={{ duration: reduce ? 0 : .32, ease: [.22, 1, .36, 1] }}>
      <div className="pindo-dispatch-schedule__heading">
        <h2 id={title}>انتخاب زمان ارسال</h2>
        <button type="button" aria-label="بستن" onClick={onClose}><X size={20} /></button>
      </div>
      <p>{name ? `فروشنده در بازهٔ انتخابی، مرسولهٔ «${name}» رو ارسال می‌کنه.` : "فروشنده سفارش رو در بازهٔ انتخابی ارسال می‌کنه."}</p>
      <div className="pindo-dispatch-schedule__days" role="group" aria-label="روز ارسال">
        {days.map((item) => <button key={item.date} type="button" aria-pressed={day === item} onClick={() => {
          if (day !== item) { setDay(item); setDraft(null); }
        }}>{dayLabel.format(item.date)}<small>{dateLabel.format(item.date)}</small></button>)}
      </div>
      <div className="pindo-dispatch-schedule__slots" role="group" aria-label="بازهٔ ارسال">
        {day.slots.map((item) => <button key={item.start} type="button" aria-pressed={draft === item} onClick={() => setDraft(item)}>
          <Clock size={16} aria-hidden="true" />{formatHours(item)}
        </button>)}
      </div>
      <button type="button" className="pindo-dispatch-schedule__save" disabled={!draft} onClick={() => onSave(draft)}>تأیید زمان ارسال</button>
    </motion.section>
  </div>;
}

export function DispatchSchedule({ target, slot, onClose, onSave, onExitComplete }) {
  return <AnimatePresence onExitComplete={onExitComplete}>
    {target && <ScheduleSheet key={target.id} name={target.name} firstDay={target.firstDay} slot={slot} onClose={onClose} onSave={onSave} />}
  </AnimatePresence>;
}
