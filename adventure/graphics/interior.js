// Main building only. Use existing room centers and furniture surfaces.
(() => {
 const api=window.AdventureGraphics??={}, placed=new WeakMap();
 api.interior=({scene,F,cen,DP})=>{
  if(F.b!=='main')return;
  if(placed.has(scene))return placed.get(scene);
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
    for(let row=0;row<3;row++)for(const [j,off] of [-2.6,-1.1,1.1,2.6].entries()){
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
  if(!k.p.length)return;
  const mesh=k.mesh();mesh.name='Room details';scene.add(mesh);placed.set(scene,mesh);return mesh;
 };
})();
