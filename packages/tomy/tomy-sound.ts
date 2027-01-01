import { TRICK_MS, type Trick } from './reaction';

// Start and duration as fractions of the movement, then the pitch sweep in Hz.
// Each short cartoon sound leaves space for the words in the help bubble.
type Glide = readonly [number, number, number, number];
const effects: Record<Trick, readonly Glide[]> = {
  spring: [
    [0, 0.23, 220, 1040],
    [0.55, 0.13, 470, 145],
    [0.76, 0.09, 330, 510],
  ],
  twirl: [
    [0, 0.29, 470, 1380],
    [0.28, 0.23, 1180, 350],
    [0.56, 0.12, 480, 800],
  ],
  jelly: [
    [0, 0.14, 410, 170],
    [0.16, 0.16, 300, 700],
    [0.33, 0.16, 490, 225],
    [0.5, 0.16, 270, 540],
  ],
  tumble: [
    [0, 0.27, 860, 165],
    [0.3, 0.28, 185, 980],
    [0.68, 0.14, 480, 125],
  ],
  disco: [
    [0, 0.085, 770, 285],
    [0.17, 0.12, 360, 740],
    [0.34, 0.09, 770, 290],
    [0.51, 0.12, 385, 890],
  ],
  wink: [
    [0, 0.12, 850, 1250],
    [0.14, 0.19, 1450, 980],
  ],
};

export function playEffect(
  output: AudioContext,
  trick: Trick,
  done?: () => void,
) {
  const bus = output.createGain();
  bus.connect(output.destination);
  const now = output.currentTime;
  const seconds = TRICK_MS / 1000;
  let remaining = effects[trick].length;
  const releases: (() => void)[] = [];
  let lastEnd = -Infinity;
  let finalSource: OscillatorNode | undefined;
  const sources = effects[trick].map(([offset, duration, from, to]) => {
    const start = now + offset * seconds;
    const end = start + duration * seconds;
    const osc = output.createOscillator();
    const envelope = output.createGain();
    osc.type = trick === 'disco' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, end);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(0.064, start + 0.009);
    envelope.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(envelope).connect(bus);
    const release = () => {
      if (!osc.onended) return;
      osc.onended = null;
      osc.disconnect();
      envelope.disconnect();
      if (--remaining === 0) {
        bus.disconnect();
        done?.();
      }
    };
    osc.onended = release;
    releases.push(release);
    osc.start(start);
    osc.stop(end + 0.005);
    if (end > lastEnd) {
      lastEnd = end;
      finalSource = osc;
    }
    return osc;
  });
  // A suspended event loop may deliver the final ended event before earlier
  // callbacks are dispatched. All prior oscillators have completed by this
  // time; release every remaining node once so later Stop is a no-op.
  if (finalSource) (finalSource as OscillatorNode).onended = () => {
    releases.forEach(release => release());
  };
  return () => {
    if (!remaining) return;
    const at = output.currentTime;
    bus.gain.setTargetAtTime(0, at, 0.004);
    for (const osc of sources) if (osc.onended) osc.stop(at + 0.02);
    // A suspended context cannot advance to the scheduled tail.
    if (output.state !== 'running') releases.forEach(release => release());
  };
}
