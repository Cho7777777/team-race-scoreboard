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
}

/** 상태가 아닌 일회성 연출 신호 */
export type FxInput = { type: 'boost'; teamId: string } | { type: 'celebrate' };
export type FxMessage = FxInput & { nonce: number };
