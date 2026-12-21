import { Maximize, Minimize } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

/** 1/100초 단위 표기. 60초 이상은 m:ss.cc */
export function fmtTime(ms: number): string {
  const cs = Math.round(ms / 10);
  const sec = Math.floor(cs / 100);
  const frac = String(cs % 100).padStart(2, '0');
  if (sec < 60) return `${sec}.${frac}`;
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}.${frac}`;
}

export const fmtTarget = (sec: number) => fmtTime(sec * 1000);

/** 목표와의 차이(1/100초 단위로 맞춰 표기와 어긋나지 않게 한다) */
export function diffCs(ms: number, targetSec: number) {
  return Math.round(ms / 10) - Math.round(targetSec * 100);
}

export const fmtDiff = (cs: number) => `${cs > 0 ? '+' : cs < 0 ? '−' : '±'}${fmtTime(Math.abs(cs) * 10)}`;

/** active 동안 매 프레임 현재 시각을 갱신한다. */
export function useFrameNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    if (!active) return;
    let id = 0;
    const tick = () => {
      setNow(Date.now());
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [active]);
  return now;
}

function FullscreenButton() {
  const [on, setOn] = useState(() => !!document.fullscreenElement);
  useEffect(() => {
    const f = () => setOn(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur(); // 포커스가 남으면 스페이스바가 이 버튼을 누른다
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
  };
  const Icon = on ? Minimize : Maximize;
  return (
    <button
      type="button"
      onClick={toggle}
      title={on ? '전체 화면 끝내기' : '전체 화면'}
      className="flex items-center justify-center rounded-full text-[#a8b8ff] hover:bg-white/10"
      style={{ width: '6vh', height: '6vh' }}
    >
      <Icon style={{ width: '3vh', height: '3vh' }} />
    </button>
  );
}

/** 공통 화면 틀: 좌상단 행사 타이틀, 우상단 목표 시간·전체 화면, 가운데 링 */
export function StopwatchShell({
  title,
  target,
  children,
  footer,
}: {
  title: string;
  target: number;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="bg-grid relative flex h-screen w-screen flex-col overflow-hidden bg-[#0B0F19] px-[3vw] py-[3vh] text-white select-none">
      <header className="flex shrink-0 items-center justify-between gap-[2vw]">
        <h1 className="neon-title min-w-0 origin-bottom-left -skew-x-[10deg] truncate pr-[1vh] text-[5.4vh] leading-tight font-black tracking-tight">
          {title}
        </h1>
        <div className="flex shrink-0 items-center gap-[1.2vw]">
          <div className="rounded-full border border-[#a8b8ff]/40 bg-[#2b3550]/60 px-[1.6vw] py-[0.8vh] text-[2.8vh] font-bold text-[#c9d3ff]">
            목표 <span className="tabular-nums text-white">{fmtTarget(target)}</span>초
          </div>
          <FullscreenButton />
        </div>
      </header>
      <main className="flex min-h-0 flex-1 items-center justify-center">{children}</main>
      {footer && <footer className="flex shrink-0 justify-center">{footer}</footer>}
    </div>
  );
}

const R = 92;

/**
 * 원형 링. angle(도)이 주어지면 링 위의 점을 그 위치에 그리고, marker(도)가 있으면 목표 지점을 표시한다.
 * pulse 는 참가자 화면처럼 시간을 숨길 때 링 전체가 숨 쉬듯 빛나게 한다.
 */
export function Ring({
  angle,
  marker,
  pulse,
  tone = '#a8b8ff',
  children,
}: {
  angle?: number;
  marker?: number;
  pulse?: boolean;
  tone?: string;
  children: ReactNode;
}) {
  const pt = (deg: number, r = R) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: 100 + r * Math.cos(a), y: 100 + r * Math.sin(a) };
  };
  const dot = angle === undefined ? null : pt(angle);
  const mk = marker === undefined ? null : [pt(marker, R - 7), pt(marker, R + 7)];
  return (
    <div className="relative aspect-square" style={{ height: 'min(72vh, 80vw)' }}>
      <svg viewBox="0 0 200 200" className={`absolute inset-0 h-full w-full ${pulse ? 'sw-pulse' : ''}`}>
        <circle cx="100" cy="100" r={R} fill="none" stroke="#2a3142" strokeWidth="3.2" />
        {pulse && <circle cx="100" cy="100" r={R} fill="none" stroke={tone} strokeWidth="1.2" opacity="0.6" />}
        {mk && <line x1={mk[0].x} y1={mk[0].y} x2={mk[1].x} y2={mk[1].y} stroke="#ffd166" strokeWidth="1.6" strokeLinecap="round" />}
        {dot && <circle cx={dot.x} cy={dot.y} r="5.2" fill={tone} style={{ filter: `drop-shadow(0 0 3px ${tone})` }} />}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}
