import {workshop} from './workshop.js';

// Two gathering places across a lantern-lit pond.
export function memories(T) {
  const {root, group, box, drum, puff, beam, stitch, polar, site, tree, post,
    moving, finish, rand, pick, build} = workshop(T);
  const {PI, cos, sin, sqrt} = Math, tau = 2*PI;
  const ink=0x172835, navy=0x193941, roof=0x2e555d, jade=0x43736d,
    gold=0xeba851, brass=0xc28441, timber=0x6d3631, chestnut=0xa35d41, elm=0xcf9061,
    reed=0x53795a, moss=0x33574b, spring=0x8ab162, tea=0x235448, coral=0xcc4938,
    slate=0x485b62, ivory=0xffe7b8, sand=0xceae86, water=0x24767c, mint=0x86bcb1,
    peach=0xffad55, honey=0xffdb81, glow=0xffefb2;
  const blooms=[0x973854,0xc14766,0xd65b79,0xee7788,0xff978e,0xffb9ac];
  finish('wood',timber,chestnut,elm,coral);
  finish('leaf',reed,moss,spring,tea,...blooms);
  finish('metal',gold,brass);
  finish('stone',slate,ivory,sand,navy,roof,jade);
  finish('water',water);
  finish('light',peach,honey,glow);

  function lampion(p,x,y,z,s) {
    const g=group(p,x,y,z);
    g.scale.setScalar(s);
    drum(g,honey,0,0,0,.158,.34,8);
    drum(g,peach,0,0,0,.186,.212,8);
    for (const side of [-1,1]) drum(g,coral,0,.184*side,0,.114,.058,8);
    box(g,gold,0,-.283,0,.031,.155,.031);
  }
  function flowers(p,x,z,y,n=9) {
    for(let j=0;j<n;j++){
      const a=rand()*tau, r=rand()*.54, u=x+sin(a)*r, v=z+cos(a)*r;
      puff(p,pick([tea,reed,spring]),u,y+.101,v,.24,.12,.195,a);
      if(j%2===0)puff(p,pick([coral,ivory,blooms[4]]),u,y+.231,v,.112,.094,.103,a);
    }
  }
  const pond=group(root);
  pond.scale.z=.634;
  for(const [c,y,r,h,k=1] of [
    [ink,-1.28,9.48,.54,1.14],[brass,-.943,10.84,.134,1.042],
    [navy,-.606,11.267,.552,1.072],[gold,-.286,12.119,.091],
    [slate,-.145,12.092,.202],[ink,-.042,11.927,.069],[water,-.023,11.712,.047]
  ]) drum(pond,c,0,y,0,r,h,80,k);
  for(let j=0;j<112;j++) {
    const a=j*tau/112;
    box(pond,j%4?brass:gold,...polar(11.896,.004,a),.035,.024,j%4?.138:.249,a);
  }
  for(let i=0;i<235;i++){
    const r=sqrt(rand())*11.58, a=rand()*tau;
    const x=sin(a)*r, z=cos(a)*r*.634;
    if((x+5.54)**2+(z+.27)**2<14.2 || (x-5.61)**2+(z+.64)**2<9)continue;
    box(root,pick([0x498e86,0x30707b,mint,0x438583]),x,.018,z,.05+rand()*.495,.014,.018+rand()*.026,.07);
  }

  // The eight bays of the travel pavilion look out on the water.
  const travel=site(0,5.51,-.99,-.186,2.92,6.89,13.58,.16,.411);
  for(const [c,y,r,h] of [[navy,.156,3.261,.283],[brass,.326,3.29,.064],
    [timber,.466,3.127,.224],[elm,.601,3.161,.059]]) drum(travel,c,0,y,0,r,h,8,1,PI/8);
  for(let i=-6;i<=6;i++){
    const halfLength=Math.min(2.891,4.094-.43*Math.abs(i));
    box(travel,i%2?elm:chestnut,.43*i,.642,0,.411,.054,2*halfLength);
  }
  for(let i=0;i<8;i++) {
    const g=group(travel,0,0,0,i*PI/4);
    const x=1.009,z=2.431;
    box(g,coral,x,1.961,z,.165,2.635,.165,PI/8);
    box(g,brass,x,.875,z,.242,.421,.242,PI/8);
    box(g,gold,x,3.067,z,.337,.212,.337,PI/8);
    beam(g,coral,[x,2.615,z],[.41,3.209,z],.124);
    beam(g,coral,[x,2.615,z],[1.326,3.209,2.115],.124);
    box(g,timber,0,3.196,z,2.08,.197,.176);
    box(g,brass,0,3.118,z+.093,2.082,.052,.038);
    beam(g,timber,[0,3.21,z],[0,2.876,z],.031);
    lampion(g,0,2.659,z,1.25);
    if(i!==0 && i!==6) {
      for(let j=-3;j<=3;j++) box(g,coral,j*.239,.908,z,.054,.534,.067);
      box(g,gold,0,1.214,z,2.065,.083,.097);
    }
    if(i>=2 && i<=5) {
      box(g,honey,0,1.897,2.053,1.736,2.462,.077);
      for(let k=-3;k<=3;k++) box(g,timber,.237*k,1.887,2.123,.043,2.494,.066);
      for(let k=0;k<5;k++) box(g,chestnut,0,.984+.446*k,2.153,1.745,.049,.075);
    }
  }
  function eaves(base,r,h) {
    for(let j=0;j<8;j++) {
      const g=group(travel,0,base,0,j*PI/4);
      const contour=t=>Array.from({length:9},(_,i)=>{
        const u=i/4-1;
        return [r*.383*(1-.829*t)*u,h*t**1.68+r*.119*(1-t)**2*u**4,r*.924*(1-.829*t)];
      });
      const start=contour(0);
      stitch(g,coral,start,start.map(([x,y,z])=>[x,y-.145,z]));
      for(let i=0;i<8;i++)beam(g,gold,start[i],start[i+1],.067);
      for(let i=0;i<4;i++) {
        const a=contour(i/4), b=contour((i+1)/4);
        stitch(g,i===0?roof:navy,a,b);
        for(let k=0;k<8;k+=2)beam(g,k?jade:brass,a[k],b[k],k?.042:.085);
      }
    }
    drum(travel,navy,0,base+h,0,r*.172,.105,8);
  }
  eaves(3.383,3.84,1.626);
  drum(travel,peach,0,4.837,0,1.104,.856,8);
  for(let i=0;i<8;i++) box(travel,coral,...polar(1.094,4.933,i*PI/4),.117,.806,.117,i*PI/4);
  eaves(5.216,2.012,1.001);
  drum(travel,gold,0,6.489,0,.254,.561,8,.235);
  puff(travel,glow,0,6.843,0,.131,.148,.131);
  // Boarding steps and two suitcases by the departure pier.
  for(let i=0;i<7;i++)box(travel,i%2?elm:chestnut,0,.602-.053*i,3.074+.202*i,2.24,.12,.216);
  for(const s of [-1,1])post(travel,1.13*s,4.376,.71,.202);
  for(const [x,c,h] of [[-.47,roof,1.046],[.387,coral,.778]]){
    const luggage=group(travel,x,.69,1.746,x*.68);
    box(luggage,c,0,h*.5,0,.653,h,.424);
    for(const side of [-1,1]){
      box(luggage,brass,.197*side,h*.5,0,.055,h+.041,.454);
      box(luggage,timber,.118*side,h+.099,0,.047,.198,.044);
    }
    box(luggage,ink,0,h+.191,0,.297,.05,.052);
  }

  // An old flowering tree shades a birthday table and eight hanging lanterns.
  // Keep the focus point on the canopy throughout the camera's approach.
  const garden=site(1,-5.54,-.29,.102,3.185,6.94,14.9,.33,.412);
  for(const [c,y,r,h] of [[navy,.146,4.316,.277],[brass,.303,4.23,.059],
    [moss,.4,4.151,.153],[reed,.497,4.038,.063]]) drum(garden,c,0,y,0,r,h,36);
  const trunk=group(garden,-.238,.526,-1.08);
  function branch(a,b,r,t){
    const v=new T.Vector3(...a), w=new T.Vector3(...b);
    const m=drum(trunk,timber,...v.clone().lerp(w,.5).toArray(),r,v.distanceTo(w),8,t/r);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());
  }
  const fork=[-.406,2.089,.071];
  branch([0,-.046,0],fork,.534,.33);
  branch(fork,[.507,4.083,-.24],.36,.21);
  for(let j=0;j<8;j++){
    const a=j*PI/4+.3, h=3.944+.49*rand();
    const elbow=polar(1.684,h-.934,a), crown=polar(2.668,h,a);
    branch([0,.625,0],polar(1.214,0,a),.278,.115);
    branch(fork,elbow,.259,.194);
    branch(elbow,crown,.203,.112);
    branch(elbow,polar(2.26,h+.22,a+.4),.167,.085);
    const [x,y,z]=polar(2.19,h-.456,a), drop=.862+.635*rand();
    box(trunk,timber,x,y-drop*.5,z,.031,drop,.031);
    lampion(trunk,x,y-drop-.166,z,1.26);
  }
  // Darker clusters beneath the pale top keep the canopy rounded in silhouette.
  for(let ring=0;ring<4;ring++){
    const n=[16,12,9,5][ring];
    for(let j=0;j<n;j++){
      const a=(j+ring*.273)*tau/n, r=2.875-ring*.87+rand()*.247;
      const [x,y,z]=polar(r,4.038+ring*.39+rand()*.412,a);
      const s=.773+rand()*.446;
      puff(trunk,blooms[ring],x,y-.245,z,s,.669,s*.905,a);
      puff(trunk,blooms[ring+1],x+.088,y+.122,z,s*.933,.656,s*.862,a+.42);
      for(let k=0;k<4;k++) {
        const [u,v,w]=polar(.53,y+.287+rand()*.256,a+k*PI/2,x,z);
        puff(trunk,blooms[ring+1+(k%2)],u,v,w,.406,.332,.456,a+k);
      }
    }
  }
  for(let i=0;i<7;i++){
    const a=1.283+i*.621;
    flowers(garden,3.476*sin(a),3.476*cos(a),.545);
    if(i%2===1)post(garden,3.608*sin(a),3.608*cos(a),.807,.508);
  }
  const party=group(garden,0,.535,1.333);
  drum(party,timber,0,.361,0,.341,.7,10);
  drum(party,elm,0,.759,0,1.012,.117,20);
  drum(party,ivory,0,.974,0,.416,.291,13);
  drum(party,blooms[3],0,1.128,0,.431,.065,13);
  for(let i=0;i<3;i++){
    const x=.184*(i-1);
    box(party,coral,x,1.286,0,.049,.244,.049);
    puff(party,honey,x,1.46,0,.052,.101,.055);
  }
  for(const [i,a] of [-2.289,-1.139,.932,2.326].entries()){
    const friend=group(party,0,0,0,a);
    const c=[coral,ivory,roof,brass][i];
    drum(friend,timber,0,.196,1.46,.28,.396,8);
    box(friend,c,0,.712,1.46,.405,.632,.312);
    for(const side of [-1,1]){
      beam(friend,c,[side*.221,.903,1.434],[side*.199,.724,1.116],.112);
      box(friend,ink,side*.111,.287,1.137,.14,.53,.154);
    }
    puff(friend,0xffc18c,0,1.239,1.427,.235,.27,.225);
    puff(friend,ink,0,1.34,1.482,.25,.22,.229);
    drum(friend,ivory,0,.854,.739,.161,.053,10);
    drum(friend,honey,.283,.921,.735,.073,.192,7);
  }
  for(let j=0;j<35;j++) {
    const a=rand()*tau, r=1.5+rand()*2.18;
    puff(garden,pick(blooms.slice(2)),...polar(r,.551,a),.081,.037,.113,a);
  }

  // Irregular stepping stones lead from the bridge to the gathering.
  for(let j=0;j<6;j++) {
    puff(garden,j%2?0xbea685:sand,3.54-j*.263,.573,.67+j*.209,.246,.057,.262,j*.687);
  }
  for (const x of [-2.3,2.48]) {
    const present=group(garden,x,.543,1.21,x*.201);
    box(present,x<0?coral:roof,0,.203,0,.482,.403,.477);
    box(present,gold,0,.206,0,.089,.43,.496);
    box(present,gold,0,.206,0,.495,.43,.073);
    for(const s of [-1,1])puff(present,gold,s*.083,.462,0,.103,.075,.085);
  }

  // Red footbridge joining the two decks.
  const bridge=group(root,.411,0,-.683,.272);
  const pos=(i,z,y=0)=>[(i/24-.5)*5.29,.612+1.198*sin(PI*i/24)+y,z];
  for(let i=0;i<=24;i++){
    for(const s of [-1,1]){
      const z=s*.711;
      if(i%3===0){
        beam(bridge,coral,pos(i,z,-.152),pos(i,z,.672),.097);
        box(bridge,honey,...pos(i,z,.687),.139,.156,.145);
      }
      if(i<24){
        for(const h of [-.127,.25,.544])beam(bridge,h===.25?brass:coral,pos(i,z,h),pos(i+1,z,h),h<0?.202:.085);
      }
    }
    if(i<24)beam(bridge,i%2?elm:chestnut,pos(i,0),pos(i+1,0),.14,1.453);
  }
  for(let j=0;j<34;j++){
    const a=1.765+j*.086, r=9.812+1.213*rand();
    const x=sin(a)*r,z=cos(a)*r*.57;
    if(Math.abs(x)<1.1)continue;
    puff(root,moss,x,.047,z,1.152,.62,1.057,a);
    tree(root,x,z,1.212+rand()*2.511,j%4?'green':'amber',.396);
  }
  for(const [x,z] of [[-7.3,4],[-3.72,4.9],[3.43,4.26],[8.35,2.46],[.61,-3.097]]){
    for(let k=0;k<9;k++){
      const [u,y,v]=polar(rand()*1.28,.034+.003*k,rand()*tau,x,z);
      drum(root,k%2?reed:spring,u,y,v,.176+rand()*.273,.032,8);
      if(k%4)continue;
      for(let i=0;i<5;i++)puff(root,ivory,...polar(.103,.145,tau*i/5,u,v),.084,.118,.104,i);
      puff(root,honey,u,.193,v,.092,.094,.093);
    }
  }
  // A lantern boat drifts past the two landing stages.
  const boat=moving(group(travel),(g,t)=>{
    g.position.set(-5.94+1.37*sin(.242*t),.158+.031*sin(t),5.62+.236*cos(t*.242));
    g.rotation.y=.26+.127*sin(.242*t);
    g.rotation.z=.032*cos(1.27*t);
  });
  for(let i=0;i<3;i++){
    const cross=drum(boat,[timber,brass,elm][i],0,i*.092,0,.46,.108,10,1.155);
    cross.scale.x=1.3+.068*i;
  }
  for(const s of [-1,1])box(boat,coral,.536*s,.553,0,.057,.76,.062);
  box(boat,roof,0,.929,0,1.396,.079,.913);
  for(const x of [-.247,.247])lampion(boat,x,.617,0,.865);
  return build({target:[0,1.481,0],width:24.55,height:15.565,yaw:.037,pitch:.537});
}
