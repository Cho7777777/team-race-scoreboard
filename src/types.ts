export type BlindMode = 'off' | 'on' | 'revealing';
export type LogKind = 'score' | 'info';

export interface Team {
  id: string;
  name: string;
  /** 이모지(또는 짧은 텍스트). avatar 가 있으면 사진이 우선한다. */
  emoji: string;
  color: string;
  score: number;
  /** 160px 정사각형 JPEG data URL */
  avatar?: string;
}

export interface LogEntry {
  id: string;
  at: number;
  kind: LogKind;
  text: string;
  /** 블라인드 모드에서 대신 보여줄 문구 (점수 노출 방지) */
  masked?: string;
}

export interface AppState {
  title: string;
  goal: number;
  teams: Team[];
  /** 순위순으로 트랙 정렬 */
  sortByRank: boolean;
  blind: BlindMode;
  /** blind === 'revealing' 일 때 안개가 걷히는 시각(ms) */
  revealAt: number;
  mission: boolean;
  missionNote: string;
  logs: LogEntry[];
  stopwatch: Stopwatch;
}

export interface StopwatchRecord {
  at: number;
  /** 멈춘 기록(ms) */
  ms: number;
  /** 그때의 목표 시간(초) */
  target: number;
}

/**
 * 스톱워치. 시각만 저장하고 경과 시간은 각 창이 계산한다. (한 컴퓨터의 창끼리라 시계가 같다)
 * startedAt 0 = 대기, now < startedAt = 3·2·1 카운트다운, stoppedAt 0 = 진행 중, 그 외 = 멈춤.
 */
export interface Stopwatch {
  /** 목표 시간(초) */
  target: number;
  startedAt: number;
  stoppedAt: number;
  history: StopwatchRecord[];
}

export type StopwatchPhase = 'idle' | 'countdown' | 'running' | 'stopped';

/** 상태가 아닌 일회성 연출 신호 */
export type FxInput = { type: 'boost'; teamId: string } | { type: 'celebrate' } | { type: 'leader' };
export type FxMessage = FxInput & { nonce: number };
