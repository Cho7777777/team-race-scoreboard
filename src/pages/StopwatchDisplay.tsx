import confetti from 'canvas-confetti';
import { useEffect, useRef } from 'react';
import { Ring, StopwatchShell, diffCs, fmtDiff, fmtTime, useFrameNow } from '../components/StopwatchFace';
import { swElapsed, swPhase, useAppState } from '../store';

/** 차이가 이 값(1/100초) 이내면 PERFECT */
const PERFECT_CS = 5;

/** 대형 스크린용: 흐르는 초가 보인다. (#/stopwatch) */
export default function StopwatchDisplay() {
  const { title, stopwatch: sw } = useAppState();
  const live = sw.startedAt > 0 && !sw.stoppedAt;
  const now = useFrameNow(live);
  const phase = swPhase(sw, now);
  const ms = swElapsed(sw, now);
  const diff = phase === 'stopped' ? diffCs(ms, sw.target) : 0;
  const perfect = phase === 'stopped' && Math.abs(diff) <= PERFECT_CS;

  // 멈춘 순간 한 번만 폭죽
  const shot = useRef(0);
  useEffect(() => {
    if (perfect && shot.current !== sw.stoppedAt) {
      shot.current = sw.stoppedAt;
      void confetti({ particleCount: 180, spread: 100, origin: { y: 0.55 } });
    }
  }, [perfect, sw.stoppedAt]);

  const tone = phase === 'stopped' ? (perfect ? '#a6ff00' : '#ffb020') : '#a8b8ff';
  const countdown = Math.ceil((sw.startedAt - now) / 1000);

  return (
    <StopwatchShell title={title} target={sw.target}>
      <Ring angle={((ms % 60000) / 60000) * 360} marker={((sw.target * 1000) % 60000) / 60000 * 360} tone={tone}>
        {phase === 'countdown' ? (
          <span key={countdown} className="sw-pop text-[30vh] leading-none font-black text-[#a8b8ff]">
            {countdown}
          </span>
        ) : (
          <>
            <span className="font-medium tabular-nums leading-none tracking-tight" style={{ fontSize: ms >= 59995 ? '14vh' : '19vh', color: phase === 'stopped' ? tone : '#eef1ff' }}>
              {fmtTime(ms)}
            </span>
            <span className="mt-[2.4vh] h-[6vh] text-[4vh] font-black">
              {phase === 'idle' && <span className="text-white/45">READY</span>}
              {phase === 'stopped' && (
                <span style={{ color: tone }}>
                  {perfect ? 'PERFECT! ' : ''}
                  <span className="tabular-nums">{fmtDiff(diff)}초</span>
                </span>
              )}
            </span>
          </>
        )}
      </Ring>
    </StopwatchShell>
  );
}
