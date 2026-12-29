const send = '.asa-chat button[type="submit"]';
export const askAsa = [
  [180, ".offer-list", "scroll"],
  [1320, ".asa-trigger", { bend:16 }],
  [1620, ".asa-chat textarea", { text:"تو مشهد کدوم بیمه شعبه بیشتری داره؟" }],
  [2850, send, { bend:15, travel:460 }],
  [4450, ".asa-chat textarea", { text:"هر قسطش چقدره؟" }],
  [5250, send, { bend:12, travel:420 }],
  [7800, ".asa-turn:nth-child(2) .asa-result", { bend:-21, travel:540 }],
];

// The chat returns focus to the actual quote link as its dialog closes.
// Follow that link so the landing stays correct if offers are reordered.
export function attachAsaPreview(doc) {
  const view = doc.defaultView;
  let frame, selected, following = false;
  const events = new AbortController();
  const options = { capture:true, signal:events.signal };
  doc.body.classList.add("asa-preview");

  function stop() {
    following = false;
    cancelAnimationFrame(frame);
    selected?.classList.remove("asa-pick");
    selected = null;
  }
  for (const type of ["pointerdown", "wheel", "keydown"]) doc.addEventListener(type, stop, options);
  doc.addEventListener("click", event => {
    if (event.isTrusted && event.target.closest('.asa-chat [aria-label="گفت‌وگوی تازه"]')) {
      event.target.closest(".asa-chat").classList.remove("asa-scripted");
    }
    if (event.target.closest(".asa-result, .asa-chat .pair-actions button")) following = true;
  }, options);

  function reveal(event) {
    const card = event.target.closest(".offer-card");
    if (!following || !card || view.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    following = false;
    selected = card;
    const start = view.scrollY;
    const rect = card.getBoundingClientRect();
    const header = doc.querySelector(".flow-header")?.getBoundingClientRect().bottom ?? 0;
    const distance = rect.top + rect.height/2 - (view.innerHeight + header)/2;
    const began = performance.now();
    function glide(now) {
      const t = Math.min(1, Math.max(0, (now - began) / 850));
      const progress = t*t*t * (10 + t * (6*t - 15));
      view.scrollTo({ top:start + distance * progress, behavior:"instant" });
      if (t >= .68) card.classList.add("asa-pick");
      if (t < 1) frame = requestAnimationFrame(glide);
    }
    // Start after the app requests its own scrollIntoView.
    frame = requestAnimationFrame(glide);
  }
  doc.addEventListener("focusin", reveal);
  return () => {
    events.abort();
    doc.removeEventListener("focusin", reveal);
    stop();
    doc.body.classList.remove("asa-preview");
  };
}
