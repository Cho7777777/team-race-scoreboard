import { animate, useMotionValue } from 'framer-motion';
import { useEffect, useState } from 'react';

/** 값이 바뀌면 이전 값에서 새 값까지 숫자가 올라가는(내려가는) 카운트업 */
export default function CountUp({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const [text, setText] = useState(value);

  useEffect(() => {
    const unsub = mv.on('change', (v) => setText(Math.round(v)));
    const ctrl = animate(mv, value, { duration: 1.1, ease: 'easeOut' });
    return () => {
      unsub();
      ctrl.stop();
    };
  }, [value, mv]);

  return <>{text}</>;
}
