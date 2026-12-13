import { useRef, useState } from 'react';
import Lottie from 'lottie-react';
import volumeAnimation from '../../assets/lottie/Volume.json';
import { playUiSound, setSoundEnabled, soundEnabled } from '../../lib/uiSounds.js';

export default function SoundToggle() {
  const [enabled, setEnabled] = useState(soundEnabled);
  const animation = useRef(null);
  const enabledRef = useRef(enabled);
  function toggle() {
    const next = !enabled;
    enabledRef.current = next;
    setSoundEnabled(next);
    setEnabled(next);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animation.current?.goToAndStop(next ? 0 : 29, true);
    } else {
      animation.current?.playSegments(next ? [29, 0] : [0, 29], true);
    }
    if (next) playUiSound('tick');
  }
  return <button type="button" onClick={toggle} aria-pressed={enabled}
    aria-label={enabled ? 'Mute interface sounds' : 'Enable interface sounds'}
    title={enabled ? 'Mute interface sounds' : 'Enable interface sounds'}
    className="fixed bottom-6 right-6 z-[90] inline-flex h-11 w-11 items-center justify-center rounded-full text-zinc-900 transition-opacity hover:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:text-zinc-100">
    <Lottie lottieRef={animation} animationData={volumeAnimation} autoplay={false} loop={false}
      onDOMLoaded={() => animation.current?.goToAndStop(enabledRef.current ? 0 : 29, true)}
      className="h-6 w-6 dark:invert" aria-hidden="true" />
  </button>;
}
