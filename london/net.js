// 온라인 협동: 방을 만든 기기가 게임을 진행하고, 참가 기기는 같은 말판을 보며 의견을 보낸다.
(()=>{
const L=window.LT,$=i=>document.getElementById(i),{esc,svg,photo,mix,wait,PRIZE,COL}=L;
const URLS=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'ws://127.0.0.1:'+(new URLSearchParams(location.search).get('port')||3000)+'/trip/room':'wss://grammar-saga-racing-production.up.railway.app/trip/room';
const HKEY='london-host-v1',PH=['I think this is the answer.','Are you sure?','Good idea!','I agree with you.','I don’t know. Help me!','Let’s think again.'];
const PS=['Good luck!','Well done!','That was close!','Hurry up, please!','I know this one!','Good game!'];
let ws=null,role=null,code='',key='',M=[],sc=null,seq=Date.now()%1e9,mine=null,my={},tries=0,q=Promise.resolve(),timer=null,lastBuilt=-1,wantName='',hopping=false;
const uid=()=>{try{let v=sessionStorage.getItem('london-id');if(!v){v=(crypto.randomUUID?crypto.randomUUID():'m'+Date.now()+Math.random().toString(36).slice(2,12)).replace(/[^\w-]/g,'');sessionStorage.setItem('london-id',v)}return v}catch{return 'm'+Date.now()+Math.random().toString(36).slice(2,10)}};
const team=t=>M.filter(m=>m.team===t&&m.on),me=()=>role==='host'?M.find(m=>m.id==='host'):M.find(m=>m.id===mine);
const words=()=>cfg.solo?PS:PH;
const send=o=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))};

/* ---------- 연결 ---------- */
function open(first,on){
  ws=new WebSocket(URLS);const w=ws;
  w.onopen=()=>{w.send(JSON.stringify(first()))};
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}on(m)};
  w.onclose=e=>{if(w!==ws)return;if(e.code===4002)return fail('다른 창에서 같은 방을 열었습니다.');$('nc').hidden=false;setTimeout(()=>{if(w===ws&&++tries<60)open(first,on)},Math.min(8000,1000*tries+800))};
}
function fail(t){const w=ws;ws=null;try{w&&w.close()}catch{}try{sessionStorage.removeItem('london-room');sessionStorage.removeItem(HKEY)}catch{}role=null;L.net=null;$('rc').hidden=true;$('sc').open&&$('sc').close();$('lob').open&&$('lob').close();$('nc').hidden=true;$('ne').textContent=t;if(!$('join').open)$('join').showModal()}

/* ---------- 방 만든 기기 ---------- */
let pend=false;const firstHost=()=>code&&key?{op:'host',code,key}:{op:'create'};
function push(){if(role!=='host'||pend||hopping)return;pend=true;setTimeout(()=>{pend=false;send({op:'down',d:snap()});render()},60)}
const lite=()=>{const S=L.S;return S&&S.p?{p:S.p.map(p=>({n:p.n,c:p.c,at:p.at,go:p.go,money:p.money,cards:p.cards,hint:p.hint,tea:p.tea})),own:S.own,turn:S.turn,left:S.left,over:S.over,say:$('say').textContent}:null};
const snap=()=>({t:'s',S:lite(),M,sc:sc&&{...sc,ans:undefined,done:undefined},code,cfg});
const ev=(e,to)=>send({op:'down',d:{t:'e',...e},to});
let cfg={teams:6,clue:true,solo:true},done=null;
function scene(o){sc={n:++seq,...o};push();return new Promise(r=>done=v=>{done=null;sc=null;push();r(v)})}
function saveHost(){try{sessionStorage.setItem(HKEY,JSON.stringify({code,key,S:L.S,M,cfg}))}catch{}}
function hostMsg(m){
  if(m.op==='room'){code=m.code;key=m.key;tries=0;$('nc').hidden=true;M.forEach(x=>{if(x.id!=='host')x.on=false});saveHost();push();if(!L.S||!L.S.p)lobby();return}
  if(m.op==='error'){if(code&&L.S&&L.S.p){code=key='';return open(firstHost,hostMsg)}return fail(m.error)}
  if(m.op==='in'){const x=M.find(y=>y.id===m.id);if(x)x.on=true;else M.push({id:m.id,name:'',team:null,on:true,q:0,r:0});push();lobby();return}
  if(m.op==='out'){const x=M.find(y=>y.id===m.id);if(x)x.on=false;if(!L.S||!L.S.p)M=M.filter(y=>y.on);push();lobby();after();return}
  if(m.op==='up'&&m.d&&typeof m.d==='object')act(m.id,m.d);
}
// 방 안에서 일어나는 모든 선택은 여기로 온다
function act(id,d){
  const x=M.find(y=>y.id===id);if(!x&&id!=='host')return;const boss=id==='host'&&!(cfg.solo&&x&&x.team!=null),t=x?x.team:null,S=L.S;
  if(d.a==='me'&&x){const n=String(d.name||'').replace(/\s+/g,' ').trim().slice(0,10);if(n)x.name=n;if(cfg.solo){seat(x);push();lobby();saveHost();return}if(d.team===null||Number.isInteger(d.team)&&d.team>=0&&d.team<cfg.teams){if(!(S&&S.p)||x.team==null)x.team=d.team}push();lobby();saveHost();return}
  if(d.a==='c'&&x&&PH[d.i]!=null&&(t!=null||cfg.solo)){const now=Date.now();if(now-(x.lc||0)<900)return;x.lc=now;const to=cfg.solo?undefined:team(t).map(y=>y.id);ev({e:'c',name:x.name,i:d.i},to);if(cfg.solo||me()&&me().team===t)talk(x.name,d.i);return}
  if(!sc||d.n!==sc.n)return;
  const empty=k=>!team(k).length,ok=k=>t===k||boss&&(empty(k)||d.force);
  if(sc.t==='roll'&&d.a==='roll'&&ok(S.turn)&&done)return done(1);
  if(sc.t==='info'&&d.a==='ok'){if(boss&&(d.force||empty(S.turn)))return done&&done(1);if(t===S.turn&&!sc.ready.includes(id)){sc.ready.push(id);after();push()}return}
  if(sc.t==='card'&&d.a==='b'&&Number.isInteger(d.b)&&sc.btns[d.b]){const can=sc.judge?(t!==S.turn||S.p.length<2):t===S.turn;if(can||boss)done&&done(d.b);return}
  if(sc.t==='choose'&&d.a==='go'&&ok(S.turn)&&sc.list.includes(d.k))return done&&done(d.k);
  if(sc.t==='steal'&&d.a==='b'&&ok(sc.team))return done&&done(d.b===0?0:1);
  if(sc.t==='res'&&d.a==='next'&&(t===S.turn||boss))return done&&done(1);
  if(sc.t!=='ask'||sc.end)return;
  const solo=boss&&empty(sc.team);
  if(d.a==='v'&&(t===sc.team||solo)){
    let o=String(d.o||'').slice(0,40);const qu=L.Q(sc.ref);
    if(qu.t){if(!L.norm(o))return;const same=sc.opts.find(y=>L.norm(y)===L.norm(o));if(same)o=same;else{if(sc.opts.length>=8)return;sc.opts.push(o)}}
    else if(!sc.opts.includes(o)||sc.gone.includes(o))return;
    sc.votes[id]=o;if(cfg.solo&&done)return done(o);after();push();
  }
  if(d.a==='h'&&(t===sc.team||solo)&&!sc.hinted&&S.p[sc.team].hint>0){
    S.p[sc.team].hint--;sc.hinted=true;const qu=L.Q(sc.ref);
    if(!qu.t)sc.gone.push(...mix(sc.opts.filter(o=>o!==qu.a[0]&&!sc.gone.includes(o))).slice(0,sc.st?1:2));
    for(const k in sc.votes)if(sc.gone.includes(sc.votes[k]))delete sc.votes[k];L.hud();push();
  }
  if(d.a==='d'){const v=agree();if(boss&&d.force||solo){const w=most();if(w!=null)done&&done(w)}else if(t===sc.team&&v!=null)done&&done(v)}
}
const agree=()=>{const T=team(sc.team);if(!T.length)return null;const v=sc.votes[T[0].id];return v!=null&&T.every(m=>sc.votes[m.id]===v)?v:null};
const most=()=>{const c={};for(const k in sc.votes)c[sc.votes[k]]=(c[sc.votes[k]]||0)+1;let b=null;for(const o in c)if(b==null||c[o]>c[b])b=o;return b};
function after(){if(sc&&sc.t==='info'&&done){const T=team(L.S.turn);if(T.length&&T.every(m=>sc.ready.includes(m.id)))done(1)}}

async function askNet(ref,i,prize,opts,gone,sec,st){
  const p=scene({t:'ask',team:i,ref,prize,opts:opts.slice(),gone:gone.slice(),votes:{},left:sec,sec,st:!!st,hinted:false,clue:false});
  const s=sc,qu=L.Q(ref),T=team(i);
  if(cfg.clue&&!qu.t&&T.length>1){const bad=opts.filter(o=>o!==qu.a[0]&&!gone.includes(o));if(bad.length>1){const m=T[Math.random()*T.length|0],o=bad[Math.random()*bad.length|0];s.clue=true;if(m.id==='host')my.clue={n:s.n,o};else{s.cm={id:m.id,o};ev({e:'clue',n:s.n,o},[m.id])}}}
  const tm=setInterval(()=>{if(sc!==s)return clearInterval(tm);s.left-=.25;if(s.left<=0){clearInterval(tm);done&&done(most())}},250);
  const pick=await p;clearInterval(tm);
  const ok=pick!=null&&(qu.t?qu.t.some(t=>L.norm(t)===L.norm(pick)):pick===qu.a[0]);
  for(const k in s.votes){const m=M.find(y=>y.id===k);if(m){m.q++;if(qu.t?qu.t.some(t=>L.norm(t)===L.norm(s.votes[k])):s.votes[k]===qu.a[0])m.r++}}
  s.end=true;return {ok,pick};
}
const host={
  isHost:true,
  live:()=>true,
  hud:push,save:saveHost,
  hop(i,n){ev({e:'hop',i,n});hopping=true},hopped(){hopping=false;push()},dice:(a,b)=>ev({e:'dice',a,b}),fly:t=>ev({e:'fly',x:t}),
  async roll(){return scene({t:'roll'})},
  info:(k,btn)=>scene({t:'info',k,btn,ready:[]}),
  card:(k,title,text,btns,c,judge)=>scene({t:'card',k,title,text,btns,c,judge:!!judge}),
  choose:(i,list)=>scene({t:'choose',list}),
  async quiz(i,kind,mult){
    const S=L.S,at=S.p[i].at,place=PLACES[kind]&&S.own[at]==null,ref=L.draw(place?kind:'uk'),qu=L.Q(ref),prize=PRIZE[qu.v]*mult,p=S.p[i],opts=qu.t?[]:mix(qu.a),sec=S.qt*(p.tea?2:1);p.tea=0;
    let r=await askNet(ref,i,prize,opts,[],sec),who=i;
    if(!r.ok){
      p.wrong.push({...ref,pick:r.pick});L.sfx.no();
      if(S.steal&&S.p.length>1){
        const j=(i+1)%S.p.length;
        if(await scene({t:'steal',team:j,by:i,ref,prize,timeout:r.pick==null})===0){
          who=j;r=await askNet(ref,j,prize,opts,r.pick!=null&&!qu.t?[r.pick]:[],Math.min(30,S.qt),1);if(!r.ok){S.p[j].wrong.push({...ref,pick:r.pick});L.sfx.no()}
        }
      }
    }
    const w=S.p[who];if(r.ok){w.money+=prize;w.cards++;w.right++;if(place){S.own[at]=who;w.got.push(kind)}L.sfx.ok()}
    L.hud();if(r.ok)L.fly('+£'+prize);
    await scene({t:'res',team:who,ok:r.ok,ref,prize,pick:r.pick,opts:qu.a||[]});
  },
  end(){sc={n:++seq,t:'end',p:L.S.p.map(p=>({got:p.got,wrong:p.wrong,right:p.right}))};push()},
  idle(){sc=null}
};

// 각자 하기: 자리를 준다. 나갔다가 같은 이름으로 돌아오면 자기 자리를 되찾는다
function seat(x){
  if(x.team!=null||!x.name)return;const old=M.find(m=>m!==x&&m.team!=null&&!m.on&&m.name===x.name);
  if(old){x.team=old.team;x.q=old.q;x.r=old.r;M=M.filter(m=>m!==old);return}
  if(L.S&&L.S.p)return;for(let i=0;i<6;i++)if(!M.some(m=>m.team===i)){x.team=i;return}
}
// 각자 하기: 나갔거나 오래 가만히 있으면 대신 넘긴다
const WAIT={roll:40,info:90,card:60,choose:40,steal:20,res:30};let wn=-1,wt=0,off=0;
setInterval(()=>{
  if(role!=='host'||!cfg.solo||!sc||!done||!L.S||!L.S.p||!M.some(m=>m.on&&m.team!=null))return;
  if(wn!==sc.n){wn=sc.n;wt=off=0}
  const gone=!team(sc.team??L.S.turn).length;wt++;off=gone?off+1:0;
  if(gone?off<6:!(wt>=WAIT[sc.t]))return;
  const t=sc.t;if(t==='roll')done(gone?'skip':1);else if(t==='info'||t==='res')done(1);else if(t==='steal')done(1);else if(t==='card')done(sc.judge?1:0);else if(t==='choose')done(sc.list[Math.random()*sc.list.length|0]);else if(t==='ask'&&gone)done(null);
},1000);

/* ---------- 참가 기기 ---------- */
function memberMsg(m){
  if(m.op==='error')return fail(m.error);
  if(m.op==='closed'){if($('end').open){ws=null;role=null;L.net=null;return}return fail('방이 닫혔습니다.')}
  if(m.op==='hostout'){$('nc').hidden=false;return}
  if(m.op==='joined'){tries=0;$('nc').hidden=true;code=m.code;$('join').close();if(!L.S)$('menu').open&&0;lobby();const x=me();up({a:'me',name:wantName,team:x?x.team:null});return}
  if(m.op!=='down'||!m.d)return;const d=m.d;$('nc').hidden=true;
  if(d.t==='e'&&d.e==='c')return talk(d.name,d.i);
  if(d.t==='e'&&d.e==='clue'){my.clue={n:d.n,o:d.o};if(sc&&sc.n===d.n)render();return}
  q=q.then(async()=>{
    if(d.t==='s'){
      M=d.M;code=d.code;cfg=d.cfg;sc=d.sc;if(sc)sc.at=performance.now();
      if(d.S){const S=L.S,full=S&&S.p&&S.p.length===d.S.p.length;L.S=Object.assign({got:[],qt:60,deck:{}},d.S);if(!full){L.repaint();$('menu').open&&$('menu').close();$('lob').open&&$('lob').close()}L.hud();L.pawns();L.say(d.S.say)}else if(L.S){L.S=null;lastBuilt=-1;$('end').open&&$('end').close();$('sc').open&&$('sc').close()}
      lobby();render();
      if(sc&&sc.t==='end'&&!$('end').open){sc.p.forEach((e,i)=>Object.assign(L.S.p[i],e));L.finish()}
      if((!sc||sc.t!=='end')&&$('end').open&&d.S&&!d.S.over)$('end').close();
    }else if(d.e==='hop')await L.hop(d.i,d.n);
    else if(d.e==='dice'){sc=null;render();L.sfx.roll();for(let j=0;j<7;j++){L.dice(1+Math.random()*6|0,1+Math.random()*6|0,1);await wait(100)}L.dice(d.a,d.b);L.say(d.a===d.b?`더블! ${d.a+d.b}칸`:`${d.a+d.b}칸`);await wait(450)}
    else if(d.e==='fly'){L.fly(d.x);L.sfx.coin()}
  }).catch(()=>{});
}
const up=d=>role==='host'?act('host',d):send({op:'up',d});
const member={isHost:false,live:()=>true,hud(){},save(){},hop(){},hopped(){},dice(){},fly(){}};

/* ---------- 화면 (모든 기기가 같이 쓴다) ---------- */
const names=(ids)=>ids.map(k=>{const m=M.find(y=>y.id===k);return m?`<i>${esc(m.name||'?')}</i>`:''}).join('');
function talk(n,i){const d=document.createElement('div');d.innerHTML=`<b>${esc(n)}</b> ${words()[i]}`;$('tk').append(d);while($('tk').children.length>4)$('tk').firstChild.remove();setTimeout(()=>d.remove(),7000)}
const tn=i=>L.S.p[i].n+(cfg.solo?' 님':'');
function render(){
  const box=$('sc');$('rc').hidden=!role;$('rc').textContent='방 '+code;if(!L.S||!L.S.p){box.open&&box.close();return}const S=L.S,x=me(),boss=role==='host'&&!(cfg.solo&&x&&x.team!=null),myT=x?x.team:null,turnMine=myT===S.turn;
  const roll=$('roll');roll.disabled=!(sc&&sc.t==='roll'&&(turnMine||boss&&!team(S.turn).length));roll.textContent=turnMine&&sc&&sc.t==='roll'?(cfg.solo?'내 차례! 굴리기':'우리 팀 차례! 굴리기'):'주사위 굴리기';
  roll.style.background=S.p[S.turn].c;$('hf').hidden=!(boss&&sc&&sc.t==='roll'&&!turnMine&&team(S.turn).length);
  document.querySelectorAll('.pick').forEach(e=>e.classList.remove('pick'));
  if(sc&&sc.t==='choose')sc.list.forEach(k=>$('t'+k).classList.add('pick'));
  const show=sc&&['info','card','ask','steal','res'].includes(sc.t);
  if(!show){if(box.open)box.close();clearInterval(timer);return}
  if(lastBuilt!==sc.n){lastBuilt=sc.n;clearInterval(timer);build();$('info').open&&$('info').close();$('gal').open&&$('gal').close()}
  if(!box.open)box.showModal();
  const c=S.p[sc.team??S.turn].c;$('sb').style.setProperty('--c',c);
  if(sc.t==='info'){
    const T=team(S.turn),said=sc.ready.includes(x&&x.id);
    $('sa').innerHTML=(turnMine?`<button class="btn" data-x="ok" ${said?'disabled':''}>${said?'다른 팀원을 기다리는 중':'다 읽었어요'}</button>`:`<p>${esc(tn(S.turn))}이 읽고 있습니다. 함께 읽어 두면 가로채기에 도움이 됩니다.</p>`)+`<button class="btn w" data-x="say">영어로 듣기</button>`+(boss&&!said&&(!turnMine||T.length>1)?'<button class="btn w" data-x="okf">다음으로</button>':'');
    $('ss').innerHTML=T.length&&!cfg.solo?`읽은 사람 ${sc.ready.length}/${T.length} ${names(sc.ready)}`:'';
  }
  if(sc.t==='ask'){
    const mineQ=myT===sc.team||boss&&!team(sc.team).length,T=team(sc.team),qu=L.Q(sc.ref),myv=x?sc.votes[x.id]:sc.votes.host,cl=my.clue&&my.clue.n===sc.n?my.clue.o:null,secret=!mineQ&&!boss;
    $('so').innerHTML=sc.opts.map(o=>{const who=Object.keys(sc.votes).filter(k=>sc.votes[k]===o),gone=sc.gone.includes(o);return `<button data-o="${esc(o)}" class="${gone?'x':''} ${mineQ&&myv===o?'me':''}" ${gone||!mineQ?'disabled':''}>${esc(o)}${secret?'':`<span class="nm2">${names(who)}</span>`}</button>`}).join('');
    $('so').hidden=!sc.opts.length;$('sty').hidden=!(qu.t&&mineQ);
    $('scl').hidden=!cl;$('scl').innerHTML=cl?`<b>나만 아는 단서</b> “${esc(cl)}”은(는) 답이 아닙니다. 팀원에게 말로 알려 주세요.`:'';
    const v=(()=>{const f=T.length&&sc.votes[T[0].id];return f&&T.every(m=>sc.votes[m.id]===f)?f:null})(),n=T.filter(m=>sc.votes[m.id]!=null).length;
    $('ss').textContent=!mineQ?`${tn(sc.team)}이 ${cfg.solo?'푸는 중입니다. 나라면 무엇을 고를지 생각해 두세요.':'의논하고 있습니다. 여러분도 답을 생각해 두세요.'}`:v?'모두 같은 답을 골랐습니다. 결정하세요!':T.length>1?`${n}/${T.length}명이 골랐습니다. 모두 같은 답을 골라야 결정할 수 있습니다.${sc.clue&&!cl?' 팀원 한 명이 단서를 갖고 있습니다.':''}`:cfg.solo?'답을 누르면 바로 결정됩니다.':'답을 고르고 결정하세요.';
    const hint=S.p[sc.team].hint;
    if(sc.hinted&&qu.t)$('sh').textContent='힌트: '+qu.h;
    $('sa').innerHTML=(mineQ?`${cfg.solo?'':`<button class="btn" data-x="d" ${v||(boss&&!T.length&&sc.votes.host)?'':'disabled'}>이 답으로 결정</button>`}${hint&&!sc.hinted?`<button class="btn w" data-x="h">힌트 쓰기 (${hint}장)</button>`:''}`:'')+(boss&&T.length&&Object.keys(sc.votes).length?'<button class="btn w" data-x="df">다수결로 결정</button>':'');
    $('sp').hidden=cfg.solo?!x:!(mineQ&&T.length>1&&x);
  }
}
function build(){
  const S=L.S,x=me(),boss=role==='host'&&!(cfg.solo&&x&&x.team!=null),myT=x?x.team:null,turnMine=myT===S.turn;my.n=sc.n;$('tk').innerHTML='';
  const status='<p id="ss"></p><div class="acts" id="sa"></div>';
  if(sc.t==='info'){const k=sc.k;$('sb').className='box wide';$('sb').innerHTML=`<div class="inf"><div class="ph">${photo(k,960,1)}</div><div class="it"><h2>${PLACES[k].k}</h2><p class="e">${PLACES[k].e}</p><p class="is">${INFO[k].s}</p><p class="ie" lang="en">${INFO[k].en}</p>${status}</div></div>`;return}
  $('sb').className='box';
  if(sc.t==='card'){
    const can=boss||(sc.judge?!turnMine&&myT!=null:turnMine);
    $('sb').innerHTML=`<div class="head">${svg(sc.k)}<div><span>${esc(tn(S.turn))}</span><h2>${esc(sc.title)}</h2></div></div><div class="pad" style="text-align:center"><p style="font-size:20px">${esc(sc.text)}</p><p id="ss">${sc.judge?(turnMine?(cfg.solo?'친구들이 듣고 판정합니다.':'다른 팀이 듣고 판정합니다.'):'잘 듣고 판정해 주세요.'):turnMine?'':esc(tn(S.turn))+'의 차례입니다.'}</p><div class="acts" id="sa">${can?sc.btns.map(([t,w],i)=>`<button class="btn ${w?'w':''}" data-b="${i}">${t}</button>`).join(''):''}</div></div>`;return}
  const qu=L.Q(sc.ref),pl=PLACES[sc.ref.k],head=`<div class="head">${svg(sc.ref.k)}<div><span>${esc(tn(sc.team))}${sc.st?' 가로채기':''}</span><h2>${pl?pl.k:'영국 퀴즈'}</h2>${pl?`<span>${pl.e}</span>`:''}</div><div class="prize">£${sc.prize}</div></div>`;
  const pic=qu.pic?`<div class="pc"><svg viewBox="0 0 200 120">${qu.pic}</svg></div>`:'';
  if(sc.t==='ask'){
    $('sb').innerHTML=head+`<div class="pad"><p id="sh">${pl?pl.d:''}</p><p class="qq">${qu.q}</p>${pic}<div class="bar" id="sbar"><i></i></div><p id="scl" hidden></p><div id="so"></div><form id="sty" hidden><input id="si" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="30" aria-label="답"><button class="btn w">${cfg.solo?'확인':'답 제안하기'}</button></form>${status}<div id="sp" hidden>${words().map((t,i)=>`<button data-c="${i}">${t}</button>`).join('')}</div></div>`;
    const s=sc;let base=performance.now(),l0=s.left;
    timer=setInterval(()=>{if(!sc||sc.n!==s.n)return;if(sc!==s&&sc.at&&sc.at!==base){base=sc.at;l0=sc.left}const l=role==='host'?sc.left:l0-(performance.now()-base)/1000,b=$('sbar');if(!b)return;b.firstChild.style.width=Math.max(0,l/sc.sec*100)+'%';b.classList.toggle('low',l<=10)},200);return}
  if(sc.t==='steal'){
    const can=myT===sc.team||boss&&!team(sc.team).length;
    $('sb').innerHTML=head+`<div class="pad" style="text-align:center"><h2>${sc.timeout?'시간이 다 됐습니다':'아쉽습니다. 정답이 아닙니다'}</h2><p class="qq">${esc(tn(sc.team))}이 가로채기에 도전할 수 있습니다.</p><div class="acts" id="sa">${can?'<button class="btn" data-b="0">도전!</button><button class="btn w" data-b="1">넘기기</button>':''}${boss&&!can?'<button class="btn w" data-x="skip">넘기기</button>':''}</div></div>`;return}
  const right=qu.t?qu.t[0]:qu.a[0],can=turnMine||boss;
  $('sb').innerHTML=head+`<div class="pad"><p class="qq">${qu.q}</p>${pic}<div class="exp"><h3>${sc.ok?`${esc(tn(sc.team))} 정답! £${sc.prize}와 카드 1장`:'정답은 '+esc(right)}</h3>${sc.ok?`<p><b>${esc(right)}</b></p>`:''}<p>${esc(qu.x)}</p></div><div class="acts" id="sa">${can?'<button class="btn" data-x="next">다음</button>':''}</div></div>`;
}
$('sc').addEventListener('cancel',e=>e.preventDefault());
$('sc').onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled||!sc)return;const n=sc.n,X=b.dataset.x;
  if(b.dataset.c!=null)return up({a:'c',i:+b.dataset.c});
  if(b.dataset.o!=null)return up({a:'v',n,o:b.dataset.o});
  if(b.dataset.b!=null)return up({a:'b',n,b:+b.dataset.b});
  if(X==='say'){const s=window.speechSynthesis;if(!s)return;s.cancel();const u=new SpeechSynthesisUtterance(PLACES[sc.k].e+'. '+INFO[sc.k].en);u.lang='en-GB';u.rate=.9;return s.speak(u)}
  if(X==='ok')up({a:'ok',n});if(X==='okf')up({a:'ok',n,force:1});if(X==='d')up({a:'d',n});if(X==='df')up({a:'d',n,force:1});if(X==='h')up({a:'h',n});if(X==='next')up({a:'next',n});if(X==='skip')up({a:'b',n,b:1,force:1});
};
$('sc').addEventListener('submit',e=>{e.preventDefault();const v=$('si').value.trim();if(v&&sc){up({a:'v',n:sc.n,o:v});$('si').value=''}});
$('hf').onclick=()=>sc&&up({a:'roll',n:sc.n,force:1});

/* ---------- 대기실 ---------- */
function lobby(){
  const started=L.S&&L.S.p&&role,x=me(),boss=role==='host',d=$('lob');
  if(!role)return;
  const need=!started||(!cfg.solo&&!boss&&x&&x.team==null);L.solo=cfg.solo;
  if(!need){if(d.open)d.close();return}
  if(!d.open)d.showModal();$('menu').open&&$('menu').close();
  const link=location.origin+location.pathname+'?room='+code;
  if(boss&&$('lq').dataset.c!==code){$('lq').dataset.c=code;const g=qrcode(0,'M');g.addData(link);g.make();$('lq').innerHTML=g.createSvgTag({scalable:true,margin:2})}
  $('lq').hidden=!boss;$('lc').textContent=code;$('lu').textContent=boss?'QR을 찍거나, 첫 화면의 "온라인 함께 하기"에서 방 번호를 넣으세요.':cfg.solo?(x&&x.team==null&&x.name?'자리가 모두 찼습니다. 새 방을 만들어 주세요.':'방을 만든 사람이 시작하면 게임이 열립니다.'):'팀을 골라 주세요. 방을 만든 사람이 시작하면 게임이 열립니다.';
  if(cfg.solo){const T=M.filter(m=>m.team!=null).sort((a,b)=>a.team-b.team);$('lt').innerHTML=T.map(m=>`<section style="--c:${COL[m.team]}"><h3>${esc(m.name)}</h3><p>${m===x?'나':m.id==='host'?'방장':'준비됨'}</p></section>`).join('')||'<p>아직 들어온 사람이 없습니다.</p>';$('ln').textContent=T.length<6?`${T.length}명이 모였습니다. 6명까지 할 수 있습니다.`:'6명이 모두 모였습니다.';$('lh').hidden=!boss;$('lcw').hidden=true;$('lm').value='solo';$('lj').hidden=!!x;$('lgo').disabled=T.length<2;$('lw').textContent=boss&&T.length<2?'두 명 이상 모이면 시작할 수 있습니다.':'';return}
  $('lcw').hidden=false;$('lm').value='team';
  $('lt').innerHTML=Array.from({length:cfg.teams},(_,i)=>`<section style="--c:${COL[i]}"><h3>${esc(started?L.S.p[i].n:i+1+'팀')}</h3><p>${M.filter(m=>m.team===i&&(m.on||started)).map(m=>`<i class="${m.on?'':'off'}">${esc(m.name||'?')}</i>`).join('')||'아직 없음'}</p>${!boss||x?`<button class="btn w" data-t="${i}" ${x&&x.team===i?'disabled':''}>${x&&x.team===i?'우리 팀':'이 팀으로'}</button>`:''}</section>`).join('');
  const no=M.filter(m=>m.team==null&&m.on);$('ln').textContent=no.length?'팀을 고르는 중: '+no.map(m=>m.name||'?').join(', '):'';
  $('lh').hidden=!boss;$('lj').hidden=!!x;
  const empty=Array.from({length:cfg.teams},(_,i)=>i).filter(i=>!team(i).length);$('lgo').disabled=empty.length===cfg.teams;$('lw').textContent=boss&&empty.length&&empty.length<cfg.teams?`사람이 없는 팀은 빼고 시작합니다: ${empty.map(i=>i+1+'팀').join(', ')}`:'';
}
$('lob').addEventListener('cancel',e=>e.preventDefault());
$('lt').onclick=e=>{const b=e.target.closest('[data-t]');if(b)up({a:'me',team:+b.dataset.t})};
$('lj').onsubmit=e=>{e.preventDefault();const n=$('ljn').value.trim();if(!n)return;M.push({id:'host',name:n.slice(0,10),team:null,on:true,q:0,r:0});if(cfg.solo)seat(me());push();lobby()};
$('lm').onchange=()=>{cfg.solo=$('lm').value==='solo';cfg.teams=cfg.solo?6:+$('n').value;M.forEach(m=>m.team=null);if(cfg.solo)M.forEach(m=>m.name&&seat(m));push();lobby()};
$('lcl').onchange=()=>{cfg.clue=$('lcl').checked;push()};
$('lgo').onclick=()=>{
  if(cfg.solo){const T=M.filter(m=>m.team!=null&&m.on).sort((a,b)=>a.team-b.team),cols=T.map(m=>COL[m.team]);M.forEach(m=>m.team=T.includes(m)?T.indexOf(m):null);cfg.teams=T.length;$('lob').close();return L.start(T.map(m=>m.name),cols)}
  // 빈 팀을 빼고 번호를 다시 매긴다
  const keep=Array.from({length:cfg.teams},(_,i)=>i).filter(i=>team(i).length),names=keep.map((o,k)=>o+1+'팀');M.forEach(m=>{m.team=m.team==null?null:keep.indexOf(m.team);if(m.team===-1)m.team=null});
  cfg.teams=keep.length;$('lob').close();L.start(names,keep.map(i=>COL[i]));
};
$('lx').onclick=()=>{leave();L.menu()};
function leave(){if(role==='host')send({op:'end'});const w=ws;ws=null;try{w&&w.close()}catch{}try{sessionStorage.removeItem(HKEY);sessionStorage.removeItem('london-room')}catch{}role=null;L.net=null;sc=null;M=[];hopping=false;$('rc').hidden=true;seq++;lastBuilt=-1;L.S=null;L.stop();document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('nc').hidden=true;$('hf').hidden=true;$('roll').textContent='주사위 굴리기'}
L.leave=leave;
L.again=()=>{L.stop();L.S=null;sc=null;done=null;hopping=false;M=M.filter(m=>m.on);M.forEach(m=>{m.q=m.r=0});cfg.teams=cfg.solo?6:+$('n').value;if(cfg.solo){M.forEach(m=>m.team=null);M.forEach(m=>m.name&&seat(m))}else M.forEach(m=>{if(m.team>=cfg.teams)m.team=null});saveHost();push();lobby()};

/* ---------- 들어가기 ---------- */
$('online').onclick=()=>{$('ne').textContent='';$('join').showModal()};
$('jx').onclick=()=>$('join').close();
const make=n=>{
  L.S=null;role='host';L.net=host;M=[];sc=null;tries=0;cfg={teams:6,clue:true,solo:true};if(n){M.push({id:'host',name:n,team:null,on:true,q:0,r:0});seat(M[0])}$('lcl').checked=true;$('join').close();$('lc').textContent='····';
  code='';key='';open(firstHost,hostMsg);lobby();
};
$('mk').onclick=()=>{const n=$('jn').value.trim();if(!n){$('ne').textContent='내 이름을 먼저 넣어 주세요.';$('jn').focus();return}make(n)};$('mkv').onclick=()=>make('');
const go=(c,n)=>{wantName=n;L.S=null;role='member';L.net=member;mine=uid();M=[];sc=null;tries=0;q=Promise.resolve();lastBuilt=-1;try{sessionStorage.setItem('london-room',JSON.stringify({c,n}))}catch{}open(()=>({op:'join',code:c,id:mine}),memberMsg)};
$('jf').onsubmit=e=>{e.preventDefault();const c=$('jc').value.trim(),n=$('jn').value.trim();if(!/^\d{4}$/.test(c)){$('ne').textContent='방 번호 네 자리를 넣어 주세요.';return}if(!n){$('ne').textContent='내 이름을 먼저 넣어 주세요.';return}$('ne').textContent='들어가는 중';go(c,n)};
$('board').addEventListener('click',e=>{if(!sc||sc.t!=='choose')return;const t=e.target.closest('.tile.pick');if(t)up({a:'go',n:sc.n,k:+t.dataset.i})});
$('roll').addEventListener('click',()=>{if(role&&sc&&sc.t==='roll')up({a:'roll',n:sc.n})});
// 새로고침해도 이어지게
const room=new URLSearchParams(location.search).get('room');let h=null,r=null;try{h=JSON.parse(sessionStorage.getItem(HKEY));r=JSON.parse(sessionStorage.getItem('london-room'))}catch{}
if(h&&h.code&&!(h.S&&h.S.over)){role='host';L.net=host;code=h.code;key=h.key;M=h.M||[];cfg=h.cfg||cfg;$('lcl').checked=cfg.clue;$('menu').close();open(firstHost,hostMsg);if(h.S&&h.S.p)L.resume(h.S);else lobby()}
else if(r&&r.c&&(!room||room===r.c)){$('menu').open&&0;$('jc').value=r.c;$('jn').value=r.n;go(r.c,r.n)}
else if(room&&/^\d{4}$/.test(room)){$('jc').value=room;$('join').showModal();$('jn').focus()}
L.contrib=()=>M.filter(m=>m.team!=null&&m.name).map(m=>({team:m.team,name:m.name,q:m.q,r:m.r}));
})();
