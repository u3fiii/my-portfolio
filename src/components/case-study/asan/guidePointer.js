// The same glass disc follows live controls in every embedded phone.
// Position and pressure belong to different layers so pressing can't shift the tip.
export function createGuidePointer(doc) {
  const pointer = doc.createElement("div");
  const disc = doc.createElement("span");
  pointer.className = "asan-guide-pointer";
  pointer.setAttribute("aria-hidden", "true");
  pointer.append(disc);
  doc.body.append(pointer);

  let point;
  let frame;
  let hide;
  let pressure;
  const center = node => {
    const rect = node.getBoundingClientRect();
    return { x:rect.left + rect.width/2, y:rect.top + rect.height/2 };
  };
  function position(x, y) {
    point = {x, y};
    pointer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }
  function approach(node, duration, bend) {
    clearTimeout(hide);
    cancelAnimationFrame(frame);
    const goal = center(node);
    // Re-enter near the next action after a long hold or a change of scene.
    const from = !point || pointer.style.opacity === "0"
      ? { x:goal.x + (goal.x < 188 ? 64 : -64), y:goal.y + (goal.y > 690 ? -58 : 58) }
      : point;
    const dx = goal.x - from.x, dy = goal.y - from.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const arc = bend ?? (dx > 0 ? -1 : 1) * Math.min(37, distance * .19);
    const pull = Math.min(7, distance * .055);
    const overshoot = Math.min(5, distance * .034);
    const start = performance.now();
    const smooth = t => t*t*(3 - 2*t);
    pointer.style.opacity = "1";
    function move() {
      const t = Math.min(1, (performance.now() - start) / duration);
      const target = center(node);
      const u = Math.min(1, Math.max(0, (t - .16) / .60));
      const progress = smooth(u);
      // A tiny preparation against the direction of travel, then a soft correction.
      const extra = t < .16 ? -pull * smooth(t/.16)
        : t < .76 ? -pull + (pull + overshoot)*progress
        : overshoot * (1 - smooth((t - .76)/.24));
      const curve = 4 * arc * progress * (1 - progress);
      position(from.x + (target.x - from.x)*progress + (dx*extra - dy*curve)/distance,
        from.y + (target.y - from.y)*progress + (dy*extra + dx*curve)/distance);
      if (t < 1) frame = requestAnimationFrame(move);
    }
    move();
  }
  function press(node, hold = 0) {
    cancelAnimationFrame(frame);
    function follow() {
      const {x, y} = center(node);
      position(x,y);
      if (hold) frame = requestAnimationFrame(follow);
    }
    follow();
    pointer.style.opacity = "1";
    pressure?.cancel();
    const duration = 355 + hold;
    pressure = disc.animate([
      {scale:1, offset:0},
      {scale:.73, offset:100/duration},
      {scale:.73, offset:(132+hold)/duration},
      {scale:1.055, offset:(248+hold)/duration},
      {scale:1, offset:1},
    ], {duration, easing:"linear"});
  }
  function release(node, keepVisible) {
    cancelAnimationFrame(frame);
    const {x, y} = center(node);
    position(x, y);
    // Rest just above the selected tab without covering its label.
    if (keepVisible && node.matches(".pair-stat")) {
      hide = setTimeout(() => {
        position(x, y - 25);
        pointer.animate([{translate:"0 25px"}, {translate:"0 -1px",offset:.8}, {translate:"0 0"}],
          { duration:255, easing:"ease-out" });
        pointer.style.opacity = ".62";
      }, 222);
    } else if (!keepVisible) {
      hide = setTimeout(() => { pointer.style.opacity = "0"; }, 225);
    }
  }
  return { approach, press, release, destroy() {
    clearTimeout(hide);
    cancelAnimationFrame(frame);
    pressure?.cancel();
    pointer.remove();
  }};
}
