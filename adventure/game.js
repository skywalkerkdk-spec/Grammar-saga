// 10년 뒤에서 온 편지: 학교 탐험 어드벤처
const $=i=>document.getElementById(i),wait=ms=>new Promise(r=>setTimeout(r,ms)),shuf=a=>{a=a.slice();for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const ADMIN=location.hash==='#admin';
const store={get(){try{return JSON.parse(localStorage.getItem('gsadv'))}catch{return null}},set(v){try{localStorage.setItem('gsadv',JSON.stringify(v))}catch{}}};
let S={name:'',hair:0,short:false,got:[],gate:false,done:false,line:''},busy=true,snd=true,here='out';
const list=()=>S.short?PLACES.filter(p=>SHORT.includes(p.id)):PLACES;
const all=()=>list().every(p=>S.got.includes(p.id));
let want=null; // 화살표가 가리키는 장소
// ---- 소리 ----
let ac,mst,drone,song;
function audio(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)()}catch{return}mst=ac.createGain();mst.gain.value=snd?1:0;mst.connect(ac.destination);
 drone=ac.createGain();drone.gain.value=S.done?0:.05;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=260;f.connect(drone).connect(mst);for(const h of[55,55.6,82.1,110.7]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(f);o.start()}const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=.09;lg.gain.value=130;l.connect(lg).connect(f.frequency);l.start()}
const beep=(f,d=.2,ty='sine',v=.1,to,at=0)=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(mst);o.start(t);o.stop(t+d)};
const good=()=>[523,659,784].forEach((f,i)=>beep(f,.35,'triangle',.12,0,i*.1)),bad=()=>beep(170,.3,'square',.05,110),scare=()=>{beep(620,1.4,'sawtooth',.035,90);beep(657,1.4,'sawtooth',.035,95);beep(48,1.2,'sine',.3)};
function warmSong(){if(drone)drone.gain.linearRampToValueAtTime(0,ac.currentTime+2);if(song)return;song=new Audio('../hub/music/town-md.mp3');song.loop=true;song.volume=.3;song.muted=!snd;song.play().catch(()=>{})}
$('bS').onclick=()=>{snd=!snd;if(mst)mst.gain.value=snd?1:0;if(song)song.muted=!snd;$('bS').textContent=snd?'소리 켬':'소리 끔'};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume();if(song)document.hidden?song.pause():song.play().catch(()=>{})});
// ---- 화면 ----
const cv=$('cv'),ren=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
const cam=new T3.PerspectiveCamera(48,1,.2,600);
const out=new T3.Scene(),hemi=new T3.HemisphereLight('#c9d6ea','#5c6470',.8),sun=new T3.DirectionalLight('#dfe6f5',.45);
sun.position.set(-70,85,75);sun.target.position.set(0,0,20);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-95,right:95,top:85,bottom:-85,near:10,far:320});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.25;out.add(hemi,sun,sun.target);
const world=buildWorld(out);
const pg=new T3.BufferGeometry(),pa=new Float32Array(400*3);for(let i=0;i<pa.length;i+=3){pa[i]=(Math.random()-.5)*50;pa[i+1]=Math.random()*16;pa[i+2]=(Math.random()-.5)*50}pg.setAttribute('position',new T3.BufferAttribute(pa,3));const petals=new T3.Points(pg,new T3.PointsMaterial({color:'#ffc3d6',size:.22}));petals.frustumCulled=false;petals.visible=false;out.add(petals);
function mood(){const c=S.done?'#a9d6f5':'#5d6b7e';out.background=new T3.Color(S.done?'#6fb8ee':c);out.fog=S.done?new T3.Fog(c,120,420):new T3.Fog(c,14,105);hemi.intensity=S.done?.8:.72;sun.intensity=S.done?.65:.3;sun.color.set(S.done?'#fff1d8':'#cfdcf2');if(S.done){world.bloom();petals.visible=true}ren.shadowMap.needsUpdate=true}
// 건물 벽: [x0,z0,x1,z1,높이]
const WALL=[[-38.3,-10.3,-3,.3,7.7],[-3,-10.3,3,.7,9.6],[3,-10.3,36.2,.3,8],[14.6,13.2,26,25.8,3.6],[13.4,37.7,42.3,52.3,11.4],[-12.9,62.8,14.2,83.2,9.4],[59.1,12.8,60,25.8,3],[54,12.8,60,13.3,3],[54,25.2,60,25.8,3],[55.9,13.4,58.2,25,2],[-66,-16.2,-63.4,-15.5,2],[-57.6,-16.2,58,-15.5,2],[-57,-2.8,-54.8,1.8,1.5],[-53.8,-2.8,-51.6,1.8,1.5],[-50.6,-2.8,-48.4,1.8,1.5]];
// 카메라만 막는 지붕: [.., 윗면, 아랫면]
const ROOF=[...WALL.map(w=>[...w,0]),[-3.8,.3,3.8,3.8,3.8,2.9],[11.4,40,14,45,4,3.3],[11.4,12.3,13.8,26.2,4.2,2.7],[11.1,27.8,13.5,40.2,4.2,2.7],[26.6,12.8,29,25.7,4.2,2.7],[51,12.2,60,26.4,5,2.9]];
const DOORS=[{f:'main1',n:'본관',x:0,z:1,o:[0,9.5]},{f:'cafe',n:'급식실',x:14.4,z:18,o:[8,18]},{f:'south1',n:'남관',x:13.2,z:42.5,o:[5.5,42.5]},{f:'hall',n:'팔공관',x:-12.9,z:72,o:[-21,72]}];
// ---- 사람 ----
const HAIRS=[{t:'짧은 머리'},{t:'단발머리',long:1},{t:'묶은 머리',tail:1}];
function person(L){const g=new T3.Group(),s=L.kid?.9:1,P=(f)=>{const k=new Kit();f(k);return k.mesh(L.black?mat.clone():mat)},skin=L.skin||'#f1c9a5';
 const body=P(k=>{k.add('cyl',L.top,0,1.02,0,.27,.62,.2);k.add('sph',L.top,0,1.3,0,.28,.14,.21);k.add('cyl',L.bottom,0,.7,0,.25,.14,.19);if(L.bag)k.box(L.bag,-.21,.78,-.4,.21,1.28,-.18)});
 const head=P(k=>{k.add('sph',skin,0,1.66,0,.29,.3,.28);if(!L.black){for(const x of[-.1,.1])k.add('sph','#22262c',x,1.65,.265,.034,.048,.02);k.box('#c4705e',-.045,1.535,.265,.045,1.55,.28)}
  if(L.cap){k.add('cyl','#fff',0,1.9,0,.29,.2,.29);k.add('sph','#fff',0,2.02,0,.33,.14,.33)}else{k.add('sph',L.hair,0,1.74,-.045,.325,.29,.3);k.box(L.hair,-.24,1.78,.12,.24,1.88,.27)}
  if(L.long)k.add('sph',L.hair,0,1.5,-.13,.33,.4,.22);if(L.tail){k.add('sph',L.hair,0,1.6,-.4,.11,.28,.11);k.add('sph','#d8402b',0,1.84,-.32,.08,.08,.08)}if(L.glass)for(const x of[-.11,.11])k.add('tor','#22303b',x,1.65,.29,.075,.075,.1)});
 const limb=(x,y,c,e,h,w)=>{const p=new T3.Group();p.position.set(x,y,0);p.add(P(k=>{k.add('cyl',c,0,-h/2,0,w,h,w);k.add('sph',e,0,-h,w*.4,w*1.15,w*.9,w*1.5)}));g.add(p);return p};
 const legs=[limb(-.12,.66,L.bottom,L.black?L.top:'#f2f4f6',.58,.085),limb(.12,.66,L.bottom,L.black?L.top:'#f2f4f6',.58,.085)],arms=[limb(-.33,1.28,L.top,skin,.5,.07),limb(.33,1.28,L.top,skin,.5,.07)];
 g.add(body,head);g.scale.setScalar(s);
 const sh=new T3.Mesh(new T3.CircleGeometry(.4,16),new T3.MeshBasicMaterial({color:'#05070b',transparent:true,opacity:.35,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.04;g.add(sh);
 g.userData={head,walk(t,a){legs[0].rotation.x=Math.sin(t)*a;legs[1].rotation.x=-Math.sin(t)*a;arms[0].rotation.x=-Math.sin(t)*a;arms[1].rotation.x=Math.sin(t)*a;body.position.y=head.position.y=Math.abs(Math.cos(t))*a*.05}};return g}
const lookMe=()=>({hair:'#2a211c',top:'#35507e',bottom:'#2b3440',bag:'#d08a35',kid:1,...HAIRS[S.hair]});
const SHADOW={hair:'#07080b',top:'#07080b',bottom:'#07080b',skin:'#07080b',black:1};
let me=person(lookMe()),ghost=null;
const beacon=()=>{const k=new Kit();k.add('cone','#ffd23e',0,0,0,.24,.5,.24,Math.PI);return k.mesh(new T3.MeshBasicMaterial({vertexColors:true}))};
const arrow=(()=>{const k=new Kit();k.tri('#ffd23e',[-.45,0,-.3],[0,0,.75],[0,0,0]);k.tri('#ffd23e',[.45,0,-.3],[0,0,.75],[0,0,0]);const m=k.mesh(new T3.MeshBasicMaterial({vertexColors:true,side:T3.DoubleSide,transparent:true}));m.renderOrder=9;return m})();
// ---- 장면(바깥, 층별 실내) ----
const SC={out:{scene:out,walls:WALL,npc:[],spots:[],name:'학교 바깥'}};
const CW=8,DP=7.5,CO=4.5;
function furnish(k,W,ty,x,w){const c=x+w/2,add=(x0,z0,x1,z1)=>W.push([x0,z0,x1,z1,1]);
 const board=(q,col='#2e6b4f')=>{k.box('#8a6a4a',q-2,1,-DP+.1,q+2,2.35,-DP+.16);k.box(col,q-1.9,1.08,-DP+.1,q+1.9,2.27,-DP+.2)},
 desk=(a,z,l=1.3,d=.7,col='#c79a63')=>{k.box(col,a-l/2,.68,z-d/2,a+l/2,.76,z+d/2);for(const i of[-1,1])k.box('#6a7680',a+i*(l/2-.06)-.03,0,z-d/2+.05,a+i*(l/2-.06)+.03,.68,z+d/2-.05);add(a-l/2,z-d/2,a+l/2,z+d/2)},
 chair=(a,z,col='#4f7fae')=>{k.box(col,a-.2,.4,z-.2,a+.2,.46,z+.2);k.box(col,a-.2,.46,z+.16,a+.2,.86,z+.2)},
 shelf=(a,z,l,books=1)=>{k.box('#8a6340',a-l/2,0,z-.22,a+l/2,2,z+.22);for(let r=0;r<3;r++)for(let i=0;i<l*5-1&&books;i++)k.box(['#b5493a','#3f6fa0','#d1a13b','#4c8a62','#7a5a86','#e3dccb'][(i*7+r*3)%6],a-l/2+.1+i*.2,.15+r*.62,z+.1,a-l/2+.27+i*.2,.55+r*.62+(i%3)*.05,z+.26);add(a-l/2,z-.25,a+l/2,z+.25)};
 if(ty==='class'){board(c);for(let r=0;r<3;r++)for(const i of[-2.6,-1.1,1.1,2.6]){desk(c+i,-5+r*1.4,1,.5);chair(c+i,-4.55+r*1.4)}}
 else if(ty==='library'){for(let i=0;i<4;i++)shelf(x+1.9+i*4,-DP+.4,3.4);for(let i=0;i<3;i++)shelf(x+2.2+i*2.1,-4.3,1.7);desk(x+11.5,-3.6,2.6,1.2);chair(x+11,-2.6);chair(x+12.1,-2.6)}
 else if(ty==='office'){board(c,'#f3f6f8');for(const i of[-2.3,2.3])for(const z of[-5.6,-3.4]){desk(c+i,z,2,.9,'#d9dee2');k.box('#22303b',c+i-.4,.8,z-.1,c+i+.4,1.3,z-.02);chair(c+i,z+.7,'#39434d')}}
 else if(ty==='boss'){desk(c,-5.6,2.8,1.1,'#6b4128');shelf(x+1.3,-DP+.4,2);k.box('#7a3d33',c-1.6,.0,-3.3,c+1.6,.5,-2.5);add(c-1.6,-3.3,c+1.6,-2.5)}
 else if(ty==='meet'){desk(c,-4.4,4.6,1.7,'#a97b4d');for(let i=-2;i<3;i++)chair(c+i,-3.2);board(c,'#f3f6f8')}
 else if(ty==='group'){for(const i of[-2,2])for(const z of[-5.4,-3]){desk(c+i,z,1.7,1,'#e0c48e');chair(c+i-.4,z+.8,'#d98a3a');chair(c+i+.4,z+.8,'#4c8a62')}board(c,'#f3f6f8')}
 else if(ty==='health'){for(const i of[-2.7,2.7]){k.box('#e7edf1',c+i-.7,.2,-6.9,c+i+.7,.65,-4.6);k.box('#8fc4c9',c+i-.7,.65,-6,c+i+.7,.7,-4.6);k.box('#fff',c+i-.5,.65,-6.8,c+i+.5,.82,-6.3);add(c+i-.7,-6.9,c+i+.7,-4.6)}k.box('#fff',c-.7,0,-DP+.1,c+.7,1.9,-DP+.6);k.box('#d8402b',c-.1,1.1,-DP+.6,c+.1,1.7,-DP+.64);k.box('#d8402b',c-.3,1.3,-DP+.6,c+.3,1.5,-DP+.64);add(c-.7,-DP,c+.7,-DP+.6)}
 else if(ty==='science'){board(c);for(const i of[-2.2,2.2])for(const z of[-5.3,-2.9]){desk(c+i,z,2.3,1,'#39434d');k.add('cone',['#7fc93f','#4aa3e0','#e0574a','#e8b93a'][(i>0?1:0)+(z>-4?2:0)],c+i+.4,.95,z,.16,.38,.16);k.add('cyl','#dff1f7',c+i+.4,1.2,z,.05,.2,.05)}}
 else if(ty==='art'){for(const i of[-2.5,0,2.5]){k.box('#8a6340',c+i-.05,0,-5,c+i+.05,1.9,-4.9);k.box('#fbf8ee',c+i-.6,.8,-4.9,c+i+.6,1.8,-4.82);k.add('sph',['#d8402b','#e8b93a','#3f6fa0'][(i+2.5)/2.5],c+i,1.3,-4.8,.28,.28,.03);add(c+i-.6,-5.1,c+i+.6,-4.8)}shelf(x+1.6,-DP+.4,2.4)}
 else if(ty==='music'){k.box('#14161b',c-2.9,.5,-6.6,c-1,1.05,-4.8);k.box('#fff',c-2.8,.86,-4.85,c-1.1,.92,-4.55);for(const i of[-2.7,-1.2])k.box('#14161b',c+i-.06,0,-5.8,c+i+.06,.5,-5.7);add(c-2.9,-6.6,c-1,-4.5);for(const i of[.4,1.6,2.8]){chair(c+i,-3.6,'#7a3d33');k.box('#39434d',c+i-.25,1,-4.4,c+i+.25,1.35,-4.36);k.box('#39434d',c+i-.02,0,-4.4,c+i+.02,1,-4.36)}board(c+1)}
 else if(ty==='we'){k.box('#e9a07c',c-2.8,0,-6.4,c-.2,.45,-5.5);k.box('#e9a07c',c-2.8,.45,-6.6,c-.2,1,-6.2);add(c-2.8,-6.6,c-.2,-5.5);desk(c-1.5,-4.4,1.4,.7,'#f0dcb4');for(const i of[.9,3.2]){k.add('cyl','#c9764e',c+i,.25,-6.6,.25,.5,.25);k.add('ico1','#4c8a62',c+i,1,-6.6,.5,.65,.5)}k.add('disc','#f3dfc0',c-1.2,.03,-4.4,2.3,1.9,1,-Math.PI/2)}
 else if(ty==='history'){for(const i of[2,5,11,14]){k.box('#5a3f2a',x+i-1,0,-6.9,x+i+1,.8,-6);k.box('#a7c6d2',x+i-.95,.8,-6.85,x+i+.95,1.25,-6.05);k.box('#e8c25a',x+i-.15,.8,-6.5,x+i+.15,1.15,-6.3);add(x+i-1,-6.9,x+i+1,-6)}for(let i=0;i<7;i++){k.box('#3a2a1c',x+1.2+i*2.2,1.55,-DP+.1,x+2.4+i*2.2,2.4,-DP+.18);k.box('#cbbd9b',x+1.3+i*2.2,1.63,-DP+.1,x+2.3+i*2.2,2.32,-DP+.2)}k.box('#7a2a2a',x+1,.02,-4,x+w-1,.04,-2.4)}
 else if(ty==='cafe'){k.box('#c3ccd2',x+4,0,-6.6,x+w-4,.95,-5.7);add(x+4,-6.6,x+w-4,-5.7);for(let i=0;i<6;i++)k.box(['#fff','#d8402b','#4c8a62','#e8b93a','#c79a63','#fff'][i],x+5+i*2.4,.95,-6.4,x+6.6+i*2.4,1.05,-5.9);for(let i=0;i<4;i++)for(const z of[-3.2,-1.2]){const a=x+3.4+i*5.7;desk(a,z,3.8,.8,'#f0e6cf');for(const j of[-1.2,0,1.2])chair(a+j,z+.62,'#2f86a0')}}
 else if(ty==='hall'){k.box('#8a5b36',x+3,0,-DP+.1,x+w-3,.7,-5.3);k.box('#a82c22',x+3,.7,-DP+.1,x+w-3,3.3,-DP+.25);add(x+3,-DP,x+w-3,-5.3);for(const[a,s]of[[x+1,1],[x+w-1,-1]]){k.add('cyl','#4b5963',a,1.7,-2,.1,3.4,.1);k.box('#fff',a+s*.3-.05,2.5,-2.9,a+s*.3+.05,3.6,-1.1);k.add('tor','#f07a1e',a+s*.75,2.7,-2,.4,.4,.8,Math.PI/2);add(a-.2,-2.2,a+.2,-1.8)}k.box('#fff',c-.05,.02,-5.2,c+.05,.04,CO);k.add('sph','#e8762c',c+2.4,.24,-1.6,.24,.24,.24);k.add('sph','#e8762c',c-3.4,.24,.8,.24,.24,.24)}
 else if(ty==='stair'){for(let i=0;i<9;i++)k.box(i%2?'#aeb7be':'#bcc5cb',x+1.2,0,-2.4-i*.5,x+3.8,.25+i*.25,-1.9-i*.5);k.box('#6a7680',x+3.8,0,-6.5,x+3.9,2.6,-1.9);add(x+1.1,-7,x+4,-1.9)}}
function indoor(id){if(SC[id])return SC[id];const F=FLOORS[id],scene=new T3.Scene(),k=new Kit(),W=[],npc=[],spots=[],cen={};let x=0;const tot=F.rooms.reduce((a,r)=>a+r[1]*CW,0);
 k.box('#0c1118',-60,-.6,-40,tot+60,-.3,40);k.box('#b9b2a2',0,-.3,0,tot,0,CO);k.box('#a59d8c',0,0,CO-.25,tot,.02,CO);for(let i=0;i<tot;i+=2)k.box('#aca593',i,0,0,i+.04,.015,CO);
 const wallc='#e6e0cf',signs=[];
 for(const[n,u,ty]of F.rooms){const w=u*CW,c=x+w/2,open=ty==='stair'||ty==='cafe'||ty==='hall';
  k.box(ty==='hall'?'#c89558':ty==='library'||ty==='history'||ty==='boss'?'#9a7552':'#c4b594',x,-.3,-DP,x+w,0,0);
  k.box(wallc,x,0,-DP-.2,x+w,3,-DP);for(let i=0;i<w/2-1;i++)if(ty!=='history'&&ty!=='library'&&ty!=='hall'){k.box('#fff',x+1.1+i*2,1.05,-DP,x+2.9+i*2,2.45,-DP+.05);k.box(ty==='empty'?'#55626c':'#8fa9bd',x+1.2+i*2,1.15,-DP,x+2.8+i*2,2.35,-DP+.08)}
  k.box(wallc,x-.1,0,-DP,x+.1,2.2,0);W.push([x-.1,-DP,x+.1,0,2]);
  if(!open){for(const[a,b]of[[x,c-1.3],[c+1.3,x+w]]){k.box(wallc,a,0,-.1,b,.95,.1);k.box('#7f8d98',a,.95,-.12,b,1.02,.12);W.push([a,-.1,b,.1,1])}for(const a of[c-1.3,c+1.3])k.box('#8a6340',a-.08,0,-.12,a+.08,2.5,.12);k.box('#8a6340',c-1.38,2.4,-.12,c+1.38,2.5,.12)}
  if(ty==='empty'||id==='main2'&&ty==='history'){k.box(ty==='empty'?'#8a6340':'#4a2c1c',c-1.25,0,-.06,c+1.25,2.4,.06);const wl=[c-1.3,-.15,c+1.3,.15,2];W.push(wl);if(ty==='history')cen.lock=wl}
  if(ty!=='empty')furnish(k,W,ty,x,w);
  if(ty!=='cafe'&&ty!=='hall'){const s=sign(2.9,.62,(g,a,b)=>{g.fillStyle=ty==='history'?'#5a1616':'#1f3d5a';g.beginPath();g.roundRect(0,0,a,b,10);g.fill();g.fillStyle='#fff';g.font=`700 ${b*.6}px 'Noto Sans KR',sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,a/2,b*.54)},96);s.position.set(c,2.9,.15);s.rotation.x=-.35;scene.add(s)}
  if(ty==='stair'){const st=[x+2.5,-1.2];spots.push({x:st[0],z:st[1],t:'계단 이용',stair:1});if(F.n===1){k.box('#2f6d70',c+1,0,CO-.05,c+3.6,.05,CO+.5);k.box('#d8402b',c+1,.02,CO-.9,c+3.6,.05,CO-.05);spots.push({x:c+2.3,z:CO-.5,t:'밖으로 나가기',exit:1})}}
  if(ty==='cafe'||ty==='hall'){k.box('#d8402b',c-1.5,.02,CO-.9,c+1.5,.05,CO-.05);spots.push({x:c,z:CO-.5,t:'밖으로 나가기',exit:1})}
  if(ty==='history')spots.push({x:c,z:1,t:'역사자료실 문',fin:1});
  cen[n]=[c,ty==='class'?-1:ty==='stair'?-1.2:-1.7,x,w];x+=w}
 k.box(wallc,tot-.1,0,-DP,tot+.1,2.2,0);W.push([tot-.1,-DP,tot+.1,0,2]);
 const m=k.mesh();m.receiveShadow=true;scene.add(m);scene.background=new T3.Color('#0c1118');scene.fog=new T3.Fog('#0c1118',22,48);
 const h=new T3.HemisphereLight('#dfe8f6','#77716a',S.done?1:.78),d=new T3.DirectionalLight('#ffe9c8',S.done?.45:.28);d.position.set(-6,14,10);scene.add(h,d);
 return SC[id]={scene,walls:W,npc,spots,cen,tot,name:F.name,F,light:[h,d]}}
function populate(){for(const q of[...PLACES,...FOLK]){const sc=q.floor==='out'?SC.out:indoor(q.floor);let x,z;if(q.pos)[x,z]=q.pos;else{const c=sc.cen[q.room];x=c[0]+(q.room==='도서실'?-1.5:q.room==='현관'?-.9:q.game?1.2:2.2);z=q.room==='급식실'?-4.7:q.room==='팔공관'?-3.6:q.room==='도서실'?-1.6:c[1];if(!q.game&&q.room!=='현관')z=-.9;if(q.room==='교무실'||q.room==='보건실'||q.room==='WE클래스'||q.room==='과학실'){x=c[0];z=-3.9}}
  const g=person(q.look);g.position.set(x,0,z);g.rotation.y=q.floor==='out'?-Math.PI/2:0;sc.scene.add(g);const b=beacon();b.position.set(x,2.5,z);sc.scene.add(b);sc.npc.push({q,g,b,x,z})}}
// ---- 이동 ----
const P={x:-60.5,z:-25,a:0,v:0,t:0},K={},J={x:0,y:0,id:null},V={a:Math.PI,p:.36,d:7.5,drag:null,hold:0};
const hit=(x,z,W)=>{for(const w of W)if(x>w[0]-.36&&x<w[2]+.36&&z>w[1]-.36&&z<w[3]+.36)return w;return null};
const inside=(x,z)=>here==='out'?(z<-15.8?x>-63&&x<-58&&z>-30:x>-65&&x<61&&z<92):(x>.3&&x<SC[here].tot-.3&&z>-DP+.3&&z<CO-.3);
const free=(x,z)=>inside(x,z)&&!hit(x,z,SC[here].walls)&&!SC[here].npc.some(n=>Math.hypot(n.x-x,n.z-z)<.6);
function stepTo(dx,dz){if(free(P.x+dx,P.z+dz)||!free(P.x,P.z)&&inside(P.x+dx,P.z+dz)){P.x+=dx;P.z+=dz}else if(free(P.x+dx,P.z))P.x+=dx;else if(free(P.x,P.z+dz))P.z+=dz}
async function go(id,x,z,a=0){busy=true;$('dark').style.opacity=1;await wait(360);SC[here].scene.remove(me,arrow);if(ghost){ghost.scene.remove(ghost.g);ghost=null}here=id;const s=id==='out'?SC.out:indoor(id);s.scene.add(me,arrow);P.x=x;P.z=z;P.a=a;V.a=id==='out'?a+Math.PI:0;V.p=id==='out'?.36:.8;V.off=0;camSnap=true;hud();haunt();$('dark').style.opacity=0;busy=false}
const enter=d=>{beep(180,.25,'triangle',.12,90);const s=indoor(d.f),e=s.spots.find(q=>q.exit);return go(d.f,e.x,e.z-1.1,Math.PI)};
const leave=()=>{const b=SC[here].F.b,d=DOORS.find(q=>FLOORS[q.f].b===b);beep(180,.25,'triangle',.12,90);return go('out',...d.o,Math.atan2(d.o[0]-d.x,d.o[1]-d.z))};
const climb=id=>{const e=indoor(id).spots.find(q=>q.stair);[0,1,2].forEach(i=>beep(140+i*20,.1,'triangle',.14,0,i*.16));return go(id,e.x,e.z+1.2,0)};
// 검은 그림자: 멀리 서 있다가 다가가면 사라진다
const seen=new Set();
function haunt(){const n=S.got.length;if(S.done||!S.gate||seen.has(n)||!(n===0||n%2))return;const d=here==='out'?[24,20,28,16]:[11,8],W=SC[here].walls;for(const r of d)for(const o of here==='out'?[0,.5,-.5,.9,-.9]:[Math.PI/2,-Math.PI/2]){const x=P.x+Math.sin((here==='out'?P.a:0)+o)*r,z=here==='out'?P.z+Math.cos(P.a+o)*r:1.6;if(!inside(x,z)||hit(x,z,W))continue;const g=person(SHADOW);g.position.set(x,0,z);SC[here].scene.add(g);ghost={g,x,z,t:0,scene:SC[here].scene};seen.add(n);return}}
function ghostTick(dt){if(!ghost)return;const G=ghost,D=Math.hypot(G.x-P.x,G.z-P.z);G.g.rotation.y=Math.atan2(P.x-G.x,P.z-G.z);if(!G.go&&(D<(here==='out'?11:5)||(G.t+=dt)>14)){G.go=1;scare()}if(G.go){G.g.scale.y*=1-dt*2;G.g.position.y+=dt*1.5;G.g.scale.x=G.g.scale.z*=1-dt*4;if(G.g.scale.x<.05){G.scene.remove(G.g);ghost=null}}}
// ---- 목표와 안내 ----
const target=()=>{if(!S.gate)return{name:'교문 앞의 종이',floor:'out',xy:[-60.5,-19]};if(S.done)return null;if(all())return{name:'역사자료실',at:'본관 2층',floor:'main2',xy:[SC.main2.cen['역사자료실'][0],1]};const L=list().filter(p=>!S.got.includes(p.id)),q=L.find(p=>p.id===want)||L[0];const n=SC[q.floor].npc.find(n=>n.q===q);return{name:q.name,at:q.at,floor:q.floor,xy:[n.x,n.z]}};
function way(t){if(t.floor===here)return t.xy;const b=here!=='out'&&FLOORS[here].b,tb=t.floor!=='out'&&FLOORS[t.floor].b;if(!b){const d=DOORS.find(q=>FLOORS[q.f].b===tb);return[d.x,d.z]}const s=SC[here].spots;const e=s.find(q=>b===tb?q.stair:q.exit)||s.find(q=>q.stair);return[e.x,e.z]}
function hud(){const t=target();$('lN').textContent=SC[here].name;$('lT').textContent=t?'목표: '+t.name+(t.at&&t.at!==t.name?' ('+t.at+')':''):'자유롭게 둘러보세요';$('bJ').textContent=`쪽지 ${S.got.length}/${list().length}`;$('map').style.display=here==='out'?'':'none';for(const id in SC)for(const n of SC[id].npc){const q=n.q;n.b.visible=!!q.game&&S.gate&&!S.done&&list().includes(q)&&!S.got.includes(q.id)}}
const say1=(m,ms=2600)=>{$('tip').textContent=m;$('tip').style.opacity=1;clearTimeout(say1.t);say1.t=setTimeout(()=>$('tip').style.opacity=0,ms)};
function minimap(){const g=$('map').getContext('2d'),X=x=>(x+68)*2.25,Z=z=>(z+32)*2.3+6;g.clearRect(0,0,300,300);g.fillStyle='#6d5c45';g.beginPath();g.ellipse(X(-24),Z(36),64,50,0,0,7);g.fill();g.fillStyle='#93a3b3';for(const w of WALL.slice(0,6))g.fillRect(X(w[0]),Z(w[1]),(w[2]-w[0])*2.25,(w[3]-w[1])*2.3);g.fillStyle='#93a3b3';g.fillRect(X(53),Z(13),16,28);g.fillStyle='#fff';g.font='700 19px "Noto Sans KR"';g.textAlign='center';for(const[n,x,z]of[['본관',-2,-2],['급식실',21,22.5],['남관',28,48],['팔공관',1,76],['교문',-49,-21]])g.fillText(n,X(x),Z(z));
 const t=target();if(t){const[x,z]=here==='out'?way(t):[0,0];g.fillStyle='#ffd23e';g.beginPath();g.arc(X(x),Z(z),9,0,7);g.fill()}g.save();g.translate(X(P.x),Z(P.z));g.rotate(-P.a+Math.PI);g.fillStyle='#ff5a48';g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(-9,10);g.fill();g.restore()}
const LB=[...DOORS.map(d=>[d.n+' 입구',d.x,4,d.z]),['분리수거장',52,4,19]].map(([n,x,y,z])=>{const e=document.createElement('div');e.className='lb';e.textContent=n;$('lbs').append(e);return{e,p:new T3.Vector3(x,y,z)}});
function labels(){for(const l of LB){const D=Math.hypot(l.p.x-P.x,l.p.z-P.z),v=l.p.clone().project(cam),on=here==='out'&&!$('play').hidden&&!busy&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1&&D<60&&D>3;l.e.style.display=on?'':'none';if(on)l.e.style.transform=`translate(${(v.x+1)/2*innerWidth}px,${(1-v.y)/2*innerHeight}px) translate(-50%,-50%)`}}
// ---- 대화 ----
let nextFn=null;
$('dlg').onclick=e=>{if(!$('cho').children.length&&nextFn)nextFn()};
async function talk(who,lines,ch){busy=true;$('act').hidden=true;$('dlg').hidden=false;$('dW').textContent=who;let r;for(let i=0;i<lines.length;i++){const s=lines[i],last=i===lines.length-1&&ch;$('cho').textContent='';$('dN').hidden=!!last;let skip=false,n=0;nextFn=()=>{skip=true};while(n<s.length&&!skip){n+=1;$('dT').textContent=s.slice(0,n);if(n%3===1)beep(who==='???'?85:300+(who.length*37)%160,.05,'triangle',.03);await wait(26)}$('dT').textContent=s;
  if(last)r=await new Promise(ok=>ch.forEach((c,j)=>{const b=document.createElement('button');b.textContent=c;b.onclick=e=>{e.stopPropagation();$('cho').textContent='';ok(j)};$('cho').append(b)}));else await new Promise(ok=>nextFn=ok)}
 nextFn=null;$('dlg').hidden=true;busy=false;return r}
const paper=(t,btn='주머니에 넣는다')=>new Promise(ok=>{busy=true;$('mis').hidden=false;$('mh').textContent='찢어진 쪽지';$('mm').textContent='';$('mb').innerHTML='<div class="note s"></div><button class="big"></button>';$('mb').firstChild.textContent=t;const b=$('mb').lastChild;b.textContent=btn;b.onclick=()=>{$('mis').hidden=true;busy=false;ok()};scare()});
// ---- 미션 ----
const M={title(t,html){$('mh').textContent=t;$('mb').innerHTML=html;$('mm').textContent=''},msg(t){$('mm').textContent=t}};
const opts=(o,cls='')=>{const d=document.createElement('div');d.className='op '+cls;const bs=o.map(t=>{const b=document.createElement('button');b.textContent=t;d.append(b);return b});$('mb').append(d);return bs};
const click=bs=>new Promise(ok=>bs.forEach((b,i)=>b.onclick=()=>ok(i)));
async function ask(title,q,o,a,why){for(;;){M.title(title,'<p style="font-size:20px;margin:6px 0"></p>');$('mb').firstChild.textContent=q;const ord=shuf(o.map((_,i)=>i)),bs=opts(ord.map(i=>o[i]));for(;;){const i=await click(bs);if(ord[i]===a){bs[i].className='ok';good();M.msg('맞았습니다! '+(why||''));bs.forEach(b=>b.disabled=true);await wait(why?2300:1100);return}bs[i].className='no';bs[i].disabled=true;bad();M.msg('다시 골라 보세요.')}}}
const GAMES={
async where(){const fs=['본관 1층','본관 2층','남관 1층','남관 2층','남관 3층'];let i=0;for(const[n,a]of shuf(WHERE).slice(0,4))await ask(`길 찾기 시험 ${++i}/4`,`${n}은(는) 어디에 있을까요?`.replace(/(.)은\(는\)/,(m,c)=>c+((c.charCodeAt(0)-44032)%28?'은':'는')),fs,fs.indexOf(a))},
async books(){for(let r=1;r<=2;r++){const pool=shuf([13,104,181,219,325,372,410,472,510,598,609,691,710,745,811,813,843,911,981]).slice(0,r===1?5:6),ord=pool.slice().sort((a,b)=>a-b);M.title(`책 정리 ${r}/2`,'<p style="margin:6px 0">번호가 작은 책부터 차례로 누르세요.</p>');const bs=opts(pool.map(n=>'📕 '+String(n).padStart(3,'0')),'c');let k=0;while(k<ord.length){const i=await click(bs);if(bs[i].disabled)continue;if(pool[i]===ord[k]){k++;bs[i].className='ok';bs[i].disabled=true;beep(400+k*70,.15,'triangle',.12)}else{bad();M.msg('순서가 달라요. 남은 책 중 가장 작은 번호는?')}}good();M.msg('잘 정리했습니다!');await wait(900)}},
async aid(){let i=0;for(const[q,o,a,w]of shuf(AID))await ask(`응급 상황 ${++i}/3`,q,o,a,w)},
async heart(){let i=0;for(const[q,o,a]of shuf(HEART))await ask(`마음 듣기 ${++i}/3`,'친구가 말합니다. '+q,o,a)},
async tray(){for(let r=1;r<=2;){const f=shuf(FOOD),n=r+3,on=f.slice(0,n),sh=shuf(f.slice(0,n+3));M.title(`식판 기억하기 ${r}/2`,'<p style="margin:6px 0">식판에 담긴 음식을 잘 봐 두세요.</p><div class="note"></div>');$('mb').lastChild.textContent=on.join('   ');for(let s=5;s;s--){M.msg(s+'초 뒤에 뚜껑이 닫힙니다.');await wait(1000)}M.title(`식판 기억하기 ${r}/2`,'<p style="margin:6px 0">식판에 있던 음식 '+n+'가지를 모두 고르세요.</p>');const bs=opts(sh,'c');let c=0,miss=0;while(c<n&&miss<2){const i=await click(bs);if(bs[i].disabled)continue;bs[i].disabled=true;if(on.includes(sh[i])){c++;bs[i].className='ok';beep(520+c*50,.15,'triangle',.12)}else{miss++;bs[i].className='no';bad();M.msg(miss<2?'그건 없었어요. 한 번만 더 기회가 있습니다.':'')}}if(c===n){good();r++;M.msg('모두 기억해 냈습니다!')}else M.msg('괜찮아요. 새 식판으로 다시 해 봅시다.');await wait(1300)}},
async flask(){const C=['#d8402b','#e8b93a','#3f8ad0','#3fa565'],N=['빨강','노랑','파랑','초록'],T=[392,494,587,740];M.title('빛나는 플라스크','<p style="margin:6px 0">빛나는 순서를 기억했다가 똑같이 누르세요.</p>');const bs=opts(N,'c');bs.forEach((b,i)=>{b.style.cssText=`background:${C[i]};min-height:92px;opacity:.45;transition:opacity .1s;font-weight:700;color:#fff`});const lit=async(i,ms)=>{bs[i].style.opacity=1;beep(T[i],ms/1000,'triangle',.14);await wait(ms);bs[i].style.opacity=.45;await wait(130)};let seq=[0,0].map(()=>Math.random()*4|0);for(let r=1;r<=4;){M.msg(`${r}/4단계: 잘 보세요`);bs.forEach(b=>b.onclick=null);await wait(700);seq.push(Math.random()*4|0);if(r===1)seq=seq.slice(0,3);for(const i of seq)await lit(i,430);M.msg(`${r}/4단계: 순서대로 누르세요`);let ok=true;for(const w of seq){const i=await click(bs);await lit(i,190);if(i!==w){ok=false;break}}if(ok){good();r++;M.msg('성공!')}else{bad();seq.pop();M.msg('순서가 달라요. 다시 보여 줄게요.')}await wait(700)}},
async sort(){let i=0;const L=shuf(TRASH).slice(0,6);for(const[t,b]of L){i++;M.title(`분리수거 ${i}/6`,'<div class="note" style="text-align:center"></div>');$('mb').firstChild.textContent=t;const bs=opts(BINS,'c');for(;;){const k=await click(bs);if(BINS[k]===b){bs[k].className='ok';beep(600+i*50,.2,'triangle',.12);await wait(450);break}bs[k].className='no';bs[k].disabled=true;bad();M.msg('이 통이 아니에요.')}}good()},
async shoot(){M.title('자유투','<p style="margin:6px 0">공이 노란 칸에 왔을 때 슛을 누르세요. 세 골을 넣으면 됩니다.</p><div style="position:relative;height:56px;background:#0d131b;border-radius:10px;overflow:hidden"><div id="gz" style="position:absolute;top:0;bottom:0;background:#e8b93a"></div><div id="gb" style="position:absolute;top:8px;font-size:32px;line-height:40px;width:40px;margin-left:-20px;text-align:center">🏀</div></div>');const[b]=opts(['슛!']);b.style.cssText='min-height:70px;background:#d8402b;font-size:24px;font-weight:700';let n=0,p=0,run=true,z=.4,w=.24,sp=.75;const zone=()=>{z=.12+Math.random()*(.76-w);$('gz').style.left=z*100+'%';$('gz').style.width=w*100+'%'};zone();const t0=performance.now();let ph=0,last=t0;const tick=t=>{if(!run)return;ph+=(t-last)/1000*sp;last=t;p=.5-.46*Math.cos(ph*Math.PI);if($('gb'))$('gb').style.left=p*100+'%';requestAnimationFrame(tick)};requestAnimationFrame(tick);while(n<3){await click([b]);if(p>z&&p<z+w){n++;good();M.msg(`골인! ${n}/3`);w-=.03;sp+=.12}else{bad();M.msg('아깝다! 다시 던져 보세요.')}zone()}run=false;await wait(900)}};
async function mission(q){busy=true;$('mis').hidden=false;audio();await GAMES[q.game]();$('mis').hidden=true;busy=false}
async function meet(n){const q=n.q;n.g.rotation.y=Math.atan2(P.x-n.x,P.z-n.z);P.a=Math.atan2(n.x-P.x,n.z-P.z);
 if(!q.game)return talk(q.who,S.done?['안개가 걷혔네! 학교가 이렇게 예뻤구나.']:q.say);
 const info=q.info?[q.info]:['('+q.name+' 이용 안내는 준비 중입니다.)'];
 if(S.done||S.got.includes(q.id)||!list().includes(q))return talk(q.who,[S.done?'얼굴이 아주 밝아졌네요. 언제든지 또 와요.':'또 왔네요. 천천히 둘러봐요.',...info]);
 if(!S.gate)return;if(await talk(q.who,[...q.hi],['해 보겠습니다','나중에 올게요']))return;
 await mission(q);await talk(q.who,[...info,q.bye]);S.got.push(q.id);if(want===q.id)want=null;save();hud();await paper(q.scary);hud();
 if(all()){await talk(S.name,['…이걸로 쪽지를 다 모았다.','이제 본관 2층, 역사자료실로 가야 한다.'])}else{const r=list().length-S.got.length;say1(`남은 쪽지 ${r}장`)}
 haunt()}
const save=()=>store.set(S);
// ---- 결말 ----
async function finale(){const s=SC.main2;if(!all()){await talk('역사자료실',['문이 굳게 잠겨 있다. 안에서 희미한 소리가 들린다.',`"아직… 쪽지가… 모자라다…" (${S.got.length}/${list().length})`]);return}
 if(S.done)return talk('역사자료실',['따뜻한 햇빛이 들어온다. 이제 무섭지 않다.']);
 await talk('역사자료실',['쪽지를 모두 꺼내자, 잠긴 문이 저절로 열린다.']);busy=true;beep(70,1.6,'sawtooth',.06,45);$('dark').style.opacity=1;await wait(500);
 const W=s.walls,i=W.indexOf(s.cen.lock);if(i>=0)W.splice(i,1);const c=s.cen['역사자료실'][0],g=person(SHADOW);g.position.set(c,0,-5);g.rotation.y=Math.PI;s.scene.add(g);s.light.forEach(l=>l.intensity*=.45);P.x=c;P.z=-2;P.a=Math.PI;if(ghost){ghost.scene.remove(ghost.g);ghost=null}me.position.set(P.x,0,P.z);me.rotation.y=P.a;V.cut={x:c+2.7,y:1.9,z:-.3,tx:c-.1,ty:1.15,tz:-4.2};camSnap=true;$('dark').style.opacity=0;await wait(900);
 await talk('???',['…다 모아 왔구나.','도망치지 않고, 끝까지.']);await talk(S.name,['누, 누구세요? 왜 저한테 이런 쪽지를 보낸 거예요?']);await talk('???',['네가 읽은 건 절반뿐이야.','찢어진 나머지 절반은, 내가 가지고 있거든.']);
 busy=true;const F=$('fin'),p=$('fp');p.textContent='';F.hidden=false;F.classList.remove('w');let first=true;
 for(const q of[...list(),GATE]){const d=document.createElement('div');d.innerHTML='<i></i> <u></u>';d.children[0].textContent=q.scary;d.children[1].textContent=q.warm;p.append(d);d.scrollIntoView({block:'end',behavior:'smooth'});await wait(first?1500:700);if(first){warmSong();F.classList.add('w');first=false}d.classList.add('on');[523,659].forEach((f,k)=>beep(f,.7,'sine',.07,0,k*.18));await wait(1300);const b=document.createElement('button');b.className='big';b.textContent=q===GATE?'편지를 내려놓는다':'다음 쪽지를 맞춘다';p.append(b);b.scrollIntoView({block:'end',behavior:'smooth'});await click([b]);b.remove()}
 F.hidden=true;s.scene.remove(g);const A=person({...lookMe(),kid:0,bag:0,top:'#e9ddc7',bottom:'#4b5563'});A.position.copy(g.position);A.scale.setScalar(1.12);s.scene.add(A);s.light.forEach((l,i)=>{l.intensity=[.85,.35][i]});s.scene.background.set('#f3d9bf');s.scene.fog.color.set('#f3d9bf');S.done=true;save();
 await talk('???',[LAST_LINE.scary]);A.userData.turn=1;turning=A;await wait(900);await talk('10년 뒤의 '+S.name,[LAST_LINE.warm,'겁줘서 미안. 그런데 안 무서웠으면 끝까지 안 왔을 거잖아? 나는 나를 잘 알거든.','오늘 만난 사람들 얼굴, 기억하지? 3년 동안 네 편이 되어 줄 사람들이야.','참, 나도 신입생 때 이 쪽지를 받았어. 그때 10년 뒤의 나에게 한마디를 남겼지. 이제 네 차례야.']);
 busy=true;$('mis').hidden=false;M.title('10년 뒤의 나에게','<p style="margin:6px 0 10px">10년 뒤의 나에게 남길 한마디를 적어 주세요.</p><input id="ln" maxlength="40" aria-label="한마디" autocomplete="off"><button class="big">편지에 적는다</button>');const b=$('mb').lastChild;for(;;){await click([b]);const v=$('ln').value.trim();if(v){S.line=v;break}M.msg('한 글자라도 괜찮아요. 마음을 남겨 주세요.')}save();$('mis').hidden=true;
 await talk('10년 뒤의 '+S.name,['그래, 바로 그 말이었어. 덕분에 여기까지 왔어.','입학 축하해, '+S.name+'. 10년 뒤에 만나자.']);certificate()}
let turning=null;
async function certificate(){busy=true;try{await document.fonts.load("60px 'Gowun Batang'",'가');await document.fonts.load("60px 'Nanum Pen Script'",'가')}catch{}const c=document.createElement('canvas');c.width=1200;c.height=850;const g=c.getContext('2d'),G=g.createLinearGradient(0,0,0,850);G.addColorStop(0,'#fff7ea');G.addColorStop(1,'#ffdfe6');g.fillStyle=G;g.fillRect(0,0,1200,850);g.fillStyle='#f3a5bd';for(let i=0;i<70;i++){const x=Math.random()*1200,y=Math.random()*850;if(x>110&&x<1090&&y>95&&y<755)continue;g.beginPath();g.ellipse(x,y,13,8,Math.random()*3,0,7);g.fill()}g.strokeStyle='#8a4a3a';g.lineWidth=5;g.strokeRect(50,45,1100,760);g.textAlign='center';g.fillStyle='#5a2f28';g.font="700 62px 'Gowun Batang',serif";g.fillText('10년 뒤에서 온 편지',600,165);g.font="34px 'Gowun Batang',serif";g.fillText('공산중학교 신입생 탐험 인증',600,225);g.font="700 78px 'Gowun Batang',serif";g.fillText(S.name,600,355);g.font="32px 'Gowun Batang',serif";g.fillText(`학교 곳곳에서 쪽지 ${list().length}장을 모아 편지를 완성했습니다.`,600,425);g.font="27px 'Gowun Batang',serif";g.fillText('10년 뒤의 나에게',600,510);g.fillStyle='#1d5f86';g.font="58px 'Nanum Pen Script',cursive";let L=[''];for(const ch of S.line){if(g.measureText(L[L.length-1]+ch).width>940)L.push('');L[L.length-1]+=ch}L.forEach((t,i)=>g.fillText(t,600,580+i*62));g.fillStyle='#5a2f28';g.font="27px 'Gowun Batang',serif";const D=new Date();g.fillText(`${D.getFullYear()}년 ${D.getMonth()+1}월 ${D.getDate()}일`,600,762);
 const u=c.toDataURL('image/png');$('cb').innerHTML='<img alt="완성한 편지"><a class="big" style="display:grid;place-items:center;text-decoration:none">사진으로 저장</a><button class="big g">안개가 걷힌 학교 둘러보기</button><p style="margin:10px 0 0;font-size:14px">저장이 안 되면 그림을 길게 누르세요.</p>';$('cb').children[0].src=u;const a=$('cb').children[1];a.href=u;a.download='10년 뒤에서 온 편지.png';$('cb').children[2].onclick=()=>{$('cert').hidden=true;V.cut=null;mood();for(const id in SC)if(SC[id].light&&id!=='main2')SC[id].light.forEach((l,i)=>l.intensity=[.9,.4][i]);go('out',-34,6,-2.35).then(()=>say1('안개가 걷히고 벚꽃이 피었습니다.',4000))};$('cert').hidden=false}
// ---- 상호작용 ----
let near=null;
function findNear(){const s=SC[here];let b=null,bd=2.5;const t=(x,z,o,r=0)=>{const d=Math.hypot(x-P.x,z-P.z)-r;if(d<bd){bd=d;b=o}};for(const n of s.npc)t(n.x,n.z,{t:n.q.who+'\n대화하기',f:()=>meet(n)},n.q.floor==='cafe'?.6:0);for(const q of s.spots)t(q.x,q.z,{t:q.t,f:()=>q.exit?leave():q.fin?finale():stairs()});
 if(here==='out'){for(const d of DOORS)t(d.x,d.z,{t:d.n+' 들어가기',f:()=>enter(d)},1.2);if(!S.gate)t(-60.5,-19,{t:'종이를 줍는다',f:pick})}
 $('stick').style.opacity=busy?0:1;near=b;const a=$('act');a.hidden=!b||busy;if(b&&a.textContent!==b.t){a.textContent=b.t;a.style.whiteSpace='pre-line'}}
async function stairs(){const f=SC[here].F,L=Object.keys(FLOORS).filter(k=>FLOORS[k].b===f.b&&k!==here);const i=await talk('계단',['어디로 갈까?'],[...L.map(k=>FLOORS[k].name),'그만두기']);if(L[i])await climb(L[i])}
const slip=(()=>{const k=new Kit();k.box('#f4ead0',-.35,0,-.25,.35,.02,.25);for(let i=0;i<4;i++)k.box('#8f1d1d',-.26,.02,-.17+i*.1,.2-(i%2)*.12,.025,-.14+i*.1);const m=k.mesh();m.position.set(-60.5,.3,-19);m.rotation.y=.4;return m})(),slipB=beacon();slipB.position.set(-60.5,1.5,-19);out.add(slip,slipB);
async function pick(){await talk(S.name,['어? 교문 앞에 종이가 떨어져 있다.','빨간 글씨로… 내 이름이 적혀 있어.']);await paper(GATE.scary);S.gate=true;slip.visible=slipB.visible=false;save();hud();await talk(S.name,['장난이겠지…? 그런데 왜 하필 내 이름을 알고 있는 걸까.',`쪽지는 모두 ${list().length}장. 학교를 돌아다니며 찾아보자.`]);haunt();say1('오른쪽 위 지도의 노란 점이 다음 장소입니다.',4500)}
const act=()=>{if(near&&!busy){audio();const f=near.f;near=null;f()}};$('act').onclick=act;
// ---- 조작 ----
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;K[e.code]=1;if(['Space','Enter','KeyE'].includes(e.code)&&!e.repeat){if(e.target.tagName==='BUTTON'&&e.code!=='KeyE')return;e.preventDefault();if(!$('dlg').hidden){if(nextFn&&!$('cho').children.length)nextFn()}else act()}});
addEventListener('keyup',e=>K[e.code]=0);addEventListener('blur',()=>{for(const k in K)K[k]=0});
const sk=$('stick'),kn=sk.firstElementChild;let vd=null;
cv.addEventListener('pointerdown',e=>{audio();if(busy)return;cv.setPointerCapture(e.pointerId);if(e.clientX<innerWidth*.5&&e.pointerType!=='mouse'||e.pointerType==='mouse'&&e.clientX<200&&e.clientY>innerHeight-200){J.id=e.pointerId;J.ox=e.clientX;J.oy=e.clientY;const r=sk.offsetWidth/2;sk.style.left=Math.max(4,e.clientX-r)+'px';sk.style.bottom=Math.max(4,innerHeight-e.clientY-r)+'px'}else vd={id:e.pointerId,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(e.pointerId===J.id){let x=e.clientX-J.ox,y=e.clientY-J.oy,l=Math.hypot(x,y),m=52;if(l>m){x*=m/l;y*=m/l}J.x=x/m;J.y=y/m;kn.style.transform=`translate(${x}px,${y}px)`}else if(vd?.id===e.pointerId){const dx=e.clientX-vd.x,dy=e.clientY-vd.y;vd.x=e.clientX;vd.y=e.clientY;if(here==='out'){V.a-=dx*.006;V.p=Math.min(1.1,Math.max(.12,V.p+dy*.004))}else{V.a=Math.min(.7,Math.max(-.7,V.a-dx*.005));V.p=Math.min(1.15,Math.max(.5,V.p+dy*.004))}V.hold=1.5}});
const up=e=>{if(e.pointerId===J.id){J.id=null;J.x=J.y=0;kn.style.transform='';sk.style.left=sk.style.bottom=''}if(vd?.id===e.pointerId)vd=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
// ---- 매 프레임 ----
let camSnap=true,last=performance.now(),mt=0;const cp=new T3.Vector3(),ct=new T3.Vector3();
function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio,1.75));ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?62:48;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;let jx=J.x+(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),jy=J.y+(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0),l=Math.hypot(jx,jy);
 if(busy||l<.12)l=0;if(l){const m=Math.min(1,l),sp=(here==='out'?9.5:5.2)*m,c=Math.cos(V.a),s=Math.sin(V.a),dx=(jx*c+jy*s)/l,dz=(-jx*s+jy*c)/l;stepTo(dx*sp*dt,dz*sp*dt);const w=Math.atan2(dx,dz),d=Math.atan2(Math.sin(w-P.a),Math.cos(w-P.a));P.a+=d*Math.min(1,dt*12);P.t+=dt*(here==='out'?13:10);P.v+=(m-P.v)*Math.min(1,dt*10);if(here==='out'&&!vd&&(V.hold-=dt)<0){const q=Math.atan2(Math.sin(P.a+Math.PI-V.a),Math.cos(P.a+Math.PI-V.a));if(Math.abs(q)<2.5)V.a+=q*dt*1.1}}else P.v+=(0-P.v)*Math.min(1,dt*10);
 const lift=here==='out'&&Math.abs(P.x)<3.8?Math.max(0,Math.min(1,(3.4-P.z)/1.8))*.45:0;me.position.set(P.x,lift+(here==='out'?.12:0),P.z);me.rotation.y=P.a;me.userData.walk(P.t,P.v*.8);
 const S0=SC[here];for(const n of S0.npc){n.b.position.y=2.55+Math.sin(now/300)*.1;n.b.rotation.y=now/500;n.g.userData.head.rotation.z=Math.sin(now/900+n.x)*.05}slipB.position.y=1.5+Math.sin(now/300)*.12;ghostTick(dt);
 if(turning){const d=Math.atan2(Math.sin(-turning.rotation.y),Math.cos(-turning.rotation.y));turning.rotation.y+=d*Math.min(1,dt*3)}
 if(petals.visible){for(let i=0;i<pa.length;i+=3){pa[i+1]-=dt*1.1;pa[i]+=Math.sin(now/900+i)*dt*.7;if(pa[i+1]<0)pa[i+1]=16}pg.attributes.position.needsUpdate=true;petals.position.set(P.x,0,P.z)}
 const t=target();arrow.visible=!!t&&!busy;if(t){const[x,z]=way(t);if(Math.hypot(x-P.x,z-P.z)<2.3)arrow.visible=false;const a=Math.atan2(x-P.x,z-P.z);arrow.position.set(P.x+Math.sin(a)*1.1,.22+lift,P.z+Math.cos(a)*1.1);arrow.rotation.y=a}
 // 카메라
 if(!$('title').hidden){const a=now/9000;cam.position.set(-60.5+Math.sin(a)*2,3.2,-31);cam.lookAt(-50,4,10)}
 else if(V.cut){const c=V.cut;cam.position.set(c.x,c.y,c.z);cam.lookAt(c.tx,c.ty,c.tz)}
 else{let D=here==='out'?7.2:innerWidth<innerHeight?12:10.5;const hy=here==='out'?1.7:1,cs=Math.cos(V.p),dx=Math.sin(V.a)*cs,dz=Math.cos(V.a)*cs,dy=Math.sin(V.p);if(here==='out')for(let r=.6;r<=D;r+=.3){const x=P.x+dx*r,z=P.z+dz*r,y=hy+dy*r,w=ROOF.find(w=>x>w[0]-.25&&x<w[2]+.25&&z>w[1]-.25&&z<w[3]+.25&&y<w[4]+.3&&y>w[5]-.25);if(w){D=Math.max(1.6,r-.3);break}}
  const tx=here==='out'?P.x:Math.max(4,Math.min(SC[here].tot-4,P.x)),tz=here==='out'?P.z:P.z*.7-.6;cp.set(tx+dx*D,hy+dy*D,tz+dz*D);ct.set(tx,hy,tz);const k=camSnap?1:1-Math.exp(-dt*11);cam.position.lerp(cp,k);if(camSnap)frame.t=ct.clone();frame.t.lerp(ct,k);cam.lookAt(frame.t);camSnap=false}
 if((mt+=dt)>.1){mt=0;if(!$('play').hidden){findNear();if(here==='out')minimap()}}
 cam.updateMatrixWorld();labels();ren.render(S0.scene,cam);requestAnimationFrame(frame)}
// ---- 수첩 ----
$('bJ').onclick=()=>{if(busy)return;busy=true;const j=$('jl');j.textContent='';const cur=target();for(const p of list()){const ok=S.got.includes(p.id),b=document.createElement('button');b.className=!ok&&cur?.name===p.name?'t':'';b.innerHTML='<b></b><span></span>'+(ok?'<em></em>':'');b.children[0].textContent=p.name+(p.at!==p.name?' · '+p.at:'');b.children[1].textContent=ok?'찾음':'아직';if(ok)b.children[2].textContent=p.scary+(S.done?' '+p.warm:'');b.onclick=()=>{if(!ok){want=p.id;close()}};j.append(b)}$('jr').hidden=false};
const close=()=>{$('jr').hidden=true;busy=false;hud()};$('jx').onclick=close;
// ---- 시작 ----
const pickRow=(id,label,arr,get,set)=>{const r=$(id);r.innerHTML='<label></label>';r.firstChild.textContent=label;const bs=arr.map((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{set(i);up()};r.append(b);return b});const up=()=>bs.forEach((b,i)=>b.setAttribute('aria-pressed',get()===i));up()};
const old=store.get();
let pre={hair:0,short:0};pickRow('oH','내 모습',HAIRS.map(h=>h.t),()=>pre.hair,i=>pre.hair=i);pickRow('oL','탐험 길이',['전체 · 쪽지 8장','짧게 · 쪽지 4장'],()=>pre.short,i=>pre.short=i);
function begin(){audio();SC[here].scene.remove(me);me=person(lookMe());$('title').hidden=true;$('play').hidden=false;out.add(me,arrow);slip.visible=slipB.visible=!S.gate;mood();if(S.done){for(const id in SC)SC[id].light?.forEach((l,i)=>l.intensity=[.9,.4][i]);const W=SC.main2.walls,i=W.indexOf(SC.main2.cen.lock);if(i>=0)W.splice(i,1);warmSong()}V.a=Math.PI;camSnap=true;busy=false;hud();if(ADMIN)$('adm').hidden=false}
$('bNew').onclick=()=>{const n=$('nm').value.trim();if(!n){say1('이름을 먼저 적어 주세요.');$('nm').focus();return}S={name:n,hair:pre.hair,short:!!pre.short,got:[],gate:false,done:false,line:''};document.activeElement?.blur();save();begin();say1('왼쪽을 끌면 걷고, 오른쪽을 끌면 둘러봅니다. (컴퓨터: 방향키, E)',5000)};
if(old?.name){$('nm').value=old.name;$('bCon').hidden=false;$('bCon').textContent=`이어서 하기 (${old.name}, 쪽지 ${old.got.length}장)`;$('bCon').onclick=()=>{S={...S,...old};begin();if(S.gate){P.x=-45;P.z=8.5;P.a=Math.PI/2;V.a=P.a+Math.PI}}}
$('aA').onclick=()=>{S.gate=true;slip.visible=slipB.visible=false;S.got=list().map(p=>p.id);save();hud()};$('aH').onclick=()=>go('main2',SC.main2.cen['역사자료실'][0],2.6,Math.PI);$('aN').onclick=()=>{const t=target();if(t)go(t.floor,t.xy[0]+(t.floor==='out'?-2:0),t.xy[1]+(t.floor==='out'?0:1.6),Math.PI)};
populate();for(const k in FLOORS)indoor(k);mood();out.add(me);hud();
if(ADMIN)window.A={P,V,SC,go,get S(){return S},free,target,way,get busy(){return busy}};
(document.fonts?.ready||Promise.resolve()).then(()=>requestAnimationFrame(frame));
