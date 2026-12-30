// Add landscaping once per outdoor scene. Use the original path and collision data.
(() => {
const installed=new WeakMap();
function garden({out,WALL,ROADS,ren}){
 if(installed.has(out))return installed.get(out);
 const barriers=[];
let seed=76;const r=()=> (seed=seed*16807%2147483647)/2147483647,k=new Kit(),trees=[];
const puff=(x,y,z,w,h,c)=>k.add('ico',c,x,y,z,w,h,w*.91,0,r()*6);
function plant(x,z,s){
 const b=.13*s;trees.push([x,z]);barriers.push([x-b,z-b,x+b,z+b,2.4*s]);
 k.add('cyl','#644937',x,s,z,b,s*2,b);
 for(let j=0;j<5;j++){
 const a=j*2.4,dx=Math.cos(a),dz=Math.sin(a),h=1.46+j*.14;
 k.add('cyl','#5e4236',x+dx*.32*s,h*s,z+dz*.32*s,.065*s,1.01*s,.065*s,0,-a,-.78);
 puff(x+dx*.61*s,(h+.62)*s,z+dz*.61*s,.77*s,.68*s,['#427061','#537d62','#467660','#628963','#749365'][j]);
 }
 puff(x,2.88*s,z,.91*s,.74*s,'#78996e');
 for(let j=0;j<9;j++){let a=r()*6.28;puff(x+Math.cos(a)*1.02*s,(2+r()*.78)*s,z+Math.sin(a)*1.02*s,.43*s,.46*s,j%2?'#648b65':'#537e5a')}
}
for(const [lo,hi] of [[-36,-14],[-9.8,-4.5],[4.5,26]]){
 k.box('#836450',lo,.04,1,hi,.27,3.65);
 for(let x=lo;x<hi;x+=.82)k.box('#af8870',x,.05,3.64,Math.min(hi,x+.8),.37,3.84);
 for(let x=lo+.2;x<hi;x+=.43){
 puff(x,.48,2.84,.44,.33+r()*.32,r()<.5?'#41694f':'#578458');
 for(let j=0;j<3;j++){let a=x+r()*.36; puff(a,.44,3.38,.17,.2,'#769556');puff(a,.62+r()*.1,3.4,.104,.098,['#f3e2cb','#db899a','#ffc581'][Math.floor(r()*3)])}}
}
for(let x of [-34,-29,-24,-16,-7.25,6.8,14.3,21.5])plant(x,2.23,.77+r()*.17);
for(let i=0;i<32;i++){
 let a=i*Math.PI/16,x=-24+31.1*Math.cos(a),z=36+23.9*Math.sin(a);
 if(Math.abs(z-36)<6||z>56.7||i===24||i===28)continue;
 if(ROADS.some(R=>R.some(q=>Math.hypot(x-q[0],z-q[1])<2.9)))continue;
 plant(x,z,1.75+r()*.68);
}
let m=k.mesh();m.castShadow=m.receiveShadow=true;out.add(m);ren.shadowMap.needsUpdate=true;
WALL.push(...barriers);
installed.set(out,m);
return m;
}
window.AdventureGraphics ??= {};
window.AdventureGraphics.garden=garden;
})();
