// Engineering Quarter. Five miniature laboratories on a landscaped instrument dial.
export function engineering(T) {
  const root = new T.Group(), sites = [], motion = [];
  const {sin,cos,PI,sqrt}=Math, TAU=2*PI;
  const black=0x101e33, ink=0x1a3045, slate=0x31485b, steel=0x52768a, flint=0x829fa9;
  const bone=0xe9e0c8, pearl=0xfff1d3, gold=0xe1b36a, bronze=0xa06c3b, rust=0xc56740;
  const sea=0x166271, lagoon=0x328392, jade=0x67b7af, mist=0x99cbbe, moss=0x355e50;
  const honey=0xffc66f, lamp=0xffe6ab, ice=0x9debdc, flame=0xff913a;
  const mats=new Map(), shapes=new Map();
  let seed=150823;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const any=a=>a[Math.floor(rand()*a.length)];
  function group(g,x=0,y=0,z=0,yaw=0) {
    const o=new T.Group();g.add(o);o.position.set(x,y,z);o.rotation.y=yaw;return o;
  }
  function moving(g,f){g.userData.moving=true;motion.push(t=>f(g,t));return g;}
  function material(c) {
    if(!mats.has(c)) {
      const C=[honey,lamp,ice,flame].includes(c)?T.MeshBasicMaterial:T.MeshLambertMaterial;
      const m=new C({color:c,side:T.DoubleSide});
      m.userData.finish=[gold,bronze,steel,flint].includes(c)?'metal':
        [sea,lagoon,jade].includes(c)?'glass':c===0x267784?'water':
        [0x377668,0x549077,0x7dae83,moss,0x255750].includes(c)?'leaf':
        [0xa25f3a,0xbb8350].includes(c)?'wood':'stone';
      mats.set(c,m);
    }
    return mats.get(c);
  }
  function shape(key,fn){if(!shapes.has(key))shapes.set(key,fn());return shapes.get(key);}
  function part(g,geo,c,x,y,z,w=1,h=1,d=1,yaw=0) {
    const m=new T.Mesh(geo,material(c));m.position.set(x,y,z);m.scale.set(w,h,d);
    m.rotation.y=yaw;g.add(m);return m;
  }
  const cube=new T.BoxGeometry(),ico=new T.IcosahedronGeometry(),up=new T.Vector3(0,1,0);
  const box=(g,c,...args)=>part(g,cube,c,...args);
  const gem=(g,c,...args)=>part(g,ico,c,...args);
  function drum(g,c,x,y,z,r,h,n=24,k=1) {
    const geo=shape([n,k].join('/'),()=>new T.CylinderGeometry(k,1,1,n));
    return part(g,geo,c,x,y,z,r,h,r);
  }
  function loop(g,c,y,r,t=.028,n=48) {
    const geo=shape(['t',r,t,n].join('/'),()=>new T.TorusGeometry(r,t,4,n));
    return part(g,geo,c,0,y,0).rotateX(PI/2);
  }
  function strut(g,c,a,b,w,d=w) {
    const p=new T.Vector3(...a),q=new T.Vector3(...b);
    const m=box(g,c,...p.clone().lerp(q,.5).toArray(),w,p.distanceTo(q),d);
    m.quaternion.setFromUnitVectors(up,q.sub(p).normalize());return m;
  }
  function circle(n,r,f,start=0,arc=TAU) {
    for(let j=0;j<n;j++){const a=start+j*arc/n; f(r*sin(a),r*cos(a),a,j)}
  }
  function skin(g,c,a,b) {
    const v=[];
    for(let i=1;i<a.length;i++)v.push(...a[i-1],...b[i-1],...b[i],...b[i],...a[i],...a[i-1]);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();
    return part(g,geo,c,0,0,0);
  }
  function site(i,x,z,angle,cy,h,span,yaw,pitch=.54) {
    const g=group(root,x,0,z,angle);
    sites[i]={group:g,target:[x,cy,z],height:h,span,yaw,pitch};return g;
  }
  function post(g,x,z,y=0,h=.68){
    box(g,ink,x,y+h*.47,z,.047,h,.047);
    box(g,honey,x,y+h,z,.118,.186,.118);
    box(g,gold,x,y+h+.112,z,.153,.045,.153);
  }
  function tree(g,x,z,h,y=0) {
    const palette=rand()>.86?[0xcd794b,0xe2a15d,0xac503f]:[0x377668,0x549077,0x7dae83,0x255750];
    box(g,0x744636,x,y+.34*h,z,.07*h,.68*h,.07*h);
    gem(g,any(palette),x,y+.68*h,z,.34*h,.42*h,.37*h,rand()*3);
    circle(3,.226*h,(a,b,t)=>gem(g,any(palette),x+a,y+(.52+rand()*.24)*h,z+b,.239*h,.264*h,.237*h,t),rand()*6);
  }
  function planter(g,x,z,r,h,y=0) {
    drum(g,slate,x,y+.09,z,r,.18,12);
    drum(g,moss,x,y+.19,z,r*.93,.06,12);
    tree(g,x,z,h,y+.2);
    circle(4,r*.68,(a,b,t)=>gem(g,any([0x549077,0x7dae83,moss]),x+a,y+.279,z+b,r*.36,r*.34,r*.34,t));
  }
  // The continuous perimeter is also the shuttle's running surface.
  const deck=group(root);deck.scale.z=.59;
  const stages=[
    [black,-1.78,8.32,.38,1.13],[bronze,-1.53,9.39,.14,1.08],
    [ink,-1.26,10.16,.42,1.18],[gold,-1.03,12.05,.07,1.006],
    [slate,-.82,12.13,.39,1.058],[black,-.457,12.824,.35,1],
    [gold,-.251,12.88,.074,1],[ink,-.113,12.89,.214,1.002],
    [black,.004,12.54,.022,1],[slate,.021,11.48,.026,1],
    [0x3f6663,.045,11.23,.025,1]
  ];
  for(const [c,y,r,h,k] of stages)drum(deck,c,0,y,0,r,h,80,k);
  for(const r of [12.84,12.54,11.62,11.36]) loop(deck,r>12.6?gold:flint,.029,r,.035,96);
  circle(100,12.82,(x,z,a,i)=>{
    box(deck,i%5?steel:gold,x,-.467,z,.294,.268,.058,a);
    if(i%3===0)box(deck,honey,x,-.479,z,.186,.062,.079,a);
    box(deck,i%6?steel:lamp,x*.942,.03,z*.942,.302,.024,.046,a);
  });
  const train=moving(group(root),(g,t)=>{
    const a=.49+t*.105;
    g.position.set(12.08*sin(a),.085,7.127*cos(a));g.rotation.y=Math.atan2(.59*sin(a),cos(a));
  });
  box(train,black,0,.015,0,1.162,.106,.498);
  box(train,bone,0,.133,0,1.223,.172,.48);
  box(train,sea,0,.293,0,1.104,.158,.451);
  box(train,pearl,0,.39,0,1.061,.076,.463);
  for(let i=-2;i<3;i++)box(train,i===1?lamp:jade,i*.21,.277,0,.152,.12,.464);
  for(const s of [-1,1])box(train,lamp,.62,.16,s*.14,.045,.064,.058);
  // Low planting around the outside, taller trees behind the skyline.
  circle(68,10.925,(x,z,a,i)=>{
    z*=.585;
    if(i%4===0){post(root,x,z,.074,.38);return}
    if(z>0&&Math.abs(x)<5.5)return;
    if(z<0||i%3===0)tree(root,x,z,(z<0?.88:.44)+rand()*(z<0?1.17:.47),.036);
    else gem(root,any([moss,0x549077,0x7dae83]),x,.23,z,.44,.31,.397,a);
  });
  // Elevated fluted colonnade connecting the research buildings.
  function arcade(a,b,n) {
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const g=group(root,(a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(-dz,dx));
    box(g,ink,0,.473,0,len,.256,1.11);
    box(g,bone,0,.647,0,len,.128,1.18);
    box(g,sea,0,1.794,0,len,.14,1.21);
    box(g,gold,0,1.703,0,len,.049,1.26);
    for(let i=0;i<=n;i++) {
      const x=(i/n-.5)*len;
      box(g,slate,x,.235,0,.191,.47,.874);
      box(g,flint,x,1.882,0,.108,.051,1.26);
      for(const s of [-1,1]){
        box(g,bone,x,1.21,.451*s,.081,1.03,.083);
        strut(g,bronze,[x,1.42,.451*s],[x+.254,1.702,.451*s],.059);
      }
      if(i<n)box(g,honey,x+len/n*.5,1.577,0,.193,.161,.274);
    }
  }
  arcade([-5,-3.67],[-1,-3.67],6);
  arcade([1,-3.67],[4.13,-3.223],5);
  // G1 Research Tower. Slender curved buttresses split into an armillary lantern.
  const tower=site(0,-.78,-3.05,.12,4.08,8.46,14.89,-.18,.43);
  for(const [c,y,r,h] of [[ink,.183,2.61,.29],[gold,.352,2.57,.056],[steel,.458,2.41,.16],[bone,.601,2.21,.127],[ink,.755,1.856,.199]])drum(tower,c,0,y,0,r,h,40);
  for(let j=0;j<6;j++)box(tower,bone,0,.133+j*.086,2.939-j*.161,1.566,.134,.21);
  for(const s of [-1,1]){
    post(tower,s*.99,2.419,.321,.76);
    planter(tower,s*1.51,1.64,.406,.892,.476);
  }
  const skinGlass=group(tower);skinGlass.scale.z=.83;
  drum(skinGlass,sea,0,3.22,0,1.36,4.859,24,.711);
  for(let j=0;j<9;j++){
    const y=.92+j*.531,r=1.423-j*.045;
    drum(skinGlass,j%3===0?gold:flint,0,y,0,r+.072,.139,24);
    drum(skinGlass,ink,0,y+.1,0,r+.056,.066,24);
    circle(20,r-.022,(x,z,a,i)=>{
      const c=[jade,lagoon,steel,sea,ice,lagoon,steel,sea,jade,honey,sea,steel][(i*3+j*5)%12];
      box(skinGlass,c,x,y+.292,z,r*.252,.25,.063,a);
    },.04*j);
  }
  for(const s of [-1,1])for(const d of [-1,1]){
    const edge=(k,t)=>[s*(1.98-.88*t-.376*sin(t*PI)+k),.648+5.532*t,d*(.56+.386*sin(t*PI)+.077*t)];
    for(let j=0;j<8;j++){
      const t=j/8,u=t+.125;
      strut(tower,bone,edge(0,t),edge(0,u),.223,.251);
      strut(tower,gold,edge(.173,t),edge(.173,u),.088,.172);
    }
    strut(tower,bronze,edge(0,0),[s*1.31,2.764,d*.37],.17);
  }
  drum(tower,flint,0,5.777,0,1.074,.277,32,1.27);
  drum(tower,ink,0,5.996,0,1.314,.16,32);
  drum(tower,bone,0,6.112,0,1.37,.099,32,.855);
  loop(tower,honey,6.16,1.101,.041);
  const crown=group(tower,0,7.166,0);
  const axis=group(crown,0,0,0,.18);axis.rotation.z=-.366;
  drum(axis,bronze,0,0,0,.035,2.611,8);
  loop(axis,gold,0,1.133,.073).rotation.x=0;
  loop(axis,honey,0,.969,.024).rotation.x=0;
  const inner=moving(group(axis),(g,t)=>{g.rotation.y=t*.414+.94});
  loop(inner,bronze,0,.862,.066).rotation.x=0;
  loop(inner,ice,0,.789,.019).rotation.x=0;
  const path=group(crown);path.rotation.set(-.433,0,.173);
  loop(path,gold,0,1.379,.047);
  const satellite=moving(group(path),(g,t)=>{g.rotation.y=-.54*t+.39});
  gem(satellite,lamp,1.379,0,0,.119,.119,.119);
  part(axis,new T.IcosahedronGeometry(1,1),honey,0,0,0,.489,.489,.489);
  for(const h of [-.25,0,.25])loop(axis,bronze,h,sqrt(.245-h*h),.022,24);

  // Robotics Arena. Open stands, an articulated pick-and-place arm and a wing roof.
  const arena=site(1,6.45,-.04,-.26,1.81,4.44,11.72,-.318,.577);
  for(const [c,y,r,h] of [[ink,.237,3.905,.372],[bronze,.436,3.857,.073],[bone,.542,3.738,.144],[slate,.662,3.53,.111],[black,.752,2.441,.126]])drum(arena,c,0,y,0,r,h,52);
  loop(arena,ice,.825,2.28,.031);
  loop(arena,steel,.822,1.927,.031);
  for(let j=0;j<4;j++){
    const r=2.57+j*.274, y=.808+j*.156;
    circle(28,r,(x,z,a,i)=>{
      box(arena,ink,x,y,z,r*.145,.32,.368,a);
      box(arena,i%7===0?bone:j%2===0?sea:steel,x,y+.218,z,r*.133,.135,.251,a);
    },1.29,3.862);
  }
  const arch=(i,r,h)=>{const a=1.351+3.581*i/24;return [sin(a)*r,3.587+.682*sin(i*PI/24)+h,cos(a)*r]};
  const rail=(r,h)=>Array.from({length:25},(_,i)=>arch(i,r,h));
  skin(arena,bone,rail(3.981,-.402),rail(3.15,0));
  skin(arena,sea,rail(3.15,0),rail(2.638,.055));
  skin(arena,ink,rail(3.981,-.402),rail(3.981,-.58));
  skin(arena,honey,rail(2.638,.055),rail(2.638,-.025));
  for(let i=0;i<=24;i++){
    strut(arena,gold,arch(i,3.991,-.386),arch(i,2.635,.107),.067);
    if(i%3===0){
      const cap=arch(i,3.83,-.432);
      strut(arena,flint,[cap[0]*.95,.66,cap[2]*.95],cap,.152);
      strut(arena,bone,[cap[0]*.973,2.134,cap[2]*.973],arch(i,2.87,-.04),.099);
      box(arena,lamp,...arch(i,2.858,-.19),.319,.078,.183,1.351+3.581*i/24);
    }
  }
  for(let i=0;i<5;i++)box(arena,bone,0,.129+i*.115,4.11-.178*i,1.825,.124,.235);
  circle(36,2.128,(x,z,a,i)=>box(arena,i%6?steel:honey,x,.833,z,.052,.019,i%6?.096:.151,a));
  for(let i=-4;i<=4;i++) {
    const a=i*.257;
    box(arena,steel,3.246*sin(a),.736,3.246*cos(a),.677,.055,.346,a);
    box(arena,i%2===0?honey:steel,3.564*sin(a),.726,3.564*cos(a),.36,.037,.052,a);
  }
  for(const s of [-1,1]){
    post(arena,s*1.105,3.54,.43,.58);
    box(arena,flint,s*1.37,1.003,.533,.811,.37,.644);
    for(let i=-1;i<=1;i++)box(arena,ink,s*1.37+.226*i,1.206,.533,.157,.066,.635);
    box(arena,s===1?rust:jade,s*1.37,1.396,.533,.278,.322,.28);
  }
  drum(arena,steel,0,1.02,0,.744,.421,16,.77);
  drum(arena,gold,0,1.25,0,.572,.086,16);
  const joint=(x,y,z)=>{
    const g=group(arena,x,y,z);
    drum(g,ink,0,0,0,.273,.554,16).rotation.x=PI/2;
    for(const s of [-1,1]){
      drum(g,bone,0,0,s*.293,.214,.079,12).rotation.x=PI/2;
      drum(g,flame,0,0,s*.344,.092,.032,10).rotation.x=PI/2;
    }
    return g;
  };
  function link(length,width) {
    const g=group(arena);
    box(g,rust,0,length*.5,0,width,length,.346);
    for(const s of [-1,1])box(g,gold,s*.178,length*.5,0,.054,length-.113,.38);
    box(g,honey,0,length*.5,.18,.068,length-.236,.04);
    return g;
  }
  const shoulder=joint(0,1.536,0),elbow=joint(0,0,0),wrist=joint(0,0,0);
  const upper=link(1.72,.393),lower=link(1.344,.353);
  box(wrist,steel,0,-.286,0,.372,.256,.282);
  for(const s of [-1,1])box(wrist,ink,s*.172,-.521,0,.079,.27,.183);
  const angles=t=>[-.363+.186*sin(.63*t),1.747+.348*sin(.63*t+.324)];
  const reach=t=>{const [a,b]=angles(t);return [1.72*sin(a),1.536+1.72*cos(a),1.344*sin(b),1.344*cos(b)]};
  moving(upper,(g,t)=>{g.position.copy(shoulder.position);g.rotation.z=-angles(t)[0]});
  moving(elbow,(g,t)=>{const [x,y]=reach(t);g.position.set(x,y,0)});
  moving(lower,(g,t)=>{const [x,y]=reach(t);g.position.set(x,y,0);g.rotation.z=-angles(t)[1]});
  moving(wrist,(g,t)=>{const [x,y,u,v]=reach(t);g.position.set(x+u,y+v,0)});

  // Embedded Sensing Lab. A split ceramic capsule exposes the sensor stack.
  const bio=site(2,-7.774,1.769,.204,1.953,4.211,8.35,-.06,.498);
  const oval=group(bio);oval.scale.z=.759;
  for(const [c,y,r,h] of [[ink,.205,2.886,.311],[gold,.383,2.826,.073],[steel,.532,2.746,.231],[sea,1.21,2.35,1.148],[bone,1.861,2.57,.22],[ink,2.006,2.421,.088]])drum(oval,c,0,y,0,r,h,40);
  circle(32,2.356,(x,z,a,i)=>{
    box(oval,i%5===0?honey:i%2?lagoon:jade,x,1.233,z,.386,.953,.112,a);
    if(i%2===0)box(oval,bone,x*1.051,1.18,z*1.051,.084,1.134,.17,a);
  });
  loop(oval,honey,2.07,2.26,.038);
  const capsule=group(bio,0,2.982,0,.11);capsule.rotation.z=-1.24;
  for(const s of [-1,1]) {
    const shell=group(capsule);shell.rotation.z=s===1?0:PI;
    const c=s===1?bone:sea;
    drum(shell,c,0,.895,0,.789,.786,28);
    part(shell,new T.SphereGeometry(.789,28,8,0,TAU,0,PI/2),c,0,1.288,0);
    drum(shell,gold,0,.536,0,.818,.088,28);
    drum(shell,ink,0,.426,0,.708,.13,28);
    drum(shell,ice,0,.342,0,.666,.055,28);
    const y=2.64+.36*s;
    box(bio,bronze,1.059*s,(y+2)/2,0,.242,y-2,.895);
  }
  drum(capsule,sea,0,0,0,.369,.718,20);
  for(let j=-2;j<=2;j++)drum(capsule,j%2?honey:gold,0,j*.121,0,.587,.058,16);
  for(let j=0;j<4;j++)box(bio,bone,0,.126+j*.123,2.518-j*.155,1.517,.143,.19);
  for(const s of [-1,1])post(bio,s*.931,2.096,.35);
  // RobotX. A test basin, solar canopy, timber pontoons and a catamaran.
  const dock=site(3,-.164,4.206,0,.552,2.667,11.21,.31,.606);
  const pool=group(dock);pool.scale.z=.525;
  for(const [c,y,r,h] of [[ink,.123,4.694,.201],[gold,.244,4.622,.063],[steel,.297,4.553,.074],[0x267784,.338,4.264,.047]])drum(pool,c,0,y,0,r,h,56);
  loop(pool,flint,.363,4.354,.053,64);
  for(let i=0;i<80;i++){
    const a=rand()*TAU,r=sqrt(rand())*3.92;
    box(dock,any([0x52a7a5,0x95c8b8,0x3b9399,0x32787e]),r*sin(a),.372,.52*r*cos(a),rand()*.466+.127,.018,.019+rand()*.032,.085);
  }
  for(let j=0;j<24;j++){
    box(dock,j%2?0xbb8350:0xa25f3a,-3.43+j*.222,.534,-.973,.211,.101,.794);
    if(j%5===0)box(dock,ink,-3.44+j*.222,.389,-.973,.137,.627,.76);
  }
  for(const x of [-3.116,-.834]) {
    for(let i=0;i<12;i++)box(dock,i%2?0xbb8350:0xa25f3a,x,.549,-.515+i*.147,.423,.087,.138);
    for(const z of [-.89,.11,1.043])box(dock,ink,x,.473,z,.135,.587,.108);
    post(dock,x,1.093,.561,.319);
  }
  for(let j=0;j<2;j++){
    const shed=group(dock,-2.23+j*2.194,0,-1.59);
    box(shed,sea,0,1.091,-.107,2.192,1.439,1.195);
    box(shed,jade,0,1.142,.526,2.163,.929,.089);
    for(let i=-2;i<=2;i++) {
      box(shed,ink,i*.479,1.227,.596,.061,1.389,.13);
      if(i===2)continue;
      box(shed,i===-1||i===0?0x427c89:honey,(i+.5)*.479,1.363,.585,.399,.562,.033);
      box(shed,bronze,(i+.5)*.479,1.333,.621,.429,.043,.043);
    }
    box(shed,gold,0,.971,.629,2.032,.051,.053);
    for(const side of [-1,1]) {
      for(let j=-1;j<=1;j++)box(shed,steel,1.104*side,1.266,j*.298,.064,1.107,.113);
    }
    for(const s of [-1,1]){
      strut(shed,bone,[s*.972,.583,.741],[s*.972,2.194,1.122],.103);
      strut(shed,gold,[s*.972,1.28,.856],[s*.972,2.337,1.492],.047);
    }
    for(let i=0;i<8;i++){
      const z=i*.303-1.02,y=1.937+.26*(z+.64)**2*.36;
      const panel=box(shed,i===7?gold:flint,0,y,z,2.174,.117,.316);
      panel.rotation.x=-.185*(z+.64);
      for(let k=-1;k<=1;k++)box(shed,i===7?honey:ink,.676*k,y+.069,z,.631,.038,.261).rotation.x=panel.rotation.x;
    }
  }
  for(const x of [-1.394,.455,1.449]) {
    post(dock,x,-.681,.538,.486);
    for(let j=0;j<3;j++)box(dock,j===0?honey:0x96b4a3,x+.064*sin(j*2+x),.391,-.441+j*.167,.106+j*.105,.012,.024);
  }
  for(const s of [-1,1]) {
    const buoy=group(dock,3.17,.397,s*.692);
    drum(buoy,rust,0,.041,0,.126,.089,10,.76);
    drum(buoy,lamp,0,.169,0,.046,.172,8);
    loop(buoy,0x87b8a9,0,.241,.012,20);
  }
  const boat=moving(group(dock),(g,t)=>{
    g.position.set(1.292+.68*sin(t*.482),.503+.027*cos(t*1.339),.591+.17*cos(t*.482));
    g.rotation.y=1.43+.121*cos(t*.482);g.rotation.z=.036*sin(t*1.24)
  });
  for(const s of [-1,1]){
    box(boat,bone,.426*s,.009,0,.252,.267,1.432);
    box(boat,rust,.426*s,.168,0,.259,.133,1.442);
    box(boat,bone,.426*s,.116,.741,.255,.224,.273).rotation.x=-.69;
    box(boat,ink,.42*s,.027,-.798,.169,.366,.147);
  }
  box(boat,steel,0,.187,0,.97,.151,.803);
  box(boat,pearl,0,.365,-.083,.46,.249,.509);
  box(boat,ink,0,.738,-.111,.063,.702,.066);
  box(boat,gold,0,.893,-.111,.948,.067,.106);
  for(const s of [-1,1])box(boat,s===1?flame:ice,s*.41,.968,-.11,.08,.128,.079);
  drum(boat,lamp,0,1.107,-.11,.106,.138,8);
  // Electronics Workshop. Cascading daylight monitors and a copper bus on the roof.
  const shop=site(4,-5.932,-3.336,-.17,2.025,3.863,8.281,.718,.588);
  shop.position.y=.394;
  box(shop,slate,0,-.157,0,4.659,.46,3.317);
  for(let k=0;k<6;k++)box(shop,bone,-.656,-.257+.143*k,2.33-.132*k,1.187,.148,.173);
  box(shop,ink,0,.268,0,4.539,.45,3.283);
  box(shop,gold,0,.535,0,4.561,.098,3.324);
  box(shop,slate,0,1.443,-.123,4.198,1.764,2.693);
  for(let i=0;i<11;i++){
    const x=-1.882+.377*i;
    box(shop,i%4===1?lamp:i%3===0?honey:0x986341,x,1.409,1.257,.272,1.243,.089);
    box(shop,steel,x,1.357,1.34,.357,.092,.067);
    box(shop,bronze,x+.18,1.484,1.28,.081,1.932,.272);
  }
  for(let i=0;i<4;i++){
    const x=-1.626+i*1.083;
    const monitor=group(shop,x,2.349,0);
    box(monitor,sea,.192,.14,0,.562,.634,2.722);
    box(monitor,ice,.461,.209,0,.075,.405,2.61);
    box(monitor,bone,0,.418,0,1.392,.156,3.381).rotation.z=.608;
    box(monitor,slate,0,.519,0,1.369,.079,2.982).rotation.z=.608;
    for(let j=0;j<3;j++){
      box(monitor,gold,0,.581,-.834+.754*j,1.046,.031,.052).rotation.z=.608;
      drum(monitor,honey,.398,.865,-.834+.754*j,.102,.051,8);
    }
    strut(monitor,bronze,[-.485,.061,1.467],[.51,.772,1.467],.078);
  }
  for(const s of [-1,1]){
    for(let k=0;k<5;k++)box(shop,sea,s*2.128,1.365,-1.15+.483*k,.113,1.16,.337);
    for(let k=0;k<3;k++)box(shop,flint,s*2.226,1.101+.194*k,-.14,.144,.047,2.405);
  }
  // Connect the five sites with lit footpaths, a short bridge and pocket gardens.
  function walk(x,z,u,v,n,raised=false) {
    const len=Math.hypot(u-x,v-z),g=group(root,(x+u)/2,0,(z+v)/2,Math.atan2(x-u,z-v));
    box(g,ink,0,.086,0,1.04,.073,len);
    for(let i=0;i<n;i++){
      const t=i/n,q=(t-.5)*len,y=raised?.13+.317*sin(PI*t):.13;
      box(g,raised?0xbb8350:0x80918a,0,y,q,.87,.095,len/n*.945);
      if(raised)box(g,slate,0,y/2,q,.737,y,len/n);
      for(const s of [-1,1]){
        box(g,i%4===0?honey:bronze,.476*s,y,q,.072,.076,len/n);
        if(raised){
          box(g,gold,.479*s,y+.322,q,.063,.068,len/n*1.04);
          if(i%2===0)box(g,bronze,.476*s,y+.183,q,.049,.397,.051);
        } else if(i%6===3) post(g,s*.579,q,.105,.381);
      }
    }
  }
  walk(-5.17,-1.473,-2.64,.983,12);
  walk(-5.669,2.652,-2.64,.983,14);
  walk(-2.64,.983,2.92,.983,23,true);
  walk(-.78,-.203,-.78,2.278,12);
  walk(2.842,.983,5.069,3.318,14);
  walk(4.65,4.692,7.945,3.731,14);
  for(const [x,z,r,h] of [[-4.29,-1.463,.462,1.981],[-3.341,-.681,.406,1.34],[-4.53,.584,.483,1.164],[-5.221,3.493,.518,1.218],[-4.452,4.039,.427,1.252],[1.88,-1.641,.488,1.651],[2.688,-2.321,.538,1.779],[2.106,-.655,.398,.847],[3.121,2.59,.438,1.23],[3.713,3.198,.369,.842],[4.984,5.053,.42,.811],[8.724,2.966,.466,1.288],[8.994,-2.876,.446,1.335],[4.538,-4.658,.675,1.94],[-8.645,-1.035,.364,1.227]]) planter(root,x,z,r,h,.039);
  for(const [x,z] of [[2.13,-.722],[-3.134,-.95],[-4.58,.243],[3.383,2.761],[-4.793,3.615],[8.796,3.112]]) {
    circle(13,.741,(u,v,a,j)=>{
      const h=.087+.13*rand();
      gem(root,any([moss,0x377668,0x549077,0x7dae83]),x+u,.071+h*.6,z+v,.176,h,.162,a);
      if(j%3===0)gem(root,j%2===0?0xed976e:gold,x+u,h+.166,z+v,.069,.066,.074);
    });
  }
  const view={target:[0,2.001,0],width:26.36,height:14.89,yaw:-.036,pitch:.57};
  function tick(t){for(const f of motion)f(t)}
  tick(0);
  return {root,sites,view,tick,sun:[-.482,.917,.36]};
}
