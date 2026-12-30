// Main facade. No light, fog, collision or trigger changes.
(() => {
 const api=window.AdventureGraphics??={}, installed=new WeakMap();
 api.exterior=({out,ren})=>{
  if(installed.has(out))return installed.get(out);
  const k=new Kit(), box=(...args)=>k.box(...args);
  const frame='#394e5b', light='#e0e6e7', brass='#e9b86f';
  for(const [left,right,count] of [[-38,-3,8],[3,33,4]]){
   const span=(right-left)/count;
   box('#b3b8b5',left,3.57,.025,right,3.69,.22);
   box(light,left,3.69,.025,right,3.77,.26);
   for(let j=0;j<count;j++){
    for(const offset of [-.27,.25]){
     const x=left+span*(j+.5+offset),w=span*.12;
     for(const [y,h] of [[1.3,1.5],[4.7,1.6]]){
      box('#b5c4c7',x-w-.14,y-.16,.04,x+w+.14,y-.07,.32);
      box('#98b9c6',x-w,y+h-.34,.172,x+w,y+h,.181);
      box(light,x-w,y+h-.395,.17,x+w,y+h-.34,.215);
      box('#526a80',x-w,y,.171,x+w,y+.11,.18);
     }
    }
   }
  }
  for(let j=-2;j<=2;j++){
   const x=j*.94;
   box(frame,x-.47,.44,.68,x+.47,2.94,.73);
   box('#396976',x-.423,.58,.735,x+.423,2.75,.77);
   box('#7ba9b8',x-.423,2.3,.771,x+.423,2.75,.79);
   box(light,x-.43,2.22,.77,x+.43,2.3,.81);
   box('#90b6b8',x-.42,1.34,.771,x+.42,1.42,.78);
   box(brass,x+.29,1.15,.8,x+.34,1.85,.86);
  }
  for(const side of [-1,1]){
   const x=side*3.2;
   box(frame,x-.21,.15,3.1,x+.21,.75,3.5);
   box(brass,x-.21,.75,3.1,x+.21,.81,3.5);
   box(light,x-.135,.81,3.165,x+.135,2.9,3.435);
   box(frame,x-.19,2.86,3.11,x+.19,3,3.49);
  }
  for(let i=0;i<3;i++){
   const w=3.5+i*.3,y=.45-i*.15,z=3+i*.5;
   box('#e7e3d9',-w,y-.035,z,w,y+.007,z+.04);
  }
  const mesh=k.mesh();mesh.name='Main facade';mesh.receiveShadow=true;
  out.add(mesh);installed.set(out,mesh);ren.shadowMap.needsUpdate=true;
  return mesh;
 };
})();
