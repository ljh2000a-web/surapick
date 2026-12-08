# 수라픽(Sura-Pick) 인도 문서

MVP 1단계 인도 범위와 실행·배포·이관 방법을 정리한 문서입니다. 기능 정의와 로드맵은 별지 「수라픽 MVP 기획서」, 금액은 「견적서」를 보세요.

## 1. 인도물

| 항목 | 내용 |
|---|---|
| 소스 코드 | 이 저장소 전체 (커밋 이력 포함) |
| 웹앱 | Vercel 배포본 — 인도 후 3개월 Academia 계정에서 호스팅 |
| 문서 | `수라픽_MVP_기획서.pdf` · `수라픽_견적서.pdf` · 이 문서 |
| 지원 | 인도 후 2주 오류 수정 · 수정 1회 · 팀 계정 이관 |

## 2. 실행

```bash
pnpm install          # 처음 한 번 (npm install 도 됨)
pnpm dev              # http://localhost:3000
pnpm build && pnpm start   # 프로덕션 빌드 확인
```

Node 20 이상. 패키지 매니저는 pnpm 기준이지만 npm으로도 동작합니다.

## 3. 환경변수

`.env.local` 파일을 만들고 아래를 넣습니다. **없어도 앱은 동작**하고, 주변 식당 목록·지도만 빠지고 앱 호출 버튼은 그대로 나옵니다.

```
KAKAO_REST_API_KEY=여기에_REST_API_키
```

그 밖의 키 (모두 선택, 운영은 Vercel `surapick` 프로젝트 → Settings → Environment Variables, 바꾸면 재배포):

| 이름 | 쓰는 곳 |
|---|---|
| `GEMINI_API_KEY` | 학식 링크·사진 읽기 |
| `NEIS_API_KEY` | 학식 나이스 초·중·고 (없으면 한 번에 5건) |
| `KV_REST_API_URL`·`KV_REST_API_TOKEN` | 학식 공용 목록·그날 결과 저장, 홈 방문 횟수 (Storage → Upstash for Redis 연결 시 자동) |
| `FEEDBACK_SHEET_URL` | 의견·오류 보내기 |
| `NEXT_PUBLIC_ADSENSE_CLIENT`·`_SLOT` | 애드센스 광고 |

### 카카오 REST API 키 발급 (5분)

1. https://developers.kakao.com 로그인 → 상단 「내 애플리케이션」
2. 「애플리케이션 추가하기」 → 앱 이름 `수라픽`, 회사명(팀명) 입력 → 저장
3. 만든 앱 클릭 → 「앱 키」 → **REST API 키** 복사
4. Vercel 프로젝트 → Settings → Environment Variables → `KAKAO_REST_API_KEY` 등록 → 재배포

식당 검색(로컬 API)은 REST 키만 있으면 되고 플랫폼(도메인) 등록은 필요 없습니다. 무료 한도는 일 100,000건입니다.

## 4. 폴더 구조

```
app/
  page.tsx              홈 → 입력 → 로딩 → 결과 (한 파일, 화면 단위 컴포넌트)
  result/               공유 링크로 열리는 결과 페이지 (+ OG 메타)
  api/saju/route.ts     사주 계산 + 추천 API (POST)
  api/places/route.ts   주변 식당 검색 API (GET, 카카오 로컬 — 실제 검색은 lib/places/search.ts)
  api/og/route.tsx      공유용 OG 이미지 생성
  api/cafeteria/        오늘의 학식 읽기 (POST)
  api/feedback/         의견·오류 → 구글 시트 (POST)
components/
  NearbyPlaces.tsx      주변 식당 목록 + 앱 호출 버튼
  PlacesMap.tsx         지도 (Leaflet + OpenStreetMap)
  Cafeteria.tsx · Feedback.tsx · Fortune.tsx · HubScreens.tsx · AdBanner.tsx   학식·의견·운세·마이 탭 화면·광고 배너
  ui/                   버튼·카드·인풋
lib/
  places/search.ts      카카오 키워드 검색 (반경·개수, 음식점 FD6 / 디저트는 카페 CE7 우선) — /api/places 와 추천 API 가 같이 씀
  places/foodSearch.ts  음식별 식당 검색 사양(검색어·인정 업종·제외어) — "칼국수에 쌀국수집" 같은 오검색 방지
  storage.ts            기기 저장(내 정보·추천 기록·즐겨찾기·최근 메뉴·좋아요/싫어요)
  season.ts             24절기 표·인사말·제철 음식(표시용)
  saju/engine.ts        만세력 계산 · 오행 점수 · 오늘 일진 · 시드
  saju/foods.ts         음식 130종 + 지역 전용 7종 + 디저트 15종 (오행 × 날씨·끼니·제철 달) — 음식 추가는 여기
  saju/regional.ts      지역 명물 표 (좌표→시·군·구, 추천 가점·한마디·지역 전용 음식)
  saju/comments.ts      오날의 한마디 (오행·날씨×음식 종류·시간대·지역 명물 문장 조합) — 문구 수정은 여기
  saju/scoring.ts       추천 요소·비중(WEIGHTS) — 추천 기준 조정은 여기 숫자만
  saju/recommend.ts     후보 3개 선택(recommend) · 식후 디저트 1개(pickDessert) (scoring 사용)
  deeplinks.ts          카카오맵·네이버지도·배민·쿠팡이츠 호출
public/images/          캐릭터 · 음식 이미지(WebP 1024px) · 배경 패턴
```

### 자주 손댈 곳

- **음식 추가·수정**: `lib/saju/foods.ts` 의 해당 오행 배열에 `{ name, image, weatherBonus }` 추가(필요하면 `meal`, 제철이면 `months: [11, 12, 1]`), 이미지는 `public/images/food/` 에 **WebP로** 넣기 — 1024×768(4:3) 권장, 화질 78~82 정도(한 장 100~150KB). 화면은 모두 `object-cover` 라 정사각형이어도 된다. 안 쓰는 사진은 지운다(쓰는지 여부는 `foods.ts` 에서 파일 이름 검색). 새 음식은 `lib/places/foodSearch.ts` 의 `OVERRIDES` 에도 검색 사양을 넣는다.
  - `FOOD_DATA` 일반 음식 / `REGIONAL_FOOD_DATA` 지역 전용(그 지역에 있을 때만 하나 섞임, `regional.ts` 표에도 넣어야 함) / `DESSERT_DATA` 식후 디저트(종류 이름, 실제 검색어는 `OVERRIDES` 의 세 번째 값)
- **해설 문구**: `lib/saju/comments.ts` 의 `OHANG_LINE`(오행별) · `PAIR`(날씨×음식 종류) · `WEATHER_ONLY` · `REGION_LINE` · `timeLine`. 음식 종류 판별은 `foodKind` 정규식
- **오행 점수 가중치**: `lib/saju/engine.ts` 의 `scoreFromEightChar` (천간 1.0 / 지지 1.0 / 지장간 0.3 / 일간 +0.5), 오늘 일진 가산 0.7
- **추천 비중 조정**: `lib/saju/scoring.ts` 의 `WEIGHTS` — 좋아요/싫어요 10 / 날씨 9 / 반복 방지 8 / 시간대 6 / 지역 명물 4 / 나머지 0(데이터 준비 후 활성화). 새 요소는 `FACTORS` 에 함수 하나 추가
- **검색 반경·개수**: `lib/places/search.ts` 의 `RADIUS_M`(2km), `RETURN`(8곳)
- **식당 검색이 엉뚱할 때**: `lib/places/foodSearch.ts` 의 `OVERRIDES` 에 그 음식 항목을 고친다 — `terms`(상호·업종에 있으면 그 음식집), `cuisine`(인정 업종), `alt`(부족할 때 2차 검색어), `reject`(제외어)

### 로딩 화면 광고 배너

로딩 화면은 최소 6초(`app/page.tsx` 의 `LOADING_MS`) 동안 보이고, 아래에 320×100 배너가 나온다. 우선순위:

1. **구글 애드센스** — `NEXT_PUBLIC_ADSENSE_CLIENT`(ca-pub-…), `NEXT_PUBLIC_ADSENSE_SLOT` 둘 다 환경변수에 넣고 재배포. 사이트가 애드센스 승인을 받아야 실제 광고가 나오고, 승인 때 안내받는 `ads.txt` 는 `public/ads.txt` 로 넣는다.
2. **직접 넣는 배너** — 이미지를 `public/ads/` 에 넣고(640×200 권장) `lib/ads.ts` 의 `HOUSE_ADS` 에 `{ image, href, alt }` 추가. 여러 개면 무작위로 하나.
3. 둘 다 없으면 "이 자리에 광고를 실을 수 있사옵니다" 안내 칸 + 광고 문의 메일 링크(`components/AdBanner.tsx`, 현재 ljh3000a@naver.com).

### 오늘의 학식

홈 → 「오늘의 학식」에서 **학교 이름 검색**, 식단 페이지 링크, 식단표 사진으로 오늘 아침·점심·저녁 메뉴를 보여 준다(고른 학교·링크는 기기에 기억). 끼니는 기기 시각으로 고른다(~9시 아침, 10~14시 점심, 15시~ 저녁).

- **학교·회사 검색** (`lib/schools.ts`, `GET /api/cafeteria/schools?q=&kind=school|company`): 찾기 화면의 「학교 / 회사」 탭으로 나뉜다. 학교 탭 = 등록된 학교 링크(대학 등) + 나이스 초·중·고, 회사 탭 = 등록된 구내식당 링크만. 링크를 등록하면 그때 고른 탭 종류(`kind`)로 저장된다(예전 항목은 학교로 본다).
  - **나이스**: 교육정보 개방 포털 `schoolInfo`·`mealServiceDietInfo`. AI 없이 바로, 알레르기 번호는 떼고 칼로리는 안내로. 환경변수 `NEIS_API_KEY`(open.neis.go.kr 무료 발급) — 없어도 되지만 한 번에 5건까지만 온다.
  - **공용 등록 목록**: 누가 링크를 넣어 **오늘 메뉴가 실제로 읽히면** 그 이름(사용자가 적은 이름, 없으면 읽어 낸 식당 이름)으로 목록에 올라간다. 같은 이름이면 최신 링크로 교체. 다른 사람은 검색해서 고르면 된다.
  - **그날 결과 저장**: 학교별·날짜별 결과를 이틀 동안 저장해, 같은 날 두 번째 사람부터는 AI·학교 페이지를 다시 부르지 않는다.
  - 저장소는 **Upstash Redis** — Vercel 프로젝트 → Storage → Upstash(Redis) 연결하면 `KV_REST_API_URL`·`KV_REST_API_TOKEN` 이 자동으로 들어온다(`UPSTASH_REDIS_REST_URL`·`_TOKEN` 이름도 읽음). 없으면 공유·저장만 빠지고 나머지는 그대로 된다. 키: 해시 `surapick:schools`, 결과 `surapick:meal:<학교id>:<날짜>`.
  - 잘못 등록된 학교는 Upstash 콘솔에서 `HDEL surapick:schools <이름키>` 로 지운다(이름키 = 공백 없앤 소문자 이름).
  - 검색 한 번에 등록 링크는 15개까지(`findLinks`), 나이스와 합쳐 15개까지 보인다.
  - **미리 등록해 둔 곳 (2026-12)**: 학교 12곳(한국전통문화대·부산대·고려대 3곳·인하대·경상국립대 2곳·전남대·군산대 생활관·영산대·한양대 H.AVENUE) · 회사 26곳(강남구청, 정부청사 구내식당 25곳 — 세종 12·서울 조식/중식·과천·대전 4·대구·광주·경남·제주·춘천·충남). 정부인천청사는 그때 메뉴가 안 읽혀 빠졌다.

- 한국전통문화대학교 식단 페이지(`www.knuh.ac.kr/mep/ots/meal/…`)는 `lib/cafeteria.ts` 의 `parseKnuh` 가 표를 그대로 읽는다(AI 안 씀, 정확). 학교 홈페이지 구조가 바뀌면 여기를 고친다.
- 그 밖의 링크·사진은 `app/api/cafeteria/route.ts` 가 Gemini 로 읽는다. `GEMINI_API_KEY` 필요. 모델이 붐비면 `gemini-flash-latest → gemini-3.5-flash-lite → gemini-flash-lite-latest` 순으로 넘어간다.
- 외부 링크를 서버가 대신 여니 내부망 주소·http(s) 외 주소는 막고, 크기(1.5MB)·시간(8초) 제한이 있다.
- **정부청사관리본부**(`gbmo.go.kr/chungsa/dv/dietView/…?gbd=CD002&rc=1030`) 식단은 주간 식단표가 이미지로만 올라와서, `route.ts` 의 `readGbmo` 가 그 식당의 최신 식단 이미지를 받아 Gemini 에 보낸다. `gbd` = 청사 코드(CD001 서울·CD002 세종…), `rc` = 식당 코드.
- 다른 학교를 정확하게 지원하려면 `parseKnuh` 처럼 그 학교 전용 읽기를 추가한다.

### 점심·저녁 메뉴 구분

`lib/saju/foods.ts` 의 음식마다 `meal: "lunch" | "dinner"` (없으면 둘 다 무난). `lib/saju/scoring.ts` 의 `timeOfDay` 비중(6)으로 10~15시엔 점심 음식, 16~22시엔 저녁 음식이 더 자주 나온다. 시각은 사용자 기기 기준(`nowHour`).

### 지역 명물·지역 전용 음식

위치를 허용하면 좌표를 동네 수준(소수 둘째 자리)으로만 보내 카카오로 시·군·구를 찾는다(`regionAt`). 키가 없거나 실패하면 지역 요소만 빠진다.
- **지역 명물**: `lib/saju/regional.ts` 의 `SPECIALTIES` 표 — 그 지역 명물이 `region` 비중(4)만큼 조금 더 나오고, 뽑히면 오날이 본고장 이름(`dish`, 예: 김밥 → 충무김밥)으로 한마디 한다.
- **지역 전용 음식**(`REGIONAL_FOOD_DATA`, 7종): 그 지역에 있을 때만 후보에 최대 1개 섞인다(가점 없음). 추가하려면 `foods.ts` 와 `SPECIALTIES` 양쪽에 넣는다.

### 제철 음식

음식에 `months`(예: 방어회 `[11, 12, 1, 2]`)가 있으면 그 달(한국 시각)에만 나온다. 없으면 일 년 내내.

### 근처에 파는 곳이 없는 음식 제외

추천 API 가 후보를 12개 뽑아 3개씩 카카오로 근처(2km) 검색을 하고, 결과가 있는 음식만 3개 채운다(`app/api/saju/route.ts` 의 `nearbyOnly`). 위치가 없거나 검색이 실패하면 그 음식은 있는 것으로 본다.

### 좋아요·싫어요 (개인 맞춤)

결과 화면 음식 카드 아래 「별로예요 / 좋아요」. 기기에만 저장(`lib/storage.ts` 의 `surapick.prefs`)하고 추천 요청 때 같이 보낸다. 좋아요 +0.5, 싫어요 −1 × `preference` 비중(10) — 좋아요는 조금 더 자주, 싫어요는 거의 안 나온다. 같은 버튼을 다시 누르면 취소.

### 식후 디저트

결과 화면 아래 디저트 1개(`pickDessert`) — 카드 폭 전체의 4:3 큰 사진으로 보인다. 부족한 오행의 디저트 3종 중 날씨·제철로 고른다. 「근처에서 찾기」는 카페(CE7)를 먼저 찾는다.

| 오행 | 디저트 |
|---|---|
| 목 | 말차 디저트 · 에이드 · 차 |
| 화 | 초코 디저트 · 겨울 간식(11~3월) · 과일 디저트 |
| 토 | 라떼 · 케이크·빵 · 전통 디저트 |
| 금 | 치즈 디저트 · 아이스크림 · 요거트 |
| 수 | 커피 · 빙수(5~9월) · 스무디·주스(5~9월) |

사진은 `public/images/food/dessert_*.webp` (빙수는 `bingsu.webp` 공용).

### 절기별 오날·배경

`lib/season.ts` — 24절기 이름·한자·뜻·인사말·제철 음식(`JEOLGI`)과 2025~2040년 절기 시작일 표(`TABLE`). 홈 화면이 오늘 절기를 찾아 배경·오날 그림, 절기 표시, 말풍선을 바꾼다.
- 그림: `public/images/season/bg_*.webp`, `onal_*.webp` — 계절 4종(spring·summer·autumn·winter) + 특별판 4종(ipchun·haji·chubun·dongji). 특별판은 입춘·하지·추분·동지 시작일 앞뒤 1일(그 밖엔 계절 그림). 절기 이름·인사말도 이 3일만 보이고, 말풍선 첫 줄이 "내일은/오늘은/어제는 ○○"로 바뀐다(`dday`).
- 오날 그림이 여러 장인 그림은 하루씩 돌아가며 나온다: `onal_winter.webp`, `onal_winter_2.webp` … 장수는 `lib/season.ts` 의 `ONAL_COUNT`(지금 모두 2장). 그림을 추가하면 파일을 `_숫자` 로 넣고 이 숫자를 올린다. 넣을 때는 투명 PNG 의 테두리를 잘라 높이 542px WebP 로.
- 미리보기: 주소 뒤에 `?jeolgi=동지` 처럼 붙이면 그 절기로 보인다.
- 인사말·제철 음식 수정은 `JEOLGI` 배열에서. 여기 제철 음식은 화면 표시용이라 `foods.ts` 에 없는 이름(팥죽 등)이어도 된다.
- **2041년 전에 표를 늘릴 것** (lunar-javascript 로 생성). 표 밖 날짜는 기본 오날·배경으로 보인다.

### 의견·오류 보내기

홈 아래 「의견·오류 보내기」 → `components/Feedback.tsx` → `/api/feedback` → 구글 시트에 한 줄씩 쌓인다 (받은 시각·종류·내용·답장 받을 곳·앱 버전·기기·화면). 이름·생년월일은 보내지 않는다.
설정 (한 번만):
1. 구글 시트를 새로 만든다 (팀원과 공유하면 같이 볼 수 있음).
2. 시트 메뉴 [확장 프로그램 → Apps Script] → 기존 내용을 지우고 `scripts/feedback-sheet.gs` 를 통째로 붙여 넣고 저장. 메일 알림을 원하면 `NOTIFY_EMAIL` 에 주소를 넣는다.
3. [배포 → 새 배포 → 유형: 웹 앱] / 실행 계정: 나 / 액세스 권한: 모든 사용자 → 배포 → 권한 허용 → 나오는 **웹 앱 URL** 복사.
4. Vercel 환경변수 `FEEDBACK_SHEET_URL` 에 그 URL 을 넣고 다시 배포 (로컬은 `.env.local`).
- 스크립트를 고치면 [배포 관리 → 수정 → 새 버전]으로 다시 배포해야 반영된다 (URL 은 그대로).
- 같은 IP 에서 10분에 5번까지만 받는다 (간단한 도배 막기).

## 5. 사주 계산 기준

- 만세력 라이브러리 `lunar-javascript` 사용. 연주는 입춘, 월주는 절기(節) 기준.
- 23시 출생은 야자시(夜子時)로 처리: 일주는 그날 그대로, 시주만 다음 날 천간 기준.
- 시 모름은 시주 없이 6자로 계산.
- 음력 입력은 윤달 포함 양력으로 변환 후 계산.
- 검증: 1996-03-15 08시 → 丙子 辛卯 辛亥 壬辰, 2000-01-01 12시 → 己卯 丙子 戊午 戊午 (독립 만세력 2종과 일치)

## 6. 배포·이관

현재 Academia 계정의 Vercel에 배포되어 있습니다. 팀 계정으로 옮길 때:

1. 팀 GitHub 계정에 빈 저장소 생성 → 이 저장소를 push (이력 포함)
2. 팀 Vercel 계정에서 「Add New Project」 → GitHub 저장소 선택 → Framework: Next.js (자동 감지)
3. Environment Variables 에 `KAKAO_REST_API_KEY` 등록 → Deploy
4. 도메인이 있으면 Vercel → Domains 에서 연결

이관 작업은 지원 범위에 포함되어 있으니 요청하시면 같이 진행합니다.

## 7. 나인 목소리 교체

홈 「수라 점지받기」를 누르면 `public/audio/intro.mp3` 가 재생됩니다(「나인 목소리」 토글, 기본 끔). 팀 녹음본으로 바꾸려면:

1. 녹음 파일을 `public/audio/intro.mp3` 로 덮어쓰기 (mp3, 모노, 10초 이내 권장)
2. `app/page.tsx` 의 `VOICE_DEFAULT_ON` 을 `true` 로
3. 배포

## 8. 버전

`package.json` 의 `version` 이 유일한 버전 출처이며 화면 하단에 표시됩니다. 수정 배포 때마다 올려 주세요.

| 버전 | 일자 | 내용 |
|---|---|---|
| 1.0.0 | 2026-09 | v0 프로토타입 (수령본) |
| 1.1.0 | 2026-09-17 | 만세력 엔진 교체 · 음력/윤달 · 결정적 추천 후보 3 · 사주 풀이 · 주변 식당·지도·앱 호출 · 입력 검증 |
| 1.1.1 | 2026-09-17 | 식당 검색 관련도 정렬(상호·업종 일치 우선, 타 업종 제외) · 결과 카드 해설 전문 노출 |
| 1.1.2 | 2026-09-17 | 홈 인트로 나인 목소리 + 켬/끔 토글 |
| 1.1.3 | 2026-09-17 | 목소리 기본 끔 (팀 녹음본 대기) |
| 1.2.0 | 2026-09-23 | 추천 점수 요소화(scoring.ts 비중표) · 최근 메뉴 반복 방지(기기 기준) · 응답에 요소별 기여도·활성 요소 |
| 1.2.1 | 2026-09-25 | 이미지 WebP 전환(해상도 동일, 213MB→16MB) — 결과 화면 로딩 단축 |
| 1.3.0 | 2026-11-22 | UI/UX 전면 개편(한지·단청 팔레트, 캐릭터 오날, 송명·프리텐다드) · 하단 탭(홈·메뉴 추천·나의 사주·마이) · 운세 5종 · 음식 사주풀이 도감 · 즐겨찾기·추천 기록·내 정보 저장(기기 저장) · 로딩 광고 배너(애드센스/직접 배너) · 공유 미리보기 이미지 한글 글꼴·오류 수정 · 저장 이미지 글자 간격 보정 |
| 1.3.1 | 2026-11-22 | 홈 화면 앱(PWA): 앱 이름·아이콘(오날)·전체 화면 실행 설정, v0 기본 아이콘 교체 |
| 1.4.0 | 2026-12-04 | 오늘의 학식 · 절기별 오날·배경 · 점심/저녁 구분 · 의견·오류 보내기(구글 시트) · 메뉴 개편(131종) · 지역 명물·지역 전용 7종 · 제철 · 근처에 없는 음식 제외 · 좋아요/싫어요 · 오날의 한마디 개편 · 식후 디저트 추천 15종 + 근처 카페 검색 |
| 1.5.0 | 2026-12-08 | 학식 공용 검색(나이스 초·중·고 + 등록 링크, 학교/회사 탭, Upstash) · 정부청사 구내식당 식단(이미지) 읽기 · 대학 12곳·청사 등 회사 26곳 등록 · 절기 표시는 시작일부터 · 오날 계절 그림 추가(하루씩 돌아가며) · 디저트 큰 사진 · 광고 문의 메일 · 음식 사진 33장 교체·안 쓰는 사진 정리 · 미역국 제외(130종) · 홈 누적 방문 횟수 표시(`/api/visits`, Redis `surapick:visits` + 기준값 10,262, 창 하나당 1번) · 절기 표시는 앞뒤 1일 + "내일은/오늘은/어제는" 문구 |
| (1.5.0 이후, 버전 미반영) | 2026-12-08 | 오날의 한마디 문구 새로 씀(`lib/saju/comments.ts`) · 결과 카드 아래 "가까운 ○○ 집" 3곳 카드(`NearbyTop3`, 아래 지도와 검색 결과 공유) · 마이 「못 먹는 음식」(알레르기·식성 11종 + 직접 적기, `lib/saju/avoid.ts`, 음식 이름으로만 거름) · 홈 오날 누르면 통 튀고 한마디, 빨리 누를수록 ♪→♥→💦→✦(빙글)로 기분 변화(`ONAL_MOOD`, `globals.css` onal-*) · 겨울 오날 긴 버전 삭제(겨울 2장) |

## 9. 문의

Academia — 크몽 메시지로 문의 주세요.
