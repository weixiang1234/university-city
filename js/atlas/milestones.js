import {workshop} from './workshop.js';

// A ceremonial garden. Three engraved circles mark completed years.
// An open arch keeps the final year visibly unfinished.
export function milestones(T) {
  const {root,group,box,drum,puff,beam,stitch,polar,site,tree,post,moving,finish,rand,pick,build}=workshop(T);
  const {sin,cos,PI,abs}=Math, tau=PI*2;
  const night=0x162436, ink=0x283a50, royal=0x375565, slate=0x59707c;
  const ivory=0xffe8bd, marble=0xd8c4a6, sand=0xa68c74, bronze=0xb17440, gold=0xf1bd64;
  const jade=0x3f9079, pine=0x2f6656, sage=0x8cb576, grass=0x577963;
  const wood=0x965236, cedar=0xb66c45, lacquer=0x943c37, silk=0xdd7957;
  const light=0xffdf92, amber=0xffb055, frost=0xb1e8d6, glass=0x4e8285;
  finish('metal',bronze,gold,royal,slate);
  finish('stone',marble,ivory,sand);
  finish('leaf',pine,sage,jade,grass);
  finish('wood',cedar,wood,lacquer);
  finish('light',light,amber,frost);
  finish('water',0x327476,0x488f8c,0x85bca7);
  const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  function seam(g,c,row,w,d=w) {
    for(let i=1;i<row.length;i++)beam(g,c,row[i-1],row[i],w,d);
  }
  function ring(g,c,y,r,w=.027) {
    seam(g,c,curve(48,t=>polar(r,y,t*tau)),w);
  }
  function steps(g,x,z,w,n,h,depth) {
    for(let i=0;i<n;i++) {
      const y=(i+1)*h/n;
      box(g,marble,x,.5*y,z-i*depth,w,y,depth+.012);
      box(g,ivory,x,y-.018,z-i*depth+depth*.5,w,.049,.047);
    }
  }
  // The plinth follows a clipped rectangle. Brass inlays pick out each bevel.
  const footprint=[[-12.18,1.88],[-12.18,-2.28],[-8.73,-5.663],[-4.418,-5.663],[-3.18,-6.877],
    [3.18,-6.877],[4.418,-5.663],[8.73,-5.663],[12.18,-2.28],[12.18,1.88],[8.766,5.22],
    [4.89,5.22],[3.067,6.823],[-3.067,6.823],[-4.89,5.22],[-8.766,5.22],[-12.18,1.88]];
  const outline=(s,y)=>footprint.map(([x,z])=>[s*x,y,s*z]);
  const terraces=[[.8,-1.793,night],[.88,-1.52,ink],[.894,-1.406,bronze],[.927,-1.29,royal],
    [.944,-.837,night],[.964,-.76,gold],[.973,-.434,slate],[1,-.29,ink],[1,-.205,bronze],[1,0,night]];
  for(let j=1;j<terraces.length;j++)stitch(root,terraces[j][2],outline(...terraces[j-1]),outline(...terraces[j]));
  const centre=y=>footprint.map(()=>[0,y,0]);
  stitch(root,night,outline(.8,-1.793),centre(-1.793));
  stitch(root,grass,outline(1,0),centre(0));
  stitch(root,ink,outline(.96,.02),centre(.02));
  stitch(root,slate,outline(.925,.04),centre(.04));
  seam(root,gold,outline(.985,.04),.053);
  seam(root,bronze,outline(.946,.056),.079);
  for(let i=1;i<footprint.length;i++){
    const [x,z]=footprint[i-1], [u,v]=footprint[i], n=Math.floor(Math.hypot(u-x,v-z)*1.8);
    for(let j=0;j<n;j++) {
      const t=(j+.5)/n,px=(x+(u-x)*t)*.976,pz=(z+(v-z)*t)*.976;
      box(root,j%5===2?light:gold,px,-.456,pz,.17,.135,.096,Math.atan2(z-v,u-x));
    }
  }
  // A reflecting pool leads the eye to the armillary.
  const basin=group(root,0,0,3.676);
  basin.scale.x=.726;
  for(const [c,y,r,h] of [[night,.134,2.92,.197],[gold,.264,2.842,.081],[marble,.344,2.792,.095],[0x327476,.4,2.567,.053]])drum(basin,c,0,y,0,r,h,52);
  ring(basin,ivory,.417,2.602,.046);
  for(let j=0;j<62;j++){
    const a=tau*rand(), r=Math.sqrt(rand())*2.25;
    box(basin,pick([0x85bca7,0x488f8c,0x327476]),...polar(r,.434,a),rand()*.326+.116,.014,.024);
  }
  for(let j=0;j<36;j++){
    const a=j*tau/36;
    box(basin,j%4===0?light:gold,...polar(2.712,.417,a),.092,.028,.141,a);
  }
  for(let j=-1;j<=1;j++){
    const pad=group(basin,.62*sin(j*4),.439,j*1.397);
    drum(pad,bronze,0,.024,0,.379,.052,10);
    for(let k=0;k<6;k++){
      const p=group(pad,0,0,0,k*PI/3);
      puff(p,k%2?ivory:gold,0,.134,.261,.115,.089,.312).rotation.x=-.293;
    }
    puff(pad,light,0,.228,0,.163,.226,.163);
  }
  for(const side of [-1,1]) {
    const walk=group(root,side*3.427,.048,2.614,side*.379);
    box(walk,ink,0,0,0,1.466,.03,6.384);
    for(let j=0;j<21;j++){
      const z=-3.026+.302*j;
      box(walk,j%4===0?sand:marble,0,.054,z,1.315,.091,.281);
      if(j%5===2)post(walk,-side*.772,z,.736,.036);
    }
    for(let j=0;j<7;j++){
      const x=side*(5.066+j*.664),z=4.226-(j>4?(j-4)*.503:0);
      puff(root,pick([jade,pine,sage]),x,.326,z,.536,.362,.468,.23*j);
      if(j%3===1)tree(root,x,z,1.086,'pink');
    }
  }
  for(let j=-11;j<=11;j++){
    const x=j*.911,z=-4.532-.63*cos(x*.423)+.31*rand()+Math.max(0,abs(x)-7)*.473;
    tree(root,x,z,1.44+1.449*rand(),pick(['green','sage','green','amber']));
    puff(root,pine,x,.436,z+.24,.979,.712,.732);
  }

  // Recognition Monument. A gilded three-axis dial on a fluted marble base.
  const dial=site(0,0,-2.574,-.124,4.037,7.294,14.735,-.297,.399);
  for(const [c,y,r,h,k=1] of [[night,.142,3.37,.226],[gold,.277,3.289,.06],[marble,.39,3.171,.177],
    [ink,.573,2.944,.199],[ivory,.723,2.789,.12],[royal,.883,2.53,.208],[gold,1.061,2.18,.154],
    [night,1.183,1.889,.146],[royal,1.622,1.453,.771,.788],[gold,2.038,1.243,.113],
    [ink,2.176,1.071,.204,.766]])drum(dial,c,0,y,0,r,h,48,k);
  steps(dial,0,3.496,2.447,8,.993,.153);
  for(const s of [-1,1]) {
    for(let i=0;i<9;i++){
      const z=-1.531+i*.675;
      const x=s*(1.573+.149*i);
      puff(root,i%2?pine:jade,x,.219,z,.39,.243,.482,.49);
    }
  }
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    beam(dial,i%2?gold:marble,polar(1.482,1.23,a),polar(1.133,2.041,a),.101,.093);
    if(i%6===3)post(dial,2.21*sin(a),2.21*cos(a),.572,1.041);
  }
  const axis=group(dial,0,4.496,0);
  const band=(g,r,depth,w,c,n=80)=>{
    const rim=(r,z)=>curve(n,t=>[r*cos(tau*t),r*sin(tau*t),z]);
    for(const s of [-1,1]){
      stitch(g,c,rim(r+w,s*depth),rim(r-w,s*depth));
      stitch(g,s>0?bronze:gold,rim(r+w*s,-depth),rim(r+w*s,depth));
    }
  };
  const yearOne=group(axis),yearTwo=group(axis),yearThree=group(axis);
  yearOne.rotation.x=.087;
  yearTwo.rotation.set(.358,1.297,-.141);
  yearThree.rotation.set(1.216,.069,-.349);
  band(yearOne,2.434,.081,.106,gold);
  band(yearTwo,2.177,.053,.079,ivory);
  band(yearThree,2.769,.069,.085,gold);
  for(let j=0;j<60;j++){
    const g=group(yearOne);g.rotation.z=tau*j/60;
    const major=j%5===0;
    box(g,major?ivory:bronze,0,major?2.26:2.345,.097,major?.092:.038,major?.517:.205,.063);
    if(major)puff(g,light,0,2.417,.153,.061,.066,.057);
  }
  for(const s of [-1,1]){
    beam(dial,bronze,[.576*s,1.688,0],[1.908*s,2.969,0],.198);
    beam(dial,gold,[.977*s,1.564,.093],[2.146*s,3.302,.093],.102);
    puff(yearOne,ivory,s*2.452,0,0,.181,.182,.151);
  }
  const meridian=moving(group(axis),(g,t)=>{g.rotation.y=.275*t+.436});
  meridian.rotation.x=.333;
  band(meridian,1.495,.043,.047,bronze,48);
  puff(meridian,frost,1.495,0,0,.193,.193,.193);
  puff(meridian,amber,-1.495,0,0,.093,.093,.093);
  puff(axis,light,0,0,0,.643,.644,.643);
  for(let j=0;j<8;j++) {
    const a=j*PI/4, b=group(axis);b.rotation.z=a;
    drum(b,gold,0,.756,0,.124,j%2?.483:.826,4,0);
  }

  // Leadership Plaza. A timber fan shelters the terrarium garden and forum.
  const forum=site(1,-7.247,.528,.297,2.677,5.156,15.39,.331,.413);
  for(const [c,y,r,h] of [[night,.159,3.94,.222],[bronze,.309,3.821,.087],[sand,.411,3.739,.124],
    [pine,.51,3.579,.093],[cedar,.603,2.948,.115],[wood,.72,2.691,.121]])drum(forum,c,0,y,0,r,h,44);
  steps(forum,0,4.06,1.949,6,.79,.211);
  for(const s of [-1,1])post(forum,1.214*s,2.893,.581,.49);
  for(let i=0;i<16;i++) {
    const a=i*PI/8;
    beam(forum,bronze,polar(1.287,.794,a),polar(2.551,.794,a),.031);
    puff(forum,ivory,...polar(1.436,.812,a),.073,.024,.078);
  }
  for(let i=0;i<9;i++){
    const a=1.15+.498*i, seat=group(forum,0,0,0,a);
    box(seat,wood,0,.902,2.198,.927,.246,.37);
    box(seat,ivory,0,1.049,2.198,.931,.063,.384);
    tree(seat,0,3.075,.693+rand()*.596,i%3===0?'amber':'sage',.476);
  }
  const canopy=(t,u,h=0)=>{
    const a=1.013+t*4.26, r=1.196+u*2.589;
    const ripple=-.453*cos(18*PI*t)*u;
    return [sin(a)*r,2.391+1.755*u+.636*sin(t*PI)+ripple+h,cos(a)*r-.106];
  };
  for(let k=0;k<9;k++) {
    const rib=(u,h=0)=>curve(8,t=>canopy((k+t)/9,u,h));
    stitch(forum,k%2?pine:jade,rib(0),rib(.437));
    stitch(forum,k%2?jade:sage,rib(.437),rib(1));
    seam(forum,gold,rib(1),.073);
    seam(forum,cedar,rib(.437,.018),.054);
    const t=(k+.5)/9;
    const base=polar(2.873,.471,1.013+t*4.26);
    const split=polar(2.644,1.969,1.013+t*4.26);
    beam(forum,wood,base,split,.208);
    beam(forum,cedar,split,canopy(t,.031),.123);
    beam(forum,cedar,split,canopy(t,.932,-.128),.174);
    beam(forum,gold,canopy(t,0,.047),canopy(t,1,.046),.047);
    beam(forum,gold,canopy(k/9,0),canopy(k/9,1),.057);
    puff(forum,amber,...canopy(t,1),.109,.152,.096);
  }
  // A faceted, planted model of the tiny ecosystems made at the workshop.
  drum(forum,marble,0,.918,0,1.277,.324,16,.914);
  drum(forum,bronze,0,1.133,0,1.234,.111,16);
  drum(forum,pine,0,1.233,0,1.101,.131,16);
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    beam(forum,gold,polar(1.134,1.141,a),polar(1.229,1.825,a),.045);
    beam(forum,gold,polar(1.229,1.825,a),polar(.636,2.696,a),.045);
    beam(forum,bronze,polar(.636,2.696,a),polar(.636,2.696,a+PI/4),.043);
    puff(forum,sage,...polar(.788,1.398,a),.241,.251,.196);
  }
  tree(forum,0,0,1.509,'pink',1.196);
  const butterfly=moving(group(forum),(g,t)=>{
    const a=t*.682;
    g.position.set(1.38*cos(a),2.863+.21*sin(a*2),1.173*sin(a));g.rotation.y=-a;
    g.rotation.z=.29*sin(t*2.96);
  });
  for(const s of [-1,1]) {
    puff(butterfly,silk,.197*s,.136,-.036,.238,.068,.232).rotation.z=.49*s;
    puff(butterfly,amber,.126*s,.088,.18,.148,.055,.138).rotation.z=.393*s;
  }
  box(butterfly,night,0,.072,0,.049,.067,.414);

  // Graduation remains ahead. The open gate contains a suspended compass point.
  const gate=site(2,7.11,.63,-.264,3.096,5.991,13.438,-.434,.474);
  for(const [c,y,r,h] of [[night,.142,3.738,.204],[bronze,.288,3.658,.088],[marble,.427,3.578,.194],[ink,.58,3.339,.119]])drum(gate,c,0,y,0,r,h,44);
  steps(gate,0,3.722,3.017,9,1.111,.247);
  box(gate,marble,0,.828,0,4.159,.391,3.531);
  box(gate,ivory,0,1.072,0,4.282,.128,3.562);
  // An inlaid path leads to empty sky beyond the gate.
  box(gate,royal,0,1.149,0,1.274,.027,3.537);
  for(const s of [-1,1]){
    box(gate,gold,.582*s,1.168,0,.047,.021,3.527);
    box(gate,bronze,1.036*s,1.159,0,.037,.019,3.527);
  }
  for(let j=0;j<9;j++)box(gate,j===8?light:gold,0,1.17,1.494-.368*j,.108,.046,.108,PI/4);
  for(let j=0;j<3;j++) {
    const r=1.452+j*.293,y=3.544+.107*j,z=.748-.718*j;
    const c=[gold,royal,ivory][j];
    for(const s of [-1,1]){
      box(gate,c,s*r,(y+1.105)/2,z,.242,y-1.105,.422);
      box(gate,bronze,s*r,2.231,z+.218,.063,2.205,.047);
      box(gate,marble,s*r,1.245,z,.47,.314,.612);
      box(gate,gold,s*r,y-.113,z,.413,.212,.562);
    }
    const edge=(delta,h)=>curve(32,t=>[(r+delta)*cos(PI*t),y+(r+delta)*sin(PI*t),z+h]);
    stitch(gate,c,edge(-.128,.207),edge(.128,.207));
    stitch(gate,c,edge(-.128,-.207),edge(.128,-.207));
    for(const s of [-1,1])stitch(gate,c,edge(s*.128,-.207),edge(s*.128,.207));
    seam(gate,j===0?light:gold,edge(0,.219),.052);
  }
  for(const s of [-1,1]){
    tree(gate,s*2.579,-.243,2.211,'pink',.586);
    post(gate,2.102*s,1.881,1.006,.613);
    post(gate,1.758*s,2.671,.73,.654);
    box(gate,bronze,2.367*s,2.322,1.11,.056,3.55,.056);
    puff(gate,gold,2.367*s,4.126,1.11,.093,.123,.091);
    box(gate,lacquer,2.606*s,3.112,1.11,.493,1.727,.061);
    box(gate,gold,2.606*s,2.412,1.153,.499,.107,.033);
    for(let j=0;j<3;j++)box(gate,gold,2.606*s,2.846+j*.316,1.153,.15,.15,.042,0).rotation.z=PI/4;
    for(let j=0;j<6;j++){
      const a=s*(1.131+j*.298);
      puff(gate,j%2?sage:pine,...polar(2.948,.768,a),.46,.339,.421,a);
    }
  }
  box(gate,gold,0,4.639,.438,.038,.976,.038);
  const compass=moving(group(gate,0,3.336,.438),(g,t)=>{g.rotation.y=.392*sin(t*.574)});
  for(let i=0;i<8;i++){
    const r=group(compass);r.rotation.z=i*PI/4;
    const h=i%2?.468:.91;
    drum(r,i%2?bronze:gold,0,h*.48,0,.144,h,4,.003);
  }
  puff(compass,light,0,0,0,.215,.215,.216);
  return build({target:[0,1.648,0],width:25.578,height:15.62,yaw:.018,pitch:.568});
}
