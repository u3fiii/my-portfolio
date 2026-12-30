import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { ArrowCounterClockwise, Pause, Play } from "@phosphor-icons/react";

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
    fps: item.frameRate,
    draw: frame => item.goToAndStop(Math.min(frame, item.totalFrames - 1), true),
    destroy: () => item.destroy(),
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
      <Stage key={clip.id} clip={clip} compact={layout === "illustration"} playing={playing} setPlaying={setManualPlay}
        speed={speed} setSpeed={setSpeed}>
        {children}
      </Stage>
    </div>
  );
}

function Stage({ clip, compact, playing, setPlaying, speed, setSpeed, children }) {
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
  const { id, title, videoId, path, crop } = clip;
  const paired = path && videoId;
  const moving = ready && playing && visible && active && !error;

  function draw(seconds) {
    position.current = seconds;
    const item = renderer.current;
    // Keep the vector on the same exposure as the recorded frame.
    if (item) {
      const frame = seconds * item.fps;
      item.draw(paired ? Math.floor(frame + .0001) : frame);
    }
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
  }, [nearby, path, error]);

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
    if (media?.requestVideoFrameCallback && renderer.current) {
      function sync(_, { mediaTime }) {
        draw(mediaTime);
        frame = media.requestVideoFrameCallback(sync);
      }
      frame = media.requestVideoFrameCallback(sync);
      return () => {
        media.cancelVideoFrameCallback(frame);
        media.pause();
      };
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
      <div className={`motion-canvas canvas-${id}${crop ? " is-detail" : ""}`} onClick={ready ? toggle : undefined}>
        {error ? <p role="alert">This animation couldn’t load.</p> : <>
          {videoId && <div className="motion-film">
            <div className="motion-window" style={crop ? { aspectRatio: crop[2] / crop[3] } : undefined}>
              <video ref={video} muted playsInline loop preload="metadata" aria-label={title}
                onLoadedMetadata={({ currentTarget: media }) => {
                  if (!crop) return;
                  const [x, y, width, height] = crop;
                  media.style.width = media.videoWidth / width * 100 + "%";
                  media.style.left = -x / width * 100 + "%";
                  media.style.top = -y / height * 100 + "%";
                }}
                onError={() => setError(true)}
                src={nearby ? `/videos/bitpin-motion/${videoId}.mp4` : undefined} />
            </div>
            {paired && <span>Original · MP4</span>}
          </div>}
          {path && <div className="motion-vector">
            <div className="motion-art" style={crop ? { aspectRatio: crop[2] / crop[3] } : undefined} ref={vector} aria-hidden="true" />
            {paired && <span>Rebuilt · Lottie</span>}
          </div>}
        </>}
      </div>
      {children}
      <div className="motion-controls">
        <button type="button" disabled={!ready || error} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
          {compact ? <PlaybackIcon playing={playing} /> : playing ? <Pause weight="fill" /> : <Play weight="fill" />}
        </button>
        <button type="button" disabled={!ready || error} aria-label="Replay" title="Replay" onClick={() => { seek(0); setPlaying(true); }}>
          <ArrowCounterClockwise weight={compact ? "regular" : "bold"} />
        </button>
        <input ref={track} aria-label="Playback position in seconds" type="range" min="0" step="any"
          onKeyDown={event => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            setPlaying(false);
            const fps = renderer.current?.fps ?? 60;
            const currentFrame = Math.floor(position.current * fps + .0001);
            const next = (currentFrame + (event.key === "ArrowLeft" ? -1 : 1)) / fps;
            seek(Math.max(0, Math.min(next, duration.current)));
          }}
          defaultValue="0" disabled={!ready || error} onChange={event => {
            setPlaying(false);
            seek(event.currentTarget.valueAsNumber);
          }} />
        <span ref={time} className="motion-time" />
        <button type="button" className="motion-speed" aria-label={`Playback speed ${speed}×. Switch to ${speed === 1 ? "half" : "normal"} speed`}
          title={speed === 1 ? "Half speed" : "Normal speed"} onClick={() => setSpeed(speed === 1 ? .5 : 1)}>
          {speed}×
        </button>
      </div>
    </div>
  );
}

function PlaybackIcon({ playing }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      {playing ? (
        <>
          <rect x="4.5" y="3" width="4" height="14" rx="1.5" />
          <rect x="11.5" y="3" width="4" height="14" rx="1.5" />
        </>
      ) : (
        <path d="M5 4.7Q5 2.4 7 3.5L16 8.7Q18 10 16 11.3L7 16.5Q5 17.6 5 15.3Z" />
      )}
    </svg>
  );
}
