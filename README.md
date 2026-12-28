# 부모님 금지어 예보

AI가 추천한 여행지의 길을 부모님과 미리 걸어 보고, "아직 멀었냐"가 나올 자리에 쉬는 곳을 정하는 웹입니다. 여행을 정한 자녀가 가족에게 알리기 전에 엽니다.

1. 단추를 꾹 누르면 부모님 두 분이 실제 길의 오르막을 걷고, 금지어가 예보된 자리에서 말풍선이 뜹니다.
2. 길을 눌러 쉬는 곳을 정하면 예보가 다시 계산됩니다.
3. 서약서를 보내면 부모님이 지장을 찍어 돌려보냅니다.
4. 여행 날에는 벌점판에서 세고 저녁에 결산합니다.

## 쓰는 GenRank.com API

| 경로 | 쓰는 곳 |
|---|---|
| `GET /api/v2/questions/{slug}/results` | 여행 질문 7개의 AI 답변 원문. 어느 길을 보여 줄지, 추천 횟수, "오르막을 알려 준 답변" 수, 새로 추천된 곳 |
| `GET /api/v2/categories/places-travel-attractions/rankings` | 장소의 GenRank.com 주소와 최신 측정 주 |

주별 응답을 `data/genrank/<주>/`에 저장하고, 매주 월요일 `.github/workflows/weekly.yml`이 새 주만 받아 다시 만듭니다.

## 실행

```bash
GENRANK_API_KEY=발급받은_키 npm run fetch   # 새 주 받기 (키는 환경 변수로만 읽음)
npm run build && npm run og                 # docs/ 만들기, 공유 그림 찍기(크롬 필요)
npm test
npm start                                   # http://localhost:8000
```

주소가 다르면 `SITE_URL`로 바꿉니다. 빌드에 필요한 외부 패키지는 없습니다.

## 예보 규칙 (`src/core.mjs`)

- 부담 = 걸은 거리 + 오르막 1m마다 8m. 부모님 걸음에 따라 0.7, 1, 1.5를 곱합니다.
- 쉬지 않고 700m를 넘으면 "아직 멀었냐", 계단 앞이나 25m를 올라간 자리면 "난 여기 앉아 있을게".
- 쉬면 쌓인 부담의 70%가 사라집니다.
- 이 숫자들은 저희가 정했습니다. 실제 부모님 말씀을 조사한 값이 아닙니다.

## 자료

- AI 답변과 순위: GenRank.com
- 길, 계단, 화장실: Overture Maps, © OpenStreetMap contributors (ODbL)
- 높이: Mapzen Terrain Tiles / 기온: NOAA GHCN-Daily 최근 10년 월평균
- 글꼴: Do Hyeon, Gowun Dodum (SIL OFL 1.1)

길은 정해 둔 출발점과 도착점 사이의 편도 최단 경로이고 어림값입니다. 지도에 없는 계단과 화장실이 있을 수 있습니다.

## 만든 과정

AI 코딩 도구 Claude Code로 코드, 자료 처리, 화면, 문구를 만들었습니다. 주제와 방향 결정은 사람이 했습니다.
