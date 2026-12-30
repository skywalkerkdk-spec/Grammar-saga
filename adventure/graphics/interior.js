// Academic buildings. Use existing room centers and furniture surfaces.
(() => {
 const api=window.AdventureGraphics??={}, placed=new WeakMap();
 api.interior=({scene,F,cen,DP})=>{
  if(placed.has(scene))return placed.get(scene);
  decorate({scene,F,cen,DP});
  const k=new Kit(),b=(...args)=>k.box(...args),z=-DP;
  const colors=['#5b879b','#d19253','#c26059','#608673','#a189b7'];
  function books(x,d,n){
   for(let i=0;i<n;i++){
    const y=.762+i*.061;
    b(colors[(Math.floor(x)+i)%5],x-.18,y,d-.12,x+.18,y+.06,d+.12);
    b('#fff4d9',x-.16,y+.012,d+.12,x+.16,y+.049,d+.125);
   }
  }
  function clock(c){
   for(const [radius,col,depth] of [[.244,'#485564',.18],[.215,'#fff9e8',.195]])
    k.add('disc',col,c,2.65,z+depth,radius,radius,1);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    k.add('box','#425261',c+.184*Math.sin(a),2.65+.184*Math.cos(a),z+.2,.012,.036,.01,0,0,-a);
   }
   b('#253649',c-.012,2.65,z+.21,c+.012,2.813,z+.217);
   k.add('box','#253649',c-.05,2.68,z+.216,.133,.022,.01,0,0,-.55);
  }
  for(const [name,,type,key] of F.rooms){
   const [c,,x,w]=cen[name];
   if(!['class','office','health','home','meet'].includes(type))continue;
   b('#926f52',x+.11,.02,z+.01,x+w-.11,.18,z+.08);
   if(type==='class'&&key!=='D'){
    clock(c);
    b('#a37d58',c-2,1,z+.17,c+2,1.067,z+.36);
    b('#faecbc',c+.99,1.07,z+.25,c+1.32,1.15,z+.34);
    for(let i=0;i<4;i++)b('#eedbb3',c-1.7+i*.19,1.07,z+.24,c-1.57+i*.19,1.1,z+.29);
    for(const s of [-1,1]){
     const q=c+s*2.88;
     b('#916346',q-.67,1.02,z+.07,q+.67,2.32,z+.15);
     b('#cfaa7c',q-.61,1.08,z+.15,q+.61,2.26,z+.17);
     for(let i=0;i<4;i++){
      const a=q+(i%2?.27:-.27),h=i<2?1.19:1.73;
      b(['#fff1cf','#bddad6','#eeb7a1','#fff7e7'][i],a-.21,h,z+.18,a+.21,h+.42,z+.195);
      k.add('sph',colors[i],a,h+.38,z+.2,.032,.032,.023);
     }
    }
    for(let row=0;row<3;row++)for(const [j,off] of (w>9?[-4.1,-2.6,-1.1,1.1,2.6,4.1]:[-2.6,-1.1,1.1,2.6]).entries()){
     const q=c+off,d=-5+row*1.4;
     if((j+row)%3===0)books(q-.15,d,1+(j%2));
     for(const side of [-1,1])b('#475860',q+side*.16-.023,0,d+.3,q+side*.16+.023,.41,d+.61);
    }
   }else if(type==='office'){
    clock(c);
    for(const i of w>12?[-6.6,-1.95,2.6,5.6]:w>8?[-4.2,0,4.2]:[-2.3,2.3])for(const d of [-5.6,-3.4]){
     const a=c+i;
     b('#506d7e',a-.37,.83,d-.019,a+.37,1.27,d-.01);
     b('#cde4df',a-.32,.89,d-.009,a+.08,1.21,d);
     b('#334150',a-.28,.76,d+.14,a+.28,.796,d+.32);
     b('#334150',a-.075,.76,d-.09,a+.075,.81,d);
     for(const dx of [-.16,.16])b("#465460",a+dx-.022,0,d+.56,a+dx+.022,.41,d+.84);
     books(a+.7,d,3);
     k.add('cyl','#f4e3bb',a-.7,.866,d,.093,.21,.093);
     for(let n=0;n<5;n++)k.add('sph',n%2?'#67996c':'#43764f',a-.7+(n-2)*.042,1.043,d,.05,.134,.062,0,0,(2-n)*.35);
    }
   }else if(type==='health'){
    for(const side of [-1,1]){
     const a=c+side*2.7;
     for(let j=0;j<3;j++)b('#e1f2ed',a-.694,.7,-4.84-j*.12,a+.694,.709,-4.8-j*.12);
     b('#e7eef2',a-.72,.24,-7,a+.72,1.12,-6.9);
    }
   }else if(type==='home'){
    for(const off of [-4,0,4])books(c+off,-3.7,3);
   }
  }
  if(!k.p.length){placed.set(scene,null);return;}
  const mesh=k.mesh();mesh.name='Room details';scene.add(mesh);placed.set(scene,mesh);return mesh;
 };
function decorate({scene,F,cen,DP}){
  const k=new Kit(), b=(...a)=>k.box(...a), z=-DP;
  const wood='#674632',gold='#d8ad66',dark='#324558',white='#f7edd8';
  const ink=['#a54e4a','#3e7392','#dd9b4a','#377365','#86699b'];
  const disk=(c,x,y,d,r)=>k.add('disc',c,x,y,d,r,r,1);
  const pot=(x,y,d)=>{
   k.add('cyl','#c77b59',x,y+.104,d,.12,.208,.12);
   for(let i=-2;i<=2;i++)k.add('sph',i%2?'#3a8267':'#73a263',x+i*.055,y+.285,d,.052,.16,.055,0,0,-i*.45);
  };
  const book=(x,y,d,color)=>{
   b(color,x-.218,y,d-.145,x+.218,y+.074,d+.145);
   b(white,x-.195,y+.009,d+.145,x+.215,y+.064,d+.15);
  };
  function framed(x,y,w,h){
   b(wood,x-w/2,y-h/2,z+.096,x+w/2,y+h/2,z+.13);
   b('#e2c998',x-w/2+.06,y-h/2+.06,z+.13,x+w/2-.06,y+h/2-.06,z+.14);
  }
  for(const [name,,t,key] of F.rooms){
   const [c,,x,w]=cen[name];
   if(t==='library'){
    for(let i=0;i<4;i++){
     const a=x+1.9+4*i;
     for(let j=0;j<4;j++)b(wood,a-1.73,.09+j*.62,z+.6,a+1.73,.16+j*.62,z+.73);
     for(const side of [-1,1])b(wood,a+side*1.66-.05,0,z+.6,a+side*1.66+.05,2.06,z+.74);
     b('#ad8058',a-1.73,2,z+.1,a+1.73,2.13,z+.76);
     b(wood,a-.48,2.13,z+.51,a+.48,2.46,z+.63);
     for(let q=-1;q<=1;q++)b(gold,a+q*.14-.035,2.19,z+.635,a+q*.14+.035,2.37+(q?0:.04),z+.65);
     pot(a-1.23,2.13,z+.4);
    }
    const a=x+11.5;
    for(let j=0;j<3;j++)book(a-.77,.76+.075*j,-3.76,ink[j]);
    k.add('cyl',gold,a+.77,1.039,-3.8,.032,.56,.032);
    k.add('cyl',wood,a+.77,.79,-3.8,.177,.06,.177);
    k.add('sph','#3c8464',a+.77,1.31,-3.8,.306,.142,.195);
    b(white,a-.34,.763,-3.57,a+.34,.78,-3.17);
    b(wood,a-.006,.78,-3.57,a+.006,.786,-3.17);
   }else if(t==='science'||t==='prep'){
    for(const side of [-1,1]){
     const a=c+side*(t==='science'?3.7:2.1),d=t==='science'?-5.4:-4;
     for(const i of [-1,1])b(dark,a-.64+i*.29,.76,d+.12,a-.59+i*.29,1.13,d+.17);
     for(const h of [.775,1.024])b('#bb9062',a-.94,h,d+.06,a-.29,h+.05,d+.23);
     for(let j=0;j<4;j++){
      const u=a-.82+j*.14;
      k.add('cyl','#c2e2e8',u,1.05,d+.15,.05,.445,.05);
      k.add('cyl',ink[j],u,.944,d+.15,.054,.192,.054);
     }
     if(t==='science'){
      framed(a,1.8,1.9,1.42);
      for(let j=0;j<3;j++)k.add('tor','#397486',a,1.8,z+.19,.72,.234,.19,0,0,j*1.047);
      disk('#be593c',a,1.8,z+.23,.104);
      for(let j=0;j<3;j++)disk(dark,a+.705*Math.cos(j*2.094),1.8+.705*Math.sin(j*2.094),z+.23,.056);
     }
    }
   }else if(t==='history'){
    for(let j=0;j<7;j++){
     const a=x+1.8+j*2.2;
     b('#987963',a-.436,1.7,z+.207,a+.436,1.995,z+.22);
     for(let i=-2;i<=2;i++)b('#4d4c4c',a+i*.16-.051,1.77,z+.22,a+i*.16+.051,1.953,z+.234);
     b('#685142',a-.47,1.98,z+.238,a+.47,2.017,z+.247);
     disk('#f3dfad',a+.27,2.15,z+.213,.069);
    }
    for(const i of [2,5,11,14]){
     const a=x+i;
     b(wood,a-.96,1.24,-6.86,a+.96,1.289,-6.04);
     b(gold,a-.24,.397,-5.99,a+.24,.56,-5.97);
     for(const s of [-1,1])b(gold,a+s*.94-.029,.8,-6.05,a+s*.94+.029,1.25,-6.012);
     k.add('cyl',wood,a,1.33,-6.4,.21,.083,.21);
     k.add('cyl',gold,a,1.47,-6.4,.052,.24,.052);
     k.add('sph',gold,a,1.64,-6.4,.18,.16,.18);
     for(const s of [-1,1])k.add('tor',gold,a+s*.17,1.635,-6.4,.092,.092,.092);
    }
    for(const d of [-3.93,-2.5])b(gold,x+1,.043,d,x+w-1,.048,d+.04);
   }else if(t==='we'){
    book(c-1.57,.76,-4.4,ink[3]);pot(c-1.03,.76,-4.51);
    for(const i of [-2.36,-.58])k.add('sph','#fbe3af',c+i,.695,-5.89,.267,.282,.131);
   }else if(t==='cafe'){
    for(let j=0;j<4;j++)for(const d of [-3.2,-1.2]){
     const a=x+3.4+j*5.7;
     b('#99b6bf',a-.49,.76,d-.26,a+.49,.797,d+.26);
     for(let i=-1;i<=1;i++)k.add('sph',[white,'#e99654','#63965b'][i+1],a+i*.28,.806,d,.123,.047,.129);
     k.add('cyl','#e3eced',a+.749,.884,d,.09,.24,.09);
    }
   }else if(t==='hall'){
    for(let j=0;j<3;j++)k.add('sph','#ca6737',x+4+j*.54,.93,-5.82,.23,.23,.23);
    for(let j=0;j<6;j++)b('#852136',x+3.2+j*.31,.72,z+.258,x+3.35+j*.31,3.28,z+.33);
   }else if(t==='art'||t==='group'||t==='music'||t==='boss'||t==='cast'||t==='maker'){
    const a=x+w-.87;
    framed(a,1.8,1.26,1.16);
    for(let j=0;j<4;j++)disk(ink[j],a+(j%2?.244:-.244),1.57+.45*Math.floor(j/2),z+.15,.166);
    if(t==='boss')pot(c+1,.76,-5.6);
    if(t==='group')for(const off of [-2,2])book(c+off,.76,-3,ink[1]);
    if(t==='art')for(const off of [-3,0,3])book(c+off,.76,-1.6,ink[2]);
    if(t==='music')for(let i=0;i<13;i++)if(i%7!==2&&i%7!==6)b('#161925',c-2.71+i*.13,.92,-4.84,c-2.658+i*.13,.965,-4.67);
   }
  }
  if(k.p.length){const m=k.mesh();m.name='Special room details';scene.add(m);}
}
})();
