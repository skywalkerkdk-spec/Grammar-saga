// 공산중학교 디펜스의 3D 학교(defense/scene.js)를 탐험 게임에 맞게 고친 것
// 3D 학교 모형. 단위는 대략 미터. x: 본관 길이 방향, z: 운동장 쪽(+), y: 높이
const T3=THREE,TAU=Math.PI*2;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mat=new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide});
const matHit=new T3.MeshLambertMaterial({vertexColors:true,emissive:0x994433});
const GEO={box:new T3.BoxGeometry(1,1,1),cyl:new T3.CylinderGeometry(1,1,1,14),cone:new T3.ConeGeometry(1,1,12),cone6:new T3.ConeGeometry(1,1,7),pyr:new T3.ConeGeometry(1,1,4),sph:new T3.SphereGeometry(1,16,12),ico:new T3.IcosahedronGeometry(1,0),ico1:new T3.IcosahedronGeometry(1,1),arc:new T3.CylinderGeometry(1,1,1,10,1,true,0,Math.PI),disc:new T3.CircleGeometry(1,40),tor:new T3.TorusGeometry(1,.12,8,24)};
for(const k in GEO)if(GEO[k].index)GEO[k]=GEO[k].toNonIndexed();
// 여러 도형을 하나의 메시로 합쳐 태블릿에서도 가볍게 돌아가게 한다
class Kit{constructor(){this.p=[];this.n=[];this.c=[]}
 add(g,col,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){const G=GEO[g],m=new T3.Matrix4().compose(new T3.Vector3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx,ry,rz)),new T3.Vector3(sx,sy,sz)),nm=new T3.Matrix3().getNormalMatrix(m),v=new T3.Vector3(),c=new T3.Color(col),P=G.attributes.position,N=G.attributes.normal;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b)}return this}
 box(col,x0,y0,z0,x1,y1,z1){return this.add('box',col,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0)}
 tri(col,...pts){const c=new T3.Color(col);let[a,b,d]=pts.map(q=>new T3.Vector3(...q)),n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();if(n.y<0){n.negate();[b,d]=[d,b]}for(const q of[a,b,d]){this.p.push(q.x,q.y,q.z);this.n.push(n.x,n.y,n.z);this.c.push(c.r,c.g,c.b)}}
 geo(){const g=new T3.BufferGeometry();for(const[k,a]of[['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T3.Float32BufferAttribute(a,3));return g}
 mesh(m=mat){return new T3.Mesh(this.geo(),m)}}
// ---- 길: 공통 구간 뒤에 두 갈래 ----
// 정문에서 들어와 급식실에서 갈라졌다가 본관 1층 교무실에서 만나는 두 길
const WAY=[
[[-60.5,-31],[-60.5,-18],[-59.4,-13.2],[-53.5,-11],[-45,-8.6],[-42.2,-2],[-39.8,4],[-33,7.4],[-20,7.5],[-4,7.5],[4,7.5],[14,7.5],[23,7.4],[27.6,5.6],[29.25,.6]],
[[-60.5,-31],[-60.5,-18],[-59.4,-13.2],[-53.5,-11],[-45,-8.6],[-42.2,-2],[-39.8,4],[-33,7.4],[-20,7.5],[-4,7.5],[4.5,8.8],[8.6,14],[9.2,23],[14.5,29.8],[25,30.5],[35,30],[41.5,25],[42.8,16],[39.5,9],[33.5,7],[30.4,4.6],[29.25,.6]],
[[-60.5,-31],[-60.5,-18],[-59.4,-13.2],[-53.5,-11],[-45,-8.6],[-42.2,-2],[-39.8,4],[-33,7.4],[-20,7.5],[-4,7.5],[4.5,8.8],[8.4,14],[8.8,23],[8.8,35],[8.8,48],[11.5,56.3],[18,59.5],[28,59.7],[39,59.2],[46.5,54],[48.3,44],[47.8,32],[44.6,22],[42.2,13.5],[39,8.8],[33.5,7],[30.4,4.6],[29.25,.6]],
[[-60.5,-31],[-60.5,-18],[-60.9,-8],[-61.4,1],[-61.5,10],[-61,26],[-58,42],[-51,54],[-40,61],[-27,62.3],[-14,60.3],[0,59.3],[10,59.3],[18,59.5],[28,59.7],[39,59.2],[46.5,54],[48.3,44],[47.8,32],[44.6,22],[42.2,13.5],[39,8.8],[33.5,7],[30.4,4.6],[29.25,.6]]];
const curve=P=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],d=P[i+1],e=P[i+2]||d;for(let k=0;k<12;k++){const t=k/12,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t2+(3*b[j]-a[j]-3*d[j]+e[j])*t3)))}}o.push(P[P.length-1].slice());let s=0;const r=o.map((p,i)=>{if(i)s+=Math.hypot(p[0]-o[i-1][0],p[1]-o[i-1][1]);return[p[0],p[1],s]});r.len=s;return r};
const ROUTES=[];
const at=(R,d)=>{let a=0,b=R.length-1;d=Math.max(0,Math.min(R.len,d));while(b-a>1){const m=a+b>>1;R[m][2]<=d?a=m:b=m}const p=R[a],q=R[b],t=(d-p[2])/(q[2]-p[2]||1),dx=q[0]-p[0],dz=q[1]-p[1];return[p[0]+dx*t,p[1]+dz*t,Math.atan2(dx,dz)]};
const ROADS=WAY.map(w=>curve(w));
const apart=(R,o,d)=>{const p=at(R,d);let m=99;for(let k=0;k<o.len;k+=.8){const q=at(o,k);m=Math.min(m,Math.hypot(p[0]-q[0],p[1]-q[1]))}return m>1.7};
ROUTES.push(...ROADS);
// 유닛 자리 = 교실. [x, z, 바닥 높이, 교실 이름, 짧은 이름, 층, 창이 보는 방향(z)]
const LW=35/4,RW=30/4; // 본관 왼쪽·오른쪽 날개의 교실 한 칸 너비(창문 묶음 2개 / 1개)
const L=(n,f,a,b)=>[-38+LW*(n-.5),f===1?3.45:1.5,f===1?.1:3.9,a,b,f,1],Rr=(n,a,b,f=2)=>[3+RW*(n-.5),f===1?3.45:1.5,f===1?.1:3.9,a,b,f,1],N=(n,f,a,b)=>[14+7*(n-.5),[34.4,35.5,36.6][f-1],[.1,3.75,7.05][f-1],a,b,f,-1];
const Sp=(n,f,a,b)=>[14+7*(n-.5),f===1?55.6:53.4,[.1,3.75,7.05][f-1],a,b,f,1];
const SLOTS=[
L(1.5,1,'도서실','도서실'),L(3,2,'2학년 1반','2-1'),L(4,2,'2학년 2반','2-2'),
Rr(1,'2학년 3반','2-3'),Rr(2,'1학년 1반','1-1'),Rr(3,'1학년 2반','1-2'),Rr(4,'1학년 3반','1-3'),
Sp(1,1,'과학실','과학실'),Sp(4,1,'미술실','미술실'),
N(1,2,'3학년 1반','3-1'),N(2,2,'3학년 2반','3-2'),N(3,2,'3학년 3반','3-3'),
Sp(1,3,'음악실','음악실'),Sp(2,3,'진로실','진로실'),Sp(3,3,'영어실','영어실'),Sp(4,3,'WE클래스','WE클래스'),N(4,2,'남관 교무실','남관교무실'),
L(3,1,'교장실','교장실'),L(4,1,'행정실','행정실'),L(1.5,2,'역사자료실','역사자료실'),
Rr(1,'공산 모둠방','모둠방',1),Rr(2,'회의실','회의실',1),Rr(3,'보건실','보건실',1),
[3,66.5,9.35,'팔공관 옥상','팔공관',4,0],
[18,20.2,2.3,'급식실 옥상','급식실',1,0],[55.6,19.2,4.15,'분리수거장 지붕','분리수거장',1,0],
[-54.4,27.6,.1,'축구 골대 옆','축구 골대',1,0],[-55.2,58.2,.1,'농구장','농구장',1,0]];
const ROUTECOL=['#dc402a','#2f6fe0','#12935a','#8a4bd0'];

function ribbon(K,R,d0,d1,w,y,col){let L=null;for(let d=d0;d<=d1+.01;d+=1){const[x,z,a]=at(R,d),nx=Math.cos(a)*w,nz=-Math.sin(a)*w,q=[[x-nx,y,z-nz],[x+nx,y,z+nz]];if(L){K.tri(col,L[0],L[1],q[0]);K.tri(col,L[1],q[1],q[0])}L=q}}
function win(K,x,y,z,w,h,ax,s=1){ // 벽에 붙는 흰 창틀 창문. ax: 벽이 보는 축
 if(ax==='z'){K.box('#fff',x-w/2-.1,y-.1,z,x+w/2+.1,y+h+.1,z+s*.12);K.box('#6f90a8',x-w/2,y,z,x+w/2,y+h,z+s*.17);K.box('#fff',x-.05,y,z,x+.05,y+h,z+s*.2)}
 else{K.box('#fff',x,y-.1,z-w/2-.1,x+s*.12,y+h+.1,z+w/2+.1);K.box('#6f90a8',x,y,z-w/2,x+s*.17,y+h,z+w/2);K.box('#fff',x,y,z-.05,x+s*.2,y+h,z+.05)}}
function arch(K,x0,z0,x1,z1,w,h=3){const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),g=new Kit();const N=6;for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,f=t=>[(t-.5)*w,h+Math.sin(t*Math.PI)*.9];const p=f(t0),q=f(t1),m=(u,l)=>[x0+Math.sin(a)*l+Math.cos(a)*u[0],u[1],z0+Math.cos(a)*l-Math.sin(a)*u[0]];K.tri('#f3f9ff',m(p,0),m(q,0),m(p,L));K.tri('#f3f9ff',m(q,0),m(q,L),m(p,L))}
 for(const l of[.4,L-.4])for(const u of[-w/2+.1,w/2-.1])K.add('cyl','#7a8891',x0+Math.sin(a)*l+Math.cos(a)*u,h/2,z0+Math.cos(a)*l-Math.sin(a)*u,.09,h,.09)}
function tree(K,x,z,s,pine,y=0){K.add('cyl','#5e4c42',x,y+s*.5,z,s*.11,s,s*.11);if(pine){for(let i=0;i<3;i++){K.add('cone6','#3f5f4e',x,y+s*(1.1+i*.6),z,s*(.95-i*.24),s*.95,s*(.95-i*.24),0,i);K.add('cone6','#eff6fb',x,y+s*(1.27+i*.6),z,s*(.72-i*.2),s*.68,s*(.72-i*.2),0,i+.4)}}
 else for(let i=0,q=(K.tr??=[]).push(K.c.length);i<4;i++,q=K.tr[K.tr.length-1])K.add('ico',['#f4f9fd','#dbe6f1','#e8f0f7','#c8d6e4'][i],x+(rnd()-.5)*s*.9,y+s*(1.15+rnd()*.65),z+(rnd()-.5)*s*.9,s*.55,s*.48,s*.55,rnd()*3,rnd()*3)}
const shrub=(K,x,z,r)=>{K.add('ico1','#566a4c',x,r*.5,z,r,r*.75,r);K.add('ico1','#f6fafd',x,r*.72,z,r*.86,r*.62,r*.86)};
function carM(K,x,z,col,ry){const c=Math.cos(ry),s=Math.sin(ry),A=(g,co,dx,y,dz,a,b,d)=>K.add(g,co,x+dx*c+dz*s,y,z-dx*s+dz*c,a,b,d,0,ry);A('box',col,0,.75,0,1.8,.7,4.2);A('box','#3c5264',0,1.35,.1,1.55,.6,2.3);A('box','#f8fbfd',0,1.7,.1,1.5,.12,2.1);for(const i of[-.9,.9])for(const k of[-1.3,1.3])A('ico1','#1c242b',i,.4,k,.18,.42,.42)}
function sign(w,h,draw,px=64){const c=document.createElement('canvas');c.width=w*px;c.height=h*px;const g=c.getContext('2d');draw(g,c.width,c.height);const t=new T3.CanvasTexture(c);t.anisotropy=4;return new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:t,transparent:true}))}

// ---- 땅 높이: 급식실과 본관 동편은 운동장·본관 서편보다 한 단 높다 ----
const UP=.6,ss=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const STEP={x0:11,x1:12.4,z0:16.7,z1:19.3}; // 급식실 앞 작은 계단
function groundH(x,z){if(x>STEP.x0&&x<=STEP.x1&&z>STEP.z0&&z<STEP.z1)return UP*Math.min(1,Math.ceil((x-STEP.x0)/(STEP.x1-STEP.x0)*4)/4);
 const e=1-ss((x-37)/6);if(x<=12.4)return 0;if(z<10.4)return UP*e*ss((z+8)/7);return UP*e*(1-ss((z-26.5)/2.1))}
const raise=(m,ok=()=>true)=>{if(!m?.geometry)return;const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);if(ok(x,z))P.setY(i,P.getY(i)+groundH(x,z))}P.needsUpdate=true;m.geometry.computeBoundingSphere()};
function terrace(scene){const k=new Kit(),S=.5,V=(x,z)=>[x,groundH(x,z)+.055,z];
 for(let x=12.5;x<43;x+=S)for(let z=-8;z<28.7;z+=S){const q=[V(x+.001,z),V(x+S-.001,z),V(x+.001,z+S-.001),V(x+S-.001,z+S-.001)];if(q.every(p=>p[1]<.06))continue;const pave=z>=10.4&&z<26.5&&x<30.5,dark=z>=22&&!pave,c=pave?((Math.floor(x)+Math.floor(z))%2?'#b4b1a6':'#aaa79c'):dark?((Math.floor(x)+Math.floor(z))%2?'#6d7982':'#5d6871'):'#78956B';k.tri(c,q[0],q[1],q[2]);k.tri(c,q[1],q[3],q[2])}
 // 옹벽: 급식실 앞(운동장 쪽)과 길 옆
 const wall=(a,b,c,d)=>{const n=Math.ceil(Math.hypot(c-a,d-b)/.5);for(let i=0;i<n;i++){const f=t=>[a+(c-a)*t/n,b+(d-b)*t/n],[x,z]=f(i),[u,w]=f(i+1),h=groundH(Math.max(x,a===c?12.45:x),a===c?z:10.3)+.1,g=groundH(Math.max(u,a===c?12.45:u),a===c?w:10.3)+.1;if(h<.13&&g<.13)continue;k.box('#8f8a80',Math.min(x,u)-.1,0,Math.min(z,w)-.1,Math.max(x,u)+.1,Math.max(h,g),Math.max(z,w)+.1);k.box('#d9d4c6',Math.min(x,u)-.14,Math.max(h,g),Math.min(z,w)-.14,Math.max(x,u)+.14,Math.max(h,g)+.08,Math.max(z,w)+.14)}};
 wall(12.4,.2,12.4,STEP.z0);wall(12.4,STEP.z1,12.4,28);
 for(let i=0;i<4;i++){const w=(STEP.x1-STEP.x0)/4;k.box(i%2?'#c9c4b8':'#d6d1c4',STEP.x0+i*w,0,STEP.z0,STEP.x1+.05,UP*(i+1)/4+.05,STEP.z1);k.box('#e8b93a',STEP.x0+i*w,UP*(i+1)/4+.05,STEP.z0,STEP.x0+i*w+.07,UP*(i+1)/4+.062,STEP.z1)}
 for(const z of[STEP.z0-.12,STEP.z1+.12]){for(const[x,y]of[[STEP.x0,0],[STEP.x1,UP]])k.add('cyl','#59656e',x,y+.5,z,.045,1,.045);k.add('box','#59656e',(STEP.x0+STEP.x1)/2,UP/2+1,z,Math.hypot(STEP.x1-STEP.x0,UP),.07,.07,0,0,Math.atan2(UP,STEP.x1-STEP.x0))}
 // 난간
 for(const[a,b]of[[4,STEP.z0-.3],[STEP.z1+.3,26.2]]){k.box('#59656e',12.36,UP+.95,a,12.44,UP+1.02,b);for(let z=a;z<=b+.01;z+=(b-a)/Math.round((b-a)/1.5))k.add('cyl','#59656e',12.4,UP+.55,z,.035,.95,.035)}
 const m=k.mesh();m.receiveShadow=true;m.castShadow=true;scene.add(m);
 const sg=sign(5,.8,(g,w,h)=>{g.fillStyle='#1f3d5a';g.beginPath();g.roundRect(0,0,w,h,12);g.fill();g.fillStyle='#fff';g.font=`700 ${h*.42}px 'Noto Sans KR',sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('본관 동편은 급식실 계단으로 ▶',w/2,h*.54)});sg.position.set(12.28,1.25,7.3);sg.rotation.y=-Math.PI/2;scene.add(sg)}

function buildWorld(scene){
 const g=new Kit(); // 바닥
 g.add('disc','#AAB7A0',0,-.12,0,260,260,1,-Math.PI/2);
 g.box('#78956B',-66,-.5,-15,62,0,94);
 for(let x=-64;x<62;x+=4)g.box('#749167',x,0,-15,x+.12,.015,80);for(let z=-14;z<80;z+=4)g.box('#749167',-66,0,z,62,.015,z+.12);
 g.box('#5d6871',9,0,22,62,.03,94);for(let i=0;i<26;i++)for(let k=0;k<28;k++)if((i+k)%2)g.box('#6d7982',10+i*2,.03,23+k*2,11+i*2,.045,24+k*2);
 g.add('disc','#d9d5c8',-24,.05,36,29.6,22.6,1,-Math.PI/2);g.add('disc','#b8976c',-24,.07,36,29,22,1,-Math.PI/2);
 for(let i=0;i<70;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*.9;g.add('disc',['#c3a37a','#ab8a60','#dfd6c8'][i%3],-24+Math.cos(a)*r*27,.08+i*.0004,36+Math.sin(a)*r*20,1+rnd()*2.6,.5+rnd(),1,-Math.PI/2,0,0)}
 // 몬스터 길
 const P=new Kit();ROADS.forEach((R,i)=>ribbon(P,R,0,R.len,2.35,.12+i*.004,'#f6f9fb'));ROADS.forEach((R,i)=>ribbon(P,R,0,R.len,1.95,.15+i*.004,'#c9c3b6'));
 g.box('#b4644a',-65,.02,61.5,-49,.05,74.5);for(const[x0,z0,x1,z1]of[[-64.6,61.9,-49.4,62.05],[-64.6,73.95,-49.4,74.1],[-64.6,61.9,-64.45,74.1],[-49.55,61.9,-49.4,74.1],[-57.08,61.9,-56.92,74.1]])g.box('#fff',x0,.05,z0,x1,.07,z1);for(const x of[-64.6,-53.4])g.box('#c9785a',x,.05,65.8,x+4,.065,70.2);
 // 주차장
 for(let i=2;i<7;i++)g.box('#f4f7f6',-64+i*3.2,.02,-3.5,-63.85+i*3.2,.05,2.5);
 g.box('#2d74c4',-47.8,.02,-3.4,-45,.05,2.3);g.box('#fff',-46.8,.05,-1.6,-46,.07,.4);
 const ground=new T3.Mesh(g.geo(),mat);ground.receiveShadow=true;const road=P.mesh();{const Q=road.geometry.attributes.position;for(let i=0;i<Q.count;i++){const x=Q.getX(i);if(Q.getZ(i)<10.4&&Math.abs(x-12.4)<.8)Q.setX(i,x<=12.4?12.38:12.42)}raise(road,x=>x>12.4)}road.receiveShadow=true;scene.add(ground,road);

 const b=new Kit(),cream='#f4f0d6',grey='#6d7983',red='#d8402b';
 // ===== 본관: 왼쪽 날개, 유리 현관, 오른쪽 날개 =====
 const wing=(x0,x1,n)=>{b.box(cream,x0,0,-10,x1,7.4,0);b.box('#fdfeff',x0-.15,7.4,-10.15,x1+.15,7.75,.15);const s=(x1-x0)/n;for(const[z,k]of[[0,1],[-10,-1]])for(let i=0;i<n;i++){const x=x0+s*(i+.5);
   b.box(grey,x-s*.42,.6,z,x+s*.42,3.2,z+k*.06);win(b,x-s*.27,1.3,z,s*.24,1.5,'z',k);win(b,x+s*.25,1.3,z,s*.24,1.5,'z',k);
   win(b,x-s*.27,4.7,z,s*.24,1.6,'z',k);win(b,x+s*.25,4.7,z,s*.24,1.6,'z',k);b.box(red,x-s*.11,4.6,z,x+s*.09,6.4,z+k*.22);for(let j=0;j<4;j++)b.box('#b23222',x-s*.11,4.75+j*.42,z,x+s*.09,4.83+j*.42,z+k*.26)}b.box('#4d5963',x0,0,-10.05,x1,.5,.05)};
 const up=f=>{const n=b.p.length;f();for(let i=n+1;i<b.p.length;i+=3)b.p[i]+=UP};
 wing(-38,-3,8);up(()=>wing(3,33,4));b.box(cream,3,0,-10,33,UP,0);b.box('#4d5963',3,0,-10.05,36,UP+.3,.04);
 b.box('#55626c',-38.12,0,-10,-38,2.6,0);b.box('#a92c20',-38.2,4,-6,-38,7,-4.6);
 for(const x of[-22,-20.6,-12,-10.8,10,17,24])b.box('#cfd6da',x,7.7,-4,x+1,x>3?9.7:9.1,-2.8);
 b.box('#dfe8ee',-7,7.4,-9.5,3,9.6,-1);b.box('#fdfeff',-7.4,9.6,-9.9,3.2,10,-.6);
 b.box('#74828c',-3,0,-10,3,9.6,.5);for(let i=0;i<4;i++)for(let k=0;k<3;k++)b.box((i+k)%3?'#3f8784':'#8cc4c4',-2.6+k*1.8,3.4+i*1.5,.5,-1+k*1.8,4.7+i*1.5,.6);b.box('#1f5a5c',-2.4,0,.5,2.4,2.8,.6);b.box('#fff',-.06,0,.6,.06,2.8,.66);
 b.box(red,-3.6,3,.4,3.6,3.35,3.6);b.box('#fff',-3.6,3.35,.4,3.6,3.5,3.6);for(const x of[-3.2,3.2])b.add('cyl','#59656e',x,1.5,3.3,.12,3,.12);for(let i=0;i<3;i++)b.box('#b9c1c6',-3.5-i*.3,0,.5,3.5+i*.3,.45-i*.15,3+i*.5);
 // 오른쪽 끝 계단탑: 몬스터 목적지 두 곳(옆문, 뒷문)
 b.box('#8496a1',33,0,-10,36,9.2+UP,0);b.box('#fdfeff',32.9,9.2+UP,-10.1,36.1,9.5+UP,.1);b.box('#bcd3df',34,4.6+UP,-.05,35,8.5+UP,.1);
 // ===== 분리수거장(가건물): 조립식 패널 벽, 앞이 트인 지붕, 분리수거함 =====
 {const X=52.5,Y=59.5,Z=13,W=25.5;b.box('#8b959b',X-1.2,.02,Z-.4,Y+.3,.12,W+.4);
  b.box('#8fb3c9',Y-.2,0,Z,Y,3.3,W);for(const z of[Z,W-.2])b.box('#8fb3c9',X+1.6,0,z,Y,3.3,z+.2);for(let z=Z+.6;z<W;z+=.8)b.box('#7299b3',Y-.26,0,z,Y+.05,3.3,z+.12);for(const z of[Z-.05,W-.1])for(let x=X+2;x<Y;x+=.8)b.box('#7299b3',x,0,z,x+.12,3.3,z+.15);
  for(const z of[Z+.1,(Z+W)/2,W-.1])b.add('cyl','#59656e',X+.1,2,z,.12,4,.12);
  b.add('box','#5f7f95',(X+Y)/2-.2,3.75,(Z+W)/2,Y-X+1.3,.16,W-Z+1,0,0,-.11);b.add('box','#fbfdff',(X+Y)/2-.2,3.92,(Z+W)/2,Y-X+1.2,.2,W-Z+.9,0,0,-.11);
  ['#2f6fc4','#2d9a5b','#f0b429','#dc402a','#7a858c'].forEach((c,i)=>{const z=Z+1.5+i*2.35;b.box(c,X+3.6,.1,z-.9,X+5.4,1.9,z+.9);b.box('#fff',X+3.52,.9,z-.45,X+3.6,1.5,z+.45);b.box('#2c3840',X+3.5,1.9,z-1,X+5.5,2.05,z+1)});
  for(const[x,z,r,c]of[[53.6,14.6,.75,'#f4f7f9'],[54.5,15.6,.65,'#dfe8ec'],[53.7,16.2,.55,'#f4f7f9'],[53.8,23.6,.7,'#f3dd7a'],[54.7,24.2,.6,'#f4f7f9']]){b.add('ico1',c,x,r*.8+.1,z,r,r*.85,r);b.add('cone6',c,x,r*1.75+.1,z,r*.22,r*.4,r*.22,Math.PI)}
  for(const[z,h]of[[19,.9],[20.3,.6]])b.box('#c49a62',53,.12,z-.6,54.2,h,z+.6)}
 {const z0=b.p.length;
 // ===== 급식실 =====
 b.box('#eceff0',14,0,5,27,4,20);b.box('#4c555c',14.4,4,5.4,26.6,4.1,19.6);for(const[x0,z0,x1,z1]of[[14,5,27,5.4],[14,19.6,27,20],[14,5,14.4,20],[26.6,5,27,20]])b.box('#f6fafc',x0,4,z0,x1,4.5,z1);
 b.box('#e39a24',13.6,0,9.5,15,5.4,14);b.box('#2b4a55',13.5,0,10.6,13.62,2.6,13);for(const z of[6.5,8.3,15.5,17.3,19])win(b,14,1.4,z,1.2,1.5,'x',-1);for(const z of[7,10,13,16,19])win(b,27,1.4,z-.6,1.6,1.5,'x',1);for(const x of[16,19,22,25])win(b,x,1.4,20,1.6,1.5,'z',1);
 for(const[x,z]of[[18,8],[22,14],[20,17]])b.box('#dfe6ea',x,4.1,z,x+1.4,5.3,z+1.4);
 for(let i=z0;i<b.p.length;i+=3){b.p[i]=20.5+(b.p[i]-20.5)*.82;b.p[i+1]=b.p[i+1]*.86+UP;b.p[i+2]=19.5+(b.p[i+2]-12.5)*.82}}
 {const z0=b.p.length;
 // ===== 벽돌 건물 =====
 b.box('#965f4e',14,0,35,42,5.5,49);b.box('#9da39b',14,5.5,35,42,11,49);b.box('#fdfeff',13.8,11,34.8,42.2,11.4,49.2);b.box('#c3b796',13.7,10.7,34.7,42.3,11,49.3);
 for(let i=0;i<9;i++)b.box('#ab7461',13.95,.4+i*.58,34.95,42.05,.48+i*.58,49.05);for(let i=1;i<4;i++)b.box('#848b84',13.96,5.5+i*1.35,34.96,42.04,5.6+i*1.35,49.04);
 for(let i=0;i<8;i++)for(let k=0;k<3;k++){const x=14+i*3.5+(i%2?1.45:2.05);win(b,x,1.3+k*3.3,35,2.1,1.8,'z',-1);win(b,x,1.3+k*3.3,49,2.1,1.8,'z',1)}
 for(let i=z0+2;i<b.p.length;i+=3)b.p[i]+=3}
 {const z0=b.p.length;
 // ===== 체육관 =====
 b.box('#d7dcdd',14,0,56,40,9,76);for(let i=1;i<7;i++)b.box('#b9c2c6',13.95,i*1.25,55.95,40.05,i*1.25+.08,76.05);b.box('#b3a489',13.4,5,58,17,12,72);b.box('#fdfeff',14,9,56,40,9.4,76);b.box('#fdfeff',13.2,12,57.8,17.2,12.4,72.2);b.box('#234c50',13.85,.8,61,14,4.4,69);for(const z of[61,65,69])b.box('#fff',13.8,.8,z-.08,14,4.4,z+.08);
 for(let i=z0;i<b.p.length;i+=3){b.p[i]-=26;b.p[i+2]+=7}}
 // 선생님이 표시해 준 문: 남관 정문, 본관 교무실 문, 본관 계단 문, 팔공관 문. k: 문이 보는 방향(z)
 const door=(x,z,w,h,k,fr='#59656e',gl='#2f6d70')=>{const B=(c,x0,y0,d0,x1,y1,d1)=>b.box(c,x0,y0,Math.min(z+k*d0,z+k*d1),x1,y1,Math.max(z+k*d0,z+k*d1));B(fr,x-w/2-.2,0,0,x+w/2+.2,h+.25,.3);B(gl,x-w/2,.05,.3,x+w/2,h,.36);B('#fff',x-.05,.05,.36,x+.05,h,.42);for(const q of[-1,1])B('#ffd23e',x+q*.22-.04,1,.36,x+q*.22+.04,1.6,.46);B('#c3ccd2',x-w/2-.4,0,.3,x+w/2+.4,.06,1.6)};
 door(24.5,38,4.8,3.2,-1);up(()=>{door(29.25,0,1.9,2.7,1,'#8a6340','#a97b4d');door(34.5,0,1.8,2.7,1)});door(7.6,63,4.4,3.3,-1,'#4b5963','#234c50');
 // 급식실 출구(동쪽 면, 위치는 임시)
 up(()=>{b.box('#59656e',25.8,0,15,26.1,2.95,17.4);b.box('#2f6d70',26.1,.05,15.2,26.16,2.7,17.2);b.box('#fff',26.16,.05,16.15,26.22,2.7,16.25);b.box('#ffd23e',26.16,1,15.9,26.26,1.6,15.98);b.box('#ffd23e',26.16,1,16.42,26.26,1.6,16.5);});b.box('#c9c4b8',14.6,0,13.2,26,UP+.02,25.8);
 const bmat=mat.clone();const build=new T3.Mesh(b.geo(),bmat);build.castShadow=build.receiveShadow=true;scene.add(build);

 const o=new Kit(); // 소품과 나무
 arch(o,13.5,12.5,13.5,26,2,3.7);arch(o,12.3,28,12.3,40,1.9,2.9);arch(o,27.8,13,27.8,25.5,1.9,2.9);
 for(const x of[-20.8,-4.4])shrub(o,x,2.1,1);for(const x of[10.5,18,25])shrub(o,x,1.9,.8);
 
 for(let i=0;i<14;i++)if(i*3.6-46<4)o.add('cyl','#2c3840',-48+i*3.6,.5,14.4+(i%2)*.01,.12,1,.12);
 for(const[i,x]of[-10.6,-11.7,-12.8].entries())o.add('cyl','#eef3f6',x,5.5,3.4,.07,11-i%2,.07);o.box('#fff',-11.7,9.2,3.37,-9.7,10.4,3.43);
 // 운동장 서쪽 골대와 농구장
 for(const z of[31,41])o.add('cyl','#fff',-50.5,1.6,z,.13,3.2,.13);o.box('#fff',-50.65,3.1,31,-50.4,3.35,41);for(let i=0;i<=10;i++)o.add('cyl','#dfe7ec',-51.6,1.6,31+i,i%10?.025:.07,3.8,i%10?.025:.07,0,0,-.6);for(let i=1;i<5;i++)o.box('#dfe7ec',-50.54-i*.45,3.2-i*.65,31,-50.5-i*.45,3.24-i*.65,41);
 for(const[x,k]of[[-64.2,1],[-49.8,-1]]){const z=68;o.add('cyl','#4b5963',x,2.4,z,.16,4.8,.16);o.box('#4b5963',Math.min(x,x+k*1),4.5,z-.1,Math.max(x,x+k*1),4.7,z+.1);o.box('#fff',x+k*1-.06,4,z-1.2,x+k*1+.06,5.7,z+1.2);o.box('#dc402a',x+k*1.05-.07,4.3,z-.45,x+k*1.05+.07,5,z+.45);o.add('tor','#f07a1e',x+k*1.7,4.25,z,.55,.55,1,Math.PI/2);for(let i=0;i<8;i++){const a=i*TAU/8;o.add('cyl','#fff',x+k*1.7+Math.cos(a)*.42,3.8,z+Math.sin(a)*.42,.03,.8,.03)}}
 o.add('sph','#e8762c',-57.8,.45,65.5,.42,.42,.42);
 // 골대
 for(const z of[31,41])o.add('cyl','#fff',4.5,1.6,z,.13,3.2,.13);o.box('#fff',4.4,3.1,31,4.65,3.35,41);for(const z of[31,41])o.add('cyl','#dfe7ec',5.6,1.6,z,.07,3.8,.07,0,0,.6);for(let i=0;i<=10;i++)o.add('cyl','#dfe7ec',5.6,1.6,31+i,.025,3.8,.025,0,0,.6);for(let i=1;i<5;i++)o.box('#dfe7ec',4.5+i*.45,3.2-i*.65,31,4.54+i*.45,3.24-i*.65,41);
 [['#eef2f5'],['#eef2f5'],['#39434d'],['#39434d'],['#f7fafc']].forEach((c,i)=>i>1&&carM(o,-62.3+i*3.2,-.5,c[0],0));
 // 담장, 이웃 건물, 마을
 for(let x=-66;x<58;x+=3)if(x<-64||x>-58)o.box('#efe8d2',x,0,-16,x+2.8,1.6,-15.6);for(let x=-66;x<58;x+=1.5)if(x<-63.5||x>-57.5)o.box('#fff',x,1.6,-15.9,x+.15,2.6,-15.7);o.box('#fff',-66,2.5,-15.9,-63.5,2.65,-15.7);o.box('#fff',-57.5,2.5,-15.9,58,2.65,-15.7);o.box('#fff',54,2.5,-15.9,58,2.65,-15.7);
 o.box('#e9b52c',-58,0,-46,-34,7,-34);o.box('#fdfeff',-59,7,-47,-33,7.6,-33);o.box('#8a5b2f',-46,0,-34.1,-42,4,-33.8);for(let i=0;i<4;i++)win(o,-55+i*2.8,3.5,-34,1.8,1.6,'z',1);
 for(const[x,z,w,d]of[[-84,-6,14,9],[-80,10,10,8],[-86,24,12,9]]){o.box('#8d7a6d',x,0,z,x+w,3,z+d);o.add('pyr','#f4f9fd',x+w/2,4.1,z+d/2,w*.8,2.4,d*.85,0,Math.PI/4)}
 for(let i=0;i<46;i++){const a=rnd()*TAU,r=95+rnd()*32,x=Math.cos(a)*r+(rnd()*10),z=Math.sin(a)*r+20,w=5+rnd()*5;if(x<20&&z<-40&&x>-60)continue;o.box(['#a9563f','#8d99a1','#d8cbb0','#6b5148','#c9b48f'][i%5],x-w/2,0,z-3,x+w/2,3.6,z+3);o.add('pyr','#f9fcfe',x,4.8,z,w*.85,2.6,5,0,Math.PI/4)}
 for(let i=0;i<70;i++){const x=-64+rnd()*125,z=-20-rnd()*13;if(Math.abs(x+60.5)<5.5||x<-32&&z<-31||Math.abs(x-49)<5&&z>-27)continue;tree(o,x,z,2.6+rnd()*1.8,i%6==0)}
 for(let i=0;i<34;i++)tree(o,-70-rnd()*5,-18+i*3,2+rnd()*1.6,i%4==0);for(let i=0;i<24;i++)tree(o,65+rnd()*9,-14+i*3.9,2.4+rnd()*2,i%4==0);
 for(let i=0;i<30;i++)tree(o,-64+i*4.3,97+rnd()*8,2.2+rnd()*2,i%3==0);for(const[x,z]of[[57,-10],[57,33],[58,8]])tree(o,x,z,2.4,x<0);
 // 둥근 동산
 o.add('sph','#a9b5be',-12,-6,-88,50,32,34);for(let i=0;i<300;i++){const a=rnd()*TAU,t=Math.sqrt(rnd())*.95,x=Math.cos(a)*t,z=Math.sin(a)*t;tree(o,-12+x*50,-88+z*34,2.4+rnd()*1.6,i%7==0,-7+32*Math.sqrt(1-t*t))}
 const pg=o.geo(),prop=new T3.Mesh(pg,mat);raise(prop,(x,z)=>!(x<14.6&&z>12)&&z<28.6);terrace(scene);prop.castShadow=true;prop.receiveShadow=true;scene.add(prop);
 // 산: 사방을 두르는 설산
 const M=new Kit();for(const[r0,h0,cA,cB]of[[150,20,'#b9c9d9','#eef4fa'],[205,40,'#8aa0bf','#e6eef7']]){const N=72,row=[[],[],[]];for(let i=0;i<=N;i++){const a=(i%N)/N*TAU,s=.72+.28*Math.sin(a*3+r0)+.18*Math.sin(a*11+r0*2)+.12*Math.sin(a*23)-(i%N%2)*.1,back=1+.35*Math.max(0,Math.cos(a+2.0));for(const[k,rr,hh]of[[0,r0,-1],[1,r0+22+(i%N%2)*9,h0*.5*s*back],[2,r0+44,h0*s*back]])row[k].push([Math.cos(a)*rr,hh,Math.sin(a)*rr])}
  for(let i=0;i<N;i++)for(let k=0;k<2;k++){const q=[row[k][i],row[k][i+1],row[k+1][i],row[k+1][i+1]];M.tri(k?cB:cA,q[0],q[1],q[2]);M.tri(i%2?cB:cA,q[1],q[3],q[2])}}
 const mm=new T3.Mesh(M.geo(),mat);scene.add(mm);
 // 전광판과 이름판
 const clock=sign(6,2.4,(c,w,h)=>{c.fillStyle='#190f11';c.fillRect(0,0,w,h);c.fillStyle='#ff3b28';c.font=`bold ${h*.85}px monospace`;c.textAlign='center';c.textBaseline='middle';const D=new Date();c.fillText(String(D.getHours()).padStart(2,'0')+':'+String(D.getMinutes()).padStart(2,'0'),w/2,h*.54)});clock.position.set(13.8,4.4,42.5);clock.rotation.y=-Math.PI/2;scene.add(clock);
 const nm=sign(9,3,(c,w,h)=>{c.fillStyle='#a92c20';c.beginPath();c.roundRect(4,4,w-8,h-8,24);c.fill();c.strokeStyle='#fff';c.lineWidth=8;c.stroke();c.fillStyle='#fff';c.font=`${h*.62}px Jua,'Noto Sans KR',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('팔공관',w/2,h*.54)});nm.position.set(-12.7,9.4,72);nm.rotation.y=-Math.PI/2;scene.add(nm);
 for(const k of[-1,1]){const gs=sign(5.6,1.25,(c,w,h)=>{c.fillStyle='#1f4f3c';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=`${h*.68}px Jua,'Noto Sans KR',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('공산중학교',w/2,h*.55)});gs.position.set(-60.5,4.95,-15.8+k*.5);gs.rotation.y=k>0?0:Math.PI;scene.add(gs)}
 const tr=sign(5,1.5,(c,w,h)=>{c.fillStyle='#fffdf0';c.fillRect(0,0,w,h);c.strokeStyle='#2d9a5b';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#1e6b40';c.font=`${h*.52}px Jua,'Noto Sans KR',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('분리수거장',w/2,h*.55)});tr.position.set(51.1,4.7,19.2);tr.rotation.y=-Math.PI/2;scene.add(tr);
 return{build,bmat,bloom(){const A=pg.attributes.color,n=GEO.ico.attributes.position.count*3,P=['#f7b6cb','#f39bb8','#fbd0dd','#ee8bab'].map(c=>new T3.Color(c));for(const s0 of o.tr)for(let i=0;i<4;i++)for(let k=0;k<n;k+=3){const c=P[i];A.array[s0+i*n+k]=c.r;A.array[s0+i*n+k+1]=c.g;A.array[s0+i*n+k+2]=c.b}A.needsUpdate=true}}}

