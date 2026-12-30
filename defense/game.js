{
const $=i=>document.getElementById(i),cv=$('cv'),hud2=$('hudc'),cx=hud2.getContext('2d');
const U=13; // 예전 평면 수치를 3D 거리로 바꾸는 비율
const TOW={
chalk:{n:'분필 투척기',c:'분필',cost:50,dmg:12,rate:.55,range:135},
snow:{n:'소화기',c:'소화기',cost:80,dmg:7,rate:.9,range:125},
brush:{n:'먹물 붓',c:'먹물 붓',cost:80,dmg:15,rate:.9,range:140,splash:36},
ladle:{n:'국자 대포',c:'국자 대포',cost:100,dmg:24,rate:1.4,range:145,splash:58},
card:{n:'단어 카드 마법사',c:'단어 카드',cost:110,dmg:17,rate:.9,range:150},
speak:{n:'방송실 스피커',c:'스피커',cost:120,dmg:10.5,rate:1.1,range:97},
globe:{n:'지구본',c:'지구본',cost:120,dmg:22,rate:2.4,range:145,splash:110},
flask:{n:'과학실 플라스크',c:'플라스크',cost:130,dmg:22,rate:1.5,range:150,splash:46},
code:{n:'코딩 노트북',c:'노트북',cost:140,dmg:27,rate:1.2,range:140},
gaya:{n:'가야금',c:'가야금',cost:150,dmg:0,rate:1,range:130},
compass:{n:'컴퍼스 회전날',c:'컴퍼스',cost:160,dmg:9,rate:.35,range:125},
ball:{n:'축구공 발사기',c:'축구공',cost:170,dmg:42,rate:1.7,range:210},
mic:{n:'훈화 말씀 마이크',c:'훈화 말씀',cost:180,dmg:0,rate:8,range:125},
turtle:{n:'거북선 대포',c:'거북선',cost:220,dmg:135,rate:3.4,range:270,splash:30}};
const BACKCD=6; // 단어 카드 BACK 대기 시간(초), 유닛마다 따로
const SHELL=[1,1.8,3],RELOAD=[1,.8,.62]; // 거북선: 단계별 탄속 배율, 발사 간격 배율
const CHAIN=[4,5,6],PULL=[5.5,7.5,9.5]; // 노트북 전기가 튀는 수, 지구본이 끌어당기는 거리
const INK=[.35,.5,.7],GAYA=[.2,.28,.36],NAP=[1.6,2.2,2.8]; // 단계별 효과
// 공격 종류: p 물리, m 마법, s 지원
for(const[k,t]of Object.entries({chalk:'p',snow:'p',ladle:'p',compass:'p',ball:'p',turtle:'p',brush:'m',card:'m',speak:'m',flask:'m',globe:'m',code:'m',gaya:'s',mic:'s'}))TOW[k].ty=t;
const TYN={p:'물리',m:'마법',s:'지원'};
const HIGH=[1,1.12,1.24,1.6]; // 층이 높을수록 사거리가 길다
for(const k in TOW){TOW[k].range*=1.2/U;if(TOW[k].splash)TOW[k].splash/=U}
// 능력 설명과 눈금(공격력, 속도, 사거리: 5점 만점)
const INFO={
chalk:['가장 앞선 몬스터 하나를 빠르게 맞힙니다. 값이 싸서 처음에 좋습니다.',2,5,3],
snow:['하얀 거품을 맞은 몬스터가 1.8초 동안 느려집니다. 스마트폰과 알람시계에는 안 통합니다.',1,4,2],
brush:['국어: 먹물 묻은 몬스터는 4초 동안 피해를 더 받습니다. 센 유닛 옆에 놓으세요.',2,4,3],
ladle:['떨어진 곳 주변을 한꺼번에 공격합니다. 몰려올 때 강합니다.',3,2,3],
card:['영어: 명령어가 무작위로 나옵니다. STOP 멈춤, SLOW 느리게, BOOM 3배 피해, BACK 뒤로(6초에 한 번).',2,4,3],
speak:['사거리 안의 모든 몬스터를 동시에 공격합니다. 대신 사거리가 짧습니다.',2,3,1],
globe:['사회: 떨어진 곳으로 주변 적을 끌어모읍니다. 국자 대포나 플라스크와 함께 쓰면 강합니다.',2,1,3],
code:['정보: 전기가 적에서 적으로 튑니다(처음에는 4마리까지). 줄지어 오는 적에게 강합니다.',3,3,3],
flask:['과학: 맞은 곳 주변의 몬스터에게 3초 동안 계속 피해를 줍니다.',3,1,3],
gaya:['음악: 공격은 안 하지만, 사거리 안의 우리 유닛이 더 빨리 공격합니다.',0,0,2],
compass:['수학: 같은 몬스터를 계속 공격할수록 점점 세집니다(최대 4배). 보스에게 강합니다.',2,5,2],
ball:['체육: 일직선으로 날아가며 지나는 몬스터를 모두 맞힙니다. 사거리가 깁니다.',4,1,5],
mic:['교장실: 8초마다 훈화 말씀으로 주변 몬스터를 모두 재웁니다. 피해는 없습니다.',0,1,2],
turtle:['역사: 체력이 가장 많은 몬스터를 아주 멀리서 한 방에 크게 때립니다. 강화하면 탄속과 발사가 빨라집니다.',5,1,5]};
const dots=n=>'●'.repeat(n)+'○'.repeat(5-n);
let pick='chalk'; // 설치 전에 미리 보는 유닛
const MULT=[1,1.75,3.1],UP=[.8,1.5];
// 적: hp 체력, sp 속도, g 처치 자금, p/m 물리·마법 방어 비율, z 크기, t 특성 이름, x 설명
const FOE={
sleep:{n:'졸음 몬스터',hp:46,sp:46,g:6,x:'가장 기본이 되는 적입니다.'},
late:{n:'지각 유령',hp:32,sp:88,g:6,m:.5,t:'빠름',x:'지각할까 봐 아주 빠르게 달립니다.'},
rat:{n:'새치기 쥐',hp:20,sp:74,g:3,z:.8,t:'떼',x:'약하지만 한꺼번에 우르르 몰려옵니다. 범위 공격이 좋습니다.'},
work:{n:'숙제 괴물',hp:135,sp:34,g:12,p:.65,t:'단단함',x:'두꺼운 책이라 물리 공격이 잘 안 통합니다.'},
bat:{n:'벼락치기 박쥐',hp:50,sp:40,g:8,fly:1,t:'돌진',x:'느긋하게 날다가 3초마다 갑자기 확 돌진합니다.'},
phone:{n:'딴짓 스마트폰',hp:80,sp:58,g:10,m:.5,noslow:1,t:'감속 무시',x:'소화기 거품이나 SLOW에 느려지지 않습니다.'},
eraser:{n:'지우개 슬라임',hp:85,sp:42,g:7,t:'분열',x:'쓰러지면 작은 지우개 2개로 갈라집니다.'},
mini:{n:'지우개 조각',hp:28,sp:62,g:2,z:.6,x:'지우개 슬라임이 갈라져 나온 조각입니다.'},
ninja:{n:'커닝 닌자',hp:70,sp:58,g:11,t:'은신',x:'주기적으로 투명해져 유닛이 겨냥할 수 없습니다. 스피커나 범위 공격은 맞습니다.'},
parrot:{n:'수다쟁이 앵무새',hp:90,sp:46,g:15,m:.3,fly:1,t:'응원',x:'주변 적을 30% 빠르게 만듭니다. 먼저 잡으세요.'},
faker:{n:'꾀병 환자',hp:115,sp:42,g:13,t:'회복',x:'잠시라도 안 맞으면 체력이 빠르게 차오릅니다.'},
zombie:{n:'미루기 좀비',hp:95,sp:38,g:13,t:'부활',x:'쓰러져도 체력 절반으로 한 번 더 일어납니다.'},
alarm:{n:'알람시계',hp:85,sp:56,g:12,p:.5,noslow:1,nostop:1,t:'정지 무시',x:'재우기, 멈춤, 종소리, 감속이 모두 안 통합니다.'},
locker:{n:'사물함 골렘',hp:250,sp:26,g:24,p:.4,m:.4,t:'철벽',x:'체력이 많고 물리와 마법을 모두 막습니다. 먹물 붓이 도움이 됩니다.'},
boss:{n:'중간고사 대마왕',hp:1000,sp:27,g:120,p:.55,boss:1,t:'소환',x:'첫 번째 보스. 9초마다 졸음 몬스터를 불러냅니다.'},
witch:{n:'수행평가 마녀',hp:950,sp:28,g:130,m:.5,boss:1,t:'치유',x:'두 번째 보스. 7초마다 주변 적의 체력을 채워 줍니다.'},
final:{n:'기말고사 대마왕',hp:1050,sp:26,g:150,p:.3,m:.2,boss:1,t:'분노',x:'마지막 보스. 체력이 절반 아래로 떨어지면 화가 나서 빨라지고 쥐 떼를 부릅니다.'}};
const BOSSES=['boss','witch','final'],bossOf=w=>BOSSES[((w/5|0)-1)%3];
const defOf=k=>({p:FOE[k].p||0,m:FOE[k].m||0});
const foeTag=k=>{const f=FOE[k];return(f.p?' <em class="p">물리 방어</em>':'')+(f.m?' <em class="m">마법 방어</em>':'')+(f.t?` <em class="t2">${f.t}</em>`:'')};
for(const k in FOE)FOE[k].sp/=U;
const DIF={쉬움:[.62,30,260],보통:[1,20,220],어려움:[1.15,12,220]};
const LAST=15;
let opt={d:'보통',q:'1'},G=null,sel=null,speed=1,paused=true,snd=true,saved=null,T=0;
const store={get(k){try{return JSON.parse(localStorage.getItem('gsdef.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('gsdef.'+k,JSON.stringify(v))}catch{}}};
Object.assign(opt,store.get('opt')||{});if(!DIF[opt.d])opt.d='보통';
const quizOn=()=>QUIZ.length>0&&opt.q!=='끔';
// ---- 소리 ----
let ac;const beep=(f,d=.08,ty='square',v=.04,to)=>{if(!snd||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(master());o.start();o.stop(t+d)};
let mst=null,nbuf=null;function master(){if(mst)return mst;const c=ac.createDynamicsCompressor(),g=ac.createGain();g.gain.value=2.2;g.connect(c).connect(ac.destination);return mst=g}
const noise=(d,f,ty,v)=>{if(!snd||!ac)return;if(!nbuf){nbuf=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=nbuf;b.type=ty;b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(master());s.start(t,Math.random()*.1);s.stop(t+d)};
// 유닛별 타격음
const HIT={globe:()=>{beep(180,.35,'sine',.22,520);noise(.3,700,'bandpass',.16)},code:()=>{noise(.12,3800,'highpass',.2);beep(1700,.1,'sawtooth',.08,300);beep(2300,.06,'square',.035,900)},chalk:()=>{noise(.07,2600,'bandpass',.4);beep(1500,.05,'square',.05,900)},snow:()=>noise(.28,3200,'highpass',.13),brush:()=>{noise(.16,600,'lowpass',.45);beep(260,.12,'sine',.12,120)},ladle:()=>{noise(.3,450,'lowpass',.6);beep(140,.25,'sine',.22,50)},card:()=>{beep(880,.12,'triangle',.13,1500);noise(.05,4000,'highpass',.1)},speak:()=>{beep(330,.18,'sawtooth',.13,250);beep(494,.18,'sawtooth',.09,380)},flask:()=>{noise(.22,1400,'bandpass',.35);beep(700,.2,'sine',.11,220)},compass:()=>{noise(.04,5200,'bandpass',.28);beep(2100,.05,'triangle',.05,1500)},ball:()=>{beep(190,.12,'sine',.28,80);noise(.06,1000,'bandpass',.35)},turtle:()=>{noise(.5,300,'lowpass',.9);beep(95,.45,'sine',.35,32)}};
const hitT={};function sfx(k){const n=performance.now(),gap=k==='compass'?130:80;if(!snd||!ac||!HIT[k]||n-(hitT[k]||0)<gap)return;hitT[k]=n;HIT[k]()}
let lastS=0;const pew=(...a)=>{const n=performance.now();if(n-lastS>70){lastS=n;beep(...a)}};
const tune=(ns,s=.14)=>ns.forEach((f,i)=>setTimeout(()=>beep(f,.3,'triangle',.09),i*s*1000));
const chime=()=>tune([659,523,587,392,392,587,659,523],.24);
// ---- 배경음악: 전투곡은 무작위, 보스 웨이브에는 보스곡 ----
// 허브(hub/music)에 올린 수노 음악 중 전투곡. 숫자는 허브와 같은 곡별 음량 보정값
const VOL={'heroic-charge':.57,'final-strike':.85,'final-stand-1':.81,'b-forest':.72,'b-cave':.74,'b-sea':.72,'b-dune':.74,'b-castle':.72,'final-stand-2':.86,'the-final-door':.56};
const SONG={battle:['heroic-charge','final-strike','final-stand-1','b-forest','b-cave','b-sea','b-dune','b-castle'],boss:['final-stand-2','the-final-door']};
const deck={}; // 한 바퀴 다 돌 때까지 같은 곡이 다시 나오지 않게 섞는다
const nextSong=k=>{if(!deck[k]?.length){deck[k]=SONG[k].slice().sort(()=>Math.random()-.5);if(deck[k][deck[k].length-1]===musLast)deck[k].unshift(deck[k].pop())}return deck[k].pop()};
let mus=null,musOn=true,musKind='',musLast='';const blobs={};
function song(kind){if(mus){mus.onended=mus.onerror=null;mus.pause();mus=null}musKind=kind;if(!kind)return;const n=nextSong(kind),f='../hub/music/'+n+'.mp3';musLast=n;const a=mus=new Audio(blobs[f]||f);a.volume=VOL[n]*.33;a.onended=()=>{if(mus===a)song(kind)};
 a.onerror=async()=>{if(blobs[f]||mus!==a)return;try{const r=await fetch(f);if(!r.ok)return;blobs[f]=URL.createObjectURL(await r.blob());if(mus===a){a.src=blobs[f];tuneIn()}}catch{}};tuneIn()}
function tuneIn(){if(!mus)return;const play=musOn&&G&&!G.over&&!document.hidden&&!(paused&&$('quiz').hidden);if(play){if(mus.paused)mus.play().catch(()=>{})}else if(!mus.paused)mus.pause()}
setInterval(tuneIn,250);
// ---- 진행 ----
function fresh(){const d=DIF[opt.d];return{gold:d[2],life:d[1],max:d[1],wave:0,on:false,queue:[],foes:[],tw:[],shots:[],fx:[],tm:0,cd:{bell:0,wind:0,lunch:0},qz:3,right:0,tried:0,kills:0,endless:false,over:false,freeze:0}}
const WAVES=[[['sleep',7]],[['sleep',8],['late',4]],[['sleep',6],['rat',12],['late',3]],[['sleep',6],['bat',6],['work',3]],[['sleep',8],['late',6],['work',2]],
[['rat',14],['eraser',6],['phone',4]],[['sleep',12],['ninja',7],['work',5]],[['late',14],['parrot',2],['zombie',7],['phone',5]],[['rat',16],['eraser',6],['alarm',7],['faker',6]],[['sleep',12],['ninja',7],['phone',7],['work',5]],
[['late',14],['bat',12],['parrot',3],['locker',3],['zombie',5]],[['alarm',10],['eraser',7],['ninja',8],['work',7]],[['rat',24],['phone',10],['faker',8],['locker',3]],[['late',18],['bat',12],['zombie',9],['parrot',4],['work',6]],[['sleep',10],['ninja',8],['alarm',8],['phone',8],['locker',4]]];
function waveList(w){const q=[];let L=WAVES[w-1];if(!L){ // 무한 모드: 웨이브 번호로 정해지는 무작위 조합
  let r=w*7919;const R=()=>(r=(r*16807)%2147483647)/2147483647,K=Object.keys(FOE).filter(k=>!FOE[k].boss&&k!=='mini').sort(()=>R()-.5).slice(0,5);L=K.map(k=>[k,Math.max(2,Math.round((3600+w*90)/5/FOE[k].hp))])}
 L.forEach(([k,n],i)=>{const gap=k==='rat'?.32:Math.min(1.5,Math.max(.45,13/n));for(let j=0;j<n;j++)q.push([i*2.6+j*gap,k])});
 if(w%5===0)for(let i=0;i<(w>15?Math.floor(w/5)-1:1);i++)q.push([9+i*6,w>15?BOSSES[(w/5+i)%3|0]:bossOf(w)]);return q.sort((a,b)=>a[0]-b[0])}
const HPB=.89;const hpMul=w=>DIF[opt.d][0]*HPB*(1+.17*(w-1)+.04*(w-1)**2)*(w>15?1.1**(w-15):1);
function nextWave(){if(G.on||G.over)return;G.wave++;{const k=G.wave%5===0?'boss':'battle';if(k!==musKind)song(k)}G.on=true;G.tm=0;G.queue=waveList(G.wave);sel=null;say(G.wave%5===0?`웨이브 ${G.wave}: ${FOE[bossOf(G.wave)].n} 등장!`:`웨이브 ${G.wave} 시작`);tune([392,523,659],.1);ui()}
function mk(k,o){const f=FOE[k],hp=f.hp*hpMul(G.wave)*(f.boss?.32+G.wave*.025:1);G.foes.push({k,def:defOf(k,G.wave),hp,max:hp,r:f.boss?(G.wave/5|0)%4:o?0:G.alt=((G.alt??3)+1)%4,d:0,slow:0,dot:0,dotT:0,off:(Math.random()-.5)*2.2,ph:Math.random()*9,hit:0,age:Math.random()*2,lh:-9,...o})}
const brood=(e,k,n)=>{for(let i=0;i<n;i++)mk(k,{r:e.r,d:Math.max(0,e.d-1.2*i-.5),off:(Math.random()-.5)*2.6})};
function hurt(e,n,k){if(e.hp<=0)return;const ty=k&&TOW[k].ty,df=ty?e.def[ty]||0:0;n*=1-df;if(df>.4&&T-(e.bt||-9)>1.6&&Math.random()<.5){e.bt=T;word(e,'막음','#c9d3da')}if(e.ink>0)n*=1+e.inkP;e.hp-=n;e.hit=.1;e.lh=e.age;if(e.hp<=0&&e.k==='zombie'&&!e.rev){e.rev=1;e.hp=e.max*.5;e.nap=1;e.dotT=0;word(e,'부활!','#8fe06a');return}if(e.hp<=0){if(e.k==='eraser')brood(e,'mini',2);const f=FOE[e.k],[x,y]=pos(e);G.gold+=f.g;G.kills++;G.fx.push({t:.8,m:.8,x,y,k:'txt',s:'+'+f.g});for(let i=0;i<(f.boss?30:8);i++)G.fx.push({t:.5,m:.5,x,y,h:1.5,k:'bit',vx:(Math.random()-.5)*13,vy:(Math.random()-.5)*13,vh:5+Math.random()*7,c:['#fff','#ffd23e','#dc402a'][i%3]});pew(300,.12,'triangle',.07,90);hud()}}
const pos=e=>{const p=at(ROUTES[e.r],e.d);const o=e.off*slim(p[0],p[1]);return[p[0]+Math.cos(p[2])*o,p[1]-Math.sin(p[2])*o,p[2]]},left=e=>ROUTES[e.r].len-e.d;
const stat=t=>{const b=TOW[t.k];return{dmg:b.dmg*MULT[t.lv-1],range:b.range*(1+.1*(t.lv-1))*HIGH[SLOTS[t.s][5]-1],rate:b.rate*(t.k==='turtle'?RELOAD[t.lv-1]:1-.08*(t.lv-1))}};
const power=(t,lv=t.lv)=>t.k==='gaya'?`우리 유닛 속도 +${Math.round(100/(1-GAYA[lv-1])-100)}%`:t.k==='mic'?`${NAP[lv-1]}초 재우기`:`공격력 ${Math.round(TOW[t.k].dmg*MULT[lv-1])}`+(t.k==='turtle'?`, 탄속 ${SHELL[lv-1]}배, ${(TOW.turtle.rate*RELOAD[lv-1]).toFixed(1)}초마다 발사`:'')+(t.k==='code'?`, ${CHAIN[lv-1]}마리까지 튐`:'')+(t.k==='brush'?`, 추가 피해 +${INK[lv-1]*100}%`:'');
const cheer=t=>{let b=0;const[x,y]=SLOTS[t.s];for(const g of G.tw)if(g.k==='gaya'&&g!==t&&Math.hypot(SLOTS[g.s][0]-x,SLOTS[g.s][1]-y)<stat(g).range)b=Math.max(b,GAYA[g.lv-1]);return b};
const word=(e,s,c)=>{const[x,y]=pos(e);G.fx.push({t:.9,m:.9,x,y,k:'txt',s,c})};
function fire(t,e){const s=stat(t),b=TOW[t.k],[x,y]=SLOTS[t.s],[ex,ey]=pos(e);t.kick=1;t.face=Math.atan2(ex-x,ey-y);
 if(t.k==='speak'){G.fx.push({t:.45,m:.45,x,y,k:'ring',r:s.range});for(const f of G.foes){const p=pos(f);if(Math.hypot(p[0]-x,p[1]-y)<s.range)hurt(f,s.dmg,'speak')}sfx('speak');return}
 if(t.k==='mic'){G.fx.push({t:.7,m:.7,x,y,k:'ring',r:s.range});for(const f of G.foes){const p=pos(f);if(Math.hypot(p[0]-x,p[1]-y)<s.range)f.nap=NAP[t.lv-1]*(FOE[f.k].boss?.5:1)}word(e,'에… 또…','#fff');pew(220,.5,'sawtooth',.03,180);return}
 if(t.k==='code'){const pts=[[x,y,SLOTS[t.s][2]+3]],done=new Set;let c=e,dm=s.dmg;for(let i=0;i<CHAIN[t.lv-1]&&c;i++){done.add(c);const p=pos(c);pts.push([p[0],p[1],groundH(p[0],p[1])+1.4]);hurt(c,dm,'code');dm*=.88;let b=null,bd=6;for(const f of G.foes)if(f.hp>0&&!done.has(f)){const q=pos(f),d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;b=f}}c=b}G.fx.push({t:.22,m:.22,x:0,y:0,k:'bolt',pts});sfx('code');return}
 if(t.k==='compass'){if(t.foc===e)t.n=Math.min(25,(t.n||0)+1);else{t.foc=e;t.n=0}s.dmg*=1+t.n*.12}
 if(t.k==='ball'){const a=Math.atan2(ey-y,ex-x);G.shots.push({k:'ball',x,y,h0:SLOTS[t.s][2]+2.2,l0:s.range*1.35/430*U,vx:Math.cos(a)*430/U,vy:Math.sin(a)*430/U,life:s.range*1.35/430*U,dmg:s.dmg,hit:new Set});pew(180,.1,'square',.05,90);return}
 G.shots.push({src:t,k:t.k,x,y,h0:SLOTS[t.s][2]+3,e,tx:ex,ty:ey,d0:Math.hypot(ex-x,ey-y),sp:({chalk:520,compass:760,card:420,turtle:480*SHELL[t.lv-1]}[t.k]||330)/U,dmg:s.dmg,lv:t.lv,splash:b.splash});pew(t.k==='chalk'?900:t.k==='snow'?1200:240,.05,'square',.02)}
function step(dt){if(!G||G.over)return;
 for(const k in G.cd)G.cd[k]=Math.max(0,G.cd[k]-dt);G.freeze=Math.max(0,G.freeze-dt);
 if(G.on){G.tm+=dt;while(G.queue.length&&G.queue[0][0]<=G.tm)mk(G.queue.shift()[1])}
 const chat=G.foes.filter(e=>e.k==='parrot').map(pos);
 for(const e of G.foes){if(e.hp<=0)continue;const f=FOE[e.k];e.slow=Math.max(0,e.slow-dt);e.hit=Math.max(0,e.hit-dt);if(e.dotT>0){e.dotT-=dt;hurt(e,e.dot*dt,'flask')}
  let v=f.sp*Math.min(1.35,1+G.wave*.012);e.age+=dt;if(f.nostop){e.nap=0;e.slow=0}
  if(e.k==='bat')v*=e.age%3<.75?3.2:.85;if(e.k==='ninja')e.hide=e.age%4.2>2.7;if(e.k==='faker'&&e.age-e.lh>1.2&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.09*dt);
  if(chat.length&&e.k!=='parrot'){const p=pos(e);if(chat.some(c=>Math.hypot(c[0]-p[0],c[1]-p[1])<6.5))v*=1.3}
  if(f.boss&&e.hp>0){e.tm=(e.tm||0)+dt;if(e.k==='boss'&&e.tm>9&&(e.cnt||0)<5){e.tm=0;e.cnt=(e.cnt||0)+1;brood(e,'sleep',2);word(e,'나와라!','#fff')}
   if(e.k==='witch'&&e.tm>7){e.tm=0;const p=pos(e);let n=0;for(const o of G.foes)if(o!==e&&o.hp>0&&o.hp<o.max){const q=pos(o);if(Math.hypot(p[0]-q[0],p[1]-q[1])<11){o.hp=Math.min(o.max,o.hp+o.max*.3);n++}}G.fx.push({t:.7,m:.7,x:p[0],y:p[1],k:'ring',r:11});if(n)word(e,'치유!','#8fe06a')}
   if(e.k==='final'&&e.hp<e.max*.5){if(!e.rage){e.rage=1;word(e,'분노!','#ff5a3c');brood(e,'rat',6)}v*=1.6}}
  if(e.slow>0&&!f.noslow)v*=f.boss?.75:e.sf;if(G.freeze>0&&!f.nostop)v*=f.boss?.4:0;e.ink=Math.max(0,(e.ink||0)-dt);if(e.nap>0){e.nap-=dt;v=0}if(e.pd){const m=Math.sign(e.pd)*Math.min(Math.abs(e.pd),16*dt);e.d=Math.max(0,e.d+m);e.pd-=m;if(Math.abs(e.pd)<.01)e.pd=0;v*=.3}e.d+=v*dt;
  if(e.d>=ROUTES[e.r].len&&e.hp>0){e.hp=0;const n=f.boss?8:1;G.life-=n;G.shake=.3;say('몬스터가 교무실에 들어갔습니다!');beep(140,.3,'sawtooth',.08,60);if(G.life<=0){G.life=0;hud();finish(false);return}hud()}}
 G.foes=G.foes.filter(e=>e.hp>0);
 for(const t of G.tw){t.cd-=dt;if(t.bk>0)t.bk-=dt;t.kick=Math.max(0,t.kick-dt*6);if(t.k==='gaya'||t.cd>0)continue;const s=stat(t),[x,y]=SLOTS[t.s];let best=null;for(const e of G.foes){if(e.hide)continue;const p=pos(e);if(Math.hypot(p[0]-x,p[1]-y)<s.range){const score=-left(e)-(t.k==='snow'&&e.slow>.4?9999:0)-(t.k==='flask'&&e.dotT>.5?9999:0)-(t.k==='brush'&&e.ink>1?9999:0)+(t.k==='compass'&&t.foc===e?9999:0)+(t.k==='turtle'?e.hp*10:0);if(!best||score>best.v)best={e,v:score}}}if(best){fire(t,best.e);t.cd=s.rate*(1-cheer(t))}}
 for(const s of G.shots){if(s.k==='ball'){s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;for(const e of G.foes)if(!s.hit.has(e)){const p=pos(e);if(Math.hypot(p[0]-s.x,p[1]-s.y)<2.3){s.hit.add(e);sfx('ball');hurt(e,s.dmg,s.k)}}if(s.life<=0)s.dead=1;continue}
  if(s.e.hp>0){const p=pos(s.e);s.tx=p[0];s.ty=p[1]}const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy),m=s.sp*dt;if(d>m){s.x+=dx/d*m;s.y+=dy/d*m;continue}s.dead=1;sfx(s.k);
  const near=r=>G.foes.filter(e=>{const p=pos(e);return Math.hypot(p[0]-s.tx,p[1]-s.ty)<r});
  if(s.k==='chalk'){hurt(s.e,s.dmg,s.k);G.fx.push({t:.2,m:.2,x:s.tx,y:s.ty,k:'puff',c:'#ffffff',r:.8})}
  if(s.k==='snow'){for(const e of near(2.4)){e.slow=1.8;e.sf=[.55,.45,.35][s.lv-1];hurt(e,s.dmg,s.k)}G.fx.push({t:.35,m:.35,x:s.tx,y:s.ty,k:'puff',c:'#d8efff',r:2.2})}
  if(s.k==='compass'){hurt(s.e,s.dmg,s.k);G.fx.push({t:.15,m:.15,x:s.tx,y:s.ty,k:'puff',c:'#ffd23e',r:.8})}
  if(s.k==='card'&&s.e.hp>0){const e=s.e,b=FOE[e.k].boss?.4:1,W=s.src.bk>0?['STOP','SLOW','BOOM']:['STOP','BACK','SLOW','BOOM'],w=W[Math.random()*W.length|0];if(w==='BACK')s.src.bk=BACKCD;word(e,w+'!',{STOP:'#ff6a55',BACK:'#7cc8ff',SLOW:'#c9a6ff',BOOM:'#ffd23e'}[w]);if(w==='STOP')e.nap=Math.max(e.nap||0,(.7+s.lv*.3)*b);if(w==='BACK')e.d=Math.max(0,e.d-(3+s.lv*1.5)*b);if(w==='SLOW'){e.slow=2.5;e.sf=.5}hurt(e,s.dmg*(w==='BOOM'?3:1),s.k);G.fx.push({t:.3,m:.3,x:s.tx,y:s.ty,k:'puff',c:'#ffffff',r:w==='BOOM'?2.2:1.1})}
  if(s.k==='globe'){const R=ROUTES[s.e.r],c=at(R,Math.max(0,s.e.d-2)),P=PULL[s.lv-1];for(const e of near(s.splash)){const O=ROUTES[e.r];let b=e.d,bd=1e9;for(let d=Math.max(0,e.d-9);d<=Math.min(O.len-2,e.d+9);d+=.5){const q=at(O,d),g=Math.hypot(q[0]-c[0],q[1]-c[1]);if(g<bd){bd=g;b=d}}e.pd=Math.max(-P,Math.min(P*.9,b-e.d))*(FOE[e.k].boss?.3:1);hurt(e,s.dmg,s.k)}G.fx.push({t:.5,m:.5,x:c[0],y:c[1],k:'ring',r:s.splash,inw:1,c:'#2f8fe0'})}
  if(s.k==='brush'){for(const e of near(s.splash)){e.ink=4;e.inkP=INK[s.lv-1];hurt(e,s.dmg,s.k)}G.fx.push({t:.45,m:.45,x:s.tx,y:s.ty,k:'puff',c:'#1d1f26',r:s.splash})}
  if(s.k==='turtle'){near(s.splash).forEach(e=>hurt(e,s.dmg,s.k));G.fx.push({t:.5,m:.5,x:s.tx,y:s.ty,k:'puff',c:'#ff7a2e',r:s.splash+1});pew(80,.3,'sawtooth',.07,35)}
  if(s.k==='ladle'){near(s.splash).forEach(e=>hurt(e,s.dmg,s.k));G.fx.push({t:.35,m:.35,x:s.tx,y:s.ty,k:'puff',c:'#f0862e',r:s.splash});pew(110,.15,'triangle',.08,50)}
  if(s.k==='flask'){near(s.splash).forEach(e=>{e.dot=Math.max(e.dotT>0?e.dot:0,s.dmg);e.dotT=3;hurt(e,s.dmg*.5,s.k)});G.fx.push({t:.6,m:.6,x:s.tx,y:s.ty,k:'puff',c:'#7fc93f',r:s.splash})}}
 G.shots=G.shots.filter(s=>!s.dead);
 if(G.on&&!G.queue.length&&!G.foes.length){G.on=false;if(musKind==='boss')song('battle');const b=30+G.wave*6+(quizOn()?0:55);G.gold+=b;G.qz=3;say(`웨이브 ${G.wave} 방어 성공! 자금 +${b}`);tune([523,659,784],.1);if(G.wave>=LAST&&!G.endless)finish(true);keep();ui()}}
function keep(){saved=G&&!G.over?{opt,gold:G.gold,life:G.life,wave:G.wave,endless:G.endless,right:G.right,tried:G.tried,kills:G.kills,cd:{...G.cd},tw:G.tw.map(t=>[t.k,t.s,t.lv,t.paid])}:null}
function finish(win){G.over=true;paused=true;G.on=false;const b=store.get('best')||0;if(G.wave>b)store.set('best',G.wave);
 $('eh').textContent=win?'교무실을 지켜 냈습니다!':'교무실이 뚫렸습니다';$('ep').textContent=`${opt.d} 난이도, 웨이브 ${G.wave}까지. 물리친 몬스터 ${G.kills}마리`+(G.tried?`, 학교 퀴즈 ${G.tried}개 중 ${G.right}개 정답`:'')+'.';$('eC').hidden=!win;$('eC').style.display=win?'':'none';$('end').hidden=false;win?tune([523,523,523,659,784,1047],.16):tune([392,330,262],.25);keep()}
// ---- 화면 표시 ----
let msgT;function say(s){$('msg').textContent=s;$('msg').style.opacity=1;clearTimeout(msgT);msgT=setTimeout(()=>$('msg').style.opacity=0,2200)}
function hud(){$('hL').textContent=G?G.life:'-';$('hG').textContent=G?Math.floor(G.gold):'-';$('hW').textContent=G?(G.endless?G.wave:`${G.wave}/${LAST}`):'-';afford()}
function afford(){document.querySelectorAll('#bar [data-c]').forEach(b=>b.disabled=G.gold<+b.dataset.c);document.querySelectorAll('#bar [data-s]').forEach(b=>{const v=G.cd[b.dataset.s];b.disabled=v>0||!G.on;const s=b.lastChild;const t=v>0?Math.ceil(v)+'초 뒤':b.dataset.t;if(s.textContent!==t)s.textContent=t})}
const btn=(html,cls,attr,fn)=>{const b=document.createElement('button');b.innerHTML=html;b.className=cls||'';for(const k in attr)b.dataset[k]=attr[k];b.onclick=fn;$('bar').append(b)};
function ui(){if(!G)return;const B=$('bar');B.textContent='';document.body.classList.toggle('picking',sel!=null);const t=sel!=null&&G.tw.find(t=>t.s===sel);
 if(sel!=null&&!t){const w=TOW[pick],f=INFO[pick],sl=SLOTS[sel],d=document.createElement('div');d.className='t info';
  d.innerHTML=`<b>${w.n} <em class="${w.ty}">${TYN[w.ty]}</em> <i>${sl[3]}${sl[5]>1?', 사거리 +'+Math.round((HIGH[sl[5]-1]-1)*100)+'%':''}</i></b>${f[0]}<br><span>공격 ${dots(f[1])}</span> <span>속도 ${dots(f[2])}</span> <span>사거리 ${dots(f[3])}</span>`;B.append(d);
  btn(`설치<small>자금 ${w.cost}</small>`,'go',{c:w.cost},()=>{if(G.gold<w.cost)return;G.gold-=w.cost;G.tw.push({k:pick,s:sel,lv:1,cd:.2,kick:1,paid:w.cost});beep(500,.12,'triangle',.09,800);sel=null;if(!G.on)keep();ui()});
  const ul=document.createElement('div');ul.className='ul';B.append(ul);for(const k in TOW){btn(`${TOW[k].c}<small><em class="${TOW[k].ty}">${TYN[TOW[k].ty]}</em> ${TOW[k].cost}</small>`,'u'+(k===pick?' on':'')+(G.gold<TOW[k].cost?' poor':''),{},()=>{pick=k;ui()});const u=B.lastChild;u.setAttribute('aria-pressed',k===pick);ul.append(u)}
  btn('닫기','x',{},()=>{sel=null;ui()})}
 else if(t){const w=TOW[t.k],s=stat(t),d=document.createElement('div');d.className='t';d.innerHTML=`<b>${w.n} ${t.lv}단계 <em class="${w.ty}">${TYN[w.ty]}</em></b>${SLOTS[t.s][3]}, ${power(t)}, 사거리 ${Math.round(s.range)}<br>${INFO[t.k][0]}`;B.append(d);
  if(t.lv<3){const c=Math.round(w.cost*UP[t.lv-1]);btn(`강화 ${c}<small>${power(t,t.lv+1)}, 사거리 ${Math.round(stat({...t,lv:t.lv+1}).range)}</small>`,'q',{c},()=>{if(G.gold<c)return;G.gold-=c;t.paid+=c;t.lv++;tune([600,900],.07);if(!G.on)keep();ui()})}
  btn(`철거 +${Math.floor(t.paid*.7)}<small>자금 70% 회수</small>`,'',{},()=>{G.gold+=Math.floor(t.paid*.7);G.tw=G.tw.filter(x=>x!==t);sel=null;if(!G.on)keep();ui()});btn('닫기','',{},()=>{sel=null;ui()})}
 else{if(!G.on){const w=G.wave+1,c={};waveList(w).forEach(q=>c[q[1]]=(c[q[1]]||0)+1);const d=document.createElement('div');d.className='t next';d.innerHTML='<b>다음 웨이브</b>'+Object.entries(c).map(([k,n])=>`<span>${FOE[k].n} ${n}${foeTag(k)}</span>`).join(' ');B.append(d)}
  if(!G.on)btn(`웨이브 ${G.wave+1} 시작`,'go',{},()=>{nextWave()});
  if(quizOn())btn(`학교 퀴즈 풀기<small>맞히면 자금 +30, ${G.qz}번 남음</small>`,'q',{},ask);
  if(!G.on)btn('몬스터 도감<small>특성 보기</small>','',{},book);const sk=(k,n,t,fn,cd)=>btn(`${n}<small></small>`,'',{s:k,t},()=>{if(G.cd[k]>0||!G.on)return;G.cd[k]=cd;fn();ui()});
  sk('bell','종소리','4초 동안 모두 멈춤',()=>{G.freeze=4;chime();say('딩동댕동! 모두 멈춰!')},45);
  sk('wind','팔공산 눈바람','전체 피해와 감속',()=>{G.wind=1.6;for(const e of G.foes){hurt(e,FOE[e.k].boss?e.max*.08:e.max*.3);e.slow=4;e.sf=.5}beep(900,1.2,'sawtooth',.03,120);say('팔공산 눈바람이 몰아칩니다!')},60);
  sk('lunch','급식 시간','생명 +2, 자금 +40',()=>{G.life=Math.min(G.max,G.life+2);G.gold+=40;tune([784,988,1175],.09);say('든든하게 먹고 힘내기!')},75)}
 hud()}
// ---- 학교 퀴즈 ----
const decks={};
function draw1(){if(!decks.a?.length)decks.a=QUIZ.slice().sort(()=>Math.random()-.5);return decks.a.pop()}
let pq=false;function ask(){if(G.qz<=0){say('다음 웨이브 뒤에 다시 풀 수 있습니다');return}pq=paused;paused=true;G.qz--;G.tried++;const q=draw1();$('qh').textContent='학교 퀴즈';$('qs').textContent=q[0];$('qe').textContent='알맞은 답을 고르세요.';$('qx').style.display='none';$('opts').textContent='';
 q[1].slice().sort((a,b)=>a.length-b.length).forEach(o=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>{const ok=o===q[2];[...$('opts').children].forEach(x=>{x.disabled=true;if(x.textContent===q[2])x.className='ok'});if(ok){G.gold+=30;G.right++;tune([784,1047],.09)}else{b.className='no';decks.a.unshift(q);beep(160,.25,'square',.05)}$('qe').textContent=(ok?'정답! 자금 +30. ':'아쉽습니다. 이 문제는 나중에 다시 나옵니다. ')+(q[3]||'');$('qx').style.display='';$('qx').focus()};$('opts').append(b)});$('quiz').hidden=false}
$('qx').onclick=()=>{$('quiz').hidden=true;paused=pq;if(!G.on)keep();ui()};
// ---- 3D 화면 ----
const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,1,700);scene.background=new THREE.Color('#5aa9ea');scene.fog=new THREE.Fog('#b5daf4',130,420);
scene.add(new THREE.HemisphereLight('#e3f1ff','#8f9a94',.7));const sun=new THREE.DirectionalLight('#fff3dc',.62);sun.position.set(-70,85,75);sun.target.position.set(0,0,20);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-95,right:95,top:85,bottom:-85,near:10,far:320});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.25;scene.add(sun,sun.target);
const world=buildWorld(scene);scene.add(buildWay());ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true;
const slotM=SLOTS.map(([x,z,y])=>{const m=new THREE.Mesh(SLOTG,mat);m.position.set(x,y,z);scene.add(m);return m});
const flat=(g,c,o)=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;return m};
const rangeM=flat(new THREE.CircleGeometry(1,48),'#ffd23e',.22),rangeR=flat(new THREE.RingGeometry(.97,1,64),'#ffb400',.95);rangeM.position.y=.24;rangeR.position.y=.26;scene.add(rangeM,rangeR);
const snowG=new THREE.BufferGeometry(),sn=new Float32Array(500*3);for(let i=0;i<500;i++){sn[i*3]=(Math.random()-.5)*170;sn[i*3+1]=Math.random()*60;sn[i*3+2]=(Math.random()-.5)*170+15}snowG.setAttribute('position',new THREE.BufferAttribute(sn,3));scene.add(new THREE.Points(snowG,new THREE.PointsMaterial({color:'#ffffff',size:.5,transparent:true,opacity:.85,depthWrite:false})));
const blobG=new THREE.CircleGeometry(1,20),blobMat=new THREE.MeshBasicMaterial({color:'#1a1a24',transparent:true,opacity:.28,depthWrite:false});
const sphG=new THREE.SphereGeometry(1,14,10),boxG=new THREE.BoxGeometry(1,1,1),plain={};const pm=c=>plain[c]??=new THREE.MeshLambertMaterial({color:c});
// 카메라: 끌어서 회전, 두 손가락·휠로 확대, 두 손가락·오른쪽 버튼으로 이동
let see=false;const DEG=Math.PI/180,VIEW={front:{a:-30,p:54,d:108,x:8,z:26},hall:{a:14,p:52,d:52,x:27,z:54},back:{a:128,p:50,d:66,x:33,z:12},lab:{a:168,p:54,d:52,x:27,z:30},top:{a:0,p:9,d:150,x:0,z:36}};
const C={a:-33*DEG,p:58*DEG,d:98,x:2,z:14},D={...C};let aspect=1;
const wide=()=>Math.min(1.9,Math.max(1,1.55/aspect));
function view(n){const v=VIEW[n];D.a=v.a*DEG;while(D.a-C.a>Math.PI)D.a-=TAU;while(D.a-C.a<-Math.PI)D.a+=TAU;D.p=v.p*DEG;D.d=v.d*(n!=='front'&&n!=='top'?Math.min(1.5,wide()):wide());D.x=v.x;D.z=v.z}
const lim=()=>{D.p=Math.min(80*DEG,Math.max(6*DEG,D.p));D.d=Math.min(190,Math.max(18,D.d));D.x=Math.min(70,Math.max(-72,D.x));D.z=Math.min(88,Math.max(-26,D.z))};
const zoom=f=>{D.d*=f;lim()},turn=a=>{D.a+=a};
function pan(dx,dy){const k=C.d/hud2.clientHeight*.75,c=Math.cos(C.a),s=Math.sin(C.a);D.x-=(dx*c+dy*s)*k;D.z-=(-dx*s+dy*c)*k;lim()}
function camera(dt){const k=1-Math.exp(-dt*9);for(const q in C)C[q]+=(D[q]-C[q])*k;const s=Math.sin(C.p);cam.position.set(C.x+Math.sin(C.a)*s*C.d,1.5+Math.cos(C.p)*C.d,C.z+Math.cos(C.a)*s*C.d);cam.lookAt(C.x,1.5,C.z);if(G?.shake>0){cam.position.x+=(Math.random()-.5);cam.position.y+=(Math.random()-.5)}cam.updateMatrixWorld()}
let VW=1,VH=1;const V=new THREE.Vector3();const scr=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*VW,(1-V.y)/2*VH,V.z<1,cam.position.distanceTo(V.set(x,y,z))]};
function fit(){const w=$('wrap').clientWidth,h=$('wrap').clientHeight;if(!w||!h)return;const was=aspect;VW=w;VH=h;aspect=w/h;const dpr=Math.min(devicePixelRatio||1,1.75);ren.setPixelRatio(dpr);ren.setSize(w,h,false);hud2.width=w*dpr;hud2.height=h*dpr;cx.setTransform(dpr,0,0,dpr,0,0);cam.aspect=aspect;cam.updateProjectionMatrix();if(Math.abs(was-aspect)>.15){view('front');Object.assign(C,D)}}
// 화면에 있는 물체와 게임 상태를 맞춘다
let shownR=0;const hideMat=mat.clone();hideMat.transparent=true;hideMat.opacity=.22;hideMat.depthWrite=false;const rageMat=mat.clone();rageMat.emissive=new THREE.Color('#7a1200');const ghostMat=mat.clone();ghostMat.transparent=true;ghostMat.opacity=.72;const ghosts={};rangeR.material.depthTest=false;rangeR.renderOrder=5;
let live=new Map();function sync(dt){const next=new Map(),use=(o,mk)=>{let m=live.get(o);if(!m){m=mk();scene.add(m)}live.delete(o);next.set(o,m);return m};
 if(G&&sel!=null&&!G.tw.some(t=>t.s===sel)){const o=ghosts[pick]??={},m=use(o,()=>new THREE.Mesh(TOWM[pick],ghostMat)),[x,z,y]=SLOTS[sel];m.position.set(x,y,z);m.scale.setScalar(.8+Math.sin(T*5)*.02);m.rotation.y=C.a}
 if(G){for(const t of G.tw){const m=use(t,()=>new THREE.Mesh(TOWM[t.k],mat)),[x,z,y]=SLOTS[t.s],s=.8+(t.lv-1)*.06;m.position.set(x,y,z);m.scale.set(s,s*(1-Math.max(0,t.kick)*.14),s);if(t.k!=='speak'){t.rot??=C.a;let d=(t.face??C.a)-t.rot;d=Math.atan2(Math.sin(d),Math.cos(d));t.rot+=d*Math.min(1,dt*12);m.rotation.y=t.rot}if(t.k==='globe')m.rotation.y=T*1.2;if(t.k==='compass')m.rotation.y=t.spin=(t.spin||0)+(paused?0:dt)*(1.5+(G.foes.includes(t.foc)?t.n:0)*.7)}
 const fz=G.freeze>0;for(const e of G.foes){const m=use(e,()=>{const q=new THREE.Mesh(FOEM[e.k],mat),b=new THREE.Mesh(blobG,blobMat);b.rotation.x=-Math.PI/2;b.scale.setScalar(FOE[e.k].boss?2.6:1.2*(FOE[e.k].z||1));const g=new THREE.Group();g.add(q,b);b.position.y=.24;return g}),[x,z,a]=pos(e),q=m.children[0],w=fz||e.nap>0?0:T*(FOE[e.k].sp*2.6)+e.ph;m.position.set(x,groundH(x,z),z);m.rotation.y=a;const fo=FOE[e.k],zz=1.15*(fo.z||1)*(e.rage?1.12:1);q.position.y=.2+(e.k==='late'||fo.fly?(fo.fly?1.5:.5)+Math.sin(w*.6)*.25:Math.abs(Math.sin(w))*.3);q.rotation.z=Math.sin(w)*.09;const sq=e.k==='sleep'?1+Math.sin(w*2)*.06:1;q.scale.set(zz,zz*sq,zz);q.material=e.hit>0?matHit:e.hide?hideMat:e.rage?rageMat:mat}
 for(const s of G.shots){const m=use(s,()=>{const q=new THREE.Mesh(['chalk','card','compass'].includes(s.k)?boxG:sphG,pm({globe:'#2f8fe0',card:'#fff3b0',compass:'#ffb400',brush:'#1d1f26',turtle:'#2c3840',ball:'#ffffff',chalk:'#ffffff',snow:'#eaf6ff',ladle:'#f0862e',flask:'#7fc93f'}[s.k]));s.k==='card'?q.scale.set(.8,.1,1.1):s.k==='compass'?q.scale.set(.15,.15,1.3):s.k==='chalk'?q.scale.set(.25,.25,1):q.scale.setScalar(s.k==='ball'||s.k==='turtle'||s.k==='globe'?.8:.5);return q});const gy=groundH(s.k==='ball'?s.x:s.tx,s.k==='ball'?s.y:s.ty);let h=gy+1.3+Math.max(0,s.h0-1.3)*Math.max(0,1-(s.l0-s.life)*4);if(s.k!=='ball'){const t=1-Math.min(1,Math.hypot(s.tx-s.x,s.ty-s.y)/(s.d0||1));h=s.h0*(1-t)+(gy+1.3)*t+Math.sin(t*Math.PI)*(s.k==='chalk'?.4:2.5);m.lookAt(s.tx,h,s.ty)}m.position.set(s.x,h,s.y);if(s.k==='chalk')m.rotateY(T*20)}
 for(const f of G.fx){if(f.k==='txt'||f.k==='bolt')continue;const a=Math.max(0,f.t/f.m);const m=use(f,()=>f.k==='bit'?new THREE.Mesh(boxG,pm(f.c)):f.k==='ring'?flat(new THREE.RingGeometry(.9,1,40),f.c||'#dc402a',.8):new THREE.Mesh(sphG,new THREE.MeshBasicMaterial({color:f.c,transparent:true,depthWrite:false})));if(f.k==='bit'){m.position.set(f.x,groundH(f.x,f.y)+Math.max(.2,f.h),f.y);m.scale.setScalar(.4*a+.05)}else if(f.k==='ring'){m.position.set(f.x,groundH(f.x,f.y)+1.2,f.y);m.scale.setScalar(f.r*(f.inw?a:1-a)+.1);m.material.opacity=a}else{m.position.set(f.x,groundH(f.x,f.y)+.9,f.y);m.scale.setScalar(f.r*(1.1-a*.7));m.scale.y*=.6;m.material.opacity=a*.7}}}
 for(const m of live.values()){scene.remove(m);if(m.material&&m.material.transparent&&m.material!==ghostMat){m.material.dispose();if(m.geometry.type==='RingGeometry')m.geometry.dispose()}}live=next;
 SLOTS.forEach((s,i)=>{slotM[i].visible=!!G&&!G.tw.some(t=>t.s===i);slotM[i].scale.setScalar((sel===i?1.12+Math.sin(T*6)*.06:1)*.75)});
 rangeM.visible=rangeR.visible=sel!=null&&!!G;if(rangeM.visible){const t=G.tw.find(t=>t.s===sel),r=t?stat(t).range:TOW[pick].range*HIGH[SLOTS[sel][5]-1];shownR=r;for(const m of[rangeM,rangeR]){m.position.x=SLOTS[sel][0];m.position.z=SLOTS[sel][1];m.scale.setScalar(r)}}}
function tag(s,x,y,z,bg){const p=scr(x,y,z);if(!p[2])return;const c=cx;c.font="11px Jua,'Noto Sans KR',sans-serif";const w=c.measureText(s).width+10;c.fillStyle=bg;c.beginPath();c.roundRect(p[0]-w/2,p[1]-9,w,18,5);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(s,p[0],p[1]+1)}
function overlay(){const c=cx;c.clearRect(0,0,VW,VH);
 tag('▼ 1층 교무실',29.25,11,0,'#dc402a');if((!G||!G.on)&&sel==null){tag('정문',-60.5,8,-15.8,'#1f4f3c');}
 if(!G)return;
 if(G.freeze>0){c.fillStyle='rgba(120,190,255,.18)';c.fillRect(0,0,VW,VH)}
 if(sel!=null){const[x,z]=SLOTS[sel];const kk=(G.tw.find(t=>t.s===sel)||{k:pick}).k;if(kk==='gaya')SLOTS.forEach((o,i)=>{if(i===sel||Math.hypot(o[0]-x,o[1]-z)>=shownR)return;const q=scr(o[0],o[2]+.4,o[1]);c.strokeStyle='#ff4fb0';c.lineWidth=3;c.beginPath();c.ellipse(q[0],q[1],Math.max(8,900/q[3]),Math.max(5,520/q[3]),0,0,TAU);c.stroke()});else{c.fillStyle='#ffe14d';c.strokeStyle='#7a5410';c.lineWidth=1.2;ROUTES.forEach((R,i)=>{for(let d=2;d<R.len;d+=2.2){const p=at(R,d);if(Math.hypot(p[0]-x,p[1]-z)>shownR)continue;const q=scr(p[0],groundH(p[0],p[1])+.3,p[1]);if(!q[2])continue;c.beginPath();c.arc(q[0],q[1],Math.max(2.2,Math.min(5,230/q[3])),0,TAU);c.fill();c.stroke()}})}}
 const near=C.d<78,used=[];SLOTS.forEach((s,i)=>{const front=(!s[6]||(cam.position.z-s[1])*s[6]>0),p=scr(s[0],s[2]+1.7,s[1]);const on=sel===i;if(!p[2]||on||!(front||see)||G.tw.some(t=>t.s===i))return;const n=near||on?s[3]:s[4];c.font=`${near?10:8.5}px Jua,'Noto Sans KR',sans-serif`;const w=c.measureText(n).width+4;for(let k=0;k<4&&used.some(u=>Math.abs(u[0]-p[0])<(u[2]+w)/2&&Math.abs(u[1]-p[1])<(near?13:11));k++)p[1]-=near?13:11;used.push([p[0],p[1],w]);c.globalAlpha=on?1:front?.95:.5;c.fillStyle=on?'#ffd23e':'#fffdf0';c.beginPath();c.roundRect(p[0]-w/2,p[1]-(near?6.5:5.5),w,near?13:11,3);c.fill();c.fillStyle='#22303b';c.textAlign='center';c.textBaseline='middle';c.fillText(n,p[0],p[1]+1);c.globalAlpha=1});
 for(const e of G.foes){const arm=e.def.p||e.def.m;if(e.hp>=e.max&&!arm)continue;const[x,z]=pos(e),b=FOE[e.k].boss,p=scr(x,groundH(x,z)+(b?9.2:FOE[e.k].fly?5:3.9*(FOE[e.k].z||1)+.2),z);if(!p[2])continue;const k=Math.min(1.5,Math.max(.6,70/p[3])),w=(b?64:26)*k,h=(b?8:4)*k;if(arm){let sx=p[0]-w/2-7*k;for(const y of['p','m'])if(e.def[y]){const r=(b?8:5.5)*k;c.beginPath();c.moveTo(sx-r,p[1]-r*.8);c.lineTo(sx+r,p[1]-r*.8);c.lineTo(sx+r*.85,p[1]+r*.6);c.lineTo(sx,p[1]+r*1.4);c.lineTo(sx-r*.85,p[1]+r*.6);c.closePath();c.fillStyle=y==='p'?'#ff9a2e':'#9a5cf0';c.fill();c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke();sx-=r*2.4}}if(e.hp>=e.max)continue;c.fillStyle='#22303b';c.fillRect(p[0]-w/2-1,p[1]-1,w+2,h+2);c.fillStyle=e.hit>0?'#fff':e.ink>0?'#a06be8':e.dotT>0?'#8fdc45':e.slow>0||G.freeze>0?'#7cc8ff':'#ff5a3c';c.fillRect(p[0]-w/2,p[1],w*Math.max(0,e.hp/e.max),h)}
 c.textAlign='center';c.textBaseline='middle';for(const t of G.tw){if(t.lv<2)continue;const p=scr(SLOTS[t.s][0],SLOTS[t.s][2]+4.5+t.lv*.35,SLOTS[t.s][1]);c.font='10px sans-serif';c.lineWidth=2.5;c.strokeStyle='#7a5410';c.strokeText('★'.repeat(t.lv),p[0],p[1]);c.fillStyle='#ffd23e';c.fillText('★'.repeat(t.lv),p[0],p[1])}
 for(const e of G.foes)if(e.nap>0){const[x,z]=pos(e),p=scr(x,groundH(x,z)+(FOE[e.k].boss?10:4.6),z);c.font="15px Jua,sans-serif";c.lineWidth=3;c.strokeStyle='#22303b';const z3='z'.repeat(1+(T*3|0)%3);c.strokeText(z3,p[0]+10,p[1]);c.fillStyle='#fff';c.fillText(z3,p[0]+10,p[1])}
 if(G.tw.some(t=>t.k==='gaya'))for(const t of G.tw)if(t.k==='gaya'||cheer(t)){const u=(T*.8+t.s*.37)%1,p=scr(SLOTS[t.s][0]+Math.sin(u*6)*.6,SLOTS[t.s][2]+3.5+u*2.5,SLOTS[t.s][1]);c.globalAlpha=1-u;c.font='16px sans-serif';c.fillStyle='#b3157a';c.fillText('♪',p[0],p[1]);c.globalAlpha=1}
 for(const q of G.fx)if(q.k==='bolt'){const P=q.pts.map(p=>scr(p[0],p[2],p[1]));for(const[col,lw]of[['#5b2bd0',6],['#e9dcff',2.5]]){c.strokeStyle=col;c.lineWidth=lw;c.globalAlpha=Math.max(0,q.t/q.m);c.beginPath();P.forEach((p,i)=>{if(!i)return c.moveTo(p[0],p[1]);const o=P[i-1];for(let k=1;k<5;k++){const u=k/5,j=((i*7+k*13)%5-2)*3.2;c.lineTo(o[0]+(p[0]-o[0])*u+j,o[1]+(p[1]-o[1])*u-j)}c.lineTo(p[0],p[1])});c.stroke()}c.globalAlpha=1}
 for(const q of G.fx)if(q.k==='txt'){const a=q.t/q.m,p=scr(q.x,groundH(q.x,q.y)+3+(1-a)*2.5,q.y);c.globalAlpha=Math.max(0,a);c.font="19px Jua,'Noto Sans KR',sans-serif";c.lineWidth=4;c.strokeStyle='#22303b';c.strokeText(q.s,p[0],p[1]);c.fillStyle=q.c||'#ffd23e';c.fillText(q.s,p[0],p[1]);c.globalAlpha=1}
 if(G.wind>0){c.globalAlpha=Math.min(1,G.wind);c.strokeStyle='#fff';for(let i=0;i<70;i++){const x=(i*173+T*1500)%(VW+200)-100,y=(i*97)%VH;c.lineWidth=1+i%3;c.beginPath();c.moveTo(x,y);c.lineTo(x-80,y-24);c.stroke()}c.globalAlpha=1}}
// 작은 지도
const mp=$('map'),mc=mp.getContext('2d'),MS=2;mp.width=150*MS;mp.height=122*MS;const mx=x=>(x+68)*1.13,mz=z=>(z+18)*1.13;
function minimap(){const c=mc;c.setTransform(MS,0,0,MS,0,0);c.fillStyle='#64806f';c.fillRect(0,0,150,122);const box=(k,x0,z0,x1,z1)=>{c.fillStyle=k;c.fillRect(mx(x0),mz(z0),(x1-x0)*1.13,(z1-z0)*1.13)};c.fillStyle='#b8976c';c.beginPath();c.ellipse(mx(-24),mz(36),33,25,0,0,TAU);c.fill();
 c.fillStyle='#8fa596';c.fillRect(mx(12.4),mz(0),27*1.13,27.5*1.13);ROUTES.forEach((R,i)=>{c.beginPath();for(let d=0;d<=R.len;d+=2){const p=at(R,d);c.lineTo(mx(p[0]),mz(p[1]))}c.lineWidth=5;c.strokeStyle='#f0e4cd';c.stroke()});
 box('#f4f0d6',-38,-10,36,0);box('#dfe5e8',15.2,13.3,25.8,25.7);box('#a56a57',14,38,42,52);box('#8fb3c9',52.5,13,59.5,25.5);box('#1f8558',-65,61.5,-49,74.5);box('#cfd6d8',-12,63,14,83);{const a=[-60.5,-14.5],b=[29.25,0];box('#1d2b33',a[0]-2,a[1]-2,a[0]+2,a[1]+2);box('#dc402a',b[0]-2,b[1]-2,b[0]+2,b[1]+2)}
 for(const s of SLOTS){c.fillStyle='#fff';c.fillRect(mx(s[0])-1.5,mz(s[1])-1.5,3,3)}
 if(G){for(const t of G.tw){c.fillStyle='#ffd23e';c.fillRect(mx(SLOTS[t.s][0])-2.5,mz(SLOTS[t.s][1])-2.5,5,5)}for(const e of G.foes){const p=pos(e);c.fillStyle='#ff2a1a';c.beginPath();c.arc(mx(p[0]),mz(p[1]),FOE[e.k].boss?4.5:2.4,0,TAU);c.fill()}}
 c.save();c.translate(mx(C.x),mz(C.z));c.rotate(-C.a);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(-7,4);c.lineTo(0,-6);c.lineTo(7,4);c.stroke();c.restore()}
mp.onclick=e=>{const r=mp.getBoundingClientRect();D.x=(e.clientX-r.left)/r.width*150/1.13-68;D.z=(e.clientY-r.top)/r.height*122/1.13-18;D.d=Math.min(D.d,60);lim()};
let last=0,ut=0;function loop(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;if(!paused){T+=dt;for(let i=0;i<speed;i++)if(!paused)step(dt);if(G){G.fx.forEach(f=>{f.t-=dt;if(f.k==='bit'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.h+=f.vh*dt;f.vh-=26*dt}});G.fx=G.fx.filter(f=>f.t>0);G.shake=(G.shake||0)-dt;G.wind=(G.wind||0)-dt}}
 for(let i=0;i<500;i++){sn[i*3+1]-=dt*(3+i%4);if(sn[i*3+1]<0)sn[i*3+1]=60}snowG.attributes.position.needsUpdate=true;
 if(!G&&!matchMedia('(prefers-reduced-motion:reduce)').matches)D.a+=dt*.06;
 camera(dt);if(n-ut>150){ut=n;if(G)hud();minimap()}sync(dt);ren.render(scene,cam);overlay();requestAnimationFrame(loop)}
// ---- 조작 ----
let slide=false;$('dm').onclick=()=>{slide=!slide;$('dm').textContent=slide?'끌면 이동':'끌면 회전';$('dm').setAttribute('aria-pressed',slide);say(slide?'이제 끌면 화면이 상하좌우로 움직입니다':'이제 끌면 화면이 돌아갑니다')};
const pts=new Map();let moved=0,pinch=0;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,[e.clientX,e.clientY,e.button]);if(pts.size===1)moved=0;else moved=99;pinch=0});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(pts.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>8){if((p[2]===2||e.shiftKey)!==slide)pan(dx,dy);else{D.a-=dx*.006;D.p-=dy*.005;lim()}}p[0]=e.clientX;p[1]=e.clientY}
 else{p[0]=e.clientX;p[1]=e.clientY;pan(dx/2,dy/2);const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d}});
const up=e=>{const had=pts.delete(e.pointerId);pinch=0;if(had&&!pts.size&&moved<=8&&e.type==='pointerup'&&e.button===0)tap(e)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.002))},{passive:false});
function tap(e){if(!G||G.over)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,bd=40;SLOTS.forEach((s,i)=>{const p=scr(s[0],s[2]+(G.tw.some(t=>t.s===i)?1.6:.6),s[1]),d=Math.hypot(p[0]-x,p[1]-y);if(p[2]&&d<bd&&(see||!s[6]||(cam.position.z-s[1])*s[6]>0)){bd=d;b=i}});sel=b===sel?null:b;ui()}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>view(b.dataset.v));// 누르고 있으면 계속 움직이는 버튼
for(const[id,f]of Object.entries({zi:()=>zoom(.975),zo:()=>zoom(1.026),rl:()=>turn(-.035),rr:()=>turn(.035),ml:()=>pan(13,0),mr:()=>pan(-13,0)})){let h=0;const b=$(id),stop=()=>{clearInterval(h);h=0};b.addEventListener('pointerdown',e=>{stop();for(let i=0;i<6;i++)f();h=setInterval(f,16)});for(const v of['pointerup','pointerleave','pointercancel','blur'])b.addEventListener(v,stop);b.addEventListener('click',e=>{if(e.detail===0)for(let i=0;i<10;i++)f()})}
$('see').onclick=()=>{see=!see;$('see').setAttribute('aria-pressed',see);world.bmat.transparent=see;world.bmat.opacity=see?.28:1;world.bmat.depthWrite=!see;world.bmat.needsUpdate=true};
$('bSpd').onclick=()=>{speed=speed%3+1;$('bSpd').textContent=speed+'배속'};
const pz=()=>{if(!G||G.over||!$('quiz').hidden||!$('loadbox').hidden||!$('book').hidden)return;paused=!paused;$('bPause').textContent=paused?'계속':'멈춤'};$('bPause').onclick=pz;
$('bSnd').onclick=()=>{if(snd&&musOn)musOn=false;else if(snd)snd=false;else snd=musOn=true;$('bSnd').textContent=snd?(musOn?'소리 켬':'음악 끔'):'소리 끔';tuneIn()};
addEventListener('keydown',e=>{if(e.key==='Escape'){sel=null;ui()}if(e.key==='p')pz();const k={ArrowLeft:()=>turn(-.2),ArrowRight:()=>turn(.2),ArrowUp:()=>{D.p-=.1;lim()},ArrowDown:()=>{D.p+=.1;lim()},'+':()=>zoom(.87),'=':()=>zoom(.87),'-':()=>zoom(1.15),a:()=>pan(60,0),d:()=>pan(-60,0),w:()=>pan(0,60),s:()=>pan(0,-60)}[e.key];if(k&&G){e.preventDefault();k()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.on&&!paused)pz()});
function choices(id,key,list){const el=$(id);list.forEach(([v,l])=>{const b=document.createElement('button');b.textContent=l;b.setAttribute('aria-pressed',opt[key]===v);b.onclick=()=>{opt[key]=v;store.set('opt',opt);[...el.querySelectorAll('button')].forEach(x=>x.setAttribute('aria-pressed',x===b))};el.append(b)})}
choices('oD','d',Object.keys(DIF).map(k=>[k,k]));if(QUIZ.length){if(opt.q!=='끔')opt.q='1';choices('oQ','q',[['1','켜기'],['끔','끄기']])}else $('oQ').hidden=true;

const best=()=>{const b=store.get('best');$('best').textContent=b?`최고 기록 웨이브 ${b}.`:''};best();
const audio=()=>{try{ac??=new AudioContext();ac.resume()}catch{}};addEventListener('pointerdown',audio);
function start(){audio();G=fresh();setTimeout(()=>song('battle'),0);sel=null;paused=false;$('bPause').textContent='멈춤';$('title').hidden=true;$('end').hidden=true;view('front');keep();ui();chime();say('동그란 자리를 누르고 유닛을 골라 보세요')}
$('bStart').onclick=start;$('eR').onclick=()=>{song('');G=null;keep();$('end').hidden=true;$('title').hidden=false;$('bar').textContent='';best();hud0()};
$('eC').onclick=()=>{G.over=false;G.endless=true;paused=false;$('end').hidden=true;keep();ui()};
const hud0=()=>{$('hL').textContent=$('hG').textContent=$('hW').textContent='-'};hud0();
function boot(d){if(d&&d.tw){Object.assign(opt,d.opt);G=fresh();Object.assign(G,{gold:d.gold,life:d.life,wave:d.wave,endless:d.endless,right:d.right,tried:d.tried,kills:d.kills,cd:d.cd,tw:d.tw.filter(t=>t[1]<SLOTS.length).map(([k,s,lv,paid])=>({k,s,lv,paid,cd:0,kick:0}))});$('title').hidden=true;paused=false;view('front');keep();ui();musKind='';addEventListener('pointerdown',()=>{if(!musKind)song(G?.on&&G.wave%5===0?'boss':'battle')},{once:true})}}
new ResizeObserver(fit).observe($('wrap'));fit();view('front');Object.assign(C,D);requestAnimationFrame(loop);
// ---- 몬스터 도감 ----
let bp=false;function book(){bp=paused;paused=true;const L=G?G.wave+1:0,first=k=>{for(let w=1;w<=15;w++)if(waveList(w).some(q=>q[1]===k))return w};$('bkl').innerHTML=Object.keys(FOE).filter(k=>k!=='mini').map(k=>`<div class="bk"><canvas data-k="${k}" width="120" height="120"></canvas><div><b>${FOE[k].n}</b>${foeTag(k)}<br>${FOE[k].x} <span>${first(k)}웨이브부터</span></div></div>`).join('');$('book').hidden=false;portraits()}
function portraits(){const r=new THREE.WebGLRenderTarget(120,120),sc=new THREE.Scene(),cm=new THREE.PerspectiveCamera(30,1,.1,60),bf=new Uint8Array(120*120*4);sc.add(new THREE.HemisphereLight('#fff','#99a',.9));const l=new THREE.DirectionalLight('#fff',.6);l.position.set(3,6,8);sc.add(l);const cc=ren.getClearColor(new THREE.Color()).clone(),ca=ren.getClearAlpha();ren.setClearColor('#dfe9ef',1);
 document.querySelectorAll('#bkl canvas').forEach(c=>{const g=FOEM[c.dataset.k];g.computeBoundingBox();const b=g.boundingBox,h=b.max.y-b.min.y,w=b.max.x-b.min.x,m=new THREE.Mesh(g,mat);m.rotation.y=.45;sc.add(m);const D=Math.max(h,w)*2.15+1,my=(b.max.y+b.min.y)/2;cm.position.set(0,my+D*.18,D);cm.lookAt(0,my,0);ren.setRenderTarget(r);ren.clear();ren.render(sc,cm);ren.readRenderTargetPixels(r,0,0,120,120,bf);const x=c.getContext('2d'),d=x.createImageData(120,120);for(let y=0;y<120;y++)d.data.set(bf.subarray((119-y)*480,(120-y)*480),y*480);x.putImageData(d,0,0);sc.remove(m)});ren.setRenderTarget(null);ren.setClearColor(cc,ca);r.dispose()}
$('bkx').onclick=()=>{$('book').hidden=true;paused=G?bp:paused};$('bBook').onclick=book;
// ---- 관리자 모드: 주소 끝에 #admin 을 붙이면 켜진다 ----
const isAdmin=()=>location.hash==='#admin';
const saves=()=>store.get('saves')||[];
function adminUI(){$('adm').hidden=!isAdmin();$('admT').hidden=!isAdmin()}
function doSave(){if(!G||G.over){say('진행 중인 게임이 없습니다');return}if(!G.on)keep();if(!saved){say('저장하지 못했습니다');return}
 const L=[{t:Date.now(),...saved},...saves()].slice(0,8);store.set('saves',L);if((saves()[0]||{}).t!==L[0].t){say('이 브라우저에서는 저장할 수 없습니다');return}
 say(G.on?`저장했습니다 (웨이브 ${saved.wave+1} 시작 전 상태)`:`저장했습니다 (웨이브 ${saved.wave+1} 시작 전)`);tune([784,1047],.08)}
let lp=false;function openLoad(){if($('loadbox').hidden){lp=paused;paused=true}const el=$('svl');el.textContent='';const L=saves();if(!L.length)el.textContent='저장한 게임이 없습니다.';
 L.forEach((d,i)=>{const r=document.createElement('div'),a=document.createElement('button'),x=document.createElement('button'),w=new Date(d.t);r.className='sv';a.textContent=`웨이브 ${d.wave+1} 시작 전, 생명 ${d.life}, 자금 ${Math.floor(d.gold)}, 유닛 ${d.tw.length}개 (${d.opt.d}, ${w.getMonth()+1}/${w.getDate()} ${w.getHours()}:${String(w.getMinutes()).padStart(2,'0')})`;x.textContent='삭제';
  a.onclick=()=>{$('loadbox').hidden=true;$('end').hidden=true;song('');sel=null;boot(d);$('bPause').textContent='멈춤';song('battle');say('불러왔습니다')};x.onclick=()=>{store.set('saves',saves().filter((_,k)=>k!==i));openLoad()};r.append(a,x);el.append(r)});$('loadbox').hidden=false}
$('aSave').onclick=doSave;$('aLoad').onclick=$('admT').onclick=openLoad;$('svx').onclick=()=>{$('loadbox').hidden=true;paused=G?lp:paused};
$('aGold').onclick=()=>{if(!G||G.over)return;G.gold+=1000;if(!G.on)keep();ui()};
$('aSkip').onclick=()=>{if(!G||G.over)return;sel=null;if(G.on){G.queue=[];G.foes=[];G.shots=[];if(paused)pz()}else{G.wave++;G.gold+=30+G.wave*6+55;keep();say(`웨이브 ${G.wave}을 건너뛰었습니다`)}ui()};
addEventListener('hashchange',adminUI);adminUI();
const hot=window.claude?.hot;hot?.snapshot?.(()=>saved||{});hot?.ready?hot.ready(boot):boot(hot?.data);
window.gsTest={sfx,get ac(){return ac},master,get mus(){return[musKind,mus?.src,mus?.paused,mus?.currentTime,mus?.error?.code]},song,setPick(k){pick=k;ui()},view,D,scr,SLOTS,ren,get G(){return G},step,TOW,UP,nextWave,start,opt,sel(i){sel=i;ui()},ui,pause(v){paused=v}};
}
