import { play } from './bencho/sounds.ts';

const KEY = 'portfolio-ui-sounds';
let enabled = false;
try { enabled = localStorage.getItem(KEY) === 'on'; } catch { /* Storage is optional. */ }

export function soundEnabled() { return enabled; }
export function setSoundEnabled(value) {
  enabled = value;
  try { localStorage.setItem(KEY, value ? 'on' : 'off'); } catch { /* Keep the setting for this session. */ }
}
export function playUiSound(name) {
  if (!enabled) return;
  try { play(name, { volume: 0.22 }); } catch { /* Audio may be unavailable in the browser. */ }
}
