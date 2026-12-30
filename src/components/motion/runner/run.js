// Fixed world units. The camera changes with the viewport, physics never do.
export const PLAYER = 83;
export const TYPES = ["USDT", "BTC", "ETH", "SOL", "XRP"];
export const STEP = 1 / 120;

export function createRun() {
  return {
    distance: 0, speed: 265, elapsed: 0, height: 0, velocity: 0, landing: 0,
    duck: false, released: false, buffer: 0, coins: 0, streak: 0, bonus: 0, score: 0,
    obstacles: [], tokens: [], effects: [], next: 425, gate: 0,
  };
}

function addGate(run) {
  const x = run.next;
  const n = run.gate++;
  // Base difficulty on the speed at the encounter, not on camera width.
  const speed = Math.min(440, Math.sqrt(265 ** 2 + 2 * 4.5 * (x - PLAYER)));
  const difficulty = (speed - 265) / 175;
  const flying = n >= 4 && (n === 4 || Math.random() < .18 + .16 * difficulty)
    && run.obstacles.at(-1)?.type !== "bird";
  const double = !flying && n >= 2 && Math.random() < .2 + .25 * difficulty;
  // A low bird needs a jump, a middle bird a duck. Let high ones pass.
  const bottom = flying ? (n === 4 ? 36 : [9, 36, 36, 72][Math.floor(Math.random() * 4)]) : 0;
  run.obstacles.push({
    x, type: flying ? "bird" : double ? "pair" : "cactus", bottom,
    width: flying ? 48 : double ? 57 : 31, height: flying ? 22 : double ? 48 : 44,
  });
  const count = n % 3 === 1 ? 1 : 3;
  for (let j = 0; j < count; j++) {
    const offset = j - (count - 1) / 2;
    run.tokens.push({
      x: x + offset * speed * .195,
      y: bottom >= 36 ? 15 : 115 - offset ** 2 * 36,
      type: TYPES[(n + j) % TYPES.length],
    });
  }
  run.next += speed * (1.33 - .43 * difficulty + Math.random() * .55);
}

export function jump(run) {
  if (run.height > 0) {
    if (run.velocity < 0 && run.height < 37) run.buffer = .11;
    return false;
  }
  run.duck = false;
  run.released = false;
  run.velocity = 603;
  run.landing = 0;
  run.buffer = 0;
  return true;
}

function sparks(run, x, y, count) {
  for (let i = 0; i < count; i++) {
    const a = i * Math.PI * 2 / count;
    run.effects.push({ x, y, dx: 84 * Math.cos(a), dy: 65 * Math.sin(a) + 35, ttl: .32 });
  }
}

export function advance(run, width, sound) {
  run.elapsed += STEP;
  run.speed = Math.min(440, run.speed + STEP * 4.5);
  run.distance += run.speed * STEP;
  while (run.next < run.distance + width + 160) addGate(run);
  run.buffer -= STEP;
  run.landing = Math.max(0, run.landing - STEP);
  if (run.height || run.velocity) {
    // Even a quick tap clears a cactus. Holding keeps the full arc.
    if (run.released && run.height >= 55 && run.velocity > 270) run.velocity = 270;
    if (run.duck) run.velocity = Math.min(-260, run.velocity);
    run.velocity -= STEP * (run.duck ? 4400 : 1760);
    run.height += run.velocity * STEP;
    if (run.height <= 0) {
      run.height = run.velocity = 0;
      run.landing = .035;
      if (run.buffer > 0 && !run.duck) {
        jump(run);
        sound("toss");
      }
    }
  }

  for (const fx of run.effects) {
    fx.ttl -= STEP;
    fx.x += fx.dx * STEP;
    fx.y += fx.dy * STEP;
    if (!fx.text) fx.dy -= 300 * STEP;
  }
  run.effects = run.effects.filter(fx => fx.ttl > 0);
  const x = run.distance + PLAYER;
  const top = run.height + (run.duck ? 26 : 53);
  while (run.obstacles[0]?.x < run.distance - 65) run.obstacles.shift();
  for (const obstacle of run.obstacles) {
    const { bottom } = obstacle;
    const dx = obstacle.x - x;
    const edge = obstacle.width / 2 - 5;
    // Keep the tail and the tips of the spikes out of the hit area.
    if (dx < edge + 21 && dx > -edge - 13 &&
      run.height + 4 < bottom + obstacle.height && top - 4 > bottom) {
      sound("bump");
      return false;
    }
  }
  run.tokens = run.tokens.filter(token => {
    const dx = token.x - x;
    if (dx < -32) {
      run.streak = 0;
      return false;
    }
    if (dx > 35 || dx < -24 || token.y > top + 13 || token.y < run.height - 13) return true;
    run.coins++;
    run.streak++;
    const extra = run.streak === 5;
    if (extra) run.streak = 0;
    run.bonus += extra ? 60 : 10;
    sparks(run, token.x - run.distance, token.y, extra ? 10 : 7);
    run.effects.push({
      x: token.x - run.distance, y: token.y + 21, ttl: .64, dx: 18, dy: 66,
      text: extra ? "+60" : "+10",
    });
    sound(extra ? "paid" : "glint");
    return false;
  });
  run.score = Math.floor(run.distance / 25) + run.bonus;
  return true;
}
