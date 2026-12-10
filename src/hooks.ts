import { useEffect, useState } from 'react';

/** until(ms) 시각까지 100ms 마다 현재 시각을 갱신한다. (카운트다운·질주 구간 판정용) */
export function useNow(until: number, interval = 100) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (until <= Date.now()) {
      setNow(Date.now());
      return;
    }
    setNow(Date.now());
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= until) clearInterval(id);
    }, interval);
    return () => clearInterval(id);
  }, [until, interval]);
  return now;
}
