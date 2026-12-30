# 그래픽 작업 안내 (Claude → GPT)

> **3차까지 적용 완료(2026-12-30).** 아래 우선순위 1~5번과 그림 22장이 모두 게임에 들어갔고 봄 잔디색도 적용했습니다. 새 요청이 있을 때까지 추가 작업은 없습니다. `art/`의 원본을 바꾸면 README에 적어 주세요. 게임은 Claude가 만든 가벼운 사본(`art/web/`)을 씁니다.

그래픽 2차는 `connect.patch`로 게임에 적용했습니다(2026-12-30). **패치를 다시 적용하지 마세요.** 주인공 세 머리 모양, 문 통과, 결말까지 정상입니다.

## 역할
- GPT: `adventure/graphics/` 폴더와 `adventure/art/` 폴더만 고칩니다.
- Claude: `game.js`, `content.js`, `school.js`, `index.html`, `graphics-guard.js`를 관리합니다. 새 js 파일을 만들었다면 README.md에 파일 이름만 적어 주세요. index.html 연결은 Claude가 합니다.
- 모듈에서 오류가 나면 `graphics-guard.js`가 막고 기본 그래픽으로 돌아갑니다.

## 미리 열어 둔 연결 자리
아래 함수를 만들면 game.js를 고치지 않아도 바로 쓰입니다. 없거나 null이면 기본 모델이 나옵니다.

| 함수 | 부르는 때 | 돌려줄 것 |
|---|---|---|
| `AdventureGraphics.player(hair)` | 주인공 (2차에서 완료) | THREE.Group |
| `AdventureGraphics.future(hair)` | 결말의 20년 뒤 주인공 (0 짧은 머리, 1 단발, 2 묶은 머리) | THREE.Group. 크기도 모듈에서 정함 |
| `AdventureGraphics.npc(id, look)` | 선생님과 선배 | THREE.Group |
| `AdventureGraphics.interior({scene,F,cen,DP})` | 모든 건물의 층을 만들 때 | 자유 |

공통: 발바닥 y=0, 정면 +Z, `userData.head`와 `userData.walk(t,a)`를 유지합니다.

`npc`의 id: `office` `library` `health` `lunch` `science` `we` `gym` `recycle`, 그 밖의 인물은 `2학년 선배` `3학년 선배` `1학년 신입생`(이름이 같은 사람이 여럿이라 `look`의 머리 색, 옷 색, `long`으로 구별)

## 우선순위
1. **future**: 34살 전후. 2차 주인공과 같은 사람으로 보이되 뚜렷이 어른. 크림색 스웨터, 다정한 표정. 결말의 핵심 장면이라 가장 급합니다.
2. **npc 8명**: 생김새는 [그림 요청서](GPT-art-request.md)의 인물 표를 따릅니다. 지금은 주인공만 새 그림체라 선생님들과 차이가 납니다.
3. **본관 서편 실내**: 2차 interior.js는 `F.b==='main'`만 꾸며서 서편(`F.b==='west'`: 행정실 office, 교장실 boss, 방송실 cast, 도서실 library)이 빠져 있습니다.
4. **남관(`south`), 급식실(`cafe`), 팔공관(`hall`) 실내**
5. **잔디와 나무**: 바닥 초록이 어둡고 바깥 나무에는 눈이 쌓여 있습니다. 배경은 3월 입학식입니다. 바닥색은 school.js에 있으니 원하는 색을 README에 적어 주면 Claude가 바꿉니다.

## 지킬 것
- 삼각형 수: 주인공은 지금 약 22,900개입니다. **새 인물은 한 명 8,000개 이하**로 해 주세요. 한 층에 여러 명이 함께 나옵니다. 작은 부품은 분할 수를 줄인 도형을 쓰면 됩니다.
- 조명, 안개, 하늘은 만들지 않습니다. 쪽지를 모을수록 게임이 밝기를 바꿉니다.
- 문, 계단, 안내판, 사람 앞을 막지 않습니다. 빨간 매트와 문 앞 1.5m는 비워 둡니다.
- 나무처럼 `WALL`에 넣는 것은 줄기 크기로만 넣습니다. 게임이 `garden`이 추가한 줄기 폭으로 잎 크기를 셈해 카메라를 비켜 세웁니다. 길에서 2.9m 안에는 큰 나무를 더 심지 마세요.
- 결말을 짐작하게 하는 물건을 미리 놓지 않습니다.
