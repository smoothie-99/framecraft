# FrameCraft

로그인 없이 이미지와 문구를 합성하여 SNS 카드 및 스토리를 제작하는 클라이언트 편집기 (T03).

## 주요 기능
- PNG/JPEG 업로드, 파일 시그니처·MIME·크기 검증 및 Canvas 재인코딩
- 한글 문구, 위치·크기·색상 조절, 자동 줄바꿈 및 이모지 처리
- 1:1 (1080×1080), 4:5 (1080×1350), 9:16 (1080×1920) 실시간 미리보기 및 동일 Canvas PNG 출력
- IndexedDB 템플릿 생성·조회·수정·삭제, JSON 내보내기·복원
- 저장 및 복원 전 스키마와 실제 렌더링 검증

## 기술 스택
React · TypeScript · Vite · Canvas API · Zod · IndexedDB · Playwright · GitHub Actions · Vercel

## 로컬 실행
```bash
npm ci
npm run dev
npm run build
npx playwright install chromium
npm test
```

## 보안 설계
이미지는 브라우저에서 처리하며 외부 이미지 URL은 허용하지 않는다. 원본 GPS/EXIF 정보는 Canvas 재인코딩으로 제거한다. 잘못된 파일이나 JSON은 저장 전에 거부한다. UUID로 템플릿을 식별하고 IndexedDB 트랜잭션을 사용한다. CSP 및 보안 헤더는 vercel.json에 정의한다. 템플릿은 동일 브라우저 및 오리진에서만 유지되며 브라우저 저장소 삭제 시 사라질 수 있다.

## 검증 결과
사용자 수동 검사: 극단 입력 12건 PASS 보고, BUG-001 수정 전 저장 성공(FAIL) → 수정 후 동일 입력 저장 거부(PASS), 완성 PNG 3개 해상도 및 메타데이터 검사 완료. Gitleaks Git 이력/소스/dist 검사 no leaks found (수정 전후 사용자 보고). 의존성 업데이트 후 npm audit High 4→0, 운영 의존성 High 1→0, 로컬 빌드 및 회귀 검사 통과 (사용자 보고). 원격 CI 통과 및 Production 기능 검사 17/17 통과 (사용자 보고). 실제 배포 HTML/JS/CSS 290.40 KB Gitleaks 검사에서 탐지 0건.

- [검사 보고서](docs/TEST_REPORT.md)
- [이미지 사용 권한](docs/IMAGE_LICENSES.md)

## 배포
Vercel Vite preset / npm ci / npm run build / dist. 
- 공개 편집기: https://framecraft-gilt.vercel.app/
- 소스: https://github.com/smoothie-99/framecraft
- 시크릿 창 비로그인 접근 확인 (사용자 보고).
