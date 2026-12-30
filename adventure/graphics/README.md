## 대화 초상화 24명과 공산중 교복 (v30 기준)

> **버전 33에 적용 완료(2026-12-30, Claude).** portraits-v30.patch를 다시 적용하지 마세요. 대화창 그림은 휴대폰 212px, 태블릿 272px로 커졌습니다. 3D 모델에는 `look.uniform`(넥타이) 처리가 아직 없어 남색 상의로만 보입니다.

[24명 미리보기](../art/portraits-preview.jpg)

저장소 루트에서 `git apply --check adventure/graphics/portraits-v30.patch` 확인 후 `git apply adventure/graphics/portraits-v30.patch`를 실행합니다. index.html, game.js, graphics/student.js에 적용됩니다. 배포 시 게임의 VER와 version.txt를 함께 갱신해 주세요. 기존 패치 재적용은 필요 없습니다.

- portraits.js가 일반 대화 인물을 등록합니다. 교직원 9명(영양사는 급식실), 방송반 2명, 각 반 학생 9명, 기존 교실 밖 선배 4명입니다. 기존 인물 6명의 대사와 위치는 유지합니다. 신규 18명의 짧은 예시 대사는 수정 가능합니다.
- 1학년은 사복입니다. 2·3학년과 방송반 남녀 모두 흰 셔츠, 줄무늬 넥타이, 남색 조끼를 입습니다. 3D 모델에서는 색과 무늬를 단순화했습니다.
- 이름이 같은 학생도 q.face로 구분합니다. art/web/*.webp와 art/*.png를 사용하며 사진 원본은 포함하지 않았습니다.

# Mystery in 공산 · 그래픽 3차

## 타이틀 ③ 연결

index.html에서 기존 #title 요소가 생성된 뒤 game.js 바로 앞에 다음 한 줄을 넣어 주세요.

```html
<script src="graphics/title-starlight.js?v=1"></script>
```

Mystery in Gongsan과 The First Day of Middle School을 표시합니다. 배경과 시작 버튼 동작은 기존 게임이 관리합니다. Caveat와 Raleway 글꼴 및 라이선스는 모듈 안에 포함되어 있습니다. 기존 HTML의 title, h1, #sub도 같은 문구로 맞추면 로딩 중 옛 제목이 나타나지 않습니다.

## 이전 3차 작업

2026-12-30에 확인한 game.js v16과 graphics-guard.js의 연결 함수를 그대로 사용합니다. **2차 패치를 다시 적용하지 마세요.** 새로 등록할 JS는 없습니다. 기존 index.html에서 캐시 갱신이 필요하면 student.js, garden.js, interior.js의 쿼리를 각각 v=3으로 변경하세요. exterior.js는 v=2 그대로입니다. 기존 connect.patch와 upgrade-v1.patch는 구버전 자료입니다.

- student.js에서 player(hair), future(hair), npc(id,look)를 제공합니다. 세 머리 모양은 0 짧은 머리, 1 단발, 2 빨간 끈으로 묶은 머리입니다. 성인은 크림색 니트와 성인 체형을 사용합니다. 교직원과 학생은 기존 look의 옷 색과 머리 형태를 따릅니다. 모델은 +Z 정면이며 userData.head, userData.walk(t,a)를 유지합니다. 그림자의 3D 처리는 기존 게임 코드가 담당합니다.
- interior.js에서 기존 interior({scene,F,cen,DP}) 한 곳으로 본관 동·서편, 남관, 급식실, 팔공관을 처리합니다. 책상과 진열장 위, 벽면의 소품 위주로 꾸몄습니다. 이동 영역과 문, 상호작용 범위는 변경하지 않습니다.
- garden.js는 2차의 27개 나무 위치와 줄기 충돌을 그대로 유지합니다. 외곽 나무와 관목의 눈 색상을 초봄 잎 색으로 바꾸며 S.done 이후 추가 수관도 분홍색으로 바뀝니다. 카메라, 조명, 안개, 하늘은 게임이 관리합니다.
- school.js 잔디 권장색은 바닥 #78956B, 격자 #749167, 교외 눈밭 #AAB7A0입니다. 현재 코드의 #64806f, #5b7666, #d3e0ea 순서에 대응합니다. school.js에는 직접 적용하지 않았습니다.
- adventure/art 폴더에는 요청서 파일명 22개를 사용합니다. 투명 대화 인물 16장, 장면 4장, 쪽지와 인증서 각 1장입니다. 기존 ART 로더가 처리합니다. 별도 preload 코드는 추가하지 않습니다.

## 확인 방법

새로고침 후 그래픽 모듈 오류 경고와 누락된 파일 요청이 없는지 확인합니다. 인물 세 가지 선택, NPC 대화, 과학실·도서실·역사자료실 이동, 운동장 나무 옆 카메라, 마지막 장면의 성인과 개화 연출을 확인합니다. 직업별 색상과 교실 가구 좌표는 content.js와 game.js의 현재 배치에 맞췄습니다. 배치 변경 시 소품 좌표도 확인해 주세요.

## 학교 확인 사항 (Claude 기록, 2026-12-30)

- 운동장과 축구 골대 둘레에는 나무를 두지 않습니다. garden.js에서 운동장 둘레 나무를 모두 뺐습니다. 다음 작업에서도 되살리지 마세요.
- 도서실과 역사자료실은 복도 폭까지 쓰는 큰 방입니다(복도 끝 문으로 들어감).
- 급식실은 2026-12-30에 실제 구조로 새로 만들었습니다(game.js의 cafeRoom). interior()는 이 방에 호출되지 않습니다.
- 급식실과 본관 동편은 땅이 한 단(0.6) 높습니다. 높이는 school.js의 groundH(x,z)가 정하고, garden()과 exterior()가 돌려주는 메시는 게임이 그 높이만큼 올립니다. 새 바깥 소품도 y=0 기준으로 만들고 메시를 돌려주세요.
- 본관 현관문은 다섯 짝이 아니라 **두 개**입니다(버전 34, exterior.js). 왼쪽 파랑은 본관 서편, 오른쪽 주황은 본관 동편입니다. 간판과 안내판은 game.js가 만듭니다.
- 야외 농구장 바닥은 **초록색**입니다(school.js, 디펜스 scene.js).
