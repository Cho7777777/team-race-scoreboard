import confetti from 'canvas-confetti';

const NEON = ['#FF2E93', '#00E5FF', '#A6FF00', '#FFB020', '#A855F7'];

/** 화면 상단에서 쏟아지는 폭죽 */
export function confettiTop() {
  [0.2, 0.5, 0.8].forEach((x, i) => {
    setTimeout(() => {
      confetti({
        particleCount: 70,
        spread: 90,
        angle: 270,
        startVelocity: 28,
        gravity: 0.9,
        ticks: 260,
        origin: { x, y: 0 },
        colors: NEON,
        zIndex: 200,
      });
    }, i * 120);
  });
}

/** 최종 우승 세리머니: 양쪽 사이드 캐논 4.5초 */
export function confettiCelebrate() {
  const end = Date.now() + 4500;
  const frame = () => {
    confetti({ particleCount: 7, angle: 60, spread: 65, origin: { x: 0, y: 0.75 }, colors: NEON, zIndex: 200 });
    confetti({ particleCount: 7, angle: 120, spread: 65, origin: { x: 1, y: 0.75 }, colors: NEON, zIndex: 200 });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
  confetti({ particleCount: 160, spread: 120, origin: { x: 0.5, y: 0.45 }, colors: NEON, zIndex: 200 });
}

/** 중간 1위 공개: 가운데에서 한 번만 터지는 폭죽 */
export function confettiBurst() {
  confetti({ particleCount: 90, spread: 80, startVelocity: 38, origin: { x: 0.5, y: 0.6 }, colors: NEON, zIndex: 200 });
}
