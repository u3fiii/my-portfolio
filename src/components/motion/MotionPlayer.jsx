import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { ArrowCounterClockwise, Pause, Play } from "@phosphor-icons/react";
import { Journey, positionJourney } from "./Journey";
import { animateLogo, EdunigoLogo } from "./EdunigoLogo";

async function loadVector(container, path, signal) {
  const [response, { default: lottie }] = await Promise.all([
    fetch(path, { signal }),
    import("lottie-web"),
  ]);
  if (!response.ok) throw new Error(path);
  const animationData = await response.json();
  if (signal.aborted) return;
  const item = lottie.loadAnimation({
    container, animationData, renderer: "svg", autoplay: false, loop: false,
  });
  return {
    duration: item.getDuration(),
    draw: seconds => item.goToAndStop(Math.min(seconds * item.frameRate, item.totalFrames - 1), true),
    destroy: () => item.destroy(),
  };
}

function loadArtwork(container, journey) {
  const animations = journey ? container.getAnimations({ subtree: true }) : animateLogo(container);
  // These two entrances were originally one-shots. Return to the first
  // pose during the hold so the next loop doesn't cut away mid-frame.
  const exit = container.querySelector(journey ? "svg" : ".startup-wordmark");
  animations.push(exit.animate(
    [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-5px)" }],
    { delay: journey ? 5700 : 2320, duration: journey ? 300 : 280, easing: "ease-in-out", fill: "forwards" },
  ));
  animations.forEach(a => a.pause());
  return {
    duration: journey ? 6 : 2.6,
    draw(seconds) {
      if (journey) positionJourney(container, seconds);
      for (const animation of animations) animation.currentTime = seconds * 1000;
    },
    destroy: () => animations.forEach(a => a.cancel()),
  };
}

function useDocumentVisible() {
  const [visible, setVisible] = useState(!document.hidden);
  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return visible;
}

// Mount a fresh stage on selection, preserving the viewer's playback settings.
export function Player({ clip, layout, children }) {
  const reduce = useReducedMotion();
  const [manualPlay, setManualPlay] = useState(null);
  const [speed, setSpeed] = useState(1);
  const playing = manualPlay ?? !reduce;
  return (
    <div className={`motion-player case-study__ui is-${layout}`}>
      <Stage key={clip.id} clip={clip} playing={playing} setPlaying={setManualPlay}
        speed={speed} setSpeed={setSpeed} />
      {children}
    </div>
  );
}

function Stage({ clip, playing, setPlaying, speed, setSpeed }) {
  const root = useRef(null);
  const vector = useRef(null);
  const video = useRef(null);
  const track = useRef(null);
  const time = useRef(null);
  const renderer = useRef(null);
  const duration = useRef(0);
  const position = useRef(0);
  const preview = useRef(!playing);
  const nearby = useInView(root, { once: true, margin: "320px 0px" });
  const visible = useInView(root, { amount: 0.15 });
  const active = useDocumentVisible();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const { id, title, videoId, path } = clip;
  const journey = id === "journey";
  const logo = id === "edunigo-logo";
  const paired = path && videoId;
  const moving = ready && playing && visible && active && !error;

  function draw(seconds) {
    position.current = seconds;
    renderer.current?.draw(seconds);
    track.current.value = seconds;
    track.current.style.setProperty("--progress", (seconds / duration.current) * 100 + "%");
    const label = seconds.toFixed(1) + " / " + duration.current.toFixed(1) + "s";
    if (time.current.textContent !== label) time.current.textContent = label;
  }

  function seek(seconds) {
    if (video.current) video.current.currentTime = seconds;
    draw(seconds);
  }

  useEffect(() => {
    if (!nearby || error) return;
    const controller = new AbortController();
    const { signal } = controller;
    const media = video.current;
    async function prepare() {
      if (journey || logo) renderer.current = loadArtwork(vector.current, journey);
      if (path) {
        const item = await loadVector(vector.current, path, signal);
        if (signal.aborted) return item?.destroy();
        renderer.current = item;
      }
      if (media && !media.readyState) {
        await new Promise((resolve, reject) => {
          media.addEventListener("loadedmetadata", resolve, { once: true, signal });
          media.addEventListener("error", reject, { once: true, signal });
          signal.addEventListener("abort", reject, { once: true });
        });
      }
      if (signal.aborted) return;
      duration.current = media?.duration ?? renderer.current.duration;
      track.current.max = duration.current;
      // Leave a legible still on screen when autoplay is disabled.
      seek(preview.current ? duration.current * .56 : 0);
      setReady(true);
    }
    prepare().catch(() => { if (!signal.aborted) setError(true); });
    return () => {
      controller.abort();
      renderer.current?.destroy();
      renderer.current = null;
    };
  }, [nearby, journey, logo, path, error]);

  useEffect(() => {
    if (!moving) return;
    const media = video.current;
    let last = performance.now();
    let frame;
    // In the side-by-side study the actual video is the clock, even when buffering.
    function tick(now) {
      const elapsed = Math.max(0, now - last) * speed / 1000;
      last = now;
      draw(media ? media.currentTime : (position.current + elapsed) % duration.current);
      frame = requestAnimationFrame(tick);
    }
    if (media) {
      media.playbackRate = speed;
      media.play().catch(e => { if (e.name !== "AbortError") setPlaying(false); });
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      media?.pause();
    };
  }, [moving, speed, setPlaying]);

  const toggle = () => setPlaying(!playing);
  return (
    <div ref={root} role="group" aria-label={title} className="motion-stage">
      <div className={`motion-canvas canvas-${id}`} onClick={ready ? toggle : undefined}>
        {error ? <p role="alert">This animation couldn’t load.</p> : <>
          {videoId && <div className="motion-film">
            <video ref={video} muted playsInline loop preload="metadata" aria-label={paired ? "Original Bitpin splash" : title}
              onError={() => setError(true)}
              src={nearby ? `/videos/bitpin-motion/${videoId}.mp4` : undefined} />
            {paired && <span>Original · MP4</span>}
          </div>}
          {(path || journey || logo) && <div className="motion-vector">
            <div className={journey ? "motion-journey" : "motion-art"} ref={vector} aria-hidden="true">
              {journey && <Journey />}
              {logo && <EdunigoLogo />}
            </div>
            {paired && <span>Rebuilt · Lottie</span>}
          </div>}
        </>}
      </div>
      <div className="motion-controls">
        <button type="button" disabled={!ready || error} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
          {playing ? <Pause weight="fill" /> : <Play weight="fill" />}
        </button>
        <button type="button" disabled={!ready || error} aria-label="Replay" title="Replay" onClick={() => { seek(0); setPlaying(true); }}>
          <ArrowCounterClockwise weight="bold" />
        </button>
        <input ref={track} aria-label="Playback position in seconds" type="range" min="0" step="any"
          onKeyDown={event => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            setPlaying(false);
            const next = position.current + (event.key === "ArrowLeft" ? -1 : 1) / 60;
            seek(Math.max(0, Math.min(next, duration.current)));
          }}
          defaultValue="0" disabled={!ready || error} onChange={event => {
            setPlaying(false);
            seek(event.currentTarget.valueAsNumber);
          }} />
        <span ref={time} className="motion-time" />
        <button type="button" aria-label={`Playback speed ${speed}×. Switch to ${speed === 1 ? "half" : "normal"} speed`}
          title={speed === 1 ? "Half speed" : "Normal speed"} onClick={() => setSpeed(speed === 1 ? .5 : 1)}>
          {speed}×
        </button>
      </div>
    </div>
  );
}
