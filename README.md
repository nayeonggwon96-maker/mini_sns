# PACE · 러닝크루 & 러닝메이트 매칭 커뮤니티

나만의 러닝 페이스와 성향에 맞춰 함께 달릴 사람을 찾는 모바일 웹 서비스입니다.
정기 크루 활동과 즉흥 번개 러닝(**PACE NOW**)을 제공하고, 조용한·소규모 모임 옵션으로 내성적인 러너도 부담 없이 참여할 수 있어요.

## 기술 스택
- React 19 + Vite, React Router (HashRouter — GitHub Pages 호환)
- Supabase (Auth, Postgres, RLS)
- GitHub Actions → GitHub Pages 자동 배포

## 주요 화면
| 화면 | 경로 | 기능 |
|---|---|---|
| 로그인/회원가입 | `#/login` | 이메일, 카카오·구글 로그인 |
| 온보딩 | `#/onboarding` | 이름·아이디(필수), 러닝 경험·거리·페이스·지역·분위기(선택) |
| 홈 | `#/` | 혼자/함께 달리기, 추천 크루, 인기 번개, 러닝메이트, 최근 모집, 이번 달 기록 |
| 탐색 | `#/explore` | 모임·크루·후기 탭, 지역/날짜/시간/거리/페이스/분위기 필터 |
| PACE NOW | `#/now` | 번개 러닝 찾기·만들기 |
| 모임 상세 | `#/meetups/:id` | 일정·장소·거리·페이스·분위기·진행 방식·참여자, 참가 신청 |
| 크루 상세 | `#/crews/:id` | 크루 정보·활동 일정·멤버, 가입/탈퇴 |
| 작성 | `#/meetups/new`, `#/crews/new`, `#/posts/new` | 모임/크루/후기 작성 (후기는 Unsplash 이미지 선택) |
| 기록 | `#/run` | GPS 러닝 측정, 직접 기록 |
| 마이페이지 | `#/me` | 프로필·성향 관리, 신청 모임, 내 크루, 기록, 후기 |

## DB 구조 (Supabase, `pace_` 접두어)
- `pace_users` 사용자 (비밀번호는 Supabase Auth가 암호화 저장, 이메일은 컬럼 권한으로 비공개)
- `pace_crews`, `pace_crew_members` 크루와 멤버
- `pace_meetups`, `pace_meetup_participants` 모임(crew/now)과 참가자 (정원 초과는 트리거로 차단)
- `pace_run_records` 러닝 기록 (본인만 조회)
- `pace_posts` 후기 게시물 (`likes_count`, `image_url`)
- `pace_comments` 댓글

## 로컬 실행
```bash
cp .env.example .env   # Supabase URL / publishable key 입력
npm install
npm run dev
```

## 배포
`main` 브랜치에 push 하면 `.github/workflows/deploy.yml`이 빌드 후 GitHub Pages에 배포합니다.
저장소 Settings → Secrets and variables → Actions 의 **Variables**에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`를 등록하세요.
(선택) **Secrets**에 `VITE_UNSPLASH_ACCESS_KEY`를 넣으면 Unsplash API에서 랜덤 이미지를 가져오고, 없으면 내장된 러닝 사진 목록을 사용합니다.
