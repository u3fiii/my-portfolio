import { play } from './bencho/sounds.ts';

let enabled = true;
try { enabled = localStorage.getItem('portfolio-ui-sounds') !== 'off'; } catch { /* Storage is optional. */ }

export function playUiSound(name) {
  if (!enabled) return;
  try { play(name, { volume: 0.22 }); } catch { /* Audio may be unavailable in the browser. */ }
}
