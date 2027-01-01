import type { GameDefinition, Level, Setup } from '@/lib/games/types';
let context: AudioContext | undefined;

const tunes = {
  solved: [523, 659, 784],
  'try-again': [330, 294],
} as const;

/** The loudest any sound can be, whatever a game asks for. */
const LOUDEST = 0.15;

function sound(
  frequency: number,
  loudness: number,
  delay: number,
  length: number,
) {
  try {
    context ??= new AudioContext();
    void context.resume();
    const at = context.currentTime + delay;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = 'triangle';
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(
      Math.min(LOUDEST, loudness),
      at + 0.02,
    );
    volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + length + 0.02);
  } catch {
    // Sound is decoration. The game works the same without it.
  }
}

/** Short, quiet tones. Only ever called after the learner presses a button. */
export function playTone(kind: keyof typeof tunes, delay = 0) {
  for (const [index, frequency] of tunes[kind].entries())
    sound(frequency, 0.08, delay + index * 0.12, 0.18);
}

/** One plucked note, for games about sound. */
export function playNote(frequency: number, loudness: number) {
  sound(frequency, loudness, 0, 0.7);
}

type Contact = readonly [number, number, number, number];
/** Resonance (Hz), decay, surface noise and number of contacts. */
function texture(
  game: GameDefinition,
  level: Level,
  s: Setup,
): Contact | undefined {
  if (game.contact) return game.contact(level, s);
  const mode = level.mode;
  switch (game.id) {
    case 'sideways-city':
      if (mode === 'survey')
        return level.goal.mx !== undefined
          ? [278, 0.24, 0.84, 2]
          : [935, 0.18, 0.33, 1];
      if (mode === 'drift')
        return level.goal.t === 2 ? [183, 0.25, 0.64, 2] : [268, 0.41, 0.77, 1];
      return s.order === 'V' ? [490, 0.31, 0.57, 2] : [681, 0.62, 0.08, 1];
    case 'invisible-seats':
      return mode === 'count'
        ? [1270, 0.18, 0.07, 1]
        : s.mould === 'square planar'
          ? [892, 0.24, 0.04, 4]
          : [1130, 0.14, 0.09, 2];
    case 'enthalpy-hotel':
      return mode === 'ticket'
        ? [310, 0.09, 0.76, 1]
        : s.route === 'Cellar'
          ? [267, 0.24, 0.25, 2]
          : [510, 0.27, 0.24, 3];
    case 'carbon-tailor':
      return mode === 'trace'
        ? [215, 0.13, 0.69, 3]
        : mode === 'number'
          ? [518, 0.08, 0.29, 1]
          : [315, 0.105, 0.65, 4];
    case 'colour-of-ash':
      return mode === 'panorama'
        ? [360, 0.15, 0.83, 1]
        : mode === 'families'
          ? [176, 0.09, 0.8, 2]
          : [207, 0.14, 0.82, 4];
    case 'midnight-leaf':
      return mode === 'pins'
        ? [941, 0.14, 0.12, 1]
        : s.pressure === 0
          ? [588, 0.27, 0.04, 2]
          : [712, 0.19, 0.04, 3];
    case 'room-in-words':
      return mode === 'cast'
        ? [197, 0.16, 0.66, 2]
        : mode === 'light'
          ? [803, 0.11, 0.26, 1]
          : s.verb === 'becomes'
            ? [448, 0.17, 0.64, 4]
            : [320, 0.28, 0.39, 2];
  }
}

export function playTrial(
  game: GameDefinition,
  level: Level,
  setup: Setup,
  solved: boolean,
) {
  const material = texture(game, level, setup);
  if (!material) {
    const note = game.tone?.(level, setup);
    if (note) playNote(note.frequency, note.volume);
    playTone(solved ? 'solved' : 'try-again', note ? 0.8 : 0);
    return;
  }
  try {
    const ctx = (context ??= new AudioContext());
    void ctx.resume().catch(() => {});
    const [pitch, decay, noise, count] = material;
    const falling = game.id !== 'midnight-leaf';
    const duration = solved ? decay : decay * 0.62;
    // Synthesize a short struck body with two inharmonic modes and a noisy attack.
    const buffer = ctx.createBuffer(
      1,
      Math.ceil(duration * ctx.sampleRate),
      ctx.sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const a =
        2 *
        Math.PI *
        pitch *
        t *
        (falling ? 1 + 0.026 * Math.exp(-45 * t) : 0.68 + 1.8 * t);
      const ring = 0.71 * Math.sin(a) + 0.29 * Math.sin(2.37 * a);
      const attack = (Math.random() * 2 - 1) * Math.exp(-36 * t);
      data[i] =
        0.115 *
        Math.min(1, t * 800) *
        Math.exp((-6 * t) / duration) *
        (ring * (1 - noise) + noise * attack);
    }
    for (let j = 0; j < (solved ? count : 1); j++) {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = (solved ? 1 : 0.71) * (1 + j * 0.057);
      source.connect(ctx.destination);
      source.start(ctx.currentTime + j * 0.087);
    }
  } catch {
    /* Audio output can be blocked. The same contact is shown visually. */
  }
}
