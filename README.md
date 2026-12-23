# team-race-scoreboard

시무식 팀 대항전용 **실시간 스코어 레이스 전광판**. 백엔드 없이 정적 호스팅(GitHub Pages)만으로 동작합니다.

- 스택: Vite + React + TypeScript + Tailwind CSS v4, framer-motion, canvas-confetti, lucide-react
- 라우팅: `HashRouter` (GitHub Pages 새로고침 404 방지)
  - `#/` 전광판 (프로젝터/LED 화면용)
  - `#/admin` 운영자 컨트롤 패널
  - `#/stopwatch` 스톱워치 대형 스크린 화면 (흐르는 초가 보임)
  - `#/stopwatch/play` 스톱워치 참가자 화면 (초가 숨겨짐, Enter / Space 로 시작·멈춤)
- 동기화: `localStorage` + `BroadcastChannel('kickoff-race-sync')` — **같은 브라우저**의 두 창이 즉시 동기화됩니다.
  (운영자 창과 전광판 창은 반드시 같은 컴퓨터·같은 브라우저에서 열어야 합니다.)

## 사용법

1. `#/admin` 을 열고 **[전광판 창 열기]** 로 전광판 창을 새 탭으로 엽니다.
2. 전광판 창을 프로젝터 화면으로 옮기고 **한 번 클릭**합니다. (브라우저 정책상 클릭 이후에만 효과음이 재생됩니다.)
3. 운영자 창에서 점수를 입력합니다.

| 기능 | 설명 |
|---|---|
| 점수 조작 | `-5` `+5` `+10` `+20`, 직접 입력, 부스터 강제 발동 |
| 부스터 | 한 번에 +10점 이상이면 불꽃·속도선 1.5초 |
| 1위 탈환 | 1위가 바뀌면 속보 배너 + 폭죽 + 효과음 |
| 블라인드 | 후반 30% 안개, 점수 `???`, 해제 시 3·2·1 후 한꺼번에 공개 + 중간 1위 공개 연출 |
| 돌발 이벤트 | `⚡ 돌발 찬스 타임!` 사이렌 오버레이 (전광판 클릭/Esc 로 닫기) |
| 중간 1위 공개 | 지금 1위(공동 1위 포함)를 메달·팀 사진·점수와 함께 4.5초 표시, 폭죽 한 번 + 짧은 징글 (블라인드 중 불가) |
| 우승 세리머니 | 폭죽 + 팡파르 + 우승 팀 표시 |
| 팀 관리 | 추가/삭제(최대 24), 이름·사진 일괄 설정, 이름·이모지·컬러·사진, 목표 점수 |
| 데이터 | JSON 백업/복원, 점수만 초기화, 전체 초기화 |
| 스톱워치 게임 | 운영자 화면에서 목표 시간 설정. 참가자가 Enter / Space 로 3·2·1 후 시작, 다시 눌러 멈춤. 대형 화면에 기록과 목표 대비 차이 표시(±0.05초 이내 PERFECT 폭죽), 최근 기록 20개 |

## 개발

```bash
npm install
npm run dev        # 개발 서버
npm run typecheck  # 타입 검사
npm run build      # 프로덕션 빌드 (dist/)
```

## GitHub Pages 배포

`vite.config.ts` 의 `base: './'` 덕분에 어떤 저장소 경로에서도 에셋 경로가 깨지지 않습니다.

```bash
npm run deploy     # build 후 dist/ 를 gh-pages 브랜치로 푸시
```

최초 1회, 저장소 **Settings → Pages → Source** 를 `Deploy from a branch` / `gh-pages` / `/ (root)` 로 지정하세요.

## 참고

- `legacy/index.html` : 이전의 단일 HTML 버전 (참고용 보관).
- 효과음은 Web Audio API 로 직접 합성하며 외부 음원 파일이 없습니다. 전광판 우측 상단에서 음소거할 수 있습니다.
