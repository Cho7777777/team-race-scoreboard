// Web Audio API 로 효과음을 직접 합성한다. (외부 음원 파일 없음)
const MUTE_KEY = 'kickoff-race-muted';

let ctx: AudioContext | null = null;
let muted = false;
try {
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  /* noop */
}

export const isMuted = () => muted;
export function setMuted(v: boolean) {
  muted = v;
  try {
    localStorage.setItem(MUTE_KEY, v ? '1' : '0');
  } catch {
    /* noop */
  }
}

/** 브라우저 자동재생 정책 때문에 사용자 제스처(클릭/키) 이후에만 소리가 난다. */
export function unlockAudio(): boolean {
  try {
    if (!ctx) {
      const w = window as unknown as { webkitAudioContext?: typeof AudioContext };
      const Ctor = window.AudioContext ?? w.webkitAudioContext;
      if (!Ctor) return false;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return true;
  } catch {
    return false;
  }
}

export const audioRunning = () => ctx?.state === 'running';

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number, freqEnd?: number) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, start + dur);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

const ready = () => !muted && !!ctx && ctx.state === 'running';

/** 점수 획득: 아케이드 코인 */
export function playCoin() {
  if (!ready() || !ctx) return;
  const t = ctx.currentTime;
  tone(988, t, 0.09, 'square', 0.1);
  tone(1319, t + 0.09, 0.3, 'square', 0.1);
}

/** 역전: 올라가는 신디사이저 */
export function playRise() {
  if (!ready() || !ctx) return;
  const t = ctx.currentTime;
  tone(220, t, 0.75, 'sawtooth', 0.12, 880);
  tone(330, t, 0.75, 'triangle', 0.1, 1320);
  tone(1760, t + 0.7, 0.25, 'square', 0.08);
}

/** 팡파르 */
export function playFanfare() {
  if (!ready() || !ctx) return;
  const t = ctx.currentTime;
  const notes: Array<[number, number]> = [
    [523, 0],
    [659, 0.15],
    [784, 0.3],
    [1047, 0.45],
    [784, 0.7],
    [1047, 0.85],
  ];
  notes.forEach(([f, d]) => tone(f, t + d, 0.22, 'square', 0.09));
  [523, 659, 784, 1047].forEach((f) => tone(f, t + 1.05, 1.1, 'triangle', 0.08));
}

/** 중간 1위 공개: 짧은 4음 징글 (팡파르보다 가볍게) */
export function playJingle() {
  if (!ready() || !ctx) return;
  const t = ctx.currentTime;
  [659, 784, 988].forEach((f, i) => tone(f, t + i * 0.12, 0.16, 'triangle', 0.1));
  tone(1319, t + 0.36, 0.5, 'triangle', 0.1);
}

/** 돌발 이벤트 사이렌 */
export function playSiren() {
  if (!ready() || !ctx) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 4; i++) tone(i % 2 ? 880 : 660, t + i * 0.42, 0.4, 'square', 0.08);
}
