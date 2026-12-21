import { Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { playCoin, playRise, unlockAudio } from '../audio';
import { Ring, StopwatchShell, useFrameNow } from '../components/StopwatchFace';
import { getState, swPhase, swReset, swStart, swStop, useAppState } from '../store';

/** 참가자 노트북용: 흐르는 초를 숨기고 Enter / Space 로 시작·멈춤. (#/stopwatch/play) */
export default function StopwatchPlay() {
  const { title, stopwatch: sw } = useAppState();
  const now = useFrameNow(sw.startedAt > 0 && !sw.stoppedAt);
  const phase = swPhase(sw, now);
  const countdown = Math.ceil((sw.startedAt - now) / 1000);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault(); // 포커스된 버튼이 함께 눌리지 않게
      if (e.repeat) return; // 꾹 누르고 있어도 한 번만
      const at = Date.now(); // 누른 순간을 먼저 잡는다
      unlockAudio();
      const p = swPhase(getState().stopwatch, at);
      if (p === 'idle') swStart();
      else if (p === 'running') {
        swStop(at);
        playRise();
      }
      // 카운트다운 중·멈춘 뒤에는 무시 (다시 하려면 '다시 하기')
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 카운트다운 3·2·1 효과음
  const beeped = useRef('');
  useEffect(() => {
    const k = `${sw.startedAt}:${countdown}`;
    if (phase === 'countdown' && beeped.current !== k) {
      beeped.current = k;
      playCoin();
    }
  }, [phase, countdown, sw.startedAt]);

  const press = (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    unlockAudio();
    fn();
  };

  const footer =
    phase === 'idle' ? (
      <button type="button" onClick={press(swStart)} className="sw-btn">
        <Play style={{ width: '3vh', height: '3vh' }} /> 시작
      </button>
    ) : phase === 'stopped' ? (
      <button type="button" onClick={press(swReset)} className="sw-btn">
        <RotateCcw style={{ width: '3vh', height: '3vh' }} /> 다시 하기
      </button>
    ) : (
      <div className="h-[8vh]" />
    );

  return (
    <StopwatchShell title={title} target={sw.target} footer={footer}>
      <Ring pulse={phase === 'running'} tone={phase === 'stopped' ? '#ffb020' : '#a8b8ff'}>
        {phase === 'countdown' ? (
          <span key={countdown} className="sw-pop text-[30vh] leading-none font-black text-[#a8b8ff]">
            {countdown}
          </span>
        ) : phase === 'running' ? (
          <>
            <span className="font-medium leading-none tracking-tight text-[#eef1ff]" style={{ fontSize: '19vh' }}>
              ??.??
            </span>
            <span className="mt-[2.4vh] text-[3.4vh] font-bold text-[#a8b8ff]">지금이다 싶을 때 Enter / Space!</span>
          </>
        ) : phase === 'stopped' ? (
          <>
            <span className="leading-none font-black text-[#ffb020]" style={{ fontSize: '17vh' }}>
              STOP!
            </span>
            <span className="mt-[2.4vh] text-[3.4vh] font-bold text-white/70">기록은 대형 스크린에서 확인하세요</span>
          </>
        ) : (
          <>
            <span className="text-[6vh] font-black text-[#eef1ff]">준비되면</span>
            <span className="mt-[1.6vh] text-[4vh] font-bold text-[#a8b8ff]">Enter / Space 를 눌러 시작</span>
            <span className="mt-[1.2vh] text-[2.4vh] text-white/45">3·2·1 후 시간이 흐르고, 화면에는 보이지 않아요</span>
          </>
        )}
      </Ring>
    </StopwatchShell>
  );
}
