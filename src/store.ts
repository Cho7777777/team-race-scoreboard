import { useSyncExternalStore } from 'react';
import type { AppState, FxInput, FxMessage, LogEntry, LogKind, Stopwatch, StopwatchPhase, StopwatchRecord, Team } from './types';

const STATE_KEY = 'kickoff-race-state-v1';
const FX_KEY = 'kickoff-race-fx';
const CHANNEL = 'kickoff-race-sync';

export const MAX_TEAMS = 24;
export const PALETTE = [
  '#FF2E93', // 핑크
  '#00E5FF', // 시안
  '#A6FF00', // 라임
  '#FFB020', // 앰버
  '#A855F7', // 바이올렛
  '#FF6B35',
  '#2EE6A6',
  '#4D7CFF',
  '#FFE600',
  '#FF7AD9',
  '#7CFFEA',
  '#C6FF4D',
];

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const lig = l / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const v = lig - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(255 * v).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

/** 12팀까지는 손으로 고른 네온 팔레트, 그 이후는 황금각으로 색상을 흩뿌려 이웃 레인과 구분되게 한다. */
export const colorFor = (i: number): string =>
  i < PALETTE.length ? PALETTE[i] : hslToHex((i * 137.508 + 20) % 360, 100, 62);

const EMOJIS = ['🚀', '🛸', '⚡', '🔥', '👾', '🌟', '🎯', '🏎️', '🦄', '🐉', '🎮', '🧩'];

const AVATAR_RE =/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const uid = () => Math.random().toString(36).slice(2, 9);
const clock = (at: number) =>
  new Date(at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });

/* ------------------------------------------------------------------ */
/* 초기값 / 검증                                                       */
/* ------------------------------------------------------------------ */

export function makeDefault(): AppState {
  const seed: Array<[string, string, number]> = [
    ['디자인팀', '🚀', 42],
    ['개발팀', '🛸', 38],
    ['마케팅팀', '⚡', 55],
    ['영업팀', '🔥', 20],
    ['운영팀', '👾', 31],
  ];
  const now = Date.now();
  return {
    title: '2027 OPENING DAY',
    goal: 100,
    sortByRank: true,
    blind: 'off',
    revealAt: 0,
    mission: false,
    missionNote: '',
    stopwatch: defaultStopwatch(),
    logs: [{ id: 'init', at: now, kind: 'info', text: `${clock(now)} 🚦 레이스 준비 완료! 출발선에 서세요` }],
    teams: seed.map(([name, emoji, score], i) => ({
      id: uid(),
      name,
      emoji,
      color: PALETTE[i % PALETTE.length],
      score,
    })),
  };
}

export const SW_COUNTDOWN_MS = 3000;
const defaultStopwatch = (): Stopwatch => ({ target: 10, startedAt: 0, stoppedAt: 0, history: [] });
const cleanTarget = (v: unknown, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.min(3599, Math.round(n * 100) / 100) : fallback;
};

function sanitizeStopwatch(raw: unknown): Stopwatch {
  const d = defaultStopwatch();
  if (!raw || typeof raw !== 'object') return d;
  const o = raw as Record<string, unknown>;
  const history: StopwatchRecord[] = Array.isArray(o.history)
    ? o.history.slice(-20).flatMap((h: unknown): StopwatchRecord[] => {
        const r = (h ?? {}) as Record<string, unknown>;
        const ms = Number(r.ms);
        if (!Number.isFinite(ms) || ms < 0) return [];
        return [{ at: Number(r.at) || 0, ms, target: cleanTarget(r.target, d.target) }];
      })
    : [];
  const startedAt = Number(o.startedAt) || 0;
  return {
    target: cleanTarget(o.target, d.target),
    startedAt,
    stoppedAt: startedAt ? Number(o.stoppedAt) || 0 : 0,
    history,
  };
}

const cleanAvatar = (v: unknown): string | undefined =>
  typeof v === 'string' && v.length < 300_000 && AVATAR_RE.test(v) ? v : undefined;

export function sanitize(raw: unknown): AppState {
  const d = makeDefault();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.teams) || r.teams.length === 0) return d;

  const teams: Team[] = r.teams.slice(0, MAX_TEAMS).map((t: unknown, i: number) => {
    const o = (t ?? {}) as Record<string, unknown>;
    return {
      id: typeof o.id === 'string' && o.id ? o.id : uid(),
      name: String(o.name ?? `${i + 1}팀`).slice(0, 20),
      emoji: String(o.emoji ?? '🚀').slice(0, 8),
      color:
        typeof o.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(o.color)
          ? o.color
          : colorFor(i),
      score: Math.max(0, Math.round(Number(o.score) || 0)),
      avatar: cleanAvatar(o.avatar),
    };
  });

  const logs: LogEntry[] = Array.isArray(r.logs)
    ? r.logs.slice(-60).flatMap((l: unknown): LogEntry[] => {
        const o = (l ?? {}) as Record<string, unknown>;
        if (typeof o.text !== 'string') return [];
        return [
          {
            id: typeof o.id === 'string' ? o.id : uid(),
            at: Number(o.at) || Date.now(),
            kind: o.kind === 'score' ? 'score' : 'info',
            text: o.text,
            masked: typeof o.masked === 'string' ? o.masked : undefined,
          },
        ];
      })
    : [];

  return {
    title: typeof r.title === 'string' ? r.title : d.title,
    goal: Math.max(1, Math.round(Number(r.goal) || d.goal)),
    teams,
    sortByRank: typeof r.sortByRank === 'boolean' ? r.sortByRank : d.sortByRank,
    blind: r.blind === 'on' || r.blind === 'revealing' ? r.blind : 'off',
    revealAt: Number(r.revealAt) || 0,
    mission: r.mission === true,
    missionNote: typeof r.missionNote === 'string' ? r.missionNote : '',
    stopwatch: sanitizeStopwatch(r.stopwatch),
    logs,
  };
}

function load(): AppState {
  try {
    const s = localStorage.getItem(STATE_KEY);
    return s ? sanitize(JSON.parse(s)) : makeDefault();
  } catch {
    return makeDefault();
  }
}

/* ------------------------------------------------------------------ */
/* 스토어 + 탭 간 동기화 (localStorage + BroadcastChannel)             */
/* ------------------------------------------------------------------ */

let state: AppState = load();
const listeners = new Set<() => void>();
const fxListeners = new Set<(m: FxMessage) => void>();
const seenFx = new Set<number>();
function openChannel(): BroadcastChannel | null {
  try {
    return typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL) : null;
  } catch {
    return null; // 일부 환경(옛 브라우저·제한된 컨텍스트)에서는 storage 이벤트만으로 동기화한다
  }
}
const bc = openChannel();

const emit = () => listeners.forEach((l) => l());

function persist() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    /* 용량 초과 등은 무시: 메모리 상태와 채널 동기화는 계속 동작 */
  }
}

function deliverFx(msg: FxMessage) {
  if (seenFx.has(msg.nonce)) return; // BroadcastChannel + storage 이벤트 중복 방지
  seenFx.add(msg.nonce);
  if (seenFx.size > 50) seenFx.delete(seenFx.values().next().value as number);
  fxListeners.forEach((l) => l(msg));
}

bc?.addEventListener('message', (e: MessageEvent) => {
  const d = e.data as { type?: string; state?: unknown; msg?: FxMessage };
  if (d.type === 'state') {
    state = sanitize(d.state);
    emit();
  } else if (d.type === 'fx' && d.msg) {
    deliverFx(d.msg);
  }
});

// BroadcastChannel 이 없거나 놓친 경우를 위한 보조 경로
window.addEventListener('storage', (e) => {
  try {
    if (e.key === STATE_KEY && e.newValue) {
      state = sanitize(JSON.parse(e.newValue));
      emit();
    } else if (e.key === FX_KEY && e.newValue) {
      deliverFx(JSON.parse(e.newValue) as FxMessage);
    }
  } catch {
    /* 깨진 값은 무시 */
  }
});

function setState(updater: (s: AppState) => AppState) {
  state = updater(state);
  persist();
  bc?.postMessage({ type: 'state', state });
  emit();
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const useAppState = () => useSyncExternalStore(subscribe, () => state);
export const getState = () => state;

export function onFx(cb: (m: FxMessage) => void) {
  fxListeners.add(cb);
  return () => {
    fxListeners.delete(cb);
  };
}

export function sendFx(input: FxInput) {
  const msg: FxMessage = { ...input, nonce: Date.now() * 1000 + Math.floor(Math.random() * 1000) };
  bc?.postMessage({ type: 'fx', msg });
  try {
    localStorage.setItem(FX_KEY, JSON.stringify(msg));
  } catch {
    /* noop */
  }
  deliverFx(msg);
}

/* ------------------------------------------------------------------ */
/* 파생 값                                                             */
/* ------------------------------------------------------------------ */

export const isBlind = (s: AppState, now: number) =>
  s.blind === 'on' || (s.blind === 'revealing' && now < s.revealAt);

/** 1위 팀. 동점이면 기존 1위를 유지하고, 모두 0점이면 null. */
export function leaderOf(teams: Team[], prevId?: string | null): Team | null {
  const max = Math.max(0, ...teams.map((t) => t.score));
  if (max <= 0) return null;
  const tied = teams.filter((t) => t.score === max);
  return tied.find((t) => t.id === prevId) ?? tied[0];
}

/** 공동 순위(1,1,3...) 계산 */
export function ranksOf(teams: Team[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of teams) out[t.id] = 1 + teams.filter((o) => o.score > t.score).length;
  return out;
}

/* ------------------------------------------------------------------ */
/* 액션                                                                */
/* ------------------------------------------------------------------ */

function withLog(s: AppState, kind: LogKind, text: string, masked?: string): AppState {
  const at = Date.now();
  const entry: LogEntry = {
    id: `${at}-${uid()}`,
    at,
    kind,
    text: `${clock(at)} ${text}`,
    masked: masked ? `${clock(at)} ${masked}` : undefined,
  };
  return { ...s, logs: [...s.logs, entry].slice(-60) };
}

export function addScore(teamId: string, delta: number) {
  setState((s) => {
    const t = s.teams.find((x) => x.id === teamId);
    if (!t) return s;
    const next = Math.max(0, Math.round(t.score + delta));
    const real = next - t.score;
    if (real === 0) return s;
    const teams = s.teams.map((x) => (x.id === teamId ? { ...x, score: next } : x));
    const text =
      real > 0 ? `${t.name} +${real}점${real >= 10 ? ' 부스터 발동!' : ''}` : `${t.name} ${real}점 (감점)`;
    return withLog({ ...s, teams }, 'score', text, `${t.name} 점수 변동!`);
  });
}

export function setScore(teamId: string, value: number) {
  const t = state.teams.find((x) => x.id === teamId);
  if (t) addScore(teamId, Math.max(0, Math.round(value)) - t.score);
}

export function forceBoost(teamId: string) {
  const t = state.teams.find((x) => x.id === teamId);
  if (!t) return;
  setState((s) => withLog(s, 'info', `🔥 ${t.name} 부스터 강제 발동!`));
  sendFx({ type: 'boost', teamId });
}

export function updateTeam(teamId: string, patch: Partial<Omit<Team, 'id'>>) {
  setState((s) => ({ ...s, teams: s.teams.map((t) => (t.id === teamId ? { ...t, ...patch } : t)) }));
}

export function addTeam() {
  setState((s) => {
    if (s.teams.length >= MAX_TEAMS) return s;
    const i = s.teams.length;
    const used = new Set(s.teams.map((t) => t.color));
    const color = PALETTE.find((c) => !used.has(c)) ?? colorFor(i);
    const team: Team = { id: uid(), name: `${i + 1}팀`, emoji: '🚀', color, score: 0 };
    return withLog({ ...s, teams: [...s.teams, team] }, 'info', `🆕 ${team.name} 참가!`);
  });
}

export function removeTeam(teamId: string) {
  setState((s) => (s.teams.length <= 1 ? s : { ...s, teams: s.teams.filter((t) => t.id !== teamId) }));
}

/**
 * 팀 이름 목록으로 팀을 한 번에 설정한다. 이미 있는 팀(같은 순번)은 점수·사진·색을 유지하고
 * 이름만 바꾸며, 모자라면 새 팀을 만들고, 남으면 뒤쪽 팀을 지운다.
 */
export function setTeamNames(names: string[]) {
  const list = names.map((n) => n.trim()).filter(Boolean).slice(0, MAX_TEAMS);
  if (list.length < 2) return;
  setState((s) => {
    const teams: Team[] = list.map((name, i) => {
      const old = s.teams[i];
      return old
        ? { ...old, name: name.slice(0, 20) }
        : { id: uid(), name: name.slice(0, 20), emoji: EMOJIS[i % EMOJIS.length], color: colorFor(i), score: 0 };
    });
    return withLog({ ...s, teams }, 'info', `📝 ${teams.length}개 팀으로 설정`);
  });
}

export const setTitle =(title: string) => setState((s) => ({ ...s, title }));
export const setGoal = (goal: number) => setState((s) => ({ ...s, goal: Math.max(1, Math.round(goal) || 1) }));
export const toggleSort = () => setState((s) => ({ ...s, sortByRank: !s.sortByRank }));
export const setMissionNote = (missionNote: string) => setState((s) => ({ ...s, missionNote }));

export function setMission(on: boolean) {
  setState((s) => (s.mission === on ? s : withLog({ ...s, mission: on }, 'info', on ? '⚡ 돌발 찬스 타임 시작!' : '⚡ 돌발 찬스 타임 종료')));
}

/** 블라인드 ON ↔ (3초 카운트다운 후) 해제 */
export function toggleBlind() {
  setState((s) => {
    const now = Date.now();
    if (s.blind === 'revealing' && now < s.revealAt) return s; // 카운트다운 중에는 무시
    if (s.blind === 'on') {
      return withLog({ ...s, blind: 'revealing', revealAt: now + 3000 }, 'info', '🔓 블라인드 해제 카운트다운!');
    }
    return withLog({ ...s, blind: 'on', revealAt: 0 }, 'info', '🌫️ 블라인드 모드 ON — 점수가 가려집니다');
  });
}

export function celebrate() {
  setState((s) => withLog(s, 'info', '🏆 최종 우승 세리머니!'));
  sendFx({ type: 'celebrate' });
}

/** 중간 점수 공개: 지금 1위 팀을 전광판에 잠깐 띄운다. (세리머니보다 가벼운 연출) */
export function revealLeader() {
  setState((s) => withLog(s, 'info', '🥇 현재 1위 공개!'));
  sendFx({ type: 'leader' });
}

export function resetScores() {
  setState((s) =>
    withLog({ ...s, teams: s.teams.map((t) => ({ ...t, score: 0 })), blind: 'off', mission: false }, 'info', '♻️ 점수 초기화'),
  );
}

export function resetAll() {
  setState(() => makeDefault());
}

/* ---------- 스톱워치 ---------- */

export function swPhase(sw: Stopwatch, now: number): StopwatchPhase {
  if (!sw.startedAt) return 'idle';
  if (now < sw.startedAt) return 'countdown';
  return sw.stoppedAt ? 'stopped' : 'running';
}

/** 경과 시간(ms). 대기·카운트다운 중에는 0. */
export const swElapsed = (sw: Stopwatch, now: number) =>
  sw.startedAt ? Math.max(0, (sw.stoppedAt || now) - sw.startedAt) : 0;

export const setSwTarget = (target: number) =>
  setState((s) => ({ ...s, stopwatch: { ...s.stopwatch, target: cleanTarget(target, s.stopwatch.target) } }));

/** 대기 상태에서만 시작한다. 3초 카운트다운 뒤 시간이 흐른다. */
export function swStart() {
  setState((s) =>
    s.stopwatch.startedAt ? s : { ...s, stopwatch: { ...s.stopwatch, startedAt: Date.now() + SW_COUNTDOWN_MS, stoppedAt: 0 } },
  );
}

/** 진행 중일 때만 멈춘다. 누른 순간의 시각을 그대로 기록한다. */
export function swStop(at = Date.now()) {
  setState((s) => {
    const sw = s.stopwatch;
    if (swPhase(sw, at) !== 'running') return s;
    const rec: StopwatchRecord = { at, ms: at - sw.startedAt, target: sw.target };
    return { ...s, stopwatch: { ...sw, stoppedAt: at, history: [...sw.history, rec].slice(-20) } };
  });
}

export function swReset() {
  setState((s) => ({ ...s, stopwatch: { ...s.stopwatch, startedAt: 0, stoppedAt: 0 } }));
}

export function swClearHistory() {
  setState((s) => ({ ...s, stopwatch: { ...s.stopwatch, history: [] } }));
}

export function exportJson(): string {
  return JSON.stringify(state, null, 2);
}

export function importJson(text: string): boolean {
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray((parsed as { teams?: unknown }).teams)) return false;
    setState(() => sanitize(parsed));
    return true;
  } catch {
    return false;
  }
}
