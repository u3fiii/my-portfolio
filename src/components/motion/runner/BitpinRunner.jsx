import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowCounterClockwise, Pause, Play, SpeakerHigh, SpeakerSlash, Trophy } from "@phosphor-icons/react";
import { playUiSound } from "../../../lib/uiSounds";
import { advance, createRun, jump, STEP } from "./run";
import { paint } from "./art";
import "./runner.css";

const bestKey = "bitpin-runner-best";
const digits = value => String(value).padStart(5, "0");

function readBest() {
  try { return Number(localStorage.getItem(bestKey)) || 0; }
  catch { return 0; }
}

export function BitpinRunner() {
  const canvas = useRef(null);
  const surface = useRef(null);
  const actions = useRef(null);
  const muted = useRef(true);
  const pressed = useRef(false);
  const [silent, setSilent] = useState(true);
  const [status, setStatus] = useState("ready");
  const [stats, setStats] = useState(() => ({ best: readBest(), score: 0, streak: 0, coins: 0 }));
  const running = status === "running";
  const over = status === "over";
  const paused = status === "paused";
  const label = over ? "Run again" : paused ? "Resume" : "Start run";

  useEffect(() => {
    const field = surface.current;
    const screen = canvas.current;
    const c = screen.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let state = "ready", run = createRun(), best = readBest();
    let scene, visible = false, frame = 0, last = 0, debt = 0, idle = 0, ended = 0;
    const sound = name => { if (!muted.current) playUiSound(name); };

    function syncStats() {
      const { score, streak, coins } = run;
      setStats({ best, score, streak, coins });
    }
    function draw() {
      if (scene) paint(c, scene, run, state, state === "ready" ? idle : run.elapsed);
    }
    function schedule() {
      if (frame || !visible || document.hidden) return;
      if (state === "running" || (state === "ready" && !reduce.matches)) frame = requestAnimationFrame(loop);
    }
    function change(next) {
      state = next;
      setStatus(next);
      last = 0;
      draw();
      schedule();
    }
    function loop(now) {
      frame = 0;
      const elapsed = last ? Math.min((now - last) / 1000, .08) : 0;
      last = now;
      if (state === "running") {
        const previous = run.score, streak = run.streak;
        debt += elapsed;
        while (debt >= STEP) {
          debt -= STEP;
          if (!advance(run, scene.width, sound)) {
            ended = now;
            best = Math.max(readBest(), best, run.score);
            try { localStorage.setItem(bestKey, String(best)); } catch { /* Session only. */ }
            syncStats();
            change("over");
            return;
          }
        }
        if (previous !== run.score || streak !== run.streak) syncStats();
      } else if (state === "ready") idle += elapsed;
      draw();
      schedule();
    }
    function pause() {
      if (state === "running") {
        run.duck = false;
        change("paused");
      }
    }
    function activate() {
      if (state === "over" && performance.now() - ended < 300) return;
      field.focus({ preventScroll: true });
      if (state === "running") {
        if (jump(run)) sound("toss");
      } else {
        if (state !== "paused") {
          run = createRun();
          jump(run);
          debt = 0;
          syncStats();
        }
        change("running");
        sound("tick");
      }
    }
    function duck(value) {
      if (state === "running") {
        run.duck = value;
        if (value) run.buffer = 0;
      }
    }
    function key(event) {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (!["Space", "Enter", "ArrowUp", "ArrowDown", "KeyP", "Escape"].includes(event.code)) return;
      event.preventDefault();
      if (event.repeat) return;
      if (event.code === "ArrowDown") duck(true);
      else if (event.code === "Escape") pause();
      else if (event.code === "KeyP") {
        if (state === "paused") activate();
        else pause();
      } else activate();
    }
    function releaseJump() {
      if (state === "running") run.released = true;
    }
    function release(event) {
      if (event.code === "ArrowDown") duck(false);
      if (["Space", "ArrowUp", "Enter"].includes(event.code)) releaseJump();
    }
    function resize() {
      const { clientWidth: w, clientHeight: h } = screen;
      if (!w || !h) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(482, w);
      const height = Math.round(width / w * h);
      const ground = height - 33;
      scene = { width, height, ground, dark: document.documentElement.classList.contains("dark") };
      screen.width = Math.round(w * ratio);
      screen.height = Math.round(h * ratio);
      c.setTransform(screen.width / width, 0, 0, screen.height / height, 0, 0);
      draw();
    }
    function visibility() {
      if (!visible || document.hidden) {
        pause();
        cancelAnimationFrame(frame);
        frame = last = 0;
      } else schedule();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .45;
      visibility();
    }, { threshold: [.45] });
    const theme = new MutationObserver(() => {
      if (!scene) return;
      scene.dark = document.documentElement.classList.contains("dark");
      draw();
    });
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    const size = new ResizeObserver(resize);
    resize();
    observer.observe(field);
    size.observe(screen);
    actions.current = { activate, pause, duck, releaseJump };
    field.addEventListener("keydown", key);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", visibility);
    reduce.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      size.disconnect();
      theme.disconnect();
      field.removeEventListener("keydown", key);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
      reduce.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div className="bit-run case-study__ui" data-state={status}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) actions.current?.pause(); }}>
      <div className="bit-run__board">
        <div className="bit-run__hud">
          <div className="bit-run__score">
            <span aria-label="Score">{digits(stats.score)}</span>
            <span aria-label="Best score"><Trophy weight="bold" />{digits(stats.best)}</span>
          </div>
          <div className="bit-run__chain" aria-label={`${stats.streak} of 5 consecutive coins`}>
            {[1, 2, 3, 4, 5].map(i => <i key={i} data-lit={i <= stats.streak} />)}
          </div>
          <div className="bit-run__actions">
            <button type="button" aria-label={silent ? "Enable game sounds" : "Mute game sounds"} onClick={() => {
              muted.current = !muted.current;
              setSilent(muted.current);
              if (!muted.current) playUiSound("tick");
              if (running) surface.current.focus({ preventScroll: true });
            }}>{silent ? <SpeakerSlash /> : <SpeakerHigh />}</button>
            {(running || paused) && <button type="button" aria-label={paused ? "Resume game" : "Pause game"}
              onClick={() => {
                surface.current.focus({ preventScroll: true });
                if (paused) actions.current.activate();
                else actions.current.pause();
              }}>
              {paused ? <Play weight="fill" /> : <Pause weight="fill" />}
            </button>}
          </div>
        </div>
        <div className="bit-run__field" tabIndex={0} role="button" aria-label={running ? "Jump" : label}
          aria-describedby="bit-run-guide" ref={surface}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return;
            pressed.current = running;
            if (running) {
              e.currentTarget.setPointerCapture(e.pointerId);
              actions.current.activate();
            }
          }}
          onLostPointerCapture={() => actions.current.releaseJump()}
          onClick={e => { if (!pressed.current || e.detail === 0) actions.current.activate(); }}>
          <canvas ref={canvas} aria-hidden="true" />
          {!running && (
            <div className="bit-run__overlay">
              {(over || paused) && <div>
                <strong>{paused ? "Paused" : "Run over"}</strong>
                <span>{stats.score} points · {stats.coins} {stats.coins === 1 ? "coin" : "coins"}</span>
              </div>}
              <span className="bit-run__cta">
                {over ? <ArrowCounterClockwise weight="bold" /> : <Play weight="fill" />}{label}
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="bit-run__bar" id="bit-run-guide">
        <span className="bit-run__keyboard"><kbd>Space</kbd> Jump <kbd>↓</kbd> Hold to duck</span>
        <span className="bit-run__touch">{running ? "Hold ↓ to duck" : "Tap to play"}</span>
        <span className="bit-run__points">+10 per coin <b>·</b> +50 for five in a row</span>
        <div className="bit-run__buttons">
          <button type="button" disabled={!running} aria-label="Hold to duck"
            onPointerDown={e => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              actions.current.duck(true);
            }}
            onLostPointerCapture={() => actions.current.duck(false)}
            onKeyDown={e => { if (e.key === " ") actions.current.duck(true); }}
            onKeyUp={() => actions.current.duck(false)}
            onBlur={() => actions.current.duck(false)}>
            <ArrowDown weight="bold" /> Duck
          </button>
          <button type="button" disabled={!running}
            onPointerDown={e => {
              if (e.isPrimary && e.button === 0) {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                actions.current.activate();
              }
            }}
            onLostPointerCapture={() => actions.current.releaseJump()}
            onClick={e => { if (e.detail === 0) actions.current.activate(); }}>
            <ArrowUp weight="bold" /> Jump
          </button>
        </div>
      </div>
      <span className="sr-only" role="status">{over ? `Run over. ${stats.score} points. Best ${stats.best}.` : status}</span>
    </div>
  );
}
