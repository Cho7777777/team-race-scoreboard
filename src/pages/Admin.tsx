import {
  ArrowDownUp,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Pause,
  Play,
  ImagePlus,
  Medal,
  Plus,
  RotateCcw,
  Trash2,
  Timer,
  Trophy,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { diffCs, fmtDiff, fmtTarget, fmtTime, useFrameNow } from '../components/StopwatchFace';
import { useNow } from '../hooks';
import { toAvatar } from '../image';
import {
  MAX_TEAMS,
  addScore,
  addTeam,
  celebrate,
  exportJson,
  forceBoost,
  importJson,
  removeTeam,
  resetAll,
  resetScores,
  revealLeader,
  setGoal,
  setMission,
  setMissionNote,
  setScore,
  setSwTarget,
  swClearHistory,
  swElapsed,
  swPhase,
  swReset,
  swStart,
  swStop,
  setTeamNames,
  setTitle,
  toggleBlind,
  toggleSort,
  updateTeam,
  useAppState,
} from '../store';
import type { Team } from '../types';

const QUICK = [-5, 5, 10, 20];

function Card({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-cyan-300">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

const btn =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/15 active:scale-95 transition disabled:opacity-40 disabled:pointer-events-none';
const input =
  'rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400';

function TeamRow({ team }: { team: Team }) {
  const [direct, setDirect] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const applyDirect = () => {
    const v = Number(direct);
    if (direct.trim() === '' || !Number.isFinite(v)) return;
    setScore(team.id, v);
    setDirect('');
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      updateTeam(team.id, { avatar: await toAvatar(f) });
    } catch {
      alert('이미지를 읽을 수 없습니다. JPG·PNG·WebP 파일을 사용해 주세요. (아이폰 HEIC 는 지원되지 않습니다)');
    }
  };

  return (
    <div
      className="rounded-xl border bg-black/30 p-3"
      style={{ borderColor: `${team.color}66`, boxShadow: `inset 3px 0 0 ${team.color}` }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="color"
          value={team.color}
          onChange={(e) => updateTeam(team.id, { color: e.target.value })}
          title="팀 컬러"
          className="h-9 w-9 cursor-pointer rounded-lg border border-white/15 bg-transparent p-0.5"
        />

        <div className="relative">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            title="팀 사진 등록"
            className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 bg-black/50"
            style={{ borderColor: team.color }}
          >
            {team.avatar ? (
              <img src={team.avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <ImagePlus size={16} className="text-white/50" />
            )}
          </button>
          {team.avatar && (
            <button
              type="button"
              onClick={() => updateTeam(team.id, { avatar: undefined })}
              title="사진 삭제"
              className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-neutral-700 text-white"
            >
              <X size={10} />
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        </div>

        <input
          className={`${input} w-16 text-center text-lg`}
          value={team.emoji}
          maxLength={4}
          title="이모지 (사진이 없을 때 표시)"
          onChange={(e) => updateTeam(team.id, { emoji: e.target.value })}
        />
        <input
          className={`${input} min-w-0 flex-1 font-bold`}
          value={team.name}
          maxLength={20}
          onChange={(e) => updateTeam(team.id, { name: e.target.value })}
        />
        <div className="w-24 text-right text-3xl font-black tabular-nums" style={{ color: team.color }}>
          {team.score}
          <span className="ml-0.5 text-sm text-white/40">점</span>
        </div>
        <button type="button" className={`${btn} text-red-300`} title="팀 삭제" onClick={() => confirm(`${team.name} 팀을 삭제할까요?`) && removeTeam(team.id)}>
          <Trash2 size={15} />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {QUICK.map((d) => (
          <button
            key={d}
            type="button"
            className={`${btn} min-w-[3.6rem] ${d > 0 ? 'text-lime-300' : 'text-pink-300'}`}
            onClick={() => addScore(team.id, d)}
          >
            {d > 0 ? `+${d}` : d}
          </button>
        ))}
        <div className="flex items-center gap-1.5">
          <input
            className={`${input} w-24`}
            type="number"
            placeholder="직접 입력"
            value={direct}
            onChange={(e) => setDirect(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyDirect()}
          />
          <button type="button" className={btn} onClick={applyDirect}>
            점수 설정
          </button>
        </div>
        <button type="button" className={`${btn} ml-auto border-orange-400/50 text-orange-300`} onClick={() => forceBoost(team.id)}>
          <Flame size={15} /> 부스터 강제 발동
        </button>
      </div>
    </div>
  );
}

/** 팀이 많을 때 쓰는 일괄 도구: 팀 이름 한 번에 설정, 사진 파일명 순서대로 한 번에 등록 */
function BulkTools() {
  const state = useAppState();
  const [text, setText] = useState('');
  const photoRef = useRef<HTMLInputElement>(null);
  const names = text.split('\n').map((s) => s.trim()).filter(Boolean);

  const applyNames = () => {
    if (names.length < 2) return alert('팀 이름을 두 줄 이상 입력해 주세요.');
    if (names.length > MAX_TEAMS) return alert(`팀은 최대 ${MAX_TEAMS}개까지 만들 수 있습니다.`);
    const lost = state.teams.slice(names.length).filter((t) => t.score > 0).length;
    if (lost > 0 && !confirm(`${names.length + 1}번째 이후 팀 ${lost}개의 점수가 사라집니다. 계속할까요?`)) return;
    setTeamNames(names);
    setText('');
  };

  const onPhotos = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])].filter((f) => f.type.startsWith('image/'));
    e.target.value = '';
    if (!files.length) return;
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    try {
      const n = Math.min(files.length, state.teams.length);
      for (let i = 0; i < n; i++) updateTeam(state.teams[i].id, { avatar: await toAvatar(files[i]) });
    } catch {
      alert('이미지를 읽을 수 없습니다. JPG·PNG·WebP 파일을 사용해 주세요. (아이폰 HEIC 는 지원되지 않습니다)');
    }
  };

  return (
    <Card title="일괄 설정 (팀이 많을 때)">
      <label className="text-xs text-white/50">
        팀 이름 — 한 줄에 한 팀씩 붙여넣으세요 (2~{MAX_TEAMS}팀). 같은 순번 팀은 점수·사진이 유지됩니다.
        <textarea
          className={`${input} mt-1 h-40 w-full resize-y font-mono`}
          placeholder={'디자인팀\n개발팀\n마케팅팀\n…'}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className={`${btn} border-cyan-400/60 text-cyan-300`} onClick={applyNames} disabled={names.length < 2}>
          <Plus size={15} /> {names.length >= 2 ? `${names.length}개 팀으로 설정` : '팀으로 설정'}
        </button>
        <button type="button" className={btn} onClick={() => setText(state.teams.map((t) => t.name).join('\n'))}>
          현재 팀 이름 불러오기
        </button>
        <button type="button" className={`${btn} ml-auto`} onClick={() => photoRef.current?.click()}>
          <ImagePlus size={15} /> 사진 일괄 등록
        </button>
        <input ref={photoRef} type="file" accept="image/*" multiple hidden onChange={onPhotos} />
      </div>
      <p className="mt-2 text-xs text-white/40">
        사진 일괄 등록은 선택한 파일을 <b>파일명 순서</b>대로 1팀, 2팀… 에 배정합니다. (01.jpg, 02.jpg … 처럼 번호를 붙이면 편합니다)
      </p>
    </Card>
  );
}

const openWin = (hash: string, name: string) => window.open(`${location.href.split('#')[0]}#${hash}`, name);

const PHASE_LABEL = { idle: '대기', countdown: '3·2·1 카운트다운', running: '진행 중', stopped: '멈춤' } as const;

function StopwatchCard() {
  const { stopwatch: sw } = useAppState();
  const now = useFrameNow(sw.startedAt > 0 && !sw.stoppedAt);
  const phase = swPhase(sw, now);
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null && Number(draft) > 0) setSwTarget(Number(draft));
    setDraft(null);
  };

  return (
    <Card title="스톱워치 게임">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs text-white/50">
          목표 시간 (초)
          <input
            className={`${input} mt-1 block w-32 text-base font-bold`}
            type="number"
            min={0.01}
            step={0.01}
            value={draft ?? String(sw.target)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && commit()}
          />
        </label>
        <button type="button" className={btn} onClick={() => openWin('/stopwatch', 'kickoff-stopwatch')}>
          <ExternalLink size={15} /> 대형 스크린 화면 열기
        </button>
        <button type="button" className={btn} onClick={() => openWin('/stopwatch/play', 'kickoff-stopwatch-play')}>
          <ExternalLink size={15} /> 참가자 화면 열기
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-2 rounded-lg bg-white/5 px-3 py-2 text-sm">
          {PHASE_LABEL[phase]} · <b className="tabular-nums">{fmtTime(swElapsed(sw, now))}</b>초
        </span>
        <button type="button" className={btn} onClick={swStart} disabled={phase !== 'idle'}>
          <Play size={15} /> 시작
        </button>
        <button type="button" className={btn} onClick={() => swStop()} disabled={phase !== 'running'}>
          <Pause size={15} /> 멈춤
        </button>
        <button type="button" className={btn} onClick={swReset} disabled={phase === 'idle'}>
          <RotateCcw size={15} /> 리셋
        </button>
      </div>

      {sw.history.length > 0 && (
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-xs text-white/50">
            <span>최근 기록 (최대 20개)</span>
            <button type="button" className="hover:text-white" onClick={() => confirm('스톱워치 기록을 지울까요?') && swClearHistory()}>
              기록 지우기
            </button>
          </div>
          <ul className="flex flex-col gap-1 text-sm text-white/75">
            {[...sw.history].reverse().map((h) => (
              <li key={h.at} className="tabular-nums">
                {new Date(h.at).toLocaleTimeString('ko-KR', { hour12: false })} · <b>{fmtTime(h.ms)}초</b> (목표{' '}
                {fmtTarget(h.target)}초, {fmtDiff(diffCs(h.ms, h.target))})
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-3 text-xs text-white/40">
        <Timer size={12} className="mr-1 inline" />
        한 컴퓨터에서 진행합니다. 대형 스크린 화면은 확장 모니터에, 참가자 화면은 노트북에 띄우세요. 참가자가 Enter / Space 를 누르면 3·2·1 후 시작되고, 다시 누르면 멈춥니다. 참가자 화면에는 시간이 보이지 않습니다.
      </p>
    </Card>
  );
}

export default function Admin() {
  const state = useAppState();
  const importRef = useRef<HTMLInputElement>(null);

  const now = useNow(state.blind === 'revealing' ? state.revealAt + 500 : 0);
  const counting = state.blind === 'revealing' && now < state.revealAt;
  /** 지금 점수가 가려져 있는가 (블라인드 ON 또는 해제 카운트다운 중). 해제가 끝나면 blind 는 'revealing' 으로 남는다. */
  const hidden = state.blind === 'on' || counting;

  const openBoard = () => window.open(`${location.href.split('#')[0]}#/`, 'kickoff-board');

  const doExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kickoff-race-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const doImport = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      if (!importJson(String(rd.result))) alert('불러올 수 없는 백업 파일입니다.');
    };
    rd.readAsText(f);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] px-6 py-6 text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-5">
        {/* 상단 */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="neon-title text-3xl font-black">운영자 컨트롤 패널</h1>
            <p className="mt-1 text-sm text-white/50">
              전광판 창을 열고 한 번 클릭해야 효과음이 재생됩니다. 이 창에서 입력한 내용은 전광판에 즉시 반영됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={openBoard}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-base font-black text-black shadow-[0_0_24px_rgba(0,229,255,.5)] hover:bg-cyan-300 active:scale-95"
          >
            <ExternalLink size={18} /> 전광판 창 열기
          </button>
        </header>

        {/* 기본 설정 */}
        <Card title="행사 설정">
          <div className="grid gap-3 sm:grid-cols-[1fr_10rem_auto]">
            <label className="text-xs text-white/50">
              행사 타이틀
              <input className={`${input} mt-1 w-full text-base font-bold`} value={state.title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="text-xs text-white/50">
              목표 점수 (= 결승선)
              <input
                className={`${input} mt-1 w-full text-base font-bold`}
                type="number"
                min={1}
                value={state.goal}
                onChange={(e) => setGoal(Number(e.target.value))}
              />
            </label>
            <div className="flex items-end">
              <button type="button" className={`${btn} h-[2.6rem] ${state.sortByRank ? 'border-cyan-400/60 text-cyan-300' : ''}`} onClick={toggleSort}>
                <ArrowDownUp size={15} /> 순위순 정렬 {state.sortByRank ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </Card>

        {/* 글로벌 연출 */}
        <Card title="전광판 연출 컨트롤">
          <div className="flex flex-wrap items-center gap-3">
            {state.blind === 'on' ? (
              <button type="button" className={`${btn} border-violet-400/60 bg-violet-500/20 text-violet-200`} onClick={toggleBlind}>
                <Eye size={16} /> 블라인드 해제 (3·2·1 공개)
              </button>
            ) : (
              <button type="button" className={btn} onClick={toggleBlind} disabled={counting}>
                <EyeOff size={16} /> {counting ? '공개 카운트다운 중…' : '블라인드 모드 ON'}
              </button>
            )}

            <button
              type="button"
              className={`${btn} ${state.mission ? 'border-yellow-400/70 bg-yellow-400/20 text-yellow-200' : ''}`}
              onClick={() => setMission(!state.mission)}
            >
              <Zap size={16} /> {state.mission ? '돌발 이벤트 닫기' : '돌발 이벤트 배너 띄우기'}
            </button>

            <button
              type="button"
              className={`${btn} border-sky-400/60 text-sky-300`}
              onClick={revealLeader}
              disabled={hidden || !state.teams.some((t) => t.score > 0)}
              title={
                hidden
                  ? '블라인드 중에는 1위를 공개할 수 없습니다'
                  : !state.teams.some((t) => t.score > 0)
                    ? '모든 팀이 0점이라 공개할 1위가 없습니다'
                    : undefined
              }
            >
              <Medal size={16} /> 중간 1위 공개
            </button>

            <button type="button" className={`${btn} border-amber-400/60 text-amber-300`} onClick={celebrate}>
              <Trophy size={16} /> 최종 우승 세리머니 폭죽
            </button>
          </div>
          <label className="mt-3 block text-xs text-white/50">
            돌발 이벤트 안내 문구 (선택)
            <input
              className={`${input} mt-1 w-full`}
              placeholder="예) 지금부터 30초 안에 팀원 전원이 모이면 +20점!"
              value={state.missionNote}
              onChange={(e) => setMissionNote(e.target.value)}
            />
          </label>
          <p className="mt-3 text-xs text-white/40">
            블라인드 중에는 모든 팀의 점수가 ??? 로 가려지고 후반 30% 구간이 안개로 덮입니다. 점수는 계속 누적되며, 해제하면 3·2·1 후에 한꺼번에 공개됩니다.
            [중간 1위 공개]는 지금 1위 팀(동점이면 공동 1위)을 4.5초 동안 띄웁니다. 블라인드 중에는 누를 수 없습니다.
          </p>
        </Card>

        <StopwatchCard />

        <BulkTools />

        {/* 팀 */}
        <Card
          title={`팀 점수 (${state.teams.length}/${MAX_TEAMS})`}
          right={
            <button type="button" className={btn} onClick={addTeam} disabled={state.teams.length >= MAX_TEAMS}>
              <Plus size={15} /> 팀 추가
            </button>
          }
        >
          <div className="flex flex-col gap-3">
            {state.teams.map((t) => (
              <TeamRow key={t.id} team={t} />
            ))}
          </div>
        </Card>

        {/* 데이터 */}
        <Card title="데이터">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={doExport}>
              <Download size={15} /> JSON 백업
            </button>
            <button type="button" className={btn} onClick={() => importRef.current?.click()}>
              <Upload size={15} /> JSON 복원
            </button>
            <input ref={importRef} type="file" accept="application/json" hidden onChange={doImport} />
            <button
              type="button"
              className={`${btn} ml-auto`}
              onClick={() => confirm('모든 팀의 점수를 0으로 되돌릴까요?') && resetScores()}
            >
              <RotateCcw size={15} /> 점수만 초기화
            </button>
            <button
              type="button"
              className={`${btn} text-red-300`}
              onClick={() => confirm('팀·사진·점수를 모두 지우고 처음 더미 데이터로 되돌릴까요?') && resetAll()}
            >
              <RotateCcw size={15} /> 전체 초기화
            </button>
          </div>
        </Card>

        {/* 최근 로그 */}
        <Card title="최근 이벤트 로그">
          <ul className="flex flex-col gap-1 text-sm text-white/70">
            {[...state.logs].slice(-8).reverse().map((l) => (
              <li key={l.id}>{l.text}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
