import { AnimatePresence, motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { Team } from '../types';
import CountUp from './CountUp';

// 모든 치수는 트랙 한 줄의 높이(cqh)를 기준으로 잡아서 팀 수가 달라져도 비율이 유지된다.
const AV = '74cqh'; // 아바타 지름
const RUNWAY_RIGHT = `calc(${AV} + 11cqh)`; // 결승선(깃발) 앞에서 멈추도록 비워 두는 폭
const BLIND_AT = 0.7; // 블라인드 시 안개가 시작되는 구간

const RANK_STYLE: Record<number, { bg: string; fg: string }> = {
  1: { bg: '#FFD166', fg: '#3a2a00' },
  2: { bg: '#CFD8DC', fg: '#1f2933' },
  3: { bg: '#D98A52', fg: '#2a1200' },
};

interface Props {
  team: Team;
  rank: number | null;
  /** 화면에 그릴 진행률 0~1 (블라인드 중에는 호출 측에서 0.7 로 잘라서 넘긴다) */
  pct: number;
  blind: boolean;
  boosting: boolean;
  leader: boolean;
  /** 블라인드 해제 직후 질주 연출 */
  rush: boolean;
  /** 팀이 많아 2열로 배치할 때: 트랙 한 줄이 좁아지므로 이름·점수 칸을 넓힌다 */
  compact: boolean;
}

function BoostFx({ color }: { color: string }) {
  const flames: Array<[number, string]> = [
    [0, '-6cqh'],
    [0.08, '6cqh'],
    [0.16, '0cqh'],
    [0.24, '-10cqh'],
    [0.32, '9cqh'],
    [0.4, '-2cqh'],
    [0.12, '3cqh'],
  ];
  const streaks: Array<[number, string]> = [
    [0, '-26cqh'],
    [0.1, '-10cqh'],
    [0.2, '12cqh'],
    [0.05, '28cqh'],
  ];
  return (
    <div className="pointer-events-none absolute top-0 right-full h-full w-0">
      {streaks.map(([d, y], i) => (
        <span
          key={`s${i}`}
          className="streak"
          style={{ '--d': `${d}s`, '--y': y, background: `linear-gradient(to left, ${color}, transparent)` } as CSSProperties}
        />
      ))}
      {flames.map(([d, y], i) => (
        <span key={`f${i}`} className="flame" style={{ '--d': `${d}s`, '--y': y } as CSSProperties} />
      ))}
    </div>
  );
}

export default function Track({ team, rank, pct, blind, boosting, leader, rush, compact }: Props) {
  const c = team.color;
  // 블라인드 중에는 금·은·동 색으로도 순위가 드러나지 않게 중립색을 쓴다.
  const rs = rank && !blind ? RANK_STYLE[rank] : undefined;

  return (
    <motion.div
      layout
      transition={{ type: 'spring', stiffness: 230, damping: 26 }}
      className={`grid min-h-0 flex-1 items-center gap-[1vw] ${
        compact ? 'grid-cols-[27%_1fr_15%]' : 'grid-cols-[20%_1fr_13%]'
      }`}
      style={{ containerType: 'size' }}
    >
      {/* 팀 이름 */}
      <div className="flex min-w-0 items-center gap-[14cqh]">
        <span
          className="flex shrink-0 items-center justify-center rounded-full font-black"
          style={{
            width: '56cqh',
            height: '56cqh',
            fontSize: '32cqh',
            background: rs?.bg ?? '#243049',
            color: rs?.fg ?? '#9fb0d0',
          }}
        >
          {blind || !rank ? '?' : rank}
        </span>
        <span
          className="truncate font-extrabold"
          style={{
            fontSize: compact ? 'min(36cqh, 3.2cqw)' : 'min(38cqh, 3.4cqw)',
            color: c,
            textShadow: `0 0 2cqh ${c}99`,
          }}
        >
          {team.name}
        </span>
      </div>

      {/* 트랙 */}
      <div
        className="lane-grid relative rounded-full"
        style={{
          height: '88%',
          border: `0.6cqh solid ${c}aa`,
          background: `linear-gradient(90deg, ${c}1f, rgba(255,255,255,0.03))`,
          boxShadow: `0 0 2.4cqh ${c}55, inset 0 0 3cqh ${c}22`,
        }}
      >
        <span
          className={`absolute top-1/2 -translate-y-1/2 ${pct >= 1 && !blind ? 'animate-pulse' : ''}`}
          style={{ right: '3cqh', fontSize: '56cqh', lineHeight: 1 }}
        >
          🏁
        </span>

        <div className="absolute top-0 bottom-0" style={{ left: '1.5cqh', right: RUNWAY_RIGHT }}>
          <motion.div
            className="absolute"
            style={{ width: AV, height: AV, top: `calc(50% - ${AV} / 2)` }}
            initial={{ left: '0%' }}
            animate={{ left: `${pct * 100}%` }}
            transition={
              rush
                ? { duration: 2.6, ease: [0.15, 0.85, 0.25, 1] }
                : { type: 'spring', stiffness: 60, damping: 15 }
            }
          >
            {boosting && <BoostFx color={c} />}
            <motion.div
              animate={boosting ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={boosting ? { duration: 0.35, repeat: Infinity } : { duration: 0.2 }}
              className="flex h-full w-full items-center justify-center overflow-hidden rounded-full"
              style={{
                border: `0.9cqh solid ${c}`,
                background: '#0B0F19',
                boxShadow: `0 0 3cqh ${c}, inset 0 0 2cqh ${c}66`,
              }}
            >
              {team.avatar ? (
                <img src={team.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <span style={{ fontSize: '44cqh', lineHeight: 1 }}>{team.emoji}</span>
              )}
            </motion.div>
            {leader && (
              <span
                className="absolute left-1/2 -translate-x-1/2"
                style={{ top: '-28cqh', fontSize: '32cqh', lineHeight: 1, filter: 'drop-shadow(0 0 1cqh #FFD166)' }}
              >
                👑
              </span>
            )}
          </motion.div>
        </div>

        {/* 블라인드 안개: 70% 구간부터 결승선까지 덮는다 */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <AnimatePresence>
            {blind && (
              <motion.div
                key="fog"
                className="fog absolute top-0 right-0 bottom-0 flex items-center justify-center"
                style={{ left: `calc(1.5cqh + (100% - 1.5cqh - ${RUNWAY_RIGHT}) * ${BLIND_AT} + ${AV})` }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 1.4 } }}
                transition={{ duration: 0.8 }}
              >
                <Lock style={{ width: '46cqh', height: '46cqh', color: '#c9a7ff', filter: 'drop-shadow(0 0 1.5cqh #A855F7)' }} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 점수 */}
      <div className="flex items-baseline justify-end gap-[2cqh] tabular-nums" style={{ color: c }}>
        {blind ? (
          <span className="glitch font-black" style={{ fontSize: '46cqh', textShadow: `0 0 2cqh ${c}` }}>
            ???
          </span>
        ) : (
          <>
            <span
              className="font-black"
              style={{
                fontSize: compact ? 'min(52cqh, 6cqw)' : 'min(58cqh, 5.6cqw)',
                textShadow: `0 0 2.4cqh ${c}aa`,
              }}
            >
              <CountUp value={team.score} />
            </span>
            <span className="font-bold text-white/45" style={{ fontSize: '22cqh' }}>
              점
            </span>
          </>
        )}
      </div>
    </motion.div>
  );
}
