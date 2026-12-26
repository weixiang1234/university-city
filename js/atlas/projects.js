import {workshop} from './workshop.js';

// A timber workshop and a learning machine share a copper-traced workbench.
export function projects(T) {
  const {root,group,box,drum,puff,beam,sheet,stitch,polar,site,tree,post,moving,finish,pick,rand,build} = workshop(T);
  const {PI,sin,cos,atan2,hypot}=Math, tau=2*PI;
  const ink=0x122830, board=0x214342, pine=0x315b52, jade=0x34746a, glass=0x23586b, blue=0x4b8394;
  const black=0x1d2432, copper=0xb37348, gold=0xe8b662, brass=0xce9853, clay=0xb34933, ember=0xdb6539;
  const timber=0x975638, oak=0xc28554, bark=0x613c35, bone=0xf0dfb8, cream=0xfff1d6;
  const honey=0xffbe58, lamp=0xffe7ab, peach=0xff9058, mint=0x74e0c3;
  finish('wood',timber,oak,bark);
  finish('metal',gold,copper,brass,clay);
  finish('light',honey,lamp,peach,mint);
  finish('glass',glass,blue,jade);
  finish('stone',bone);

  // Copper and timber laminations. Chamfered corners hold the alignment screws.
  const contour=[[-8.446,-6.249],[8.446,-6.249],[11.557,-3.137],[11.557,3.137],
    [8.446,6.249],[-8.446,6.249],[-11.557,3.137],[-11.557,-3.137],[-8.446,-6.249]];
  const layers=[[-1.918,.773],[-1.76,.866,black],[-1.575,.882,timber],[-1.283,.928,bark],
    [-1.221,.957,brass],[-.999,.98,oak],[-.793,1,timber],[-.721,1,gold],[-.487,1,ink],
    [-.423,1,brass],[-.127,1,board],[-.066,1,copper],[0,.993,pine]];
  const line=(y,r)=>contour.map(([x,z])=>[x*r,y,z*r]);
  for(let i=1;i<layers.length;i++)stitch(root,layers[i][2],line(...layers[i-1]),line(...layers[i]));
  for(const [y,r,c] of [[0,.993,board],[-1.918,.773,black]])stitch(root,c,line(y,r),contour.map(()=>[0,y,0]));
  stitch(root,gold,line(.008,.972),line(.008,.964));
  stitch(root,copper,line(.008,.944),line(.008,.941));
  for(const s of [-1,1]){
    for(let i=-18;i<=18;i++){
      const x=i*.444;
      box(root,i%3 ? brass : gold,x,-.289,6.25*s,.226,.454,.094);
      box(root,i%3 ? copper : gold,x,-.054,6.113*s,.227,.125,.322);
    }
    for(let i=-6;i<=6;i++)box(root,copper,11.563*s,-.427,.431*i,.058,.543,.224);
    for(const k of [-1,1]){
      const x=s*10.635,z=k*2.797;
      for(const [c,y,r] of [[ink,.03,.436],[gold,.103,.325],[copper,.153,.229]])
        drum(root,c,x,y,z,r,.104,12);
      for(const a of [.596,.596+PI/2])box(root,ink,x,.208,z,.269,.015,.05,a);
    }
  }
  function trace(p,points,c=brass,y=.027) {
    for(let i=1;i<points.length;i++) {
      const [x,z]=points[i-1], [u,v]=points[i];
      box(p,c,(x+u)/2,y,(z+v)/2,hypot(u-x,v-z)+.033,.021,.053,atan2(z-v,u-x));
    }
    for(const [x,z] of [points[0],points.at(-1)]) {
      drum(p,c,x,y,z,.154,.055,10);
      drum(p,ink,x,y+.046,z,.069,.052,10);
    }
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    trace(root,[[.85*s,-4.05+.41*i],[s*(.85+.301*i),1.607],[s*(2.512+.307*i),3.262],
      [s*6.84,3.262],[s*8.163,1.947],[s*8.163,-.072]]);
    trace(root,[[s*10.843,1.716-.388*i],[s*(9.89-.199*i),1.716-.388*i],
      [s*(8.387-.195*i),3.217-.388*i],[s*(8.387-.195*i),4.208-.295*i],
      [s*(6.96-.195*i),5.636-.295*i],[s*4.706,5.636-.295*i]],i===1?jade:brass);
  }
  for(const s of [-1,1])for(let j=0;j<17;j++)box(root,oak,s*(.409+.425*j),.105,-1.228,.386,.16,1.326);
  for(let i=-4;i<=4;i++)box(root,timber,.395*i,.107,-1.228,.354,.143,1.326);

  // The studio borrows its twin, steeply pitched gables from the city map.
  const studio=site(0,-4.627,-1.648,.216,2.355,6.31,14.665,.017,.479);
  function gable(p,w,d,eave,peak,main) {
    const stride=w/2, rise=peak-eave;
    box(p,bark,0,eave*.5,0,w,eave,d);
    for(const s of [-1,1]){
      const z=d*.503*s;
      sheet(p,timber,[-stride,eave,z,stride,eave,z,0,peak,z]);
      const x=s*(stride+.336), u=eave-rise*.336/stride;
      const a=[x,u,d*.5+.436], b=[0,peak,d*.5+.436];
      const back=([x,y,z])=>[x,y,-z];
      stitch(p,s>0?ember:clay,[a,b],[back(a),back(b)]);
      for(let i=0;i<15;i++){
        const z=(i-7)*(d+.832)/14;
        beam(p,clay,[x,u+.033,z],[0,peak+.033,z],.064);
      }
      for(const t of [.156,.396,.636,.876])box(p,clay,x*t,peak+(u-peak)*t+.03,0,.065,.063,d+.88);
      for(const [l,r] of [[a,b],[back(a),back(b)]]) {
        beam(p,bark,l,r,.264);
        beam(p,bone,[l[0],l[1]+.056,l[2]*1.041],[r[0],r[1]+.056,r[2]*1.041],.129);
      }
      box(p,gold,x,u,0,.207,.166,d+.949);
      for(let j=0;j<15;j++) {
        const z=(j-7)*d/15;
        box(p,j%5===3?honey:j%3===0?oak:timber,s*(stride+.021),eave*.455,z,.041,eave*.747,d/15-.039);
        if(j%3===0) box(p,copper,s*(stride+.06),eave*.455,z,.089,eave*.912,.073);
      }
      box(p,bark,s*(stride+.036),eave*.48,0,.117,.14,d);
    }
    box(p,copper,0,peak+.063,0,.136,.139,d+1.01);
    // Front glazing, structural timber and a pixel inlay in the gable.
    const z=d*.5+.08;
    box(p,ink,0,eave*.525,z,w-.135,eave*.918,.165);
    const panels=main ? 13 : 7;
    for(let j=0;j<panels;j++){
      const x=(j-(panels-1)/2)*(w-.32)/panels;
      const color=pick([honey,peach,peach,lamp,oak,oak]);
      for(let i=0;i<3;i++){
        const y=eave*(.253+.246*i);
        const shade=main && Math.abs(x)<.63 ? glass : i===2 ? color : i===0 ? timber:pick([color,oak,timber]);
        box(p,shade,x,y,z+.091,(w-.32)/panels-.058,eave*.24-.045,.044);
      }
      if(j%3===0)box(p,oak,x,eave*.508,z+.171,.121,eave,.171);
    }
    for(const y of [.146,eave*.903,eave])box(p,oak,0,y,z+.116,w+.069,.132,.272);
    if(main) {
      const sign=group(p,0,eave+.955,z+.121);
      const inlay=['0001000','0011100','0111110','1111111','0010100'].reverse();
      for(const [j,row] of inlay.entries())for(const [i,value] of [...row].entries()){
        if(value==='0')continue;
        box(sign,j===2?lamp:honey,(i-3)*.244,(j-2)*.244,0,.212,.211,.081);
      }
      for(const s of [-1,1]) {
        beam(p,bark,[0,peak-.34,z],[s*(stride-.33),eave,z],.126);
        box(p,bone,s*.665,1.214,z+.172,.113,2.037,.152);
        box(p,gold,s*.123,1.113,z+.169,.059,.385,.054);
      }
    } else {
      for(let i=-1;i<=1;i++)box(p,honey,i*.239,eave+.316,z,.157,i===0?.574:.314,.065);
    }
  }
  box(studio,ink,-.947,.182,0,7.322,.355,4.679);
  box(studio,timber,-.947,.408,0,7.428,.134,4.798);
  gable(group(studio,0,.478,0),4.41,3.9,2.42,5.444,true);
  gable(group(studio,-3.566,.478,-.293),2.255,3.091,1.996,3.881,false);
  const pipe=group(studio,-1.359,0,-1.063);
  box(pipe,bark,0,4.164,0,.469,2.21,.505);
  box(pipe,copper,0,5.284,0,.629,.186,.661);
  box(pipe,ink,0,5.374,0,.351,.079,.36);
  // Skylight cut into the sunlit side of the roof.
  const skylight=group(studio,1.056,4.553,-.221);
  skylight.rotation.z=-Math.atan2(3.024,2.205);
  box(skylight,gold,0,0,0,1.61,.148,2.38);
  for(let i=0;i<3;i++)for(let j=0;j<5;j++)box(skylight,j%2?blue:glass,(i-1)*.479,.106,(j-2)*.435,.445,.065,.399);
  for(let j=0;j<5;j++)box(studio,oak,0,.081+j*.083,3.344-.18*j,2.236,.142,.191);
  for(const s of [-1,1])post(studio,1.429*s,2.836,1.236);

  // A brass paper glider follows the sampled trajectory above the test stand.
  function arc(u){return [-8.815+u*7.257,.518+1.536*sin(PI*u),3.917+.27*cos(PI*u)]}
  for(let j=0;j<=22;j++){
    const p=arc(j/22);
    puff(root,j%4===0?lamp:brass,...p,.058,.058,.058);
    if(j%11===0) {
      drum(root,timber,p[0],.144,p[2],.272,.281,12);
      drum(root,gold,p[0],p[1]*.5,p[2],.031,p[1],7);
    }
  }
  const glider=moving(group(studio),(g,t)=>{
    const a=t*.476, u=.492+.411*sin(a);
    const p=new T.Vector3(...arc(u));
    p.y+=.436; p.z+=.328+.443*cos(a);
    g.position.copy(studio.worldToLocal(p));
    g.rotation.y=-.216+atan2(.443*sin(a),2.983*cos(a));
    g.rotation.z=.52*cos(PI*u)*cos(a);
  });
  for(const s of [-1,1]) {
    sheet(glider,cream,[.746,0,0,-.543,.137,s*.624,-.26,0,0]);
    sheet(glider,gold,[.746,0,0,-.38,-.203,0,-.26,0,s*.106]);
    beam(glider,copper,[.746,0,0],[-.543,.137,s*.624],.04);
  }

  // Learning lab. Two faceted galleries and a kinetic neural-network lantern.
  const lab=site(1,4.844,-1.453,-.221,3.202,7.732,15.657,-.39,.512);
  const octagon=(r,y)=>Array.from({length:9},(_,i)=>polar(r,y,(i-.5)*tau/8));
  const tier=(c,r,y,h,k=1)=>drum(lab,c,0,y,0,r,h,8,k,-PI/8);
  tier(ink,3.759,.159,.319);
  tier(brass,3.784,.361,.094);
  tier(oak,3.612,.457,.148);
  for(const base of [.53,2.116]) {
    const r=base===.53?3.14:2.238;
    tier(bark,r,base+.673,1.352);
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      const side=group(lab,...polar(r*cos(PI/8),base,a),a);
      const width=r*sin(PI/8)*2;
      box(side,glass,0,.624,.036,width,1.201,.097);
      for(let j=-3;j<=3;j++){
        const x=j*width/7;
        box(side,j%3===0 ? honey : j%2===0 ? jade : blue,x,.697,.094,width/7-.06,.963,.051);
        box(side,bark,x+.5*width/7,.693,.153,.052,1.189,.124);
      }
      box(side,timber,width*.493,.641,.138,.197,1.33,.268);
      box(side,gold,0,.983,.181,width,.052,.061);
      for(const s of [-1,1])beam(side,oak,[s*.464*width,.676,.153],[s*.324*width,1.229,.607],.086);
      beam(side,brass,[0,1.146,.152],[0,1.271,.637],.072);
    }
    const edge=r+.633;
    tier(timber,edge,base+1.286,.093);
    tier(brass,edge+.037,base+1.39,.102);
    tier(jade,edge,base+1.626,.38,.68);
    const a=octagon(edge,base+1.431),b=octagon(edge*.68,base+1.821);
    for(let j=0;j<8;j++) {
      beam(lab,gold,a[j],b[j],.08);
      for(let i=1;i<7;i++) {
        const lerp=(v,n)=>v.map((x,k)=>x+(n[k]-x)*i/7);
        beam(lab,pine,lerp(a[j],a[j+1]),lerp(b[j],b[j+1]),.041);
      }
    }
  }
  for(let i=0;i<5;i++)box(lab,oak,0,.071+i*.086,4.012-.178*i,1.817,.126,.21);
  for(const s of [-1,1]) {
    post(lab,s*1.179,3.521,.847,.346);
    box(lab,timber,s*.649,1.139,3.07,.107,1.31,.179);
  }
  box(lab,ink,0,1.137,3.096,1.132,1.214,.081);
  for(const s of [-1,1])box(lab,jade,s*.274,1.126,3.15,.455,.949,.052);
  tier(ink,1.844,4.041,.349);
  tier(gold,1.743,4.238,.083);
  tier(glass,1.644,4.341,.125);
  tier(copper,.589,4.422,.216);
  const network=moving(group(lab,0,6.098,0),(g,t)=>{g.rotation.y=.597*sin(.417*t)});
  const rows=[[-1.253,3],[-.421,4],[.421,4],[1.253,2]].map(([x,count],i)=>
    Array.from({length:count},(_,j)=>[x,(j-(count-1)/2)*.626,i%2===0?-.144:.144]));
  for(const [i,row] of rows.entries())for(const a of row){
    puff(network,i===0 ? mint : i===3 ? peach : lamp,...a,.148,.148,.148);
    if(i>0)for(const b of rows[i-1])beam(network,i===2 ? copper:brass,a,b,.028);
  }
  for(const z of [-.33,.33]){
    const ring=Array.from({length:41},(_,j)=>[1.68*sin(j*tau/40),1.68*cos(j*tau/40),z]);
    for(let j=1;j<=40;j++) beam(network,j%10===0?lamp:gold,ring[j-1],ring[j],.083);
    for(let j=0;j<10;j++)beam(network,brass,ring[j*4],[ring[j*4][0],ring[j*4][1],0],.061);
  }

  // The test rover follows copper tracks.
  const orbit=a=>[4.062+3.189*sin(a),.167,3.999+1.12*cos(a)];
  for(let i=0;i<76;i++) {
    const a=i*tau/76;
    const [x,y,z]=orbit(a);
    const yaw=atan2(1.12*sin(a),3.189*cos(a));
    const segment=group(root,x,y-.11,z,yaw);
    const length=hypot(1.12*sin(a),3.189*cos(a))*tau/76;
    box(segment,ink,0,0,0,length+.068,.09,.685);
    for(const s of [-1,1])box(segment,brass,0,.051,.258*s,length+.016,.026,.062);
    if(i%2===0)box(segment,i%8===0?mint:bone,0,.053,0,length*.62,.021,.048);
  }
  const rover=moving(group(root),(g,t)=>{
    const a=t*.262+.02;
    g.position.set(...orbit(a));
    g.rotation.y=atan2(1.12*sin(a),3.189*cos(a));
  });
  box(rover,black,0,.153,0,1.056,.217,.483);
  box(rover,cream,0,.318,0,.989,.206,.554);
  box(rover,glass,-.119,.526,0,.524,.268,.467);
  box(rover,copper,-.145,.691,0,.627,.078,.588);
  for(const s of [-1,1]) {
    box(rover,mint,.499,.346,s*.157,.071,.074,.079);
    for(const x of [-.333,.333]){
      drum(rover,ink,x,.137,.281*s,.183,.141,12).rotation.x=PI/2;
      drum(rover,gold,x,.137,.354*s,.105,.049,12).rotation.x=PI/2;
    }
  }
  // Suspended bulbs, planted courtyards and components on the board edge.
  const cable=(t,y)=>[-2.68+4.87*t,y-.681*sin(PI*t),-.47+.37*t];
  for(let i=0;i<19;i++){
    const a=cable(i/19,2.554), b=cable((i+1)/19,2.554);
    beam(root,bark,a,b,.039);
    if(i%2===1) {
      const [x,y,z]=a;
      drum(root,copper,x,y-.097,z,.048,.193,8);
      puff(root,i%4===1?lamp:honey,x,y-.239,z,.101,.151,.101);
    }
  }
  for(const [x,z,h,c] of [[-9.773,-2.51,2.48,'amber'],[-9.809,-.69,1.811,'green'],[-9.154,.94,1.522,'sage'],
    [-8.583,2.283,2.107,'sage'],[-7.119,1.829,.983,'amber'],[-2.186,1.017,1.732,'green'],[-1.27,-3.153,2.638,'sage'],
    [.163,-4.216,3.161,'amber'],[1.284,-3.319,1.934,'green'],[8.707,-2.996,2.202,'green'],[9.914,-1.575,2.612,'sage'],
    [9.663,.119,1.549,'amber'],[8.168,1.667,2.274,'green'],[7.659,3.384,1.211,'amber'],[.035,2.216,1.428,'sage']])
    tree(root,x,z,h,c);
  for(const [x,z] of [[-8.681,3.023],[-2.031,2.653],[.33,3.496],[8.432,1.619],[9.351,1.65]]){
    for(let i=0;i<11;i++) {
      const a=tau*i/11,r=.223+rand()*.518;
      const h=.126+rand()*.24;
      puff(root,pick([pine,0x629670,0x97ac67]),x+r*sin(a),h*.54,z+r*cos(a),.158,h,.178);
      if(i%3===0)puff(root,i%2?peach:honey,x+r*sin(a),h*1.46,z+r*cos(a),.078,.066,.088);
    }
  }
  for(let i=0;i<24;i++){
    const x=rand()*13.95-6.975, z=-4.894-.527*rand();
    if(Math.abs(x)<1)continue;
    puff(root,pick([jade,pine,0x72974f]),x,.323,z,.621,.638,.577);
  }
  for(const x of [-9.987,-.146,9.726])post(root,x,2.539,1.291);
  return build({target:[0,1.875,0],width:24.62,height:15.726,yaw:.074,pitch:.566},[-.632,.944,.586]);
}
