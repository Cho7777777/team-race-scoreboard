import { Crown, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioRunning, isMuted, playCoin, playFanfare, playJingle, playRise, playSiren, setMuted, unlockAudio } from '../audio';
import { Celebration, Countdown, LeadBanner, LeaderReveal, MissionOverlay } from '../components/Overlays';
import Ticker from '../components/Ticker';
import Track from '../components/Track';
import { confettiBurst, confettiCelebrate, confettiTop } from '../fx';
import { useNow } from '../hooks';
import { getState, leaderOf, onFx, ranksOf, setMission, useAppState } from '../store';
import type { Team } from '../types';

const BLIND_CLAMP = 0.7;

interface Snapshot {
  scores: Record<string, number>;
  leader: string | null;
  blind: boolean;
}

export default function Board() {
  const state = useAppState();

  /* ---------- 블라인드 / 해제 카운트다운 ---------- */
  const now = useNow(state.blind === 'revealing' ? state.revealAt + 4000 : 0);
  const counting = state.blind === 'revealing' && now < state.revealAt;
  const blind = state.blind === 'on' || counting;
  const countdown = counting ? Math.ceil((state.revealAt - now) / 1000) : 0;
  const rush = state.blind === 'revealing' && now >= state.revealAt && now < state.revealAt + 3500;

  /* ---------- 오디오 ---------- */
  const [audioOn, setAudioOn] = useState(audioRunning());
  const [muted, setMutedState] = useState(isMuted());
  useEffect(() => {
    const unlock = () => {
      if (unlockAudio()) setAudioOn(true);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);
  const toggleMute = () => {
    unlockAudio();
    setAudioOn(true);
    setMuted(!muted);
    setMutedState(!muted);
  };

  /* ---------- 속보 배너 · 부스터 · 세리머니 ---------- */
  const [banner, setBanner] = useState<{ id: number; text: string } | null>(null);
  const announce = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setBanner({ id, text });
    setTimeout(() => setBanner((b) => (b?.id === id ? null : b)), 4200);
  }, []);

  const [boosting, setBoosting] = useState<Record<string, number>>({});
  const trigger = useCallback((teamId: string) => {
    setBoosting((b) => ({ ...b, [teamId]: Date.now() + 1500 }));
    setTimeout(
      () =>
        setBoosting((b) => {
          if ((b[teamId] ?? 0) > Date.now()) return b;
          const n = { ...b };
          delete n[teamId];
          return n;
        }),
      1550,
    );
  }, []);

  const [celebrating, setCelebrating] = useState(false);
  const celebrateTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const startCelebrate = useCallback(() => {
    setCelebrating(true);
    confettiCelebrate();
    playFanfare();
    clearTimeout(celebrateTimer.current);
    celebrateTimer.current = setTimeout(() => setCelebrating(false), 7000);
  }, []);

  const [reveal, setReveal] = useState<{ id: number; teams: Team[]; score: number } | null>(null);
  const revealTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const startReveal = useCallback(() => {
    const teams = getState().teams;
    const top = Math.max(0, ...teams.map((t) => t.score));
    if (top <= 0) return; // 모두 0점이면 공개할 1위가 없다
    setReveal({ id: Date.now(), teams: teams.filter((t) => t.score === top), score: top });
    confettiBurst();
    playJingle();
    clearTimeout(revealTimer.current);
    revealTimer.current = setTimeout(() => setReveal(null), 4500);
  }, []);

  // 운영자 패널에서 보낸 일회성 연출 신호
  useEffect(
    () =>
      onFx((msg) => {
        if (msg.type === 'boost') {
          trigger(msg.teamId);
          playRise();
        } else if (msg.type === 'leader') {
          startReveal();
        } else {
          startCelebrate();
        }
      }),
    [trigger, startCelebrate, startReveal],
  );

  useEffect(() => {
    if (state.mission) playSiren();
  }, [state.mission]);

  useEffect(() => {
    if (!state.mission) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMission(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.mission]);

  /* ---------- 상태 변화 감지: 점수 획득 / 부스터 / 골인 / 1위 탈환 ---------- */
  const prevRef = useRef<Snapshot | null>(null);
  useEffect(() => {
    const prev = prevRef.current;
    const scores = Object.fromEntries(state.teams.map((t) => [t.id, t.score]));
    const top = leaderOf(state.teams, prev?.leader);
    let leader = prev?.leader ?? null;

    if (prev) {
      let gained = false;
      for (const t of state.teams) {
        const before = prev.scores[t.id];
        if (before === undefined || t.score <= before) continue;
        gained = true;
        if (t.score - before >= 10) trigger(t.id);
        if (!blind && before < state.goal && t.score >= state.goal) {
          announce(`🏁 ${t.name} 골인!`);
          confettiTop();
          playFanfare();
        }
      }
      if (gained) playCoin();

      if (prev.blind && !blind) {
        if (top) {
          announce(`🔓 공개! 1위는 ${top.name}`);
          confettiTop();
          playFanfare();
        }
        leader = top?.id ?? null;
      } else if (!blind) {
        if (prev.leader && top && top.id !== prev.leader) {
          announce(`🔥 ${top.name} 1위 탈환!`);
          confettiTop();
          playRise();
        }
        leader = top?.id ?? null;
      }
    } else {
      leader = blind ? null : (top?.id ?? null);
    }

    prevRef.current = { scores, leader, blind };
  }, [state.teams, state.goal, blind, trigger, announce]);

  /* ---------- 파생 값 ---------- */
  const ranks = useMemo(() => ranksOf(state.teams), [state.teams]);
  const ordered = useMemo(
    () => (state.sortByRank && !blind ? [...state.teams].sort((a, b) => b.score - a.score) : state.teams),
    [state.teams, state.sortByRank, blind],
  );
  // 팀이 10개를 넘으면 한 열에 다 넣으면 글자가 너무 작아지므로 2열(왼쪽 위→아래, 오른쪽 위→아래)로 배치한다.
  const dense = ordered.length > 10;
  const leader = leaderOf(state.teams);
  const winner = leader ?? state.teams[0];

  return (
    <div className="bg-grid relative flex h-screen w-screen flex-col gap-[1.6vh] overflow-hidden bg-[#0B0F19] px-[2.2vw] py-[2vh] text-white select-none">
      {/* 헤더 */}
      <header className="flex shrink-0 items-center justify-between gap-[2vw]">
        <div className="min-w-0">
          <h1 className="neon-title origin-bottom-left -skew-x-[10deg] truncate pr-[1vh] text-[5.4vh] leading-tight font-black tracking-tight">{state.title}</h1>
          <p className="text-[2.2vh] font-semibold text-cyan-300/80">
            🎯 목표 {state.goal}점 · 가장 먼저 결승선에 도착하라!
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-[1.4vw]">
          <div
            className="flex items-center gap-[0.8vw] rounded-full border border-amber-300/60 bg-amber-300/10 px-[1.6vw] py-[1vh] text-[3vh] font-black text-amber-200"
            style={{ boxShadow: '0 0 2.5vh rgba(255,176,32,.3)' }}
          >
            <Crown style={{ width: '3.4vh', height: '3.4vh' }} />
            현재 1위
            <span className="text-white">{blind ? '???' : leader ? `${leader.name} · ${leader.score}점` : '대기 중'}</span>
          </div>
          <button
            type="button"
            onClick={toggleMute}
            title={muted ? '소리 켜기' : '음소거'}
            className="flex items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 hover:bg-white/15"
            style={{ width: '6vh', height: '6vh' }}
          >
            {muted ? <VolumeX style={{ width: '3vh', height: '3vh' }} /> : <Volume2 style={{ width: '3vh', height: '3vh' }} />}
          </button>
        </div>
      </header>

      {!audioOn && !muted && (
        <div className="pointer-events-none absolute top-[11vh] right-[2.2vw] z-10 rounded-full bg-white/10 px-[1.2vw] py-[0.6vh] text-[1.9vh] text-white/70">
          🔇 화면을 한 번 클릭하면 효과음이 켜집니다
        </div>
      )}

      {/* 레이스 트랙 */}
      <main
        className={`min-h-0 flex-1 ${
          dense ? 'grid grid-flow-col grid-cols-2 gap-x-[2.2vw] gap-y-[1vh]' : 'flex flex-col gap-[1.2vh]'
        }`}
        style={dense ? { gridTemplateRows: `repeat(${Math.ceil(ordered.length / 2)}, minmax(0, 1fr))` } : undefined}
      >
        {ordered.map((t) => {
          const pct = Math.min(1, t.score / state.goal);
          return (
            <Track
              key={t.id}
              team={t}
              rank={ranks[t.id]}
              pct={blind ? Math.min(pct, BLIND_CLAMP) : pct}
              blind={blind}
              boosting={(boosting[t.id] ?? 0) > 0}
              leader={!blind && leader?.id === t.id}
              rush={rush}
              compact={dense}
            />
          );
        })}
      </main>

      <Ticker logs={state.logs} blind={blind} />

      {/* 오버레이 */}
      <LeadBanner banner={banner} />
      <Countdown n={countdown} />
      <MissionOverlay open={state.mission} note={state.missionNote} onClose={() => setMission(false)} />
      <LeaderReveal reveal={celebrating ? null : reveal} />
      <Celebration show={celebrating} winner={winner?.name ?? null} color={winner?.color ?? '#FFD166'} />
    </div>
  );
}
