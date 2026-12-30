// Optional dialogue portraits. Existing classroom speakers keep their lines and positions.
(()=>{
  const api=window.AdventureGraphics ||= {};
  const cast=[
    ["principal","교장 선생님","west1","교장실",[21.4,-3.8],"#293855","g","입학을 축하해요. 오늘 처음 만나는 친구에게 먼저 인사를 건네 볼래요?"],
    ["vice-principal","교감 선생님","main1","교무실",[21,-1.55],"#26746d","l","길을 잃었다면 교실 문 위의 이름표부터 살펴보세요."],
    ["english-teacher","영어 선생님","south3","영어실",[17.2,-1.12],"#cc963e","g","Welcome to Gongsan! 오늘은 영어로 자기소개를 해 볼까요?"],
    ["nutritionist","영양사 선생님","cafe","급식실",[8.6,-8.1],"#edf3dd","l","오늘 식단이 궁금한가요? 알레르기가 있는 음식은 먹기 전에 꼭 알려 주세요."],
    ["science-aide","과학실무원","south1","과학준비실",[38.4,-1.7],"#f3f1fa","l","실험 기구를 준비하고 있어요. 필요한 물건이 있으면 먼저 물어보세요."],
    ["it-aide","정보실무원","south3","진로실·정보실",[34,-1.25],"#36496f","gl","컴퓨터에 문제가 생기면 자리 번호를 확인해서 알려 주세요."],
    ["music-teacher","음악 선생님","south3","음악실",[45,-2.3],"#d0768d","l","방금 피아노 소리를 들었나요? 아직 아무도 건반을 누르지 않았는데…"],
    ["admin-officer","행정실 주사님","west1","행정실",[13.4,-1.4],"#586872","","학교생활에 필요한 서류가 있으면 행정실에 들러 주세요."],
    ["art-teacher","미술 선생님","south1","미술실",[4.5,-3.25],"#b57637","g","지금 창밖의 안개를 그린다면 어떤 색을 섞고 싶나요?"],
    ["broadcast-boy","방송반 학생","west1","방송실",[26.3,-2.7],"#3062b0","k","마이크 테스트, 하나, 둘! 내 목소리 잘 들려?"],
    ["broadcast-girl","방송반 아나운서","west1","방송실",[29.7,-2.7],"#8966ad","kl","곧 입학식 안내 방송을 시작할 거야. 귀를 기울여 봐!"],
    ["student-1-1","1학년 1반 학생","main2","1학년 1반",[30.2,-0.9],"#4f8a8a","kl","여기가 1반이야."],
    ["student-1-2","1학년 2반 학생","main2","1학년 2반",[21.8,-1.05],"#e7b743","k","내 짝도 오늘 처음 만났어. 너는 어느 반이야?"],
    ["student-1-3","1학년 3반 학생","main2","1학년 3반",[13.8,-1.05],"#d28093","kl","복도에서 종이 조각을 봤는데, 혹시 네 거야?"],
    ["student-2-1","2학년 1반 학생","main2","2학년 1반",[61.8,-1.05],"#477f64","kg","이 층에 1학년 교실도 있어. 계단을 지나서 찾아봐."],
    ["student-2-2","2학년 2반 학생","main2","2학년 2반",[53.8,-1.05],"#8695d4","kl","새 학기엔 나도 길이 헷갈리더라."],
    ["student-2-3","2학년 3반 학생","main2","2학년 3반",[37.8,-1.05],"#bb6044","k","우리 반은 1학년 교실 옆에 있어."],
    ["student-3-1","3학년 1반 학생","south2","3학년 1반",[46.8,-1.25],"#34755e","kl","남관에 처음 왔어? 음악실은 한 층 더 올라가면 돼."],
    ["student-3-2","3학년 2반 학생","south2","3학년 2반",[23.8,-0.9],"#6a7680","k","여기는 3학년 교실이야."],
    ["student-3-3","3학년 3반 학생","south2","3학년 3반",[16.6,-0.9],"#dfbf76","klg","아침부터 안개가 자욱하네. 운동장 끝이 하나도 안 보여."]
  ];
  api.registerPortraits=folk=>{
    for(const [face,who,floor,room,pos,top,flags,line] of cast){
      if(folk.some(q=>q.face===face)) continue;
      const old=folk.find(q=>q.floor===floor && q.room===room &&
        (q.who===who || (face.startsWith('student-') && q.look?.kid && !q.face)));
      if(old){old.face=face;continue}
      const look={hair:face==='principal'?'#53505a':face==='art-teacher'?'#121217':'#33252a',top,bottom:'#303846',
        kid:flags.includes('k'),long:flags.includes('l'),glass:flags.includes('g'),wideFrames:face==='english-teacher'};
      folk.push({face,who,floor,room,pos,look,say:[line]});
    }
    const seniors={'cafe2':'senior-cafe','out2':'senior-yard','out3':'senior-gate','south32':'senior-music'};
    for(const q of folk){
      if(!q.face && /^[23]학년 선배$/.test(q.who)) q.face=seniors[q.floor+q.who[0]];
      if(!/^(student-[23]-|broadcast-|senior-)/.test(q.face||'')) continue;
      q.look={...q.look,uniform:'tie',top:'#1e2337'};
    }
  };
})();
