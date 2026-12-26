import {workshop} from './workshop.js';

// A working quay. The monitor roofs look across the water to a survey dish.
export function industry(T) {
  const {root,group,box,drum,puff,beam,sheet,stitch,polar,site,tree,post,moving,finish,pick,rand,build} = workshop(T);
  const {sin,cos,PI} = Math, tau = 2*PI;
  const ink=0x132534, navy=0x20384b, blue=0x34536b, steel=0x55788b, silver=0x8caab4;
  const pearl=0xe7e3cb, ivory=0xf6f1dd, gold=0xdba858, copper=0xa66a3d, rust=0xab432e, red=0xe05233;
  const mist=0x8dbebc, teal=0x3f989a, pane=0x1d5b68, dark=0x0d3a50, sea=0x216d7f;
  const honey=0xffc373, lamp=0xffe6bd, ice=0x98e4df, signal=0xff7042;
  finish('metal',steel,silver,gold,copper,red,rust);
  finish('stone',pearl,ivory);
  finish('glass',dark,mist,pane,teal);
  finish('light',lamp,honey,ice,signal);
  finish('water',sea,0x429399,0x2e818a);

  // Build the hull and the quay from different waterlines.
  const hull=[[-9,-5.92],[9,-5.92],[11.67,-3.65],[11.67,2.93],[9.47,5.67],
    [8.3,6.09],[-8.3,6.09],[-9.47,5.67],[-11.67,2.93],[-11.67,-3.65]];
  const quay=[[-8.87,-5.67],[8.87,-5.67],[11.38,-3.52],[11.38,1.85],
    [8.22,1.85],[8.22,2.64],[3.28,2.64],[3.28,1.81],[-11.38,1.81],[-11.38,-3.52]];
  function shell(p,shape,layers,top) {
    const ring=(y,r)=>[...shape,shape[0]].map(([x,z])=>[x*r,y,z*r]);
    for(let j=1;j<layers.length;j++) {
      const [y,r,c]=layers[j];
      stitch(p,c,ring(...layers[j-1]),ring(y,r));
    }
    for(const end of [0,layers.length-1]) {
      const row=ring(...layers[end]);
      stitch(p,end===0?ink:top,row,row.map(([,y])=>[0,y,0]));
    }
  }
  shell(root,hull,[[-1.92,.78],[-1.74,.87,blue],[-1.67,.9,gold],[-1.42,.93,ink],
    [-1.2,.98,blue],[-.82,1,navy],[-.73,1,gold],[-.61,1,ink],[-.53,.984,teal]],sea);
  shell(root,quay,[[-.55,1],[-.16,1,blue],[-.096,1,pearl],[0,1,steel]],0x4c6065);
  for(let i=0;i<hull.length;i++) {
    const [x,z]=hull[i], [u,v]=hull[(i+1)%hull.length];
    const n=Math.ceil(Math.hypot(x-u,z-v)/.68);
    for(let j=0;j<n;j++) {
      const t=(j+.5)/n;
      const rib=group(root,x+(u-x)*t,-.98,z+(v-z)*t,Math.atan2(z-v,u-x));
      box(rib,j%4 ? steel : copper,0,0,0,.22,.39,.1);
      if(j%3===0) box(rib,ice,0,.015,0,.095,.18,.13);
    }
  }
  for(let j=0;j<135;j++){
    const x=9.6*(2*rand()-1), z=2.1+rand()*3.66;
    if(x>3 && z<2.8 || Math.abs(x)>8.8 && z>5.3) continue;
    box(root,pick([0x429399,0x2e818a,mist]),x,-.525,z,.11+rand()*.59,.011,.022+rand()*.053);
  }
  for(let i=0;i<25;i++){
    const x=(i-12)*.88, z=x>3.28 && x<8.22 ? 2.64 : 1.81;
    box(root,ink,x,-.183,z,.161,.68,.173);
    drum(root,gold,x,.187,z,.118,.062,8);
    if(i%2===0) box(root,honey,x,-.24,z+.096,.091,.211,.026);
  }
  for(let i=0;i<43;i++) box(root,i%2?ink:gold,-10.5+i*.5,.012,1.63,.496,.02,.124);
  for(const s of [-1,1]) {
    const buoy=group(root,s*9.29,-.49,4.42);
    for(const [c,y,r,h] of [[navy,.019,.256,.159],[red,.162,.192,.16],[ivory,.327,.127,.22],[red,.5,.129,.148],[honey,.627,.081,.115]])
      drum(buoy,c,0,y,0,r,h,10);
  }

  const fab=site(0,-4.77,-2.277,-.065,2.02,4.42,14.37,.281,.503);
  // Daylit clean room under four northlight bays.
  box(fab,navy,0,.152,0,7.99,.28,4.68);
  box(fab,pearl,0,1.55,0,7.63,2.57,4.224);
  box(fab,dark,0,2.09,0,7.742,1.086,4.295);
  for(const s of [-1,1]) {
    for(let i=0;i<25;i++) {
      const x=(i-12)*.305;
      box(fab,i%5===2 ? mist : i%3===0 ? teal : pane,x,2.087,s*2.153,.266,.934,.037);
      if(i%4===0) box(fab,silver,x-.152,1.545,s*2.248,.118,2.63,.257);
      if(i%5===2) box(fab,ice,x,2.193,s*2.182,.195,.036,.031);
    }
    for(let j=0;j<12;j++) box(fab,steel,3.883*s,2.146,(j-5.5)*.344,.078,1.107,.072);
    box(fab,ivory,0,1.564,s*2.17,7.81,.151,.218);
    box(fab,gold,0,2.595,s*2.17,7.85,.119,.217);
  }
  for(let i=0;i<4;i++) {
    const x=(i-1.5)*1.964;
    const a=[x-.982,2.74,2.27], b=[x+.595,3.853,2.27], c=[x+.982,2.74,2.27];
    const rear=([x,y,z])=>[x,y,-z];
    stitch(fab,blue,[a,b],[rear(a),rear(b)]);
    stitch(fab,teal,[b,c],[rear(b),rear(c)]);
    for(const [l,m,r] of [[a,b,c],[rear(a),rear(b),rear(c)]]) {
      sheet(fab,ivory,[...l,...m,...r]);
      beam(fab,pearl,l,m,.138);beam(fab,pearl,m,r,.138);
      for(let j=0;j<4;j++) {
        const h=.098+.165*j;
        box(fab,steel,x-.117+.209*j,2.819+h/2,l[2]*1.015,.092,h,.071);
      }
    }
    for(let j=0;j<12;j++) {
      const z=-2.1+.38*j;
      beam(fab,steel,[a[0],2.76,z],[b[0],3.881,z],.044);
      beam(fab,pearl,[b[0],3.865,z],[c[0],2.767,z],.041);
    }
    box(fab,silver,b[0],3.88,0,.116,.118,4.68);
    box(fab,ice,b[0]+.094,3.7,0,.041,.041,4.45);
    // Loading shutters, recessed rails and amber status lights.
    box(fab,navy,x,.848,2.153,1.511,1.24,.194);
    for(let j=0;j<6;j++) box(fab,steel,x,.439+j*.144,2.27,1.26,.122,.051);
    box(fab,i===1 ? ice : honey,x,1.357,2.277,.538,.062,.054);
    box(fab,navy,x,.186,2.518,1.726,.161,.76);
    for(const s of [-1,1]) box(fab,gold,x+.679*s,.494,2.415,.062,.68,.064);
  }
  for(const x of [-4.359,-4.989]) {
    drum(fab,steel,x,1.379,-.631,.315,2.677,16);
    for(const y of [.19,1.27,2.621])drum(fab,pearl,x,y,-.631,.348,.116,16);
    drum(fab,silver,x,2.847,-.631,.301,.268,16,.49);
    box(fab,gold,x,2.958,.228,.091,.091,1.734);
    box(fab,gold,x,1.729,1.087,.091,2.54,.091);
  }

  // Exposed utility lines and a small sorting shuttle at the inspection bay.
  for(const y of [.79,1.096,1.363]) {
    const c=y>1 ? gold : silver;
    beam(fab,c,[3.907,y,-1.85],[3.907,y,1.623],.088);
    beam(fab,c,[3.907,y,1.623],[3.907,.232,1.623],.088);
    for(let j=0;j<5;j++)box(fab,ink,3.91,y,-1.81+j*.757,.122,.14,.081);
  }
  for(const x of [-.98,.98]) {
    for(const s of [-1,1])box(fab,silver,x+s*.391,.273,2.511,.063,.055,.827);
    for(let i=0;i<7;i++)box(fab,steel,x,.282,2.24+.107*i,.777,.056,.072);
    box(fab,blue,x,.387,2.48,.614,.182,.488);
    for(let i=0;i<4;i++)box(fab,teal,x-.209+i*.14,.54,2.48,.108,.149,.373);
  }
  const cart=group(root,-.144,0,.638,-.142);
  box(cart,ink,0,.183,0,1.05,.265,.592);
  box(cart,gold,0,.362,0,1.1,.214,.626);
  box(cart,navy,-.167,.569,0,.644,.236,.514);
  for(let i=0;i<4;i++)box(cart,silver,-.344+.121*i,.764,0,.078,.192,.463);
  for(const x of [-.396,.396])for(const z of [-.286,.286]){
    drum(cart,navy,x,.159,z,.161,.101,12).rotation.x=PI/2;
    drum(cart,steel,x,.159,z*1.18,.084,.037,12).rotation.x=PI/2;
  }
  box(cart,ice,.421,.421,.325,.157,.049,.035);

  // Dockside loading crane. A braced boom reaches out over the launch.
  const crane=group(fab,-4.484,.032,3.056,-.56);
  drum(crane,navy,0,.125,0,.887,.229,16);
  for (const side of [-1,1]) {
    for (const s of [-1,1]) beam(crane,red,[s*.607,0,side*.451],[s*.296,3.412,side*.27],.165);
    for(let i=0;i<5;i++) {
      const w=.596-i*.057;
      beam(crane,rust,[-w,.665*i,side*.41],[w-.058,.665*(i+1),side*.37],.078);
      beam(crane,red,[w,.665*i,side*.41],[-w+.058,.665*(i+1),side*.37],.078);
    }
  }
  box(crane,ink,0,3.285,0,1.59,.186,1.161);
  box(crane,red,-.19,3.675,0,1.04,.665,.921);
  box(crane,pane,-.038,3.747,0,.992,.334,.986);
  box(crane,honey,.318,3.754,.497,.213,.22,.04);
  box(crane,navy,-1.012,3.567,0,.725,.742,.884);
  for(const z of [-.237,.237]) {
    for(const y of [4.037,4.429]) box(crane,red,1.531,y,z,5.987,.09,.093);
    for(let j=0;j<14;j++) beam(crane,j%2 ? rust:red,[-1.439+.426*j,j%2?4.429:4.037,z],[-1.439+.426*(j+1),j%2?4.037:4.429,z],.059);
    beam(crane,red,[0,4.405,z],[.263,5.55,0],.117);
    for(const x of [-1.4,2.492,4.441])beam(crane,navy,[x,4.408,z],[.263,5.55,0],.033);
    box(crane,ink,3.526,3.411,z*.72,.034,1.39,.035);
  }
  puff(crane,signal,.263,5.597,0,.099,.099,.099);
  box(crane,gold,3.526,2.673,0,.779,.162,.551);
  for(const x of [3.266,3.796]) box(crane,ink,x,2.66,.287,.145,.165,.044);

  // Research & Teaching Centre. Cantilevered terraces wrap the RF laboratories.
  const lab=site(1,5.14,-1.914,.072,2.853,6.823,14.493,-.326,.513);
  const wing=group(lab); wing.scale.z=.768;
  for(const [c,y,r,h] of [[blue,.14,3.83,.239],[pearl,.317,3.72,.138],[ink,.448,3.42,.148]])
    drum(wing,c,0,y,0,r,h,40);
  for(let level=0;level<3;level++) {
    const y=.489+.929*level,r=3.18-.251*level;
    drum(wing,dark,0,y+.428,0,r,.836,48);
    for(let i=0;i<48;i++) {
      const a=tau*i/48;
      box(wing,(i+level*3)%9===2 ? honey : i%5===3 ? mist : pane,...polar(r,y+.432,a),.108*r,.656,.052,a);
      box(wing,steel,...polar(r+.115,y+.454,a+.062),.054,.796,.225,a+.062);
    }
    drum(wing,ivory,0,y+.847,0,r+.35,.151,48);
    drum(wing,blue,0,y+.95,0,r+.26,.062,48);
  }
  for(let j=0;j<6;j++) box(lab,pearl,0,.056+.061*j,3.333-.13*j,1.672,.108,.24);
  for(const s of [-1,1])post(lab,s*1.075,2.857,1.026);
  drum(lab,steel,0,3.511,0,1.43,.222,32);
  drum(lab,gold,0,3.675,0,1.232,.126,32);
  drum(lab,navy,0,4.17,0,.526,.98,16,.68);
  for(let i=0;i<30;i++){
    const a=i*tau/30, b=(i+1)*tau/30;
    const rail=(t,y)=>[2.783*sin(t),y,2.122*cos(t)];
    beam(lab,i%5?silver:gold,rail(a,3.331),rail(a,3.697),.035);
    beam(lab,silver,rail(a,3.71),rail(b,3.71),.035);
  }
  for(let i=0;i<12;i++)box(lab,i%3===0?honey:gold,...polar(1.351,3.618,i*tau/12),.271,.025,.091,i*tau/12);
  for(const s of [-1,1]){
    box(lab,pearl,s*.703,.979,2.46,.107,1.256,.197);
    box(lab,ice,s*.547,1.006,2.526,.046,1.002,.066);
  }
  box(lab,pane,0,1.008,2.424,1.307,1.178,.119);
  box(lab,navy,0,1.63,2.62,1.832,.15,.931);
  box(lab,gold,0,1.63,3.097,1.836,.092,.035);

  const scan=moving(group(lab,0,4.586,0),(g,t)=>{g.rotation.y=-.536+.42*sin(.265*t)});
  const dish=group(scan);
  dish.rotation.x=.719;
  const arc=(r,y)=>Array.from({length:41},(_,i)=>polar(r,y,i*tau/40));
  let last=arc(.007,0);
  for(let j=1;j<=7;j++) {
    const row=arc(j*.288,.96*(j/7)**2);
    stitch(dish,j===7 ? gold : j===6 ? mist:ivory,last,row);
    last=row;
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    for(let j=1;j<=4;j++)beam(dish,silver,polar((j-1)*.504,.96*((j-1)/4)**2-.119,a),polar(j*.504,.96*(j/4)**2-.119,a),.074);
    if(i%4===0)beam(dish,blue,polar(1.814,.787,a),[0,1.895,0],.059);
  }
  drum(dish,navy,0,.136,0,.321,.275,16);
  drum(dish,steel,0,1.86,0,.232,.366,12);
  drum(dish,ice,0,2.056,0,.158,.081,12);

  const mast=group(lab,3.379,0,-1.111);
  drum(mast,navy,0,.45,0,.686,.867,12);
  drum(mast,silver,0,2.9,0,.125,5.63,12,.538);
  for(let i=0;i<3;i++) {
    const a=tau*i/3;
    box(mast,steel,...polar(.253,4.322,a),.103,.102,.531,a);
    box(mast,ivory,...polar(.487,4.487,a),.349,1.32,.127,a);
    beam(mast,steel,[0,3.35,0],polar(.447,3.97,a),.058);
  }
  puff(mast,signal,0,5.737,0,.115,.115,.115);

  // Raised cable gallery between the buildings.
  box(root,navy,.481,1.721,-2.74,3.657,.319,1.257);
  box(root,pane,.481,2.156,-2.74,3.611,.703,1.179);
  for(let i=0;i<5;i++) {
    box(root,steel,-.888+.639*i,2.619,-2.74,.449,.051,.986);
    for(const s of [-1,1]) beam(root,silver,[-1.042+.62*i,1.831,-2.118],[s*.239-.801+.62*i,2.478,-2.118],.049);
  }
  box(root,pearl,.481,2.537,-2.74,3.725,.133,1.296);
  for(let i=0;i<12;i++) box(root,i%4===0?lamp:steel,-1.106+.293*i,2.156,-2.74,.089,.68,1.233);
  for(const [x,z,h] of [[-9.923,-1.407,1.411],[-9.791,-2.721,1.476],[.013,-.632,1.005],[1.028,-.724,1.532],[8.991,.32,1.252],[10.325,-1.244,1.674],[9.766,-2.517,1.941],[1.33,-4.34,1.517],[2.728,-4.663,1.792],[8.056,-4.884,1.267]])
    tree(root,x,z,h,'sage');
  for(const x of [-7.533,-3.929,-.678,2.236,7.727,10.73])post(root,x,1.316,1.067);
  for(let i=0;i<16;i++)box(root,pearl,-7.446+.542*i,.028,1.051,.302,.021,.069);

  function container(p,c,x,y,z) {
    box(p,c,x,y+.272,z,1.278,.538,.559);
    for(let i=0;i<8;i++)box(p,c,x-.558+i*.16,y+.286,z,.065,.52,.595);
    box(p,ivory,x-.397,y+.422,z+.306,.309,.104,.018);
  }
  for(const [x,z] of [[9.821,.964],[9.821,.197],[9.821,-.563],[-1.963,1.16],[2.496,.767]])container(root,pick([rust,teal,blue,gold]),x,.049,z);
  container(root,red,9.821,.603,.197);
  // A reversible harbour lighter travels between the two berths.
  const ship=moving(group(root),(g,t)=>{
    g.position.set(.312+4.678*sin(.167*t-.48),-.44+.026*sin(1.29*t),4.172);
    g.rotation.z=.013*sin(1.13*t);
  });
  const bow=[[-3.378,-.32],[-2.824,-.878],[2.627,-.878],[3.493,0],[2.627,.878],[-2.824,.878],[-3.378,.314]];
  shell(ship,bow,[[-.295,.841],[-.043,.961,rust],[.055,.976,red],[.376,1,navy],[.454,1,pearl]],blue);
  for(let i=0;i<3;i++)for(const s of [-1,1])container(ship,[teal,gold,red,blue,pearl,rust][i*2+(s>0?1:0)],i*1.341-.754,.459,.327*s);
  container(ship,teal,.587,1.009,.33);
  box(ship,pearl,-2.316,.779,0,1.106,.677,1.345);
  box(ship,dark,-2.393,1.258,0,1.097,.349,1.391);
  box(ship,ivory,-2.391,1.457,0,1.214,.102,1.538);
  for(let i=0;i<4;i++)box(ship,honey,-2.776+.252*i,1.258,.703,.174,.221,.037);
  drum(ship,silver,-2.371,1.787,0,.049,.714,8);
  puff(ship,lamp,-2.371,2.145,0,.082,.094,.082);
  for(let i=0;i<3;i++)for(const s of [-1,1])box(ship,mist,-3.44-.189*i,-.039,(.654+.086*i)*s,.636-.089*i,.021,.038,s*.346);

  return build({target:[0,1.52,0],width:24.97,height:15.908,yaw:.167,pitch:.56},[-.51,.88,.45]);
}
