import { PLAYER, TYPES } from "./run";

const ink = "#000";
const light = { mint: "#08794f", green: "#159261", line: "#47ac89", gravel: "#84c5ae" };
const dark = { mint: "#4dedaa", green: "#22bd88", line: "#258963", gravel: "#21614d" };

// Silhouettes from Bitpin's offline illustration, in the original drawing units.
const runnerShape = new Path2D("M0 24L4 24L4 32L8 32L8 36L12 36L12 40L16 40L16 44L28 44L28 40L32 40L32 36L36 36L36 32L40 32L40 8L44 8L44 4L48 4L48 0L80 0L80 4L84 4L84 8L87 8L87 20L64 20L64 24L80 24L80 28L60 28L60 40L69 40L69 48L65 48L65 44L60 44L60 52L56 52L56 60L52 60L52 68L24 68L24 64L20 64L20 60L16 60L16 52L12 52L12 48L8 48L8 44L4 44L4 40L0 40Z");
const cactusShape = new Path2D("M-5 0L-5 -33L-13 -33L-13 -36L-16 -36L-16 -39L-19 -39L-19 -55L-16 -55L-16 -58L-12 -58L-12 -55L-9 -55L-9 -41L-5 -41L-5 -70L-2 -70L-2 -73L2 -73L2 -70L5 -70L5 -41L9 -41L9 -59L12 -59L12 -62L15 -62L15 -59L19 -59L19 -38L16 -38L16 -35L5 -35L5 0Z");
const lowShape = new Path2D("M0 5H4V10H14V7H23V4H39V8H43V3H46V0H65V3H68V12H56V15H64V18H44V21H18V18H10V15H5V12H0Z");

function rect(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function star(c, x, y, size, color) {
  rect(c, color, x - size, y, 2 * size + 1, 1);
  rect(c, color, x, y - size, 1, 2 * size + 1);
}

function desert(c, width, height, ground, distance, colors) {
  c.clearRect(0, 0, width, height);

  rect(c, colors.line, 0, ground, width, 2);
  const shift = Math.round(distance) % 264;
  for (let x = -shift; x < width; x += 264) {
    c.clearRect(x + 24, ground, 18, 2);
    rect(c, colors.line, x + 24, ground - 2, 18, 2);
    rect(c, colors.line, x + 22, ground - 1, 3, 2);
    rect(c, colors.line, x + 41, ground - 1, 3, 2);
    for (let i = 0; i < 17; i++) {
      rect(c, colors.gravel, x + 15 * i, ground + 8 + (i * 13 % 15), i % 4 ? 2 : 5, 2);
    }
  }
}

// Snap each pose to the same grid. The planted foot stays level while
// the lifted foot folds under the hip, then the two swap on the next beat.
function leg(c, x, raised, low, mint) {
  const hip = low ? -11 : -16;
  if (raised) {
    rect(c, mint, x, hip, 6, 5);
    rect(c, mint, x + 3, hip + 3, 6, 3);
  } else {
    rect(c, mint, x, hip, 6, 6);
    rect(c, mint, x, hip + 5, 3, -hip - 5);
    rect(c, mint, x, -3, 7, 3);
  }
}

function runner(c, run, ground, idle, time, hit, mint) {
  const running = !(idle || hit || run.height || run.velocity || run.landing);
  const left = Math.floor(run.distance / 28) % 2 === 0;
  const low = run.duck;
  c.save();
  c.translate(PLAYER, Math.round(ground - run.height));
  leg(c, -13, running && left, low, mint);
  leg(c, 0, running && !left, low, mint);
  c.fillStyle = mint;
  if (low) {
    c.translate(-34, -30);
    c.fill(lowShape);
  } else {
    c.translate(-32, -58);
    c.scale(2 / 3, 2 / 3);
    c.fill(runnerShape);
  }
  c.globalCompositeOperation = "destination-out";
  const eyeX = low ? 48 : 52;
  const eyeY = low ? 5 : 8;
  if (hit) {
    rect(c, ink, eyeX - 2, eyeY - 2, 8, 8);
    c.globalCompositeOperation = "source-over";
    rect(c, mint, eyeX, eyeY, 4, 4);
  } else {
    rect(c, ink, eyeX, eyeY, 4, idle && time % 3.8 > 3.66 ? 1 : 4);
  }
  c.restore();
}

function token(c, x, y, type, time, mint) {
  c.save();
  c.translate(Math.round(x), Math.round(y + Math.sin(time * 4 + TYPES.indexOf(type)) * 2));
  c.fillStyle = mint;
  if (type === "USDT") {
    c.fill(new Path2D("M-17 -3L-10 -14H10L17 -3L0 14Z"));
  } else {
    for (const [dy, w] of [[0, 16], [2, 22], [4, 26], [7, 30]]) {
      rect(c, mint, -w / 2, dy - 15, w, 30 - dy * 2);
    }
  }
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = ink;
  c.translate(0, -1);
  if (type === "BTC") {
    c.rotate(.23);
    c.font = "bold 18px Arial";
    c.textAlign = "center";
    c.fillText("B", 0, 6);
    for (const x of [-3, 1]) {
      rect(c, ink, x, -9, 2, 3);
      rect(c, ink, x, 6, 2, 3);
    }
  } else if (type === "USDT") {
    rect(c, ink, -7, -7, 14, 3);
    rect(c, ink, -2, -6, 4, 14);
    c.beginPath();
    c.ellipse(0, 0, 8, 2, 0, 0, 2 * Math.PI);
    c.strokeStyle = ink;
    c.lineWidth = 1.4;
    c.stroke();
  } else if (type === "ETH") {
    c.fill(new Path2D("M0 -10 L6 0 L0 3 L-6 0 Z M-6 2 L0 5 L6 2 L0 10 Z"));
  } else if (type === "SOL") {
    c.fill(new Path2D("M-8 -4l3 -3h13l-3 3Z M-8 -1.5h13l3 3h-13Z M-8 7l3 -3h13l-3 3Z"));
  } else {
    c.strokeStyle = ink;
    c.lineWidth = 2.6;
    c.stroke(new Path2D("M-7 -7 Q0 3 7 -7 M-7 7 Q0 -3 7 7"));
  }
  c.restore();
}

function cactus(c, x, ground, size, green) {
  c.save();
  c.translate(Math.round(x), ground);
  c.scale(size * .72, size * .62);
  c.fillStyle = green;
  c.fill(cactusShape);
  c.restore();
}

// Pixel poses share a fixed body and a clear gap above a crouching runner.
const wings = [
  new Path2D("M-5 0V-8H0V-13H5V-18H10V-22H19V-19H16V-14H13V-6H9V0Z"),
  new Path2D("M-6 1V-4H3V-7H11V-10H23V-6H19V-3H14V1Z"),
  new Path2D("M-6 0H10V6H14V10H17V14H9V12H4V9H0V6H-4Z"),
];
function bird(c, x, centerY, time, green) {
  const phase = Math.floor(time * 10) % 4;
  c.save();
  c.translate(Math.round(x), centerY + (phase === 0 ? 1 : 0));
  c.fillStyle = green;
  c.fill(wings[phase === 3 ? 1 : phase]);
  rect(c, green, -25, -5, 10, 3);
  rect(c, green, -19, -8, 12, 9);
  rect(c, green, -16, -11, 7, 4);
  rect(c, green, -12, -3, 24, 8);
  rect(c, green, -7, 5, 15, 3);
  rect(c, green, 11, -1, 7, 4);
  rect(c, green, 16, -4, 8, 3);
  c.clearRect(-16, -7, 3, 3);
  c.restore();
}

export function paint(c, scene, run, state, time) {
  const { width, height, ground } = scene;
  const colors = scene.dark ? dark : light;
  const { mint, green } = colors;
  const ready = state === "ready";
  const dist = run.distance;
  desert(c, width, height, ground, dist, colors);
  if (ready) {
    const x = width * .58;
    cactus(c, x, ground, 1, green);
    for (let j = -2; j <= 2; j++) {
      token(c, x + Math.min(width * .108, 72) * j, ground - 128 + 21 * j * j, TYPES[j + 2], time, mint);
    }
  }
  for (const o of run.obstacles) {
    const x = o.x - dist;
    if (x > width + 60) continue;
    if (o.type === "bird") bird(c, x, ground - o.bottom - 13, time, green);
    else if (o.type === "pair") {
      cactus(c, x + 13, ground, 1.08, green);
      cactus(c, x - 15, ground, .72, green);
    } else cactus(c, x, ground, 1, green);
  }
  for (const coin of run.tokens) {
    if (coin.x - dist <= width + 18) token(c, coin.x - dist, ground - coin.y, coin.type, time, mint);
  }
  runner(c, run, ground, ready, time, state === "over", mint);
  for (const fx of run.effects) {
    c.globalAlpha = Math.min(1, fx.ttl * 5);
    if (fx.text) {
      c.fillStyle = mint;
      c.font = "bold 17px monospace";
      c.textAlign = "center";
      c.fillText(fx.text, fx.x, ground - fx.y);
    } else star(c, fx.x, ground - fx.y, 2, mint);
  }
  c.globalAlpha = 1;
}
