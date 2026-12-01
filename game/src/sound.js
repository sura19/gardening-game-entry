// Tiny WebAudio bleeps, made from oscillators — no sound files, no network.
// The context is created lazily on the first player action, so a headless run
// that never interacts never touches audio at all.
let context = null;

function audioContext() {
  if (context) return context;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
    return context;
  } catch {
    return null;
  }
}

/** Play one short tone: `frequency` in Hz, `length` in seconds, `kind` a wave shape. */
function blip(frequency, length, kind, volume) {
  const ctx = audioContext();
  if (!ctx) return;
  try {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = kind;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + length);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + length);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

export const soundPlant = () => blip(330, 0.12, 'triangle', 0.12);
export const soundWater = () => { blip(520, 0.1, 'sine', 0.1); setTimeout(() => blip(660, 0.12, 'sine', 0.08), 70); };
export const soundHarvest = () => { blip(660, 0.1, 'triangle', 0.12); setTimeout(() => blip(880, 0.16, 'triangle', 0.12), 80); };
export const soundDay = () => { blip(392, 0.14, 'sine', 0.1); setTimeout(() => blip(523, 0.2, 'sine', 0.1), 120); };
export const soundWin = () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.22, 'triangle', 0.12), i * 130)); };
export const soundClick = () => blip(440, 0.06, 'square', 0.05);
