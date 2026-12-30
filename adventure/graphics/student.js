// Player hair IDs 0, 1, 2. Keep the game's other character factories intact.
(() => {
function student(hair){
 function addGeometry(name,geometry,color,depth=1){
   const previous=GEO[name];
   try { GEO[name]=geometry.toNonIndexed(); k.add(name,color,0,0,0,1,1,depth); }
   finally { if(previous) GEO[name]=previous; else delete GEO[name]; geometry.dispose(); }
 }
 const T=THREE,g=new T.Group(),skin='#ffcfac',blue='#365986',navy='#243958',amber='#da8739',ink='#211a21';
 const part=(x=0,y=0)=>{let a=new T.Group();a.position.set(x,y,0);g.add(a);return a};
 let head=part(),body=part(),arms=[],legs=[];
 let k=new Kit(),finish=a=>{a.add(k.mesh());k=new Kit()};
 const o=(c,...p)=>k.add('sph',c,...p);
 function line(c,r,...points){
 let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 addGeometry('studentCord',new T.TubeGeometry(curve,10,r,7,false),c);
 }
 function shape(c,rows){
 const geo=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),24);
 addGeometry('studentForm',geo,c,.8);
 }
 o(skin,0,1.688,.03,.332,.324,.326);
 o('#38262a',0,1.808,-.045,.363,.308,.35);
 o('#37252a',0,1.707,-.095,.349,.29,.292);
 if(hair===1){
  o('#32222a',0,1.68,-.127,.385,.395,.303);
  for(let j=-6;j<=6;j++){
   const a=j*.305;
   o(j%2?'#422b31':'#4a3033',.335*Math.sin(a),1.65,-.335*Math.cos(a)-.042,.077,.338,.083,.08*Math.cos(a),a,0);
  }
  for(const side of [-1,1])o('#462b31',side*.32,1.63,.116,.074,.285,.093,.12,0,-side*.08);
 }else if(hair===2){
  o('#402a29',0,1.803,-.126,.352,.313,.325);
  o('#35222a',0,2.126,-.467,.166,.172,.183);
  o('#462c2b',0,1.904,-.571,.149,.302,.142,.21);
  o('#3a2529',.038,1.64,-.646,.118,.236,.1,.35,0,.23);
  for(let dir of [-1,1]) o('#d43a40',dir*.157,2.078,-.326,.121,.115,.065,0,0,dir*.4);
  o('#ec5750',0,2.077,-.372,.158,.123,.077);
 }else for(let i=-4;i<=4;i++){
 let a=i*.34;
 o(i%2?'#442d2c':'#38262a',.295*Math.sin(a),1.775+.024*Math.cos(i*3),-.295*Math.cos(a)-.047,.091,.206,.092,.15*Math.cos(a),a,.21)
 }
 for(let i=-3;i<=3;i++){
 let x=i*.091;
 o(i%2?'#50332f':'#412b2a',x,1.934-(hair===1?.02:.065)*Math.abs(i)/3,.268-x*x*1.63,.091,.169+.019*Math.sin(i*3+1),.091,-.51,x,hair===1?.05-i*.08:hair===2?-.79-i*.15:.45-i*.24)
 }
 if(hair===0)o('#49312d',.047,2.076,-.015,.064,.113,.06,0,0,-1);
 for(let s of [-1,1]){
 o(skin,s*.322,1.65,.025,.056,.073,.044);
 o('#e69680',s*.34,1.65,.058,.025,.04,.012);
 o('#412b2a',s*.307,1.778,.106,.058,.133,.069,-.26,0,s*.16);
 o(ink,s*.122,1.664,.334,.046,.066,.024,0,s*.32);
 o('#94503b',s*.122,1.642,.351,.029,.031,.008,0,s*.32);
 o('#fffafa',s*.122-.01,1.69,.356,.014,.016,.009);
 o('#f29489',s*.201,1.585,.262,.048,.019,.011,0,s*.68);
 line('#50312b',.009,[s*.076,1.752,.344],[s*.126,1.765,.322],[s*.165,1.75,.302])
 }
 line('#893e3b',.007,[-.041,1.54,.318],[0,1.53,.318],[.041,1.54,.318]);
 finish(head);
 shape(blue,[[.67,.2],[.72,.269],[.82,.294],[1.14,.256],[1.24,.283],[1.31,.238],[1.36,.13],[1.37,0]]);
 shape(navy,[[.675,.21],[.688,.269],[.745,.277]]);
 o('#476da1',0,1.298,-.088,.344,.144,.253);
 o('#223654',0,1.348,-.086,.289,.101,.21);
 o('#416898',0,.89,.191,.214,.112,.053);
 line('#243b59',.01,[-.19,.84,.217],[-.135,.967,.226],[.135,.967,.226],[.19,.84,.217]);
 o('#593a30',0,1.01,-.299,.299,.336,.158);
 o(amber,0,1.01,-.319,.281,.32,.168);
 o('#8c4d2d',0,.922,-.447,.227,.149,.065);
 o('#ed9c4a',0,.915,-.457,.211,.127,.067);
 line('#70402c',.012,[-.24,1.109,-.403],[0,1.149,-.472],[.24,1.109,-.403]);
 k.box('#fff0c7',-.064,.914,-.527,.064,.973,-.517);
 for(let s of [-1,1]){
 line(amber,.044,[s*.242,.815,-.24],[s*.243,1.26,-.218],[s*.244,1.333,0],[s*.207,1.226,.158],[s*.217,.98,.152],[s*.269,.845,0]);
 line('#f2e2c9',.011,[s*.049,1.31,.216],[s*.065,1.2,.236],[s*.061,1.09,.229]);
 k.box('#38343b',s*.207-.041,1.05,.172,s*.207+.041,1.117,.203);
 o('#ffcb71',s*.229,1.083,-.416,.014,.045,.013)
 }
 finish(body);
 for(let s of [-1,1]){
 let a=part(.301*s,1.232);arms.push(a);
 o(blue,0,-.167,0,.101,.252,.115);
 o('#426594',0,-.31,.014,.098,.118,.105);
 k.add('cyl',navy,0,-.403,.017,.079,.075,.084);
 o(skin,0,-.493,.027,.075,.092,.079);
 o(skin,-.036*s,-.484,.09,.034,.048,.032);finish(a);
 let l=part(.135*s,.721);legs.push(l);
 shape('#303c55',[[-.55,.091],[-.49,.108],[-.29,.11],[-.09,.136],[.033,.13],[.05,0]]);
 k.add('cyl','#202c40',0,-.538,0,.106,.069,.095);
 o('#ced6dd',0,-.655,.045,.119,.052,.185);
 o('#fff9ea',0,-.614,.041,.115,.079,.171);
 o(blue,0,-.603,-.054,.117,.053,.075);
 for(let j=0;j<2;j++)o('#7285a0',0,-.548-j*.012,.088+j*.035,.062,.009,.013);
 finish(l)
 }
 g.scale.setScalar(.9);let sh=new T.Mesh(new T.CircleGeometry(.4,24),new T.MeshBasicMaterial({color:'#05070b',transparent:true,opacity:.35,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.04;g.add(sh);
 g.userData={head,walk(t,a){for(let i=0;i<2;i++){let w=Math.sin(t+i*Math.PI)*a;legs[i].rotation.x=w;arms[i].rotation.x=-w*.82;arms[i].rotation.z=(i?1:-1)*.106}body.position.y=head.position.y=Math.abs(Math.cos(t))*a*.051;body.rotation.y=.08*a*Math.sin(t)}};
 return g
}
window.AdventureGraphics ??= {};
window.AdventureGraphics.player = hair => [0,1,2].includes(hair) ? student(hair) : null;
})();
