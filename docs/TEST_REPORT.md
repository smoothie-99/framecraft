# T03 검증 기록

현재 상태: 사용자 수동 검사 12건 PASS 보고, BUG-001 동일 입력 저장 거부 확인. 로컬 자동화 및 수동 회귀 검사 통과 (사용자 보고). 원격 CI 및 배포 검증 통과 (사용자 보고).

| ID | 입력 | 기대 결과 | 결과 |
|---|---|---|---|
| E01 | 긴 한글 500자 | 줄바꿈 및 가시성 | PASS (사용자 보고) |
| E02 | 한글 영문 숫자 | 정상 출력 | PASS (사용자 보고) |
| E03 | 명시적 줄바꿈 | 줄바꿈 유지 | PASS (사용자 보고) |
| E04 | 복합 이모지 | grapheme 분리 방지 | PASS (사용자 보고) |
| E05 | 빈 문구 | 이미지 출력 | PASS (사용자 보고) |
| E06 | 세로 이미지 | 비율 유지 | PASS (사용자 보고) |
| E07 | 가로 이미지 | 비율 유지 | PASS (사용자 보고) |
| E08 | 투명 PNG | alpha 유지 | PASS (사용자 보고) |
| E09 | 가장자리 좌표 | 텍스트 경계 유지 | PASS (사용자 보고) |
| E10 | 1001자 | 경고 및 기존 문구 유지 | PASS (사용자 보고) |
| E11 | 위조 PNG | 거부 및 기존 작업 유지 | PASS (사용자 보고) |
| E12 | HTML 문구 | 문자열 표시 | PASS (사용자 보고) |

C15 / BUG-001: E01 추가 경계값 — `'가\\n'.repeat(499)+'가'` (999자, 500줄). 수정 전 FAIL: 사용자 재현 결과 렌더링 오류에도 새 템플릿 저장 성공, 불러오기 시 오류 재발. 수정: 저장/JSON 복원/불러오기/JSON 내보내기 전 실제 렌더링 검증. 수정 후 PASS (사용자 보고): 동일한 999자 입력의 새 템플릿 저장 거부 확인. 수정 후 수동 및 로컬 자동화 회귀 검사 통과 (사용자 보고).
C28: 사용자 ExifTool 완성 PNG 3개 메타데이터 검사 완료 보고. 해상도 1080×1080, 1080×1350, 1080×1920 확인. C30: 사용자 Gitleaks git/dir/dist no leaks found 보고 (수정 전후). C01/C29 및 최종 배포 파일 검사 완료 (사용자 보고).

## CI
기존 실행에서 npm install 및 Vite build 성공. Ubuntu 26.04에서 Playwright 1.52.0 브라우저 설치 실패로 테스트 미실행. Ubuntu 24.04로 고정 후 CI 통과 (사용자 보고). npm install 로그에 high severity 취약점 4건이 보고되어 의존성 업데이트 수행.

## 의존성 보안 조치
2026-12-12, 사용자 수행 및 결과 보고 (커밋 823fb28).

| 패키지 | 수정 전 | 수정 후 |
|---|---|---|
| @playwright/test (playwright 포함) | 1.52.0 | 1.66.0 |
| vite | 6.3.5 | 6.4.6 |
| zod | 3.25.76 | 4.6.7 |

- npm audit: high 4 → 0
- npm audit --omit=dev: high 1 → 0
- 로컬 build, 자동화 및 수동 회귀 검사, Gitleaks 재검사: 통과 (사용자 보고)
- package-lock.json 커밋 확인. CI 설치는 npm ci로 전환하여 재현성을 강화하고 npm audit --audit-level=high를 추가한다. 원격 CI 및 배포 검증 통과 (사용자 보고).

## Production 최종 검증 (2026-12-14)
- URL: https://framecraft-gilt.vercel.app/
- main 병합 및 CI 통과, 시크릿 창 공개 접근, 기능 및 공개 안전성 체크리스트 17/17, 보안 헤더 및 브라우저 검사 완료 (사용자 보고).
- 실제 배포 파일: index.html, index-BJiOGFB3.js, index-DChOdMhD.css.
- Gitleaks dir . --redact: 290401 bytes, 41.8 ms, no leaks found (사용자 제공 로그).
- 탐지 0건은 검사 범위 및 시점 기준이며 모든 취약점 부재를 보장하지 않는다.
