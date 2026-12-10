import { AnimatePresence, motion } from 'framer-motion';
import type { LogEntry } from '../types';

/** 하단 실시간 이벤트 로그 티커 (최신 3건) */
export default function Ticker({ logs, blind }: { logs: LogEntry[]; blind: boolean }) {
  const shown = logs.slice(-3).reverse();
  return (
    <footer
      className="flex h-[12.5vh] shrink-0 items-stretch gap-[1.5vw] overflow-hidden rounded-2xl border border-cyan-400/30 bg-black/40 px-[1.5vw] py-[1vh]"
      style={{ boxShadow: '0 0 2vh rgba(0,229,255,.15)' }}
    >
      <div className="flex shrink-0 items-center gap-[0.8vw] text-[2.2vh] font-black tracking-widest text-cyan-300">
        <span className="h-[1.4vh] w-[1.4vh] animate-pulse rounded-full bg-red-500" />
        LIVE
      </div>
      <ul className="flex min-w-0 flex-1 flex-col justify-center">
        <AnimatePresence initial={false}>
          {shown.map((l, i) => (
            <motion.li
              key={l.id}
              layout
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1 - i * 0.3, x: 0 }}
              exit={{ opacity: 0 }}
              className="truncate text-[2.7vh] leading-[1.35] font-bold"
            >
              {blind && l.masked ? l.masked : l.text}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </footer>
  );
}
