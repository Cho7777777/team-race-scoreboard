import { AnimatePresence, motion } from 'framer-motion';
import type { Team } from '../types';

/** 1위 탈환 / 공개 / 골인 속보 배너 (상단, 스프링) */
export function LeadBanner({ banner }: { banner: { id: number; text: string } | null }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[3vh] z-[80] flex justify-center">
      <AnimatePresence>
        {banner && (
          <motion.div
            key={banner.id}
            initial={{ y: -240, scale: 0.5, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -240, scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 16 }}
            className="rounded-2xl border-2 border-[#FF2E93] bg-black/85 px-[3vw] py-[1.6vh] text-[6vh] font-black"
            style={{
              textShadow: '0 0 1.5vh #FF2E93, 0 0 4vh #FF2E93',
              boxShadow: '0 0 4vh #FF2E93aa, inset 0 0 3vh #FF2E9355',
            }}
          >
            {banner.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** ⚡ 돌발 찬스 타임! — 경고 사이렌 스타일 전체 화면 오버레이 */
export function MissionOverlay({ open, note, onClose }: { open: boolean; note: string; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mission"
          className="alert-glow fixed inset-0 z-[90] flex cursor-pointer flex-col items-center justify-center bg-black/75"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <div className="hazard absolute inset-x-0 top-0 h-[7vh]" />
          <div className="hazard absolute inset-x-0 bottom-0 h-[7vh]" />
          <div className="siren-light absolute top-[14vh] left-[7vw] h-[9vh] w-[9vh] rounded-full" />
          <div className="siren-light absolute top-[14vh] right-[7vw] h-[9vh] w-[9vh] rounded-full" />
          <motion.h2
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="text-[15vh] leading-none font-black"
            style={{ color: '#FFD400', textShadow: '0 0 3vh #FF1E3C, 0 0 8vh #FF1E3C' }}
          >
            ⚡ 돌발 찬스 타임!
          </motion.h2>
          {note && <p className="mt-[3vh] max-w-[80vw] text-center text-[5.5vh] font-bold">{note}</p>}
          <p className="absolute bottom-[10vh] text-[2.2vh] text-white/50">화면을 클릭하거나 Esc 를 누르면 닫힙니다</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** 블라인드 해제 3·2·1 */
export function Countdown({ n }: { n: number }) {
  return (
    <AnimatePresence>
      {n > 0 && (
        <motion.div
          key="countdown"
          className="fixed inset-0 z-[85] flex flex-col items-center justify-center bg-black/55"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <p className="text-[4.5vh] font-bold text-cyan-300">🔓 점수 공개까지</p>
          <AnimatePresence mode="popLayout">
            <motion.div
              key={n}
              initial={{ scale: 2.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className="neon-title text-[38vh] leading-none font-black"
            >
              {n}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** 🏆 최종 우승 세리머니 */
export function Celebration({ show, winner, color }: { show: boolean; winner: string | null; color: string }) {
  return (
    <AnimatePresence>
      {show && winner && (
        <motion.div
          key="celebrate"
          className="pointer-events-none fixed inset-0 z-[88] flex flex-col items-center justify-center bg-black/45"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            animate={{ rotate: [-8, 8, -8], scale: [1, 1.12, 1] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className="text-[24vh] leading-none"
          >
            🏆
          </motion.div>
          <motion.p
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-[6vh] font-bold text-white/80"
          >
            최종 우승
          </motion.p>
          <motion.p
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.35 }}
            className="text-[16vh] leading-tight font-black"
            style={{ color, textShadow: `0 0 3vh ${color}, 0 0 8vh ${color}` }}
          >
            {winner}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** 🥇 중간 1위 공개 — 최종 우승보다 가볍게: 배경을 덜 어둡게, 트로피 대신 메달, 짧게 */
export function LeaderReveal({ reveal }: { reveal: { id: number; teams: Team[]; score: number } | null }) {
  const lead = reveal?.teams[0];
  const color = lead?.color ?? '#FFD166';
  const tied = (reveal?.teams.length ?? 0) > 1;
  return (
    <AnimatePresence>
      {reveal && lead && (
        <motion.div
          key={reveal.id}
          className="pointer-events-none fixed inset-0 z-[87] flex items-center justify-center bg-black/30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.6, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="flex max-w-[80vw] flex-col items-center rounded-[4vh] border-2 bg-[#0B0F19]/90 px-[5vw] py-[4vh]"
            style={{ borderColor: color, boxShadow: `0 0 5vh ${color}88, inset 0 0 4vh ${color}33` }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
              className="text-[13vh] leading-none"
            >
              🥇
            </motion.div>
            <p className="mt-[1.4vh] text-[4.2vh] font-bold text-white/75">{tied ? '현재 공동 1위' : '현재 1위'}</p>
            <div className="mt-[1vh] flex flex-wrap items-center justify-center gap-x-[2vw] gap-y-[1vh]">
              {reveal.teams.map((t) => (
                <span
                  key={t.id}
                  className="flex items-center gap-[1.2vw] text-[10vh] leading-tight font-black"
                  style={{ color: t.color, textShadow: `0 0 2.4vh ${t.color}` }}
                >
                  {t.avatar ? (
                    <img src={t.avatar} alt="" className="h-[10vh] w-[10vh] rounded-full object-cover" style={{ boxShadow: `0 0 0 0.6vh ${t.color}` }} />
                  ) : (
                    <span className="text-[8vh]">{t.emoji}</span>
                  )}
                  {t.name}
                </span>
              ))}
            </div>
            <p className="mt-[1.6vh] rounded-full bg-white/10 px-[2vw] py-[0.6vh] text-[4.4vh] font-black tabular-nums">{reveal.score}점</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
