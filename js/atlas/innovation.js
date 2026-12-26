import {workshop} from './workshop.js';

// The two PEAK teams share a promenade. Signal Quest rises above a pair of
// planted roofs, opposite a sheltered garden for the hospital collaboration.
export function innovation(T) {
  const {root,group,box,drum,puff,beam,stitch,polar,site,tree,post,moving,finish,rand,pick,build}=workshop(T);
  const {sin,cos,PI,abs,pow}=Math, tau=PI*2;
  const ink=0x13273e, blue=0x1b4258, slate=0x47627a, reef=0x237185, pane=0x7bbabb;
  const brass=0xd39c55, gold=0xffcf83, pearl=0xffecd2, clay=0xa24937, nickel=0x91b7b6;
  const cedar=0xa66243, oak=0xc88255, stone=0xbdafa1, leaf=0x497364, jade=0x6bb394;
  const water=0x327885, amber=0xffb961, milk=0xffe6af, mint=0x99e8dc;
  finish('metal',brass,gold,nickel,slate);
  finish('stone',pearl,stone);
  finish('wood',cedar,oak,clay);
  finish('glass',blue,reef,pane);
  finish('water',water,0x52a09d,0x6bb7af);
  finish('leaf',leaf,0x709752,0x92b768,jade);
  finish('light',amber,milk,mint);

  const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  function seam(p,c,points,width) {
    for(let i=1;i<points.length;i++) beam(p,c,points[i-1],points[i],width);
  }
  function ring(p,c,y,r,w=.035,n=48) {
    seam(p,c,curve(n,t=>polar(r,y,t*tau)),w);
  }
  // Match each bank to the same stream and brass retaining wall.
  const meander=z=>.39*sin(z*.65)-z*.048;
  const channel=z=>1.014+.22*sin(z*.74)+.116*cos(z*1.33);
  const bank=(z,s)=>meander(z)+channel(z)*s;
  const reach=6.38;
  const bankWidth=z=>10.82*pow(Math.max(0,1-pow(abs(z/reach),2.51)),.44);
  const river=group(root);
  function line(s,y,offset=0) {
    return curve(64,t=>{
      const z=reach*sin((t-.5)*PI);
      return [bank(z,s)+s*offset,y,z];
    });
  }
  stitch(river,water,line(-1,-.347),line(1,-.347));
  stitch(river,ink,line(-1,-1.41),line(1,-1.41));
  for(const s of [-1,1]) {
    const edge=(y,scale=1)=>line(s,y).map(([x,_,z])=>[x+bankWidth(z)*s*scale,y,z]);
    const wall=[[-1.41,.812,ink],[-1.188,.905,blue],[-1.096,.929,brass],[-.95,.94,cedar],
      [-.68,.982,ink],[-.472,.999,slate],[-.373,1,brass],[-.202,1,blue],[0,.99,leaf]];
    for(let j=1;j<wall.length;j++){
      const [y,k,c]=wall[j];
      stitch(root,c,edge(...wall[j-1]),edge(y,k));
    }
    stitch(root,leaf,edge(0,.99),line(s,0));
    stitch(root,ink,edge(-1.41,.812),line(s,-1.41));
    stitch(root,slate,line(s,0),line(s,-.348));
    stitch(root,brass,line(s,-.024,-.014),line(s,-.128,-.014));
    const quay=(offset,y=.049)=>line(s,y,offset).slice(3,62);
    stitch(root,cedar,quay(0),quay(.618));
    seam(root,brass,quay(.008,.074),.051);
    for(let i=0;i<14;i++) {
      const z=-5.061+i*.764;
      if(abs(z-2.34)<.93)continue;
      const x=bank(z,s)+s*.083;
      if(i%3===0)post(root,x,z,.63,.051);
      else box(root,cedar,x,.203,z,.069,.344,.069);
    }
    const z=s*reach,x=meander(z),w=2*channel(z);
    box(root,blue,x,-.885,z,w,1.057,.032);
    box(root,brass,x,-.426,z,w,.073,.06);
    for(let j=0;j<32;j++){
      const a=PI*((j+.517)/32-.5), z=reach*sin(a)*.871;
      const x=bank(z,s)+s*(bankWidth(z)*.908-.11);
      if(z<3.09&&j%3!==0) tree(root,x,z,(z<-.8?1.131:.617)+rand()*1.313,pick(['sage','green','green','amber']));
      puff(root,pick([jade,leaf,0x709752]),x,.251,z,.593,.51,.454,rand()*6);
    }
  }
  for(let i=0;i<112;i++){
    const z=rand()*12.21-6.105;
    box(river,pick([0x52a09d,0x6bb7af,0x2c6470]),meander(z)+(rand()-.5)*1.51,-.331,z,.149+.327*rand(),.008,.027);
  }

  // A ribbon of light runs beneath the arched promenade.
  const bridge=group(root,.102,0,2.286);
  const walk=(t,d,h=0)=>[(t-.5)*7.88,.492+.539*sin(PI*t)**2+h,d];
  const edge=(d,h)=>curve(32,t=>walk(t,d,h));
  for(const s of [-1,1]) {
    stitch(bridge,clay,edge(s*.71,-.26),edge(s*.71,.06));
    seam(bridge,brass,edge(s*.726,-.179),.066);
    seam(bridge,amber,edge(s*.724,-.095),.033);
    seam(bridge,cedar,edge(s*.678,.449),.074);
    for(let i=0;i<=16;i++){
      const [x,y,z]=walk(i/16,s*.682);
      box(bridge,cedar,x,y+.228,z,.077,.484,.077);
      if(i%8===0)post(bridge,x,z,.637,y+.115);
    }
  }
  for(let j=0;j<42;j++){
    const t=(j+.5)/42;
    box(bridge,j%2?cedar:oak,...walk(t,0),.182,.117,1.409).rotation.z=.211*sin(t*tau);
  }
  const ferry=moving(group(river),(g,t)=>{
    const z=-.183+5.293*sin(t*.202+.97);
    g.position.set(meander(z),-.297+.014*sin(2*t),z);
    g.rotation.y=Math.atan(.2535*cos(.65*z)-.048);
  });
  drum(ferry,clay,0,.034,0,.321,.177,10,1.19).scale.z=.839;
  drum(ferry,oak,0,.126,0,.339,.053,10).scale.z=.77;
  box(ferry,blue,0,.251,0,.541,.206,.794);
  for(let j=-1;j<=1;j++)box(ferry,milk,0,.258,.254*j,.554,.133,.177);
  box(ferry,pearl,0,.393,0,.643,.099,.93);
  box(ferry,slate,0,.456,0,.441,.035,.661);

  // Singtel Innovation Hub. Two walkable green sweeps frame a signal mast.
  const hub=site(0,-5.713,-.722,.155,3.067,6.732,15.83,-.392,.463);
  const pad=group(hub);pad.scale.z=.787;
  for(const [c,y,r,h] of [[ink,.12,4.835,.235],[brass,.263,4.713,.06],[slate,.351,4.564,.124],[stone,.441,4.462,.08]])drum(pad,c,0,y,0,r,h,48);
  for(const s of [-1,1]){
    const wing=group(hub,0,0,0,s>0?0:PI),n=28;
    const ridge=(t,k,lift=0)=>[
      7.766*(t-.5),.61+sin(t*PI*.795)**1.69*(s>0?2.748:4.46)+.063*(1-k*k)+lift,
      .896+.661*sin(t*PI)+.981*k
    ];
    const row=(k,lift=0)=>curve(n,t=>ridge(t,k,lift));
    for(let j=0;j<6;j++)stitch(wing,j%2?0x709752:0x92b768,row(j/3-1),row((j+1)/3-1));
    for(const e of [-1,1]){
      const glass=row(e*.951,-.197);
      const floor=(fraction,out=0)=>glass.map(([x,y,z])=>[x,.467+fraction*(y-.467),z+out*e]);
      stitch(wing,blue,floor(0),glass);
      stitch(wing,pearl,row(e,-.227),row(e,.012));
      seam(wing,gold,row(e,.027),.053);
      for(const f of [.29,.59,.89]){
        const belt=floor(f,.04);
        stitch(wing,e===1&&f<.8?amber:nickel,belt,belt.map(([x,y,z])=>[x,y+.047,z]));
      }
      glass.forEach(([x,y,z],i)=>{
        if(y<.5)return;
        box(wing,i%4===0?gold:nickel,x,(y+.46)/2,z+e*.023,.044,y-.468,.086);
        if(y>1.349&&i%4===0)box(wing,clay,x,.476+(y-.476)*.38,z+e*.055,.077,(y-.476)*.76,.164);
      });
    }
    const [x,y,z]=ridge(1,0);
    box(wing,reef,x,(y+.449)/2,z,.079,y-.483,1.963);
    for(let i=-3;i<=3;i++)box(wing,pearl,x+.053,(y+.449)/2,z+i*.263,.092,y-.452,.047);
    for(let j=0;j<11;j++){
      const t=(j+.187)/43;
      box(wing,pearl,...ridge(t,.131,.034),.15,.058,.449).rotation.z=.617*sin(t*PI*1.5);
    }
  }
  // The moving beacon follows the arc of a transmitter dish.
  const mast=group(hub,.251,0,-1.53,.63);
  drum(mast,ink,0,4.246,0,.476,1.403,16,.797);
  drum(mast,gold,0,4.863,0,.494,.104,16);
  drum(mast,brass,0,5.147,0,.237,.741,12,.58);
  const dish=group(mast,0,5.651,0);dish.rotation.x=.958;
  const shell=t=>curve(28,a=>[t*cos(a*tau),.449*t*t,t*sin(a*tau)]);
  for(let j=0;j<4;j++)stitch(dish,j%2?clay:0xc55c38,shell(j*.303),shell((j+1)*.303));
  seam(dish,gold,shell(1.212),.065);
  for(let i=0;i<8;i++) {
    const a=i*PI/4;
    const rib=curve(4,t=>[1.212*t*cos(a),.655*t*t+.022,1.212*t*sin(a)]);
    seam(dish,gold,rib,.044);
    if(i%2===0)beam(dish,nickel,rib[4],[0,1.115,0],.029);
  }
  puff(dish,milk,0,1.108,0,.165,.165,.165);
  const beacon=moving(group(dish),(g,t)=>{g.rotation.y=t*.643});
  puff(beacon,amber,1.23,.679,0,.096,.096,.096);
  for(let i=0;i<6;i++)box(hub,pearl,.019,.072+i*.077,4.031-i*.179,1.952,.084,.212);
  for(const s of [-1,1])post(hub,1.201*s,3.095,.779,.366);

  // TTSH Collaboration Centre. Curved shades open above a circular meeting hall.
  const hall=site(1,5.818,-.374,-.114,2.694,5.149,14.735,.31,.536);
  for(const [c,y,r,h] of [[ink,.151,4.162,.268],[brass,.32,4.04,.093],[stone,.424,3.989,.116],[leaf,.502,3.648,.059],
    [slate,.584,3.154,.194],[blue,1.426,2.737,1.554],[pearl,2.215,2.821,.19],[brass,2.346,2.79,.106]])drum(hall,c,0,y,0,r,h,48);
  for(let i=0;i<32;i++){
    const a=i*tau/32;
    box(hall,i%4===2?milk:i%7===1?amber:reef,...polar(2.748,1.439,a),.478,1.246,.072, a);
    box(hall,pearl,...polar(2.787,1.423,a+PI/32),.06,1.504,.116,a+PI/32);
    if(i%4===1)post(hall,3.431*sin(a),3.431*cos(a),.511,.587);
  }
  ring(hall,brass,1.202,2.803,.064);
  ring(hall,pearl,1.798,2.804,.066);
  // Paired ribs on each canopy represent the two individual commendations.
  for(let i=0;i<10;i++) {
    const a=(i+.5)*tau/10,petal=group(hall,0,0,0,a);
    const rise=1.965-.843*cos(a)+.205*sin(a*3);
    const point=(t,u,h=0)=>[
      u*(.588+.437*sin(t*PI)-.528*t*t),2.33+rise*t+.241*cos(u*PI*.5)*sin(t*PI)+h,
      1.379+2.291*sin(t*1.508)-.423*u*u*t
    ];
    const vein=(u,h=0)=>curve(9,t=>point(t,u,h));
    for(let j=0;j<6;j++)stitch(petal,[pearl,0x9bc6b9,jade,pane,0x9bc6b9,pearl][j],vein(j/3-1),vein((j+1)/3-1));
    for(const s of [-1,1]){
      seam(petal,gold,vein(s),.055);
      seam(petal,pearl,vein(s*.367,.02),.04);
    }
    beam(petal,pearl,[0,.61,3.032],point(.413,0,-.078),.154);
    beam(petal,gold,[0,1.79,3.022],point(.697,0,-.069),.069);
    puff(petal,i%2?gold:milk,...point(1,0),.069,.069,.069);
  }
  const arc=t=>curve(32,a=>polar(1.639*cos(t*PI/2),2.326+1.897*sin(t*PI/2),tau*a));
  for(let j=0;j<8;j++)stitch(hall,j%2?pane:reef,arc(j/8),arc((j+1)/8));
  for(let k=0;k<12;k++){
    const a=k*tau/12;
    seam(hall,gold,curve(9,t=>polar(1.675*cos(t*PI/2),2.326+1.938*sin(t*PI/2),a)),.06);
  }
  drum(hall,gold,0,4.252,0,.338,.112,20);
  drum(hall,milk,0,4.321,0,.212,.086,16);
  for(let j=0;j<6;j++)box(hall,stone,0,.081+j*.101,4.24-j*.207,1.681,.104,.231);
  // Two small teams face a round table in the public courtyard.
  for(const s of [-1,1]) {
    const paving=group(root,s*4.56,.033,3.917,s*.193);
    for(let i=0;i<10;i++)box(paving,stone,.24*i*s-.983*s,0,0,.222,.082,.814);
  }
  for(const [x,z] of [[-2.701,4.107],[2.993,4.16]]) {
    const g=group(root,x,0,z);
    drum(g,slate,0,.079,0,.979,.139,18);
    drum(g,cedar,0,.286,0,.14,.357,8);
    drum(g,oak,0,.471,0,.437,.077,16);
    for(let j=0;j<4;j++){
      const a=j*PI/2+.58,seat=group(g,.664*sin(a),.155,.664*cos(a),a);
      box(seat,ink,0,.129,0,.294,.263,.262);
      drum(seat,[clay,reef,pearl,brass][j],0,.347,0,.144,.252,7,.699);
      puff(seat,stone,0,.562,0,.116,.14,.122);
      puff(seat,ink,0,.627,.017,.121,.103,.124);
    }
  }
  for(const [x,z,h] of [[-2.151,-3.472,2.18],[-1.794,-1.756,1.68],[2.005,-3.069,1.94],[2.123,-4.41,1.67],
    [-8.861,2.065,1.603],[-7.223,3.697,1.19],[8.55,2.671,1.52],[7.127,3.557,1.193],
    [-4.219,4.076,.963],[4.417,4.161,.874]]) tree(root,x,z,h,pick(['green','pink','sage']));
  for(let j=0;j<14;j++){
    const x=-7.18+j*1.067;
    if(abs(x)<1.16)continue;
    const z=4.855-.211*cos(.986*x);
    puff(root,pick([leaf,0x709752,jade]),x,.197,z,.516,.368,.395,.21*x);
    if(j%2===0)post(root,x,z-.308,.519);
  }
  return build({target:[0,2,0],width:24.97,height:14.41,yaw:-.078,pitch:.556});
}
