# Minilog Frontend 개발 가이드

## 요구 사항

| 항목 | 버전 / 값 |
|---|---|
| Node.js | `^20.19.0` 또는 `>=22.12.0` (Vite 8 요구사항) |
| 패키지 매니저 | pnpm (`pnpm-lock.yaml` 기준) |

Node 버전 확인:

```bash
node --version
```

## 1. 의존성 설치

프로젝트를 처음 받았거나 `package.json`이 변경된 경우:

```bash
pnpm install
```

## 2. dev 서버 실행

```bash
pnpm run dev
```

- 실행 후 **http://localhost:5173/** 에서 접속할 수 있습니다.
- 코드를 수정하면 HMR(Hot Module Replacement)로 자동 반영됩니다.
- 종료하려면 터미널에서 `Ctrl + C` 를 누르세요.

### 백엔드 연동 (API 프록시)

dev 서버는 `/api` 로 시작하는 요청을 백엔드로 프록시합니다 (`vite.config.ts`):

```
/api  →  http://localhost:8080
```

로그인·데이터 조회 등 API가 필요한 기능을 확인하려면 백엔드 서버가 `localhost:8080` 에서 실행 중이어야 합니다. (프론트엔드 화면 자체는 백엔드 없이도 렌더링됩니다.)

## 3. 기타 스크립트

| 명령 | 설명 |
|---|---|
| `pnpm run dev` | 개발 서버 실행 (포트 5173) |
| `pnpm run build` | 타입 체크(`tsc -b`) 후 프로덕션 빌드 → `dist/` 생성 |
| `pnpm run preview` | 빌드 결과물(`dist/`)을 로컬에서 미리보기 |
| `pnpm run typecheck` | 타입 체크만 실행 (빌드 산출물 없음) |

## 참고

- 경로 별칭: `@/*` → `src/*` (예: `import { X } from '@/components/...'`)
- 개발 포트를 바꾸려면 `vite.config.ts` 의 `server.port` 를 수정하세요.
