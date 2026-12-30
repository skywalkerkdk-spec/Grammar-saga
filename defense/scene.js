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
// 정문에서 들어와 본관 앞을 지나 급식실 앞에 모였다가 갈라진다.
// 1) 급식실 계단을 올라 왼쪽(본관 동편)으로  2) 급식실 오른쪽(남관 앞)으로  3) 팔공관 앞으로  4) 운동장을 돌아서
const IN=[[-60.5,-31],[-60.5,-18],[-59.4,-13.2],[-53.5,-11],[-45,-8.6],[-42.2,-2],[-39.8,4],[-33,7.4],[-20,7.5],[-4,7.5],[3.6,8.6],[7.4,12.6],[8,17]];
const BACK=[[42.2,13.5],[39,8.8],[33.5,7],[30.4,4.6],[29.25,.6]];
const WAY=[
[...IN,[9.6,18.1],[12.3,18.1],[13.6,16.4],[13.7,12.6],[15.2,9],[19,7.6],[23.6,7.3],[27.8,5.4],[29.25,.6]],
[...IN,[8.2,24],[10,30],[15.5,32.1],[25,32.1],[35,31.3],[42.2,26.4],[43.6,18],...BACK],
[...IN,[8.2,23],[8.6,35],[8.8,48],[11.5,56.3],[18,59.5],[28,59.7],[39,59.2],[46.5,54],[48.3,44],[47.8,32],[44.8,22],...BACK],
[[-60.5,-31],[-60.5,-18],[-60.9,-8],[-61.4,1],[-61.5,10],[-61,26],[-58,42],[-51,54],[-40,61],[-27,62.3],[-14,60.3],[0,59.3],[10,59.3],[18,59.5],[28,59.7],[39,59.2],[46.5,54],[48.3,44],[47.8,32],[44.8,22],...BACK]];
const curve=P=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],d=P[i+1],e=P[i+2]||d;for(let k=0;k<12;k++){const t=k/12,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t2+(3*b[j]-a[j]-3*d[j]+e[j])*t3)))}}o.push(P[P.length-1].slice());let s=0;const r=o.map((p,i)=>{if(i)s+=Math.hypot(p[0]-o[i-1][0],p[1]-o[i-1][1]);return[p[0],p[1],s]});r.len=s;return r};
const ROUTES=[];
const at=(R,d)=>{let a=0,b=R.length-1;d=Math.max(0,Math.min(R.len,d));while(b-a>1){const m=a+b>>1;R[m][2]<=d?a=m:b=m}const p=R[a],q=R[b],t=(d-p[2])/(q[2]-p[2]||1),dx=q[0]-p[0],dz=q[1]-p[1];return[p[0]+dx*t,p[1]+dz*t,Math.atan2(dx,dz)]};
const ROADS=WAY.map(w=>curve(w));
const apart=(R,o,d)=>{const p=at(R,d);let m=99;for(let k=0;k<o.len;k+=.8){const q=at(o,k);m=Math.min(m,Math.hypot(p[0]-q[0],p[1]-q[1]))}return m>1.7};
ROUTES.push(...ROADS);
// ---- 땅 높이: 급식실과 본관 동편은 운동장·본관 서편보다 한 단 높다 ----
const UP=1,ss=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const STEP={x0:11,x1:12.4,z0:16.7,z1:19.3}; // 급식실 앞 작은 계단
function groundH(x,z){if(x>STEP.x0&&x<=STEP.x1&&z>STEP.z0&&z<STEP.z1)return UP*Math.min(1,Math.ceil((x-STEP.x0)/(STEP.x1-STEP.x0)*4)/4);
 const e=1-ss((x-37)/6);if(x<=12.4)return 0;if(z<10.4)return UP*e*ss((z+8)/7);return UP*e*(1-ss((z-26.5)/2.1))}
const raise=(m,ok=()=>true)=>{if(!m?.geometry)return;const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);if(ok(x,z))P.setY(i,P.getY(i)+groundH(x,z))}P.needsUpdate=true;m.geometry.computeBoundingSphere()};
// 급식실 옆 좁은 통로에서는 길과 몬스터 폭을 줄인다
const slim=(x,z)=>1-.58*ss((x-9.6)/1.2)*(1-ss((x-15)/2))*ss((z-9)/2.5)*(1-ss((z-20.5)/1.5));
// 유닛 자리 = 교실. [x, z, 바닥 높이, 교실 이름, 짧은 이름, 층, 창이 보는 방향(z)]
const LW=35/4,RW=30/4; // 본관 왼쪽·오른쪽 날개의 교실 한 칸 너비(창문 묶음 2개 / 1개)
const L=(n,f,a,b)=>[-38+LW*(n-.5),f===1?3.45:1.5,f===1?.1:3.9,a,b,f,1],Rr=(n,a,b,f=2)=>[3+RW*(n-.5),f===1?3.45:1.5,(f===1?.1:3.9)+UP,a,b,f,1],N=(n,f,a,b)=>[14+7*(n-.5),[34.4,35.5,36.6][f-1],[.1,3.75,7.05][f-1],a,b,f,-1];
const Sp=(n,f,a,b)=>[14+7*(n-.5),f===1?55.6:53.4,[.1,3.75,7.05][f-1],a,b,f,1];
const SLOTS=[
L(1.5,1,'도서실','도서실'),L(3,2,'2학년 1반','2-1'),L(4,2,'2학년 2반','2-2'),
Rr(1,'2학년 3반','2-3'),Rr(2,'1학년 1반','1-1'),Rr(3,'1학년 2반','1-2'),Rr(4,'1학년 3반','1-3'),
Sp(1,1,'과학실','과학실'),Sp(4,1,'미술실','미술실'),
N(1,2,'3학년 1반','3-1'),N(2,2,'3학년 2반','3-2'),N(3,2,'3학년 3반','3-3'),
Sp(1,3,'음악실','음악실'),Sp(2,3,'진로실','진로실'),Sp(3,3,'영어실','영어실'),Sp(4,3,'WE클래스','WE클래스'),N(4,2,'남관 교무실','남관교무실'),
L(3,1,'교장실','교장실'),L(4,1,'행정실','행정실'),L(1.5,2,'역사자료실','역사자료실'),
Rr(1,'팔공모둠방','모둠방',1),Rr(2,'회의실','회의실',1),Rr(3,'보건실','보건실',1),
[3,66.5,9.35,'팔공관 옥상','팔공관',4,0],
[18.4,20.2,2.3+UP,'급식실 옥상','급식실',1,0],[55.6,19.2,4.15,'분리수거장 지붕','분리수거장',1,0],
[-54.4,27.6,.1,'축구 골대 옆','축구 골대',1,0],[-55.2,58.2,.1,'농구장','농구장',1,0]];
const ROUTECOL=['#dc402a','#2f6fe0','#12935a','#8a4bd0'];

function ribbon(K,R,d0,d1,w,y,col){let L=null;const M=6;for(let d=d0;d<=d1+.01;d+=.6){const[x,z,a]=at(R,d),n=slim(x,z)*w,q=[];for(let k=0;k<=M;k++){const u=(k/M*2-1)*n;q.push([x+Math.cos(a)*u,y,z-Math.sin(a)*u])}if(L)for(let k=0;k<M;k++){K.tri(col,L[k],L[k+1],q[k]);K.tri(col,L[k+1],q[k+1],q[k])}L=q}}
function win(K,x,y,z,w,h,ax,s=1){ // 벽에 붙는 흰 창틀 창문. ax: 벽이 보는 축
 if(ax==='z'){K.box('#fff',x-w/2-.1,y-.1,z,x+w/2+.1,y+h+.1,z+s*.12);K.box('#6f90a8',x-w/2,y,z,x+w/2,y+h,z+s*.17);K.box('#fff',x-.05,y,z,x+.05,y+h,z+s*.2)}
 else{K.box('#fff',x,y-.1,z-w/2-.1,x+s*.12,y+h+.1,z+w/2+.1);K.box('#6f90a8',x,y,z-w/2,x+s*.17,y+h,z+w/2);K.box('#fff',x,y,z-.05,x+s*.2,y+h,z+.05)}}
function arch(K,x0,z0,x1,z1,w,h=3){const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),g=new Kit();const N=6;for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,f=t=>[(t-.5)*w,h+Math.sin(t*Math.PI)*.9];const p=f(t0),q=f(t1),m=(u,l)=>[x0+Math.sin(a)*l+Math.cos(a)*u[0],u[1],z0+Math.cos(a)*l-Math.sin(a)*u[0]];K.tri('#f3f9ff',m(p,0),m(q,0),m(p,L));K.tri('#f3f9ff',m(q,0),m(q,L),m(p,L))}
 for(const l of[.4,L-.4])for(const u of[-w/2+.1,w/2-.1])K.add('cyl','#7a8891',x0+Math.sin(a)*l+Math.cos(a)*u,h/2,z0+Math.cos(a)*l-Math.sin(a)*u,.09,h,.09)}
function tree(K,x,z,s,pine,y=0){K.add('cyl','#5e4c42',x,y+s*.5,z,s*.11,s,s*.11);if(pine){for(let i=0;i<3;i++){K.add('cone6','#3f5f4e',x,y+s*(1.1+i*.6),z,s*(.95-i*.24),s*.95,s*(.95-i*.24),0,i);K.add('cone6','#eff6fb',x,y+s*(1.27+i*.6),z,s*(.72-i*.2),s*.68,s*(.72-i*.2),0,i+.4)}}
 else for(let i=0;i<4;i++)K.add('ico',['#f4f9fd','#dbe6f1','#e8f0f7','#c8d6e4'][i],x+(rnd()-.5)*s*.9,y+s*(1.15+rnd()*.65),z+(rnd()-.5)*s*.9,s*.55,s*.48,s*.55,rnd()*3,rnd()*3)}
const shrub=(K,x,z,r)=>{K.add('ico1','#566a4c',x,r*.5,z,r,r*.75,r);K.add('ico1','#f6fafd',x,r*.72,z,r*.86,r*.62,r*.86)};
function carM(K,x,z,col,ry){const c=Math.cos(ry),s=Math.sin(ry),A=(g,co,dx,y,dz,a,b,d)=>K.add(g,co,x+dx*c+dz*s,y,z-dx*s+dz*c,a,b,d,0,ry);A('box',col,0,.75,0,1.8,.7,4.2);A('box','#3c5264',0,1.35,.1,1.55,.6,2.3);A('box','#f8fbfd',0,1.7,.1,1.5,.12,2.1);for(const i of[-.9,.9])for(const k of[-1.3,1.3])A('ico1','#1c242b',i,.4,k,.18,.42,.42)}
function sign(w,h,draw,px=64){const c=document.createElement('canvas');c.width=w*px;c.height=h*px;const g=c.getContext('2d');draw(g,c.width,c.height);const t=new T3.CanvasTexture(c);t.anisotropy=4;return new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:t,transparent:true}))}

function terrace(scene){const k=new Kit(),S=.5,V=(x,z)=>[x,groundH(x,z)+.055,z];
 for(let x=12.5;x<43;x+=S)for(let z=-8;z<28.7;z+=S){const q=[V(x+.001,z),V(x+S-.001,z),V(x+.001,z+S-.001),V(x+S-.001,z+S-.001)];if(q.every(p=>p[1]<.06))continue;const pave=z>=10.4&&z<26.5&&x<30.5,dark=z>=22&&!pave,c=pave?((Math.floor(x)+Math.floor(z))%2?'#b4b1a6':'#aaa79c'):dark?((Math.floor(x)+Math.floor(z))%2?'#6d7982':'#5d6871'):'#64806f';k.tri(c,q[0],q[1],q[2]);k.tri(c,q[1],q[3],q[2])}
 // 옹벽: 급식실 앞(운동장 쪽)과 길 옆
 const wall=(a,b,c,d)=>{const n=Math.ceil(Math.hypot(c-a,d-b)/.5);for(let i=0;i<n;i++){const f=t=>[a+(c-a)*t/n,b+(d-b)*t/n],[x,z]=f(i),[u,w]=f(i+1),h=groundH(Math.max(x,a===c?12.45:x),a===c?z:10.3)+.1,g=groundH(Math.max(u,a===c?12.45:u),a===c?w:10.3)+.1;if(h<.13&&g<.13)continue;k.box('#8f8a80',Math.min(x,u)-.1,0,Math.min(z,w)-.1,Math.max(x,u)+.1,Math.max(h,g),Math.max(z,w)+.1);k.box('#d9d4c6',Math.min(x,u)-.14,Math.max(h,g),Math.min(z,w)-.14,Math.max(x,u)+.14,Math.max(h,g)+.08,Math.max(z,w)+.14)}};
 wall(12.4,.2,12.4,STEP.z0);wall(12.4,STEP.z1,12.4,28);
 for(let i=0;i<4;i++){const w=(STEP.x1-STEP.x0)/4;k.box(i%2?'#c9c4b8':'#d6d1c4',STEP.x0+i*w,0,STEP.z0,STEP.x1+.05,UP*(i+1)/4+.05,STEP.z1);k.box('#e8b93a',STEP.x0+i*w,UP*(i+1)/4+.05,STEP.z0,STEP.x0+i*w+.07,UP*(i+1)/4+.062,STEP.z1)}
 for(const z of[STEP.z0-.12,STEP.z1+.12]){for(const[x,y]of[[STEP.x0,0],[STEP.x1,UP]])k.add('cyl','#59656e',x,y+.5,z,.045,1,.045);k.add('box','#59656e',(STEP.x0+STEP.x1)/2,UP/2+1,z,Math.hypot(STEP.x1-STEP.x0,UP),.07,.07,0,0,Math.atan2(UP,STEP.x1-STEP.x0))}
 // 난간
 for(const[a,b]of[[4,STEP.z0-.3],[STEP.z1+.3,26.2]]){k.box('#59656e',12.36,UP+.95,a,12.44,UP+1.02,b);for(let z=a;z<=b+.01;z+=(b-a)/Math.round((b-a)/1.5))k.add('cyl','#59656e',12.4,UP+.55,z,.035,.95,.035)}
 const m=k.mesh();m.receiveShadow=true;m.castShadow=true;scene.add(m);
 const sg=sign(5,.8,(g,w,h)=>{g.fillStyle='#1f3d5a';g.beginPath();g.roundRect(0,0,w,h,12);g.fill();g.fillStyle='#fff';g.font=`700 ${h*.42}px 'Noto Sans KR',sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('교무실 문은 급식실 계단으로 ▶',w/2,h*.54)});sg.position.set(12.28,1.25,7.3);sg.rotation.y=-Math.PI/2;scene.add(sg)}

function buildWorld(scene){
 const g=new Kit(); // 바닥
 g.add('disc','#d3e0ea',0,-.12,0,260,260,1,-Math.PI/2);
 g.box('#64806f',-66,-.5,-15,62,0,94);
 for(let x=-64;x<62;x+=4)g.box('#5b7666',x,0,-15,x+.12,.015,80);for(let z=-14;z<80;z+=4)g.box('#5b7666',-66,0,z,62,.015,z+.12);
 g.box('#5d6871',9,0,22,62,.03,94);for(let i=0;i<26;i++)for(let k=0;k<28;k++)if((i+k)%2)g.box('#6d7982',10+i*2,.03,23+k*2,11+i*2,.045,24+k*2);
 g.add('disc','#d9d5c8',-24,.05,36,29.6,22.6,1,-Math.PI/2);g.add('disc','#b8976c',-24,.07,36,29,22,1,-Math.PI/2);
 for(let i=0;i<70;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*.9;g.add('disc',['#c3a37a','#ab8a60','#dfd6c8'][i%3],-24+Math.cos(a)*r*27,.08+i*.0004,36+Math.sin(a)*r*20,1+rnd()*2.6,.5+rnd(),1,-Math.PI/2,0,0)}
 // 몬스터 길
 const P=new Kit();ROADS.forEach((R,i)=>ribbon(P,R,0,R.len,2.35,.12+i*.004,'#f6f9fb'));ROADS.forEach((R,i)=>ribbon(P,R,0,R.len,1.95,.15+i*.004,'#e2d1b4'));
 g.box('#1f8558',-65,.02,61.5,-49,.05,74.5);for(const[x0,z0,x1,z1]of[[-64.6,61.9,-49.4,62.05],[-64.6,73.95,-49.4,74.1],[-64.6,61.9,-64.45,74.1],[-49.55,61.9,-49.4,74.1],[-57.08,61.9,-56.92,74.1]])g.box('#fff',x0,.05,z0,x1,.07,z1);for(const x of[-64.6,-53.4])g.box('#2fa06d',x,.05,65.8,x+4,.065,70.2);
 // 주차장
 for(let i=2;i<7;i++)g.box('#f4f7f6',-64+i*3.2,.02,-3.5,-63.85+i*3.2,.05,2.5);
 g.box('#2d74c4',-47.8,.02,-3.4,-45,.05,2.3);g.box('#fff',-46.8,.05,-1.6,-46,.07,.4);
 const ground=new T3.Mesh(g.geo(),mat);ground.receiveShadow=true;const road=P.mesh();raise(road);road.receiveShadow=true;scene.add(ground,road);

 const b=new Kit(),cream='#f4f0d6',grey='#6d7983',red='#d8402b';
 // ===== 본관: 왼쪽 날개, 유리 현관, 오른쪽 날개 =====
 const wing=(x0,x1,n)=>{b.box(cream,x0,0,-10,x1,7.4,0);b.box('#fdfeff',x0-.15,7.4,-10.15,x1+.15,7.75,.15);const s=(x1-x0)/n;for(const[z,k]of[[0,1],[-10,-1]])for(let i=0;i<n;i++){const x=x0+s*(i+.5);
   b.box(grey,x-s*.42,.6,z,x+s*.42,3.2,z+k*.06);win(b,x-s*.27,1.3,z,s*.24,1.5,'z',k);win(b,x+s*.25,1.3,z,s*.24,1.5,'z',k);
   win(b,x-s*.27,4.7,z,s*.24,1.6,'z',k);win(b,x+s*.25,4.7,z,s*.24,1.6,'z',k);b.box(red,x-s*.11,4.6,z,x+s*.09,6.4,z+k*.22);for(let j=0;j<4;j++)b.box('#b23222',x-s*.11,4.75+j*.42,z,x+s*.09,4.83+j*.42,z+k*.26)}b.box('#4d5963',x0,0,-10.05,x1,.5,.05)};
 const up=f=>{const n=b.p.length;f();for(let i=n+1;i<b.p.length;i+=3)b.p[i]+=UP};
 wing(-38,-3,8);up(()=>wing(3,33,4));b.box(cream,3,0,-10,33,UP,0);b.box('#4d5963',3,0,-10.05,36,UP+.3,.04);
 b.box('#55626c',-38.12,0,-10,-38,2.6,0);b.box('#a92c20',-38.2,4,-6,-38,7,-4.6);
 for(const x of[-22,-20.6,-12,-10.8,10,17,24])b.box('#cfd6da',x,7.7,-4,x+1,x>3?9.1+UP:9.1,-2.8);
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
 for(let i=z0;i<b.p.length;i+=3){b.p[i]=20.5+(b.p[i]-20.5)*.82;b.p[i+1]=b.p[i+1]*.55+UP;b.p[i+2]=19.5+(b.p[i+2]-12.5)*.82}}
 {const z0=b.p.length;
 // ===== 벽돌 건물 =====
 b.box('#965f4e',14,0,35,42,5.5,49);b.box('#9da39b',14,5.5,35,42,11,49);b.box('#fdfeff',13.8,11,34.8,42.2,11.4,49.2);b.box('#c3b796',13.7,10.7,34.7,42.3,11,49.3);
 for(let i=0;i<9;i++)b.box('#ab7461',13.95,.4+i*.58,34.95,42.05,.48+i*.58,49.05);for(let i=1;i<4;i++)b.box('#848b84',13.96,5.5+i*1.35,34.96,42.04,5.6+i*1.35,49.04);
 for(let i=0;i<8;i++)for(let k=0;k<3;k++){const x=14+i*3.5+(i%2?1.45:2.05);win(b,x,1.3+k*3.3,35,2.1,1.8,'z',-1);win(b,x,1.3+k*3.3,49,2.1,1.8,'z',1)}
 for(let i=z0+2;i<b.p.length;i+=3)b.p[i]+=3}
 // 교실 발코니(유닛 자리)
 for(const[x,z,y,nm,,f,n]of SLOTS){if(!n){b.box('#dc402a',x-2,y-.1,z-2,x+2,y+.03,z+2);continue}if(f===1&&y>1)b.box('#c9c4b8',x-1.5,0,0,x+1.5,y-.2,z+1.2);const w=z>40?52:n>0?0:38,hw=nm==='도서실'||nm==='역사자료실'?7.4:1.7;b.box('#fdfeff',x-hw,y-.2,Math.min(w,z+n*1.55),x+hw,y+.02,Math.max(w,z+n*1.55));if(f>1)b.box('#8a98a2',x-1.5,y-.5,Math.min(w,z+n*.9),x+1.5,y-.2,Math.max(w,z+n*.9))}
 {const z0=b.p.length;
 // ===== 체육관 =====
 b.box('#d7dcdd',14,0,56,40,9,76);for(let i=1;i<7;i++)b.box('#b9c2c6',13.95,i*1.25,55.95,40.05,i*1.25+.08,76.05);b.box('#b3a489',13.4,5,58,17,12,72);b.box('#fdfeff',14,9,56,40,9.4,76);b.box('#fdfeff',13.2,12,57.8,17.2,12.4,72.2);b.box('#234c50',13.85,.8,61,14,4.4,69);for(const z of[61,65,69])b.box('#fff',13.8,.8,z-.08,14,4.4,z+.08);
 for(let i=z0;i<b.p.length;i+=3){b.p[i]-=26;b.p[i+2]+=7}}
 // 본관 1층 교무실: 몬스터가 노리는 곳
 up(()=>{b.box('#dc402a',26.2,0,0,32.3,3.3,.3);b.box('#fffdf0',26.6,.3,0,31.9,3,.36);b.box('#4a2c1c',27.7,0,0,30.8,2.7,.44);b.box('#6d4630',27.9,.1,0,29.2,2.55,.5);b.box('#6d4630',29.3,.1,0,30.6,2.55,.5);for(const x of[29.02,29.4])b.box('#ffd23e',x,1.2,.5,x+.1,1.6,.58);
 for(const x of[26.2,32.3]){b.add('cyl','#e6ecf0',x,2.2,3.4,.1,4.4,.1);b.box('#dc402a',x,3,3.35,x+(x<29?-1.7:1.7),4.3,3.45)}});
 // 추리 게임과 같은 문: 남관 정문, 본관 계단 문, 팔공관 문, 급식실 바닥
 const door=(x,z,w,h,k,fr='#59656e',gl='#2f6d70')=>{const B=(c,x0,y0,d0,x1,y1,d1)=>b.box(c,x0,y0,Math.min(z+k*d0,z+k*d1),x1,y1,Math.max(z+k*d0,z+k*d1));B(fr,x-w/2-.2,0,0,x+w/2+.2,h+.25,.3);B(gl,x-w/2,.05,.3,x+w/2,h,.36);B('#fff',x-.05,.05,.36,x+.05,h,.42);for(const q of[-1,1])B('#ffd23e',x+q*.22-.04,1,.36,x+q*.22+.04,1.6,.46);B('#c3ccd2',x-w/2-.4,0,.3,x+w/2+.4,.06,1.6)};
 door(24.5,38,4.8,3.2,-1);up(()=>door(34.6,0,1.6,2.7,1));door(7.6,63,4.4,3.3,-1,'#4b5963','#234c50');b.box('#c9c4b8',14.9,0,13.4,25.9,UP+.02,25.7)
 const bmat=mat.clone();const build=new T3.Mesh(b.geo(),bmat);build.castShadow=build.receiveShadow=true;scene.add(build);

 const o=new Kit(); // 소품과 나무
 arch(o,12.9,36,12.9,42,1.8);arch(o,12.9,43,12.9,49,1.8);arch(o,27.7,13,27.7,25.5,1.7,2.1);
 for(const x of[-20.8,-4.4])shrub(o,x,2.1,1);for(const x of[10.6,18,25.1])shrub(o,x,1.9,.8);
 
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
 const prop=new T3.Mesh(o.geo(),mat);raise(prop,(x,z)=>!(x<14.6&&z>12)&&z<28.6);terrace(scene);prop.castShadow=true;prop.receiveShadow=true;scene.add(prop);
 // 산: 사방을 두르는 설산
 const M=new Kit();for(const[r0,h0,cA,cB]of[[150,20,'#b9c9d9','#eef4fa'],[205,40,'#8aa0bf','#e6eef7']]){const N=72,row=[[],[],[]];for(let i=0;i<=N;i++){const a=(i%N)/N*TAU,s=.72+.28*Math.sin(a*3+r0)+.18*Math.sin(a*11+r0*2)+.12*Math.sin(a*23)-(i%N%2)*.1,back=1+.35*Math.max(0,Math.cos(a+2.0));for(const[k,rr,hh]of[[0,r0,-1],[1,r0+22+(i%N%2)*9,h0*.5*s*back],[2,r0+44,h0*s*back]])row[k].push([Math.cos(a)*rr,hh,Math.sin(a)*rr])}
  for(let i=0;i<N;i++)for(let k=0;k<2;k++){const q=[row[k][i],row[k][i+1],row[k+1][i],row[k+1][i+1]];M.tri(k?cB:cA,q[0],q[1],q[2]);M.tri(i%2?cB:cA,q[1],q[3],q[2])}}
 const mm=new T3.Mesh(M.geo(),mat);scene.add(mm);
 // 전광판과 이름판
 const clock=sign(6,2.4,(c,w,h)=>{c.fillStyle='#190f11';c.fillRect(0,0,w,h);c.fillStyle='#ff3b28';c.font=`bold ${h*.85}px monospace`;c.textAlign='center';c.textBaseline='middle';const D=new Date();c.fillText(String(D.getHours()).padStart(2,'0')+':'+String(D.getMinutes()).padStart(2,'0'),w/2,h*.54)});clock.position.set(13.9,4.4,42.5);clock.rotation.y=-Math.PI/2;scene.add(clock);
 const nm=sign(9,3,(c,w,h)=>{c.fillStyle='#a92c20';c.beginPath();c.roundRect(4,4,w-8,h-8,24);c.fill();c.strokeStyle='#fff';c.lineWidth=8;c.stroke();c.fillStyle='#fff';c.font=`${h*.62}px Jua,'Noto Sans KR',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('팔공관',w/2,h*.54)});nm.position.set(-12.7,9.4,72);nm.rotation.y=-Math.PI/2;scene.add(nm);
 for(const k of[-1,1]){const gs=sign(5.6,1.25,(c,w,h)=>{c.fillStyle='#1f4f3c';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=`${h*.68}px Jua,'Noto Sans KR',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('공산중학교',w/2,h*.55)});gs.position.set(-60.5,4.95,-15.8+k*.5);gs.rotation.y=k>0?0:Math.PI;scene.add(gs)}
 const tr=sign(5,1.5,(c,w,h)=>{c.fillStyle='#fffdf0';c.fillRect(0,0,w,h);c.strokeStyle='#2d9a5b';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#1e6b40';c.font=`${h*.52}px Jua,'Noto Sans KR',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('분리수거장',w/2,h*.55)});tr.position.set(51.1,4.7,19.2);tr.rotation.y=-Math.PI/2;scene.add(tr);
 return{build,bmat}}

// 방향에 따라 바뀌는 것: 화살표, 출발문, 방어선
function buildWay(){const k=new Kit();ROUTES.forEach((R,i)=>{for(let d=3;d<R.len-2;d+=4){const sh=ROUTES.map((o,j)=>j!==i&&!apart(R,o,d)),sp=!sh.includes(true);if(sh.slice(0,i).includes(true))continue;const[x,z,a]=at(R,d),c=sp?ROUTECOL[i]:'#fff',f=(u,v)=>[x+Math.sin(a)*v+Math.cos(a)*u,.21,z+Math.cos(a)*v-Math.sin(a)*u];k.tri(c,f(-.9,-.5),f(0,.9),f(0,.2));k.tri(c,f(.9,-.5),f(0,.9),f(0,.2))}});
 const gate=(d,c1,c2)=>{const[x,z,a]=at(ROUTES[0],d),co=Math.cos(a),si=Math.sin(a);for(const u of[-3,3]){k.add('box',c1,x+co*u,2.6,z-si*u,.9,5.2,.9,0,a);k.add('pyr',c2,x+co*u,5.9,z-si*u,.9,1.4,.9,0,a+Math.PI/4)}k.add('box',c1,x,4.9,z,6.6,.9,.7,0,a);for(let i=0;i<6;i++)k.add('box',i%2?c1:c2,x+co*(i-2.5),4.9,z-si*(i-2.5),.98,.7,.8,0,a)};
 gate(15.2,'#8a5546','#f4f0d6');const m=k.mesh();raise(m);return m}

// ---- 모형: 앞은 +z ----
const model=f=>{const k=new Kit();f(k);return k.geo()};
const base=k=>{k.add('cyl','#6d7b86',0,.2,0,2,.4,2);k.add('cyl','#f6fafd',0,.46,0,1.85,.2,1.85)};
const TOWM={
chalk:model(k=>{base(k);k.box('#8a5a35',-1.75,1.3,-.25,1.75,3.9,.05);k.box('#2e6b4f',-1.5,1.55,0,1.5,3.65,.15);k.box('#fff',-1.1,3,.15,.2,3.12,.2);k.box('#f8e27a',-1.1,2.5,.15,.9,2.62,.2);k.box('#fff',-1.1,2,.15,-.2,2.12,.2);for(const x of[-1.2,1.2])k.box('#6b4426',x-.12,.5,-.3,x+.12,1.4,0);k.add('cyl','#fff',0,4.3,.1,.2,1.3,.2,0,0,1.57)}),
snow:model(k=>{base(k);k.add('cyl','#d8301f',0,2,0,.95,2.9,.95);k.add('sph','#d8301f',0,3.45,0,.95,.55,.95);k.add('cyl','#fff',0,2,0,.97,.9,.97);k.box('#d8301f',-.35,1.75,.9,.35,2.25,1.02);k.add('cyl','#2c3840',0,4.05,0,.3,.5,.3);k.box('#2c3840',-.2,4.25,-.9,.2,4.45,.5);k.box('#ffd23e',-.12,4.5,-.7,.12,4.62,.5);k.add('cyl','#22303b',.95,3.3,.5,.13,2,.13,.5,0,-.35);k.add('cone','#22303b',1.2,2.6,1.35,.35,.9,.35,-1.57);for(const[x,y,r]of[[1.2,2.7,.35],[1.45,2.4,.28],[.95,2.35,.25]])k.add('sph','#fff',x,y,1.95,r,r,r)}),
brush:model(k=>{base(k);k.box('#2b2f36',-1.5,.55,-1,1.5,1,1.1);k.box('#0e1014',-1.2,1,-.7,1.2,1.06,.8);k.add('cyl','#b98146',.1,3.6,0,.2,3.4,.2,.25,0,-.22);k.add('cyl','#dc402a',.48,5.2,.42,.24,.3,.24,.25,0,-.22);k.add('sph','#f4efe2',-.35,1.85,-.45,.42,.55,.42);k.add('cone','#14161b',-.45,1.4,-.55,.42,.95,.42,Math.PI+.25,0,.22)}),
card:model(k=>{base(k);['#2f6fc4','#dc402a','#12935a'].forEach((c,i)=>k.box(c,-1.2+i*.1,.55+i*.38,-.8,1.2-i*.1,.9+i*.38,.8));[[-1.1,.35,'#ffd23e'],[0,0,'#ffffff'],[1.1,-.35,'#8fd0ff']].forEach(([x,r,c])=>{k.add('box',c,x,3,.2-Math.abs(x)*.2,.95,1.4,.12,0,0,r);k.add('box','#22303b',x,3.05,.3-Math.abs(x)*.2,.5,.12,.06,0,0,r);k.add('box','#22303b',x*.98,2.8,.3-Math.abs(x)*.2,.35,.1,.06,0,0,r)});k.add('cyl','#4a2f8f',0,4,-.1,1,.12,1);k.add('cone','#5b3bb0',0,4.9,-.15,.68,1.8,.68,-.12);k.add('cyl','#ffd23e',0,4.2,-.1,.67,.18,.67)}),
compass:model(k=>{base(k);k.add('cyl','#c3ccd2',-.7,2.3,0,.17,3.6,.17,0,0,-.38);k.add('cyl','#c3ccd2',.7,2.3,0,.17,3.6,.17,0,0,.38);k.add('sph','#ffb400',0,4.05,0,.5,.5,.5);k.add('cyl','#3a474f',0,4.75,0,.14,1,.14);k.add('cone','#3a474f',-1.42,.72,0,.18,.6,.18,Math.PI);k.add('cyl','#f0b429',1.2,1.35,0,.27,1.5,.27,0,0,.38);k.add('cone','#22303b',1.52,.6,0,.25,.5,.25,Math.PI);k.box('#8d9aa3',-.65,2.5,-.08,.65,2.68,.08)}),
gaya:model(k=>{base(k);k.box('#5a3520',-1.6,.55,-.4,-1.2,1.7,.4);k.box('#5a3520',1.2,.55,-.4,1.6,1.7,.4);k.add('box','#b9763a',0,2.15,.1,4.3,.35,1.35,.35);k.add('box','#7a4522',-2.1,2.15,.1,.25,.5,1.45,.35);k.add('box','#7a4522',2.1,2.15,.1,.25,.5,1.45,.35);for(let i=0;i<6;i++){const z=-.45+i*.2,y=2.42-z*.36;k.add('box','#fff7df',0,y+.13,z+.12,4,.04,.04);k.add('cone6','#f4efe2',-1.3+i*.5,y+.02,z+.12,.12,.3,.12)}for(const x of[-2.1,2.1])k.add('sph','#dc402a',x,1.6,.9,.16,.35,.16)}),
globe:model(k=>{base(k);k.add('cyl','#7a4522',0,.75,0,1,.4,1);k.add('cyl','#7a4522',0,1.15,0,.2,.6,.2);k.add('sph','#2f8fe0',0,2.9,0,1.45,1.45,1.45);for(const[x,y,z,a,b,d]of[[.5,3.6,1,.55,.35,.3],[-.7,3.1,1.05,.5,.6,.3],[.75,2.4,1,.45,.5,.3],[-1.2,2.8,-.5,.3,.7,.6],[.4,3.3,-1.2,.8,.6,.3],[1.3,3.1,-.2,.2,.6,.5],[-.3,2.1,-1.1,.5,.4,.3]])k.add('sph','#4fae4f',x,y,z,a,b,d);k.add('cyl','#ffd23e',0,2.9,0,.07,3.8,.07,0,0,.4);k.add('tor','#c9a23a',0,2.9,0,1.68,1.68,.9,0,0,.4)}),
code:model(k=>{base(k);k.box('#8a5a35',-1.5,.55,-.9,1.5,1.35,.9);k.box('#59656e',-1.4,1.35,-.75,1.4,1.52,.95);for(let i=0;i<3;i++)k.box('#dfe6ea',-1.15,1.52,-.35+i*.32,1.15,1.57,-.13+i*.32);k.add('box','#59656e',0,2.5,-1,2.8,2,.16,-.22);k.add('box','#1d1438',0,2.5,-.89,2.5,1.7,.06,-.22);k.add('box','#7cf0a0',-.45,2.95,-.94,1.2,.13,.06,-.22);k.add('box','#ffd23e',-.2,2.65,-.87,1.3,.13,.06,-.22);k.add('box','#8fd0ff',-.55,2.35,-.8,1,.13,.06,-.22);k.add('box','#ff9ad0',.1,2.05,-.74,1.5,.13,.06,-.22);k.add('box','#b48cff',.25,4.35,-1.1,.35,.9,.16,0,0,-.5);k.add('box','#b48cff',-.05,3.85,-1.1,.35,.8,.16,0,0,.45)}),
mic:model(k=>{base(k);k.box('#7a4522',-1.1,.55,-.6,1.1,2.7,.6);k.box('#a0622f',-1.3,2.7,-.8,1.3,2.95,.8);k.box('#ffd23e',-.4,1.3,.6,.4,2.1,.68);k.add('cyl','#59656e',0,3.5,.2,.08,1.2,.08,.25);k.add('sph','#22303b',0,4.25,.4,.42,.52,.42);k.add('cyl','#c3ccd2',0,3.95,.33,.36,.16,.36,.25);k.box('#fff',-.9,2.96,-.3,-.2,3.02,.5)}),
turtle:model(k=>{base(k);k.box('#7a4522',-1.25,.7,-1.9,1.25,1.7,1.7);k.add('cone6','#7a4522',0,1.2,2.1,1.2,1.2,.5,1.57);k.add('sph','#4f6b52',0,1.75,-.1,1.4,1.05,1.95);for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)k.add('cone','#dfe6ea',x*.7,2.75-Math.abs(x)*.35-Math.abs(z)*.18,z*.95-.1,.1,.5,.1);for(const sd of[-1,1])for(let z=-1;z<=1;z++){k.add('cyl','#22303b',sd*1.35,1.3,z*.95,.17,.4,.17,0,0,1.57);k.add('box','#c99a5b',sd*1.7,.85,z*.95+.45,1,.1,.18,0,0,-sd*.35)}k.add('cyl','#3f8a5a',0,2.2,2,.32,1.3,.32,.5);k.add('box','#3f8a5a',0,2.95,2.55,.7,.6,1);k.box('#dc402a',-.25,2.7,3,.25,2.85,3.25);for(const x of[-.22,.22]){k.add('sph','#ffd23e',x,3.2,2.8,.13,.13,.13);k.add('cone','#ffd23e',x,3.45,2.35,.1,.5,.1,-.5)}k.add('cyl','#8a5a35',0,3.6,-.4,.1,2.2,.1);k.box('#f6f3da',-.8,3.4,-.42,.8,4.6,-.32);k.box('#dc402a',-.8,3.9,-.44,.8,4.1,-.3)}),
ladle:model(k=>{base(k);k.add('cyl','#c3ccd2',0,1.5,0,1.5,1.9,1.5);k.add('cyl','#8d9aa3',0,2.45,0,1.6,.15,1.6);k.add('cyl','#e8862e',0,2.5,0,1.4,.12,1.4);for(const[x,z]of[[.5,.4],[-.6,.2],[0,-.7]])k.add('sph','#ffd23e',x,2.6,z,.25,.15,.25);k.add('cyl','#59656e',.4,3.6,-.3,.1,2.8,.1,.5);k.add('sph','#dfe6ea',.4,4.8,.4,.6,.4,.6);for(const x of[-1.7,1.7])k.box('#3a474f',x-.2,1.7,-.4,x+.2,1.95,.4)}),
speak:model(k=>{base(k);k.add('cyl','#56646e',0,1.8,0,.2,2.8,.2);for(let i=0;i<4;i++){const a=i*Math.PI/2;k.add('cone','#f5f1dc',Math.sin(a)*.9,3.6,Math.cos(a)*.9,.95,1.5,.95,-Math.PI/2*Math.cos(a),0,Math.PI/2*Math.sin(a));k.add('sph','#dc402a',Math.sin(a)*1.6,3.6,Math.cos(a)*1.6,Math.abs(Math.cos(a))*.7+.12,.8,Math.abs(Math.sin(a))*.7+.12)}k.add('sph','#ffd23e',0,4.7,0,.3,.3,.3)}),
flask:model(k=>{base(k);k.add('cone','#d8eef8',0,1.75,0,1.55,2.5,1.55);k.add('cone','#7fc93f',0,1.5,0,1.62,1.9,1.62);k.add('cyl','#d8eef8',0,3.2,0,.45,1.6,.45);k.add('cyl','#59656e',0,4.05,0,.6,.18,.6);for(const[x,y]of[[.2,4.5],[-.2,4.9],[.1,5.3]])k.add('sph','#b5ea78',x,y,0,.2,.2,.2)}),
ball:model(k=>{base(k);k.box('#2f6fc4',-1.1,.5,-1.1,1.1,1.5,1.1);k.add('cyl','#22303b',0,2.3,.5,.75,2.6,.75,.95);k.add('cyl','#7fb1ea',0,2.4,.6,.8,.4,.8,.95);k.add('sph','#fff',0,3.05,1.6,.72,.72,.72);for(const[x,y]of[[0,0],[.45,.35],[-.45,.35],[.3,-.45],[-.3,-.45]])k.add('sph','#22303b',x,3.15+y,2.18-Math.abs(x)*.35-Math.abs(y)*.3,.17,.17,.12)})};
const eye=(k,y,z,g,s)=>{for(const x of[-g,g]){k.add('sph','#fff',x,y,z,s,s*1.15,s*.6);k.add('sph','#1d262d',x,y,z+s*.45,s*.5,s*.6,s*.35)}};
const FOEM={
sleep:model(k=>{k.add('sph','#8f78d6',0,1,0,1.15,1.1,1.05);k.add('cyl','#7a63c4',0,.15,0,1.15,.3,1.1);for(const x of[-.4,.4])k.box('#2a1f55',x-.22,1.15,.9,x+.22,1.25,1.08);k.add('sph','#2a1f55',0,.75,.97,.16,.2,.1);k.add('cone','#4f8fe0',0,2.3,-.1,.85,1.4,.85,-.25);k.add('sph','#fff',0,2.95,-.28,.25,.25,.25);k.add('cyl','#fff',0,1.75,0,.88,.22,.88)}),
late:model(k=>{k.add('sph','#f0fbff',0,1.7,0,.85,.9,.85);k.add('cyl','#f0fbff',0,1.1,0,.85,1.2,.85);for(let i=0;i<6;i++){const a=i*TAU/6;k.add('cone','#d5effa',Math.sin(a)*.5,.3,Math.cos(a)*.5,.3,.7,.3,Math.PI)}eye(k,1.85,.75,.32,.24);k.add('sph','#3d7f9e',0,1.35,.8,.16,.24,.1);k.box('#dc402a',-.55,.8,-1.3,.55,2,-.7);k.box('#f3cf8c',-.9,1.42,.75,-.3,1.6,1.4)}),
work:model(k=>{for(const x of[-.55,.55])k.box('#4a2c17',x-.2,0,-.2,x+.2,.5,.3);['#d85a3c','#3f86c8','#e7b53a'].forEach((c,i)=>{k.box(c,-1.25+i*.08,.5+i*.75,-.85,1.25-i*.08,1.2+i*.75,.85);k.box('#fff',-1.15+i*.08,.6+i*.75,-.95,1.35-i*.08,1.1+i*.75,.78)});eye(k,1.75,.9,.45,.32);k.box('#3a2616',-.85,2.15,.88,-.2,2.28,1.05);k.box('#3a2616',.2,2.15,.88,.85,2.28,1.05);k.box('#fff',-.5,.75,.86,.5,1,.98)}),
phone:model(k=>{for(const x of[-.3,.3])k.box('#0c1318',x-.12,0,-.1,x+.12,.5,.25);k.box('#22303b',-.8,.45,-.2,.8,2.9,.15);k.box('#ff6fae',-.66,.65,.15,.66,2.7,.2);k.box('#7fe0ff',-.66,.65,.16,.66,1.1,.22);eye(k,2,.25,.3,.23);k.box('#1d262d',-.3,1.4,.2,.3,1.5,.26)}),
rat:model(k=>{k.add('sph','#8d949c',0,.75,0,.7,.65,1.1);k.add('cone','#8d949c',0,.75,1.25,.42,.9,.42,1.57);k.add('sph','#ff8fa3',0,.75,1.72,.13,.13,.13);for(const x of[-.4,.4]){k.add('sph','#ffb7c5',x,1.35,.55,.32,.34,.12);k.add('sph','#1d262d',x*.55,1.02,1.15,.1,.12,.08)}k.add('cyl','#ff9fb0',0,.6,-1.5,.07,1.4,.07,1.2);k.add('box','#ffd23e',0,1.42,-.15,.7,.12,.9);k.box('#dc402a',-.3,1.48,-.35,.3,1.75,.05)}),
bat:model(k=>{k.add('sph','#4b3b78',0,1.1,0,.8,.85,.7);for(const x of[-1,1]){k.add('box','#3a2c60',x*1.35,1.35,-.1,1.4,.1,.9,0,0,x*.35);k.add('cone6','#3a2c60',x*2,1.2,-.1,.4,1,.12,Math.PI);k.add('cone6','#4b3b78',x*.42,2,0,.24,.6,.2)}eye(k,1.25,.62,.3,.24);for(const x of[-.15,.15])k.add('cone','#fff',x,.75,.66,.07,.22,.07,Math.PI);k.add('box','#ffd23e',.15,1.75,.55,.18,.55,.08,0,0,-.5);k.add('box','#ffd23e',-.05,1.45,.62,.18,.5,.08,0,0,.4)}),
eraser:model(k=>{k.box('#ff9ab0',-.95,0,-.6,.95,1,.6);k.box('#2f6fc4',-1,1,-.65,1,2,.65);k.box('#fff',-1.02,1.35,-.67,1.02,1.65,.67);k.box('#ff9ab0',-.95,2,-.6,.95,2.25,.6);eye(k,.62,.6,.36,.24);k.box('#7a2a3c',-.25,.2,.58,.25,.3,.66)}),
ninja:model(k=>{k.add('sph','#23262e',0,1.75,0,.78,.78,.74);k.add('box','#f3cf9e',0,1.82,.55,1.05,.32,.4);eye(k,1.82,.76,.26,.17);k.add('cone','#23262e',0,.75,0,.8,1.5,.7);k.box('#dc402a',-.82,2.05,-.75,.82,2.25,.6);k.add('box','#dc402a',.4,2,-1.05,.2,.1,.9,.4,.4);k.add('box','#dc402a',.1,1.8,-1.1,.2,.1,.9,.6,.1);k.add('box','#fffdf2',.95,1.1,.45,.6,.8,.06,0,-.3);for(let i=0;i<3;i++)k.add('box','#59656e',.95,1.35-i*.2,.5,.4,.05,.04,0,-.3)}),
parrot:model(k=>{k.add('sph','#2fa84f',0,1.1,0,.75,.95,.75);k.add('sph','#dc402a',0,2.05,.1,.6,.58,.58);k.add('cone','#ffb400',0,1.95,.75,.24,.6,.3,1.9);eye(k,2.2,.55,.3,.18);for(const x of[-1,1])k.add('box','#2f6fc4',x*.95,1.3,-.1,.9,.12,1,0,0,x*.5);k.add('box','#ffd23e',0,.55,-1,.5,.1,1.3,-.5);for(const x of[-.12,0,.12])k.add('cone','#ffd23e',x,2.75,0,.08,.5,.08,-.2);k.add('cone','#f3f6f8',.55,1.75,1,.35,.7,.35,-1.57)}),
faker:model(k=>{k.add('cyl','#cfe6f5',0,.75,0,.7,1.5,.6);k.add('sph','#ffe0c4',0,1.95,0,.72,.7,.7);k.add('cyl','#fff',0,2.35,0,.74,.3,.72);k.box('#dc402a',-.08,2.25,.68,.08,2.5,.76);k.box('#dc402a',-.2,2.32,.68,.2,2.44,.76);for(const x of[-.28,.28])k.add('box','#1d262d',x,1.98,.68,.22,.06,.06);k.add('sph','#ff9d9d',-.45,1.78,.55,.14,.1,.08);k.add('sph','#ff9d9d',.45,1.78,.55,.14,.1,.08);k.add('cyl','#fff',.3,1.7,.95,.05,.8,.05,1.3);k.add('sph','#dc402a',.3,1.6,1.32,.09,.09,.09);k.add('box','#8fb3e6',0,.9,.35,1.5,.9,.6);for(const x of[-.3,.3])k.add('sph','#7fa3d6',x,.1,.2,.25,.15,.4)}),
zombie:model(k=>{for(const x of[-.28,.28])k.box('#3f4c6b',x-.2,0,-.2,x+.2,.7,.2);k.box('#5d7a56',-.65,.7,-.4,.65,1.7,.4);k.box('#f3f3ea',-.3,.9,.38,.3,1.65,.44);k.add('box','#8fbf7a',0,2.2,0,1.1,1,1);k.add('box','#3c4a34',0,2.75,-.05,1.16,.2,1.06);for(const x of[-.5,.5])k.add('box','#8fbf7a',x,1.45,.85,.28,.28,1.3);eye(k,2.25,.5,.26,.2);k.box('#3a2430',-.25,1.85,.48,.25,1.95,.55);k.add('box','#ffe680',.55,1.75,1.5,.7,.06,.55,.3)}),
alarm:model(k=>{k.add('cyl','#dc402a',0,1.35,0,1.1,.7,1.1,1.57);k.add('cyl','#fffdf2',0,1.35,.3,.92,.2,.92,1.57);k.add('box','#1d262d',0,1.6,.43,.08,.55,.04);k.add('box','#1d262d',.2,1.35,.43,.45,.08,.04);for(const x of[-.55,.55]){k.add('sph','#ffd23e',x,2.45,0,.42,.34,.42);k.add('cyl','#59656e',x*.9,.25,0,.12,.55,.12,0,0,x*.5)}k.add('cyl','#59656e',0,2.6,0,.07,.5,.07);k.add('sph','#59656e',0,2.85,0,.16,.16,.16);for(const x of[-.35,.35])k.add('sph','#1d262d',x,1.5,.42,.12,.15,.05)}),
locker:model(k=>{k.box('#6f8fa6',-1.25,.45,-.7,1.25,3.6,.7);k.box('#4d6a7e',-.05,.5,.68,.05,3.55,.74);for(const x of[-.65,.65]){for(let i=0;i<3;i++)k.box('#3d5566',x-.35,3.1-i*.16,.7,x+.35,3.18-i*.16,.76);k.box('#ffd23e',x-.45,1.5,.7,x-.3,1.9,.8);k.box('#3d5566',x-.35,0,-.35,x+.35,.5,.45)}for(const x of[-1.65,1.65])k.box('#5a788d',x-.35,1,-.4,x+.35,2.6,.5);for(const x of[-.6,.6]){k.add('box','#ff5a3c',x,2.5,.76,.45,.22,.08,0,0,x*.4)}k.add('box','#fff7c2',.2,.95,.75,.7,.5,.04,0,0,.1)}),
boss:model(k=>{k.add('cone6','#7c1d2b',0,2.4,-.5,2.5,4.8,1.9);k.box('#fffdf2',-1.7,1.9,-.1,1.7,6,.35);for(let i=0;i<4;i++)k.box('#b9c0c4',-1.2,2.3+i*.32,.35,1.2,2.38+i*.32,.4);k.box('#dc402a',.6,5.2,.35,1.4,5.35,.42);k.box('#dc402a',.6,5.55,.35,1.4,5.7,.42);k.box('#dc402a',.6,5.2,.35,.75,5.7,.42);k.box('#dc402a',1.25,5.2,.35,1.4,5.7,.42);for(const s of[-1,1]){k.add('sph','#dc402a',s*.7,4.6,.4,.36,.28,.16);k.add('box','#33070f',s*.7,5,.42,.8,.16,.12,0,0,s*.4)}for(let i=0;i<5;i++)k.add('cone6','#33070f',-.6+i*.3,3.85,.4,.15,.4,.1,Math.PI);k.add('cyl','#ffd23e',0,6.3,.1,1.35,.6,1.35);for(let i=0;i<7;i++){const a=i*TAU/7;k.add('cone6','#ffd23e',Math.sin(a)*1.15,7,.1+Math.cos(a)*1.15,.3,1,.3)}k.add('cyl','#e39a24',2.3,3.6,.6,.25,3.6,.25);k.add('cone','#22303b',2.3,5.7,.6,.25,.7,.25)}),
witch:model(k=>{k.add('cone','#3d2a66',0,2.2,0,2.1,4.4,2);k.add('sph','#cfe3b0',0,4.7,0,1,1,.95);k.add('cone','#b5cf90',0,4.6,1.1,.2,.8,.2,1.57);eye(k,4.95,.8,.38,.26);k.box('#5a2a4a',-.4,4.15,.8,.4,4.28,.95);k.add('cyl','#2a1c49',0,5.4,0,1.75,.15,1.75);k.add('cone','#2a1c49',0,6.7,-.1,1,2.7,1,-.12);k.add('cyl','#b0f05a',0,5.65,0,1.02,.3,1.02);for(const x of[-1,1])k.add('cyl','#3d2a66',x*1.5,3.2,.6,.3,1.9,.3,.9,0,-x*.5);k.add('cyl','#8a5a35',2.2,3,1.1,.12,5,.12);k.add('sph','#b0f05a',2.2,5.7,1.1,.5,.5,.5);k.box('#fffdf2',-2.6,2.6,1,-1.3,4.2,1.12);for(let i=0;i<4;i++){k.box('#59656e',-2.2,3.9-i*.33,1.12,-1.45,3.97-i*.33,1.16);k.box('#dc402a',-2.48,3.85-i*.33,1.12,-2.3,4.03-i*.33,1.16)}for(const x of[-.75,.75])k.add('cone','#7d4a2a',x,4.2,-.2,.35,1.6,.35)}),
final:model(k=>{k.add('cone6','#1c1626',0,2.9,-.7,3.1,5.8,2.3);k.box('#fffdf2',-2,2.2,-.2,2,7,.45);k.box('#dc402a',-2,6.3,.45,2,6.45,.52);for(let i=0;i<5;i++)k.box('#9aa5ac',-1.5,2.5+i*.32,.45,1.5,2.58+i*.32,.5);for(const x of[-1,1]){k.add('box','#ff2a1a',x*.85,5.3,.52,.95,.5,.16,0,0,x*.35);k.add('box','#1c1626',x*.85,5.75,.55,1.2,.22,.16,0,0,x*.4);k.add('cone','#4a1020',x*1.7,8.1,0,.45,2,.45,0,0,-x*.5);k.add('box','#1c1626',x*2.6,4,.2,.7,2.4,.8,0,0,x*.35)}for(let i=0;i<7;i++)k.add('cone6','#1c1626',-1.05+i*.35,4.25,.5,.18,.6,.12,Math.PI);k.add('cyl','#ffd23e',0,7.35,.1,1.6,.6,1.6);for(let i=0;i<8;i++){const a=i*TAU/8;k.add('cone6','#ffd23e',Math.sin(a)*1.4,8.1,.1+Math.cos(a)*1.4,.32,1.2,.32)}k.add('cyl','#dc402a',3.1,4.2,.9,.3,5.4,.3);k.add('cone','#1c1626',3.1,7.4,.9,.32,1,.32)})};
FOEM.mini=FOEM.eraser;
const SLOTG=model(k=>{k.add('cyl','#dc402a',0,.15,0,1.9,.3,1.9);k.add('cyl','#fff',0,.2,0,1.65,.32,1.65);k.box('#dc402a',-.9,.36,-.2,.9,.42,.2);k.box('#dc402a',-.2,.36,-.9,.2,.42,.9)});
