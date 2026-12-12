# FrameCraft

로그인 없이 이미지와 한글 문구를 합성하는 T03 편집기. React, TypeScript, Vite, Canvas, Zod, IndexedDB.

## 실행

```sh
npm install
npm run dev
npm run build
npx playwright install chromium
npm test
```

## 기능
PNG/JPEG 입력 검증 및 재인코딩, 문구 위치/크기/색상, 1:1·4:5·9:16, 동일 Canvas PNG 다운로드, 템플릿 CRUD, JSON 복원. 이미지는 브라우저 안에서 처리합니다. 템플릿은 같은 브라우저/오리진에서 유지되며 브라우저 데이터 삭제 시 사라집니다. 기본 배경은 코드로 생성한 원본 그래픽입니다. 외부 이미지 사용 시 권한을 직접 확인하세요.

## 검증
[검사 계획](docs/TEST_REPORT.md). 실제 테스트 결과, 결함 전후 증거, 완성 이미지 3개 및 공개 배포 검증은 별도 확인이 필요합니다. 미실행 항목은 통과로 기록하지 않습니다.

Vercel: Vite preset, npm install, npm run build, dist. Production URL은 배포 후 확인.
