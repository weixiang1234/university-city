import {workshop} from './workshop.js';

// Campus Commons. An evening at the learning hub, the stage and the sports court.
export function campus(T) {
  const {root,group,box,drum,puff,beam,sheet,stitch,polar,site,tree,post,
    moving,finish,rand,pick,build} = workshop(T);
  const {PI,sin,cos} = Math, tau=2*PI;
  const ink=0x172c3d, midnight=0x122133, slate=0x345462, steel=0x84a9b0,
    mint=0x7ec1b0, ocean=0x245c70, glass=0x4b95a3, gold=0xefba68, brass=0xba7b46,
    cedar=0x945d3d, timber=0x654132, terracotta=0xc97a54, clay=0xe79e69, buff=0xffc99c,
    pearl=0xffedcf, stone=0xcabca3, coral=0xd45034, lake=0x55958b,
    grass=0x47745e, green=0x234d42, lawn=0x78a566, lime=0xacbd70,
    glow=0xffdc8d, warm=0xffa95f, ice=0xacecd7;
  finish('stone',stone,pearl,slate,terracotta,clay,buff);
  finish('glass',ocean,glass,mint);
  finish('metal',brass,gold,steel);
  finish('wood',timber,cedar);
  finish('leaf',grass,green,lawn,lime);
  finish('light',glow,warm,ice);
  finish('water',lake);

  const seq=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n,j));
  const contour=(rx,rz,y)=>seq(88,t=>{
    const v=t*tau, sp=u=>Math.sign(u)*Math.abs(u)**.79;
    return [rx*sp(sin(v)),y,rz*sp(cos(v))];
  });
  // The island is a slice through a planted terrace. Brass courses mark the changes of level.
  const sections=[
    [midnight,9.47,4.71,-1.66],[ink,10.79,5.31,-1.25],[brass,10.93,5.46,-1.16],
    [slate,11.83,6.21,-.94],[gold,11.86,6.25,-.876],[ink,12.09,6.47,-.462],
    [brass,12.22,6.56,-.358],[slate,12.33,6.64,-.132],[stone,12.33,6.64,-.042],
    [green,12.21,6.557,0],[grass,11.68,6.127,.013]
  ];
  let last=seq(88,()=>[0,-1.66,0]);
  for(const [c,rx,rz,y] of sections){
    const next=contour(rx,rz,y);
    stitch(root,c,last,next);
    last=next;
  }
  stitch(root,grass,last,seq(88,()=>[0,.013,0]));
  function path(x,z,u,v,w){
    const length=Math.hypot(x-u,z-v);
    const p=group(root,(x+u)/2,.048,(z+v)/2,Math.atan2(u-x,v-z));
    box(p,stone,0,0,0,w,.054,length);
    const n=Math.ceil(length/.44);
    for(let i=0;i<n;i++){
      const q=((i+.5)/n-.5)*length;
      box(p,0x9a9787,0,.034,q,w,.012,.021);
      if(i%3===1)for(const s of [-1,1]) box(p,glow,s*(w*.5-.08),.039,q,.076,.013,.211);
    }
  }
  path(-8.54,-2.512,8.54,-2.512,1.155);
  path(0,-.54,0,2.81,2.16);
  for(const side of [-1,1]){
    path(0,2.617,side*3.707,2.617,1.11);
    path(side*3.707,2.617,side*7.81,4.425,1.035);
    path(side*3.757,2.617,side*3.757,-2.86,.918);
    for(const z of [-1.598,.532,1.782]) post(root,side*3.872,z,.768,.065);
  }
  function student(p,x,y,z,angle,c,pose='stand') {
    const g=group(p,x,y,z,angle), seated=pose==='seat';
    const belt=seated?.248:.359;
    for(const side of [-1,1]) {
      const knee=seated?.189:.025;
      box(g,ink,side*.078,belt*.49,knee,.097,belt,.126);
      box(g,pearl,side*.078,.041,knee+.051,.113,.076,.173);
      if(seated)box(g,ink,side*.078,belt,.082,.107,.094,.259);
      const hand=pose==='wave' && side>0?[.305,belt+.518,.064]:[side*.179,belt+.027,seated?.155:.055];
      beam(g,c,[side*.131,belt+.253,0],hand,.076);
      puff(g,buff,...hand,.053,.059,.048);
    }
    drum(g,c,0,belt+.144,0,.152,.347,7,.894);
    puff(g,buff,0,belt+.454,0,.144,.161,.136);
    puff(g,timber,0,belt+.532,-.033,.154,.123,.149,.387);
  }
  function planter(p,x,z,r,h,y=.034){
    drum(p,slate,x,y+.117,z,r,.233,12);
    drum(p,brass,x,y+.242,z,r*1.035,.043,12);
    tree(p,x,z,h,pick(['sage','green','amber']),y+.273);
    for(let i=0;i<5;i++) {
      const a=i*tau/5;
      puff(p,i%2?green:lawn,...polar(r*.713,y+.302,a,x,z),.236,.17,.223,a);
    }
  }

  // Campus Services Hall takes the silhouette of the Hive. Flared terraces
  // enclose a planted atrium. The lower two pods frame the welcome desk.
  const hall=site(0,0,-2.572,.018,3.093,6.671,15.004,-.203,.445);
  for(const [c,y,r,h] of [[ink,.151,3.425,.221],[brass,.279,3.403,.063],[stone,.405,3.328,.226]])
    drum(hall,c,0,y,0,r,h,40);
  for(let i=0;i<5;i++)box(hall,i%2?stone:pearl,0,.119+.092*i,3.842-.149*i,2.523,.107,.178);
  for(const side of [-1,1]) {
    post(hall,side*1.244,3.38,.591,.338);
    for(let j=0;j<3;j++)puff(hall,lawn,side*(1.53+j*.378),.606,2.43-.21*j,.304,.276,.288);
  }
  for(let i=0;i<6;i++){
    const y=.598+i*.808;
    drum(hall,ocean,0,y+.242,0,1.789,.557,24);
    drum(hall,glow,0,y+.311,0,1.802,.087,24);
    drum(hall,stone,0,y+.654,0,1.823,.248,24);
  }
  drum(hall,green,0,5.416,0,1.738,.107,24);
  drum(hall,glass,0,5.622,0,1.124,.38,16,.48);
  drum(hall,gold,0,5.852,0,.537,.093,16);
  for(let j=0;j<8;j++) {
    const a=j*tau/8+.3927;
    const p=group(hall,...polar(2.176,.516,a),a);
    if(j===0 || j===7) p.position.x*=1.329;
    p.scale.z=1.124;
    const floors=[4,6,7,7,7,7,6,4][j];
    for(let k=0;k<floors;k++){
      const y=k*.808, r=.659+.045*k;
      drum(p,ocean,0,y+.143,0,r*.952,.291,12);
      drum(p,(j+k)%3===0?glow:glass,0,y+.149,0,r*.964,.116,12);
      drum(p,k%2?terracotta:clay,0,y+.535,0,r,.527,12,1.05);
      for(let h=0;h<3;h++)drum(p,h===2?buff:clay,0,y+.331+h*.212,0,r*(1.047+.019*h),.091,12,.987);
    }
    const roof=floors*.808, r=.675+.045*floors;
    drum(p,stone,0,roof+.025,0,r*1.029,.074,12);
    drum(p,ink,0,roof+.081,0,r*.877,.046,12);
    drum(p,lawn,0,roof+.119,0,r*.801,.053,12);
    const pane=group(p,0,roof+.198,0,.44-a);
    box(pane,steel,0,0,0,.678,.127,.471);
    for(let k=-1;k<=1;k++) box(pane,glass,k*.196,.071,0,.174,.047,.386);
  }
  box(hall,ink,0,1.27,2.218,1.284,1.469,.182);
  box(hall,glow,0,2.319,2.424,1.755,.073,.631);
  box(hall,brass,0,2.403,2.424,1.789,.097,.707);
  box(hall,cedar,0,.794,2.657,.944,.543,.37);
  box(hall,pearl,0,1.083,2.657,1.031,.082,.456);
  student(hall,.246,.521,2.367,.153,coral);
  student(hall,-.263,.521,3.045,2.864,glass);

  // The event pavilion opens towards the audience. A ribbed shell shades the stage.
  const stage=site(1,7.066,.427,-.224,1.781,4.86,12.18,-.018,.477);
  const floor=group(stage);floor.scale.z=.89;
  for(const [c,y,r,h] of [[slate,.112,3.747,.176],[brass,.226,3.701,.057],[stone,.28,3.611,.084]])
    drum(floor,c,0,y,0,r,h,36);
  box(stage,timber,0,.479,-.913,5.708,.336,2.657);
  box(stage,cedar,0,.665,-.913,5.78,.042,2.719);
  for(let i=0;i<4;i++)box(stage,i%2?cedar:timber,0,.328+i*.094,.954-i*.161,1.738,.096,.193);
  function profile(t,v){
    const x=2*t-1;
    return [x*(2.906+.628*v),1.98+v*.258+(1.84+v*.808)*(1-x*x),
      -2.25+.335*x*x+v*(2.556-.38*x*x)];
  }
  for(let j=0;j<20;j++){
    const edge=i=>seq(7,v=>profile(i/20,v));
    const a=edge(j), b=edge(j+1);
    stitch(stage,j%2?pearl:stone,a,b);
    beam(stage,brass,a[7],b[7],.098);
    beam(stage,glow,a[0],b[0],.064);
    beam(stage,j%2?gold:slate,a[0],a[7],.066);
    if(j%4===2) puff(stage,glow,a[7][0],a[7][1]-.142,a[7][2],.123,.146,.119);
  }
  for(const s of [-1,1]){
    for(const t of [0,.483,1]){
      const top=profile(s===1?1:0,t);
      beam(stage,slate,[s*2.615,.432,top[2]],top,.147);
    }
    box(stage,ink,s*2.19,1.442,-1.111,.56,1.545,.506);
    for(const y of [1.147,1.791]){
      drum(stage,steel,s*2.19,y,-.85,.198,.053,12).rotation.x=PI/2;
      drum(stage,midnight,s*2.19,y,-.805,.127,.051,12).rotation.x=PI/2;
    }
  }
  // The workshop demonstration is a small illuminated circuit board.
  box(stage,ink,0,2.014,-1.934,3.288,2.313,.259);
  box(stage,ocean,0,2.014,-1.789,3.09,2.139,.078);
  box(stage,ice,0,2.143,-1.728,.763,.786,.054);
  box(stage,ink,0,2.143,-1.675,.593,.615,.054);
  for(const s of [-1,1]) for(let j=-1;j<=1;j++){
    const y=2.146+j*.212;
    box(stage,gold,.567*s,y,-1.688,.382,.054,.055);
    const dx=s*(1.025+.177*j), end=y+j*.282;
    beam(stage,ice,[.724*s,y,-1.694],[dx,end,-1.694],.051);
    puff(stage,warm,dx,end,-1.676,.081,.081,.061);
  }
  student(stage,-.51,.692,-.442,.28,coral,'wave');
  box(stage,glass,.53,1.089,-.585,.631,.801,.44);
  box(stage,pearl,.53,1.526,-.585,.77,.083,.524);
  beam(stage,ink,[.483,1.577,-.479],[.389,1.829,-.623],.041);
  puff(stage,glow,.389,1.829,-.623,.071,.071,.071);
  for(let i=0;i<3;i++){
    const row=i===2?6:8, radius=1.836+i*.654;
    for(let k=0;k<row;k++){
      const angle=(k-(row-1)/2)*.256;
      const chair=group(stage,radius*sin(angle),.33,radius*cos(angle)-.336,angle);
      box(chair,timber,0,.114,0,.461,.242,.357);
      box(chair,k%3?ocean:coral,0,.325,.175,.46,.309,.091);
      if(k%3!==i)student(chair,0,.022,0,PI,pick([coral,pearl,glass,brass]),'seat');
    }
  }

  // The societies centre wraps the court. Streamers draw the eye to the stands.
  const club=site(2,-7.042,.135,.269,1.982,4.695,12.887,.191,.461);
  box(club,slate,0,.116,0,6.481,.209,5.729);
  box(club,brass,0,.237,0,6.496,.069,5.749);
  box(club,pearl,0,.292,0,6.334,.067,5.67);
  box(club,ink,0,1.686,-1.464,5.369,2.724,2.273);
  for(let j=0;j<2;j++){
    const y=.345+1.369*j;
    box(club,j?cedar:stone,0,y,-1.335,5.917,.213,2.761);
    for(let k=-5;k<=5;k++){
      const x=.48*k;
      box(club,k%4===1-j?glow:k%2?glass:ocean,x,y+.661,-.32,.457,1.047,.109);
      box(club,brass,x-.224,y+.726,-.236,.057,1.349,.097);
      box(club,slate,x,y+.814,-.217,.476,.047,.048);
      box(club,steel,x,y+.353,.023,.053,.485,.069);
    }
    for(const side of [-1,1]){
      for(let i=0;i<6;i++) box(club,i===j?glow:glass,side*2.695,y+.712,-2.36+.354*i,.087,1.07,.309);
    }
    box(club,gold,0,y+.634,.054,5.311,.063,.082);
    box(club,timber,0,y+1.307,-.053,5.742,.152,.176);
  }
  // Two butterfly roof leaves meet above the club room.
  for(const side of [-1,1]){
    const edge=(u,v,dy=0)=>[side*3.175*u,3.103+.17*v+1.262*u**1.68+dy,-2.932+3.361*v];
    const curve=(v,dy)=>seq(16,u=>edge(u,v,dy));
    stitch(club,terracotta,curve(0),curve(1));
    for(const v of [0,1])stitch(club,buff,curve(v,-.157),curve(v));
    for(let j=0;j<=12;j++){
      const u=j/12;
      beam(club,clay,edge(u,0,.014),edge(u,1,.014),.067);
    }
    for(let j=0;j<=6;j++){
      const x=.446*j,h=edge(x/3.175,.75)[1]-3.115;
      box(club,cedar,side*x,2.919+h*.5,-.327,.113,h,.287);
    }
    beam(club,timber,[side*2.752,.359,-.284],edge(.906,.8,-.17),.157);
    beam(club,gold,edge(1,0,-.071),edge(1,1,-.071),.167);
  }
  const festoon=t=>[5.836*(t-.5),3.671-1.027*sin(t*PI),.383];
  for(let j=0;j<16;j++){
    const a=festoon(j/16),b=festoon((j+1)/16),c=festoon((j+.5)/16);
    c[1]-=.367;
    beam(club,ink,a,b,.024);
    sheet(club,[gold,ice,coral,pearl][j%4],[...a,...b,...c]);
  }

  const court=group(club,0,.371,1.511);
  box(court,0x317a76,0,0,0,5.861,.064,2.282);
  for(const s of [-1,1]){
    box(court,pearl,0,.044,s*.966,5.45,.014,.05);
    for(const x of [.792,2.659])box(court,pearl,x*s,.046,0,.037,.016,1.962);
    box(court,slate,0,.548,1.028*s,.071,1.037,.073);
  }
  box(court,pearl,0,.046,0,5.38,.018,.044);
  box(court,pearl,0,1.023,0,.054,.065,2.086);
  for(let j=0;j<5;j++)box(court,ink,0,.473+.115*j,0,.016,.025,2.042);
  for(let j=-6;j<=6;j++)box(court,slate,0,.726,.149*j,.024,.567,.016);
  for(const side of [-1,1]){
    const x=1.95*side;
    student(court,x,.035,-.223,-side*PI/2,side===1?coral:pearl);
    beam(court,ink,[x-.046*side,.427,-.049],[x-.383*side,.808,.013],.052);
    const rim=seq(10,a=>[x-.49*side+.166*cos(a*tau),.944+.2*sin(a*tau),.013]);
    for(let j=0;j<10;j++) beam(court,pearl,rim[j],rim[j+1],.028);
  }
  // A shuttlecock follows successive parabolic arcs over the net.
  const shuttle=moving(group(court),(g,t)=>{
    const phase=(.327+t*.59)%2;
    const a=phase%1,direction=phase<1?1:-1;
    g.position.set(direction*(2*a-1)*1.504,1.004+4.448*a*(1-a),.01);
    g.rotation.z=Math.atan2(-direction*3.008,4.448*(1-2*a));
  });
  drum(shuttle,pearl,0,-.052,0,.081,.139,7,.372);
  puff(shuttle,warm,0,.039,0,.061,.063,.058);

  // A reflecting pool and planted seats connect the three entrances.
  const pool=group(root,0,0,4.692);
  pool.scale.z=.458;
  for(const [c,h,r,depth] of [[slate,.113,3.558,.181],[gold,.227,3.452,.063],
    [stone,.299,3.369,.093],[lake,.353,3.13,.034]])drum(pool,c,0,h,0,r,depth,48);
  for(let i=0;i<32;i++){
    const [x,y,z]=polar(.259+rand()*2.57,.381,rand()*tau);
    box(pool,i%2?mint:0x398282,x,y,z,rand()*.321+.129,.016,.049);
  }
  // Shallow brass bowls and a ring of small jets around the courtyard pool.
  for(const [c,h,r,d,t] of [[slate,.415,.657,.117,.84],[gold,.514,.581,.072,1],
    [cedar,.705,.205,.354,.667],[gold,.952,.154,.185,3.02],[lake,1.056,.402,.029,1]])
    drum(root,c,0,h,4.692,r,d,24,t);
  for(let i=0;i<8;i++) {
    const a=i*tau/8;
    const points=seq(7,t=>polar(.171+.798*t,1.068+.272*sin(PI*t)-.672*t*t,a,0,4.692));
    for(let k=0;k<7;k++)beam(root,mint,points[k],points[k+1],.029);
    puff(root,ice,...points[7],.075,.041,.069);
  }
  for(const s of [-1,1]){
    planter(root,1.741*s,.752,.556,1.867);
    planter(root,s*3.772,4.317,.381,1.426);
    planter(root,s*5.128,5.107,.397,1.079);
    for(const [x,z] of [[2.863,3.144],[5.132,3.712],[8.561,3.255],[10.626,1.487]])
      post(root,s*x,z,.8,.028);
    for(let i=0;i<2;i++){
      const p=group(root,s*(2.553+i*.927),.031,1.784);
      for(let j=0;j<3;j++)box(p,cedar,0,.306,(j-1)*.097,.886,.063,.086);
      for(const k of [-1,1])box(p,ink,.322*k,.158,0,.094,.284,.226);
    }
    student(root,2.553*s,.088,1.804,s*.088,s===1?coral:pearl,'seat');
    student(root,1.83*s,.083,2.649,-s*1.394,s===1?glass:coral);
  }
  for(let i=0;i<41;i++){
    const a=1.254+i*.094, r=10.662+.63*rand();
    const x=sin(a)*r,z=cos(a)*r*.532;
    if(Math.abs(x)<3.707 || (x<0 && z>-.667 && x>-11))continue;
    tree(root,x,z,.972+rand()*2.142,pick(['green','green','sage','amber']));
  }
  for(let j=0;j<36;j++){
    const x=-10.717+.614*j;
    if(Math.abs(x)<4.292)continue;
    const z=(5.798-.023*Math.max(0,Math.abs(x)-4)**2.34)-rand()*.473;
    puff(root,pick([grass,green,lawn]),x,.279,z,.577,.42,.447,rand());
    if(j%4===0)tree(root,x,z,.815+rand(),j%8?'green':'amber',.175);
    else puff(root,j%3?lime:coral,x+.1,.509,z+.073,.211,.217,.201);
  }
  return build({target:[0,1.61,0],width:25.06,height:15.67,yaw:-.021,pitch:.584});
}
