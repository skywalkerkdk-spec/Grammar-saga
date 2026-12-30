# Mystery in 공산 · The First Day of School — 그래픽 2차

기존 게임 로직과 독립된 Three.js 그래픽 모듈입니다. 이 폴더는 GitHub에 직접 추가되어 있습니다.

## 클로드 작업 순서

1. 최신 main을 반영한 작업 브랜치에서 시작합니다.
2. 저장소 루트에서 현재 상태에 맞는 패치 하나만 선택합니다. game.js에 AdventureGraphics.player 연결이 없으면 connect.patch를 사용합니다. 1차가 연결되어 있으면 upgrade-v1.patch로 바꿉니다. 이미 2차가 연결된 경우 재적용하지 않습니다.

```sh
PATCH=adventure/graphics/connect.patch
git apply --check "$PATCH" && git apply "$PATCH"
git diff -- adventure/index.html adventure/game.js
```

3. 패치가 맞지 않으면 기존 수정 사항을 유지하고 아래 연결만 수동으로 추가합니다. school.js, content.js, ref, art는 변경하지 않습니다.

## 수동 연결

index.html의 school.js 다음과 game.js 사이에 아래 스크립트를 각 1회 추가합니다. game.js의 기존 버전 쿼리도 갱신합니다.

```html
<script src="graphics/student.js?v=2"></script>
<script src="graphics/garden.js?v=1"></script>
<script src="graphics/exterior.js?v=2"></script>
<script src="graphics/interior.js?v=2"></script>
```

game.js의 ROOF 선언 직후에 아래 두 줄을 추가합니다.

```js
window.AdventureGraphics?.garden?.({out,WALL,ROADS,ren});
window.AdventureGraphics?.exterior?.({out,ren});
```

최초 me 생성 전에 아래 함수를 추가합니다. 최초 me 생성과 begin()의 주인공 생성에서만 person(lookMe())를 createPlayer()로 교체합니다. 기본 모델, NPC, 그림자와 미래 인물은 유지합니다.

```js
function createPlayer(){return window.AdventureGraphics?.player?.(S.hair) ?? person(lookMe())}
```

indoor(id)의 return SC[id]={scene,walls:W,...} 바로 앞에 아래 한 줄을 추가합니다.

```js
window.AdventureGraphics?.interior?.({scene,F,cen,DP});
```

## 범위 및 확인 사항

- student.js는 0 짧은 머리, 1 단발, 2 묶은 머리와 빨간 머리끈을 지원합니다. 알 수 없는 번호는 기본 모델로 돌아갑니다. userData.head와 userData.walk(t,a)를 유지합니다.
- garden.js는 기존 1차와 같습니다. 본관 8그루와 운동장 19그루의 줄기만 충돌을 추가합니다. 기존 벚꽃 전환과 별도로 새 나무는 녹색을 유지합니다.
- exterior.js는 본관 앞 유리문, 창틀, 차양 기둥, 계단을 꾸밉니다. interior.js는 main1과 main2의 일반 교실, 교무실, 보건실, 홈베이스에 소품을 추가합니다. 기존 조명과 안개, 이동, 퀘스트, NPC 배치는 유지합니다.
- 렌더링은 학교의 Kit, GEO, THREE, 기존 좌표와 방 이름에 의존합니다. 학교 배치가 바뀌면 소품 위치를 함께 조정합니다.
- 배포 전 실제 태블릿에서 각 머리 선택, 이어하기, 문 통과, 복도 카메라, 대화, 엔딩의 벚꽃 전환과 속도를 확인합니다. 개별 모듈은 해당 script 태그만 빼고 새로고침해 해제할 수 있습니다.
