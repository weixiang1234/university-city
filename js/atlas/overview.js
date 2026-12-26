// The positions are symbolic. Each district has one pickable building group.
export function overview(T) {
  const root = new T.Group(), sites = [];
  const {sin, cos, PI, sqrt} = Math, tau = PI * 2;
  const ink = 0x152d37, tile = 0x375361, bark = 0x602f2d, lacquer = 0xa64833,
    red = 0xd05d42, cedar = 0x95634b, brass = 0xd9a85f, silk = 0xffdfac,
    bone = 0xffedc8, pine = 0x1e4a43, jade = 0x3e7660, slate = 0x263e48,
    flame = 0xffb04e, lamp = 0xffdf88, milk = 0xfff1bd;
  const glass=0x266379, nickel=0xa1c5ce, blue=0x112b42, ice=0x93efe9,
    teal=0x528c91, limestone=0xccbda5, gold=0xf0c369, obsidian=0x132435;
  const finishes={
    glass:[glass,teal,0x7eb6b4], metal:[brass,gold,nickel,blue,slate,obsidian],
    wood:[cedar,bark,lacquer], stone:[limestone,silk,bone,0xca8056,0xf3bf99],
    water:[0x2d797b,0x305d62,0x64ada2,0x3f938e,0x48a69e,0x51b2aa,0x286969],
    leaf:[pine,jade,0x526d53,0x79984e,0x92b864]
  };
  let seed = 20230718;
  const rand = () => ((seed = Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = a => a[Math.floor(rand()*a.length)];
  const group = (p,x=0,y=0,z=0,yaw=0) => {
    const g = new T.Group();
    p.add(g); g.position.set(x,y,z); g.rotation.y=yaw;
    return g;
  };
  const materials = new Map(), shapes = new Map();
  function material(color) {
    if (!materials.has(color)) {
      const C = [lamp,flame,milk,ice].includes(color) ? T.MeshBasicMaterial : T.MeshLambertMaterial;
      const mat = new C({color,side:T.DoubleSide});
      for (const [finish,colors] of Object.entries(finishes)) {
        if (colors.includes(color)) mat.userData.finish=finish;
      }
      materials.set(color,mat);
    }
    return materials.get(color);
  }
  const boxGeo=new T.BoxGeometry(), pebbleGeo=new T.IcosahedronGeometry();
  function part(p,geo,color,x=0,y=0,z=0,sx=1,sy=1,sz=1,yaw=0) {
    const m = new T.Mesh(geo,material(color));
    m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.rotation.y=yaw; p.add(m); return m;
  }
  const box=(p,c,...a)=>part(p,boxGeo,c,...a);
  const puff=(p,c,...a)=>part(p,pebbleGeo,c,...a);
  function drum(p,c,x,y,z,r,h,n=12,t=1,yaw=0) {
    const key = n+':'+t;
    if (!shapes.has(key)) shapes.set(key,new T.CylinderGeometry(t,1,1,n));
    return part(p,shapes.get(key),c,x,y,z,r,h,r,yaw);
  }
  function beam(p,c,a,b,w,d=w) {
    const v = new T.Vector3(...a), u = new T.Vector3(...b);
    const center = v.clone().lerp(u,.5);
    const m = box(p,c,center.x,center.y,center.z,w,v.distanceTo(u),d);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize()); return m;
  }
  function sheet(p,c,verts) {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3)); g.computeVertexNormals();
    return part(p,g,c);
  }
  function stitch(p,c,a,b) {
    const out=[];
    for(let j=1;j<a.length;j++) out.push(...a[j-1],...b[j-1],...a[j], ...a[j],...b[j-1],...b[j]);
    return sheet(p,c,out);
  }
  const polar=(r,y,a,x=0,z=0)=>[x+r*sin(a),y,z+r*cos(a)];
  function site(i,x,z,yaw,h,span,angle) {
    const groupAt=group(root,x,.37,z,yaw);
    sites[i]={group:groupAt,target:[x,.37+h*.43,z],height:.56+h,span,yaw:angle};
    return groupAt;
  }
  function post(p,x,z,h=1,s=.95) {
    box(p,bark,x,h/2,z,.058,h,.058);
    box(p,flame,x,h,z,.18*s,.29*s,.18*s,.29);
    box(p,milk,x,h+.02,z,.19*s,.18*s,.19*s,.29);
    box(p,bark,x,h+.16*s,z,.23*s,.046,.23*s,.29);
  }

  // The banks share a single contour so the water, paths and bridge feet meet.
  const path=x=>.14-.072*x+.9*sin(.58*x+.65);
  const half=x=>1.3+.25*cos(.8*x-.22);
  const shore=(x,s)=>path(x)+s*half(x);
  const xs=Array.from({length:77},(_,i)=>-14+28*i/76);
  const edge=(x,s)=>shore(x,s)+s*(6.45*sqrt(Math.max(0,1-(x/14)**2))+.12*sin(2*x+.1*s));
  const river=group(root);
  const line=(h,z)=>xs.map(x=>[x,h,z(x)]);
  const ribbon=(c,h,z1,z2)=>stitch(root,c,line(h,z1),line(h,z2));
  const stages=[[0,-1.22,0x192532],[.28,-1.08,0x783d33],[.34,-.99,brass],[.38,-.84,bark],[.53,-.80,0x243944],[.61,-.31,0x36505a],[.61,-.24,brass],[.61,-.16,0x1a4045],[.58,0,0x295a60]];
  function outline(scale,y){
    const ring=[];
    for (const s of [-1,1]) {
      const row=xs.map(x=>[x*(.955+scale*.075),y,edge(x,s)*(.84+scale*.282)]);
      ring.push(...(s===1?row.reverse():row));
    }
    ring.push(ring[0]); return ring;
  }
  for(let i=1;i<stages.length;i++) stitch(root,stages[i][2],outline(...stages[i-1]),outline(...stages[i]));
  stitch(root,0x152730,outline(...stages[0]),outline(...stages[0]).map(()=>[0,-1.22,0]));
  ribbon(0x2d797b,0,x=>shore(x,-1),x=>shore(x,1));
  for(const side of [-1,1]) {
    const bank=(h,d)=>line(h,x=>shore(x,side)+side*d);
    const outside=h=>line(h,x=>edge(x,side));
    stitch(root,0x536860,outside(0),outside(.22));
    stitch(root,0x71643f,outside(.22),outside(.32));
    stitch(root,0x497060,outside(.32),outside(.36));
    stitch(root,0x526d53,bank(.36,.06),outside(.36));
    stitch(root,0x264e4f,bank(.02,0),bank(.36,.06));
    stitch(root,0x305d62,bank(.004,-.33),bank(.004,0));
    stitch(root,0x64ada2,bank(.011,-.25),bank(.011,-.2));
    stitch(root,0xdeae71,bank(.364,.04),bank(.364,.13));
    function walk(h,d){return bank(h,d).slice(4,-4)}
    stitch(root,0x314c42,walk(.373,.14),walk(.373,.79));
    stitch(root,0xac8262,walk(.379,.18),walk(.379,.69));
    for(let i=0;i<25;i++){
      const x=i-12.23;
      if(Math.min(...[-5.4,2.9,9.05].map(b=>Math.abs(b-x)))<.8) continue;
      post(root,x,shore(x,side)+.115*side,.79,.67);
      box(river,i%2?0xffbe61:0xcb9665,x,.021,shore(x,side)-.34*side,.055,.012,.42,.13);
    }
  }
  for(let i=0;i<145;i++){
    const x=rand()*27.5-13.75,z=path(x)+(2*rand()-1)*(half(x)-.12);
    box(river,pick([0x3f938e,0x48a69e,0x51b2aa,0x286969]),x,.015,z,.08+.55*rand(),.01,.015+.039*rand(),.05);
  }

  // Faceted ridges and forest cut-outs, kept behind the principal silhouettes.
  function hill(x,z,r,h,c) {
    const layers=[];
    for(let k=0;k<=4;k++){
      const row=[],t=k/4;
      for(let j=0;j<10;j++){
        const a=tau*j/10,rad=r*(1-.95*t**1.7)*(.88+.19*rand());
        row.push([x+rad*cos(a)+.22*r*t,.34+h*t,z+.79*rad*sin(a)]);
      }
      row.push(row[0]);layers.push(row);
      if(k) stitch(root,k===4?0x627c68:c,layers[k-1],row);
    }
    stitch(root,0x718873,layers[4],layers[4].map(()=>[x+.22*r,.38+h,z]));
  }
  for(const [x,z,r,h] of [[-8.1,-3.7,1.75,2],[-6.8,-4.9,1.78,3.4],[-5.8,-5.6,1.7,2.8],[-1,-5.45,2.34,3.6],[.5,-5.6,1.77,2.4],[1.3,-4.5,1.35,1.7],[6.6,-5.8,1.62,2.7],[8.25,-5.4,1.55,2.4]])hill(x,z,r,h*.58,pick([0x2a5053,0x3d625c,0x37585c]));
  const bloom=[[0xa53849,0xdd6860,0xf28572],[0xae4858,0xe98188,0xffbca9],[0xb85635,0xf48b49,0xffbe72]];
  const foliage=[[0x133e40,0x286054,0x43826c],[0x244d40,0x548059,0x9daa68],[0x19454a,0x2d6d63,0x50957a]];
  finishes.leaf.push(...foliage.flat(), ...bloom.flat());
  function tree(p,x,z,h,palette,y=.36){
    const g=group(p,x,y,z,rand()*tau);g.scale.setScalar(h);
    puff(g,0x273f38,.04,.008,.01,.38,.016,.35);
    beam(g,bark,[0,0,0],[.05,.71,0],.072);
    for(let j=0;j<3;j++){
      const a=j*2.1, dx=cos(a)*.235,dz=sin(a)*.235;
      const height=.52+.11*rand();
      beam(g,bark,[.02,.31,0],[dx,height,dz],.031);
      puff(g,palette[j===0?0:1],dx,height,dz,.245,.21,.25,a);
      puff(g,palette[1],dx+.03,height+.053,dz,.224,.19,.221,a);
    }
    puff(g,palette[1],0,.74,0,.369,.266,.319);
    puff(g,palette[2],-.051,.824,-.022,.235,.18,.25,.43);
  }
  function cypress(x,z,h){
    const p=group(root,x,.36,z);
    drum(p,bark,0,.24*h,0,.05,h*.48,5);
    drum(p,pine,0,.53*h,0,.205*h,h*.68,6,.12);
    drum(p,jade,0,.746*h,0,.155*h,h*.51,6,.025);
  }
  for(let n=0;n<68;n++){
    const x=rand()*25-12.5,z=edge(x,-1)+rand()*.93+.35,h=.75+rand()*1.75;
    if(n%4)cypress(x,z,h);
    else tree(root,x,z,h,pick(rand()<.28?bloom:foliage));
  }
  for(let n=0;n<175;n++){
    const x=rand()*26-13, z=edge(x,1)-rand()*.93-.12;
    const r=.16+rand()*.44;
    puff(root,pick(pick(n%9?foliage:bloom)),x,.367+r*.31,z,r,r*.87,r*.82,rand());
  }
  for(const [x,z,h] of [[-12,2.7,1.55],[-11,3.7,2],[-10.2,4.1,1.3],[-9.9,4.8,1.6],[-9.3,5.2,2.26],[-9.25,6.18,1.01],[-5.4,5.8,1.3],[-4.3,5.2,1.45],[-3.55,3.83,1.5],[-3.2,2.3,1.55],[3.14,5.4,1.9],[4.1,4.12,2.3],[4.35,2.42,1.4],[5.4,5.14,1.38],[9.4,4.02,1.53],[10.1,3.2,2],[10.8,1.5,2.23],[11.88,1.3,1.6],[12.6,.83,1.19],[-7.53,-2.55,1.35],[-6.78,-3.42,2.27],[-5.72,-4.08,1.5],[-1.43,-3.99,1.72],[-.54,-3.51,1.56],[.44,-3.64,2.26],[1.21,-3.39,1.36],[6.48,-4.33,1.6],[7.41,-4.37,2.2],[8.1,-4.3,1.46],[12.21,-2.48,1.17]])tree(root,x,z,h,pick(rand()<.34?bloom:foliage));
  function bridge(x,wide){
    const p=group(root,x,0,path(x),-.12), L=half(x)+.67;
    const pt=(s,t,dy=0)=>[wide*s,.4+.69*(1-t*t)+dy,t*L];
    for(const s of [-1,1]){
      const row=(dy)=>Array.from({length:17},(_,i)=>pt(s,(i-8)/8,dy));
      stitch(p,bark,row(0),row(-.195));
      for(let i=-8;i<=8;i++){
        const t=i/8;
        if(s===1 && i<8){
          const a=pt(0,t),b=pt(0,t+.125);
          beam(p,i%2?cedar:0xaa6242,a,b,wide*2,.08);
        }
        if(i%2===0) {
          beam(p,lacquer,pt(s,t,-.11),pt(s,t,.42),.067);
          if(i%4===0) box(p,lamp,...pt(s,t,.46),.118,.13,.118,.21);
        }
        if(i<8) {
          beam(p,red,pt(s,t,.34),pt(s,t+.125,.34),.065);
          beam(p,lacquer,pt(s,t,-.05),pt(s,t+.125,-.05),.083);
        }
      }
    }
  }
  bridge(-5.4,.49); bridge(2.9,.54); bridge(9.05,.395);

  function deck(p,w,d) {
    box(p,0x243f3e,0,.027,0,w+.19,.07,d+.19);
    box(p,bark,0,.106,0,w,.18,d);
    box(p,brass,0,.19,0,w+.035,.035,d+.035);
    box(p,cedar,0,.218,0,w,.03,d);
  }
  function lattice(p,x,y,z,w,h,n,shade=lamp){
    box(p,shade,x,y,z,w,h,.055);
    for(let j=0;j<=n;j++) box(p,bark,x-w*.5+w*j/n,y,z+.052,j%3?.037:.067,h+.04,.065);
    for(let j=-1;j<=1;j++) box(p,cedar,x,y+j*h*.31,z+.061,w,.045,.062);
  }
  // The research tower has a split crown and two sets of external service fins.
  {
    const p=site(0,-3.65,-4.84,-.23,6.55,9.3,.48);
    deck(p,3.72,2.94);
    box(p,blue,0,.47,-.09,3.46,.52,2.27);
    box(p,nickel,0,.746,-.09,3.54,.079,2.32);
    const tower=group(p,-.09,.77,-.18);
    const core=group(tower,0,0,0,.196);
    drum(core,blue,0,2.149,0,.766,4.34,8);
    for(let k=0;k<8;k++){
      const r=1.329-.045*k+.235*Math.cos(k*.85), y=.035+k*.556;
      drum(core,glass,0,y+.24,0,r-.072,.49,8,.97);
      drum(core,k===0||k===6?ice:teal,0,y+.427,0,r-.041,.033,8);
      drum(core,slate,0,y+.516,0,r+.058,.118,8,.985);
      drum(core,k===7?brass:nickel,0,y+.569,0,r+.066,.024,8);
      for(let j=0;j<8;j++){
        const angle=(j+.5)*PI/4;
        const pane=group(core,0,y+.22,0,angle);
        box(pane,blue,0,0,r*.916,.044,.398,.074);
        if((k+j)%3)box(pane,(k*5+j)%7?teal:lamp,.16*r,0,.924*(r-.075),r*.23,.262,.042);
      }
    }
    for(const s of [-1,1]){
      const h=s>0?4.88:5.95;
      const tip=[s*.67,h,-.29];
      for(const z of [-.59,.57]){
        const foot=[s*1.481,0,z];
        const elbow=[s*1.04,2.55,z+.1];
        const top=[tip[0],h+z*.18,z-.09];
        beam(tower,nickel,foot,elbow,.153,.207);
        beam(tower,nickel,elbow,top,.153,.207);
        beam(tower,blue,[s*1.379,0,z],[s*.89,2.55,z],.084,.28);
        beam(tower,brass,[s*1.405,0,z],[s*.57,h,z],.04,.24);
      }
      beam(tower,blue,[s*.67,h-.11,-.68],[s*.67,h+.103,.49],.146,.194);
      box(tower,ice,s*.67,h+.079,.496,.162,.136,.058);
    }
    drum(tower,blue,0,4.63,0,.805,.34,16);
    drum(tower,ice,0,4.824,0,.75,.045,16);
    drum(tower,nickel,0,4.933,0,.684,.179,16,.53);
    drum(tower,slate,0,5.322,0,.068,.792,8,.59);
    puff(tower,lamp,0,5.78,0,.086,.078,.086);
    // A compact six-wheel inspection rover on the apron.
    const rover=group(p,.595,.244,1.226,-.32);
    box(rover,blue,0,.15,0,.884,.161,.369);
    box(rover,bone,0,.259,0,.728,.114,.408);
    box(rover,brass,0,.342,0,.398,.075,.331);
    drum(rover,blue,-.164,.468,0,.047,.248,6);
    box(rover,nickel,-.149,.621,0,.223,.142,.27);
    box(rover,ice,-.148,.626,.14,.189,.071,.045);
    for(const s of [-1,1])for(const x of [-.334,0,.334]){
      drum(rover,ink,x,.127,s*.22,.129,.098,10).rotation.x=PI/2;
      drum(rover,nickel,x,.127,s*.273,.075,.024,8).rotation.x=PI/2;
    }
  }

  // The School of Art, Design and Media inspires two sweeping planted roofs.
  {
    const p=site(1,3.84,-4.76,.105,3.2,8.1,-.44);
    deck(p,4.54,2.78);
    for(const s of [-1,1]){
      const wing=group(p,0,0,0,s>0?0:PI);
      const steps=24;
      const point=(t,side,offset=0)=>[
        (t-.5)*4.59, .284+Math.sin(t*PI*.73)**1.52*(s>0?1.99:2.85)+offset,
        .385+.569*Math.sin(PI*t)+.637*side
      ];
      const curve=(side,dy=0)=>Array.from({length:steps+1},(_,i)=>point(i/steps,side,dy));
      const ground=side=>curve(side).map(([x,y,z])=>[x,.224,z]);
      for(const edge of [-1,1]){
        const glazing=curve(.943*edge,-.087);
        stitch(wing,glass,ground(.943*edge),glazing);
        stitch(wing,bone,curve(edge,-.148),curve(edge));
        stitch(wing,brass,curve(edge,.011),curve(edge,-.014));
        for(let i=1;i<=steps;i++){
          const [x,y,z]=glazing[i];
          if(y<.234)continue;
          box(wing,nickel,x,(y+.22)/2,z,.028,y-.22,.069);
        }
        for(const f of [.32,.64]){
          const contour=glazing.map(([x,y,z])=>[x,.22+(y-.22)*f,z+.031*edge]);
          stitch(wing,edge>0?lamp:nickel,contour,contour.map(([x,y,z])=>[x,y+.042,z]));
        }
      }
      for(let i=-3;i<3;i++)stitch(wing,i%2?0x79984e:0x92b864,curve(i/3),curve((i+1)/3));
      const end=curve(1).at(-1);
      box(wing,silk,end[0],(end[1]+.208)/2,.385,.076,end[1]-.208,1.269);
    }
    for(let j=0;j<10;j++){
      const t=.037+j*.025;
      const y=.307+Math.sin(t*PI*.73)**1.52*1.99;
      const z=.385+.569*Math.sin(PI*t);
      box(p,limestone,4.59*(t-.5),y,z+.307,.084,.048,.272);
    }
    box(p,teal,0,.56,0,1.655,.64,.717);
    box(p,limestone,0,.917,0,1.754,.104,.759);
    box(p,lamp,0,.84,0,1.708,.046,.727);
  }

  // A sawtooth factory, a loading arm, and a small wharf.
  {
    const p=site(2,-10,-1.35,-.19,3.35,7.8,.24);
    deck(p,4.25,2.46);
    box(p,slate,.14,.91,-.34,3.67,1.39,1.59);
    lattice(p,.17,.986,.47,3.54,1.07,15,0x7eb6b4);
    for(let j=-1;j<=1;j++){
      const x=j*1.24+.17;
      const a=[x-.64,1.6,.56],b=[x+.37,2.237,.56],c=[x+.62,1.6,.56];
      sheet(p,silk,[...a,...b,...c]);
      stitch(p,tile,[a,b,c],[a,b,c].map(([x,y])=>[x,y,-1.26]));
      beam(p,bone,a,b,.081);
      box(p,brass,x,1.55,.539,1.35,.103,.169);
      box(p,lamp,x-.24,.96,.56,.29,.68,.021);
    }
    const crane=group(p,-1.306,.24,1.061,.07);
    for (const s of [-1,1]){
      beam(crane,red,[.417*s,0,0],[.12*s,2.73,0],.107);
      for(let i=0;i<4;i++) beam(crane,lacquer,[s*(.4-i*.055),.52*i,0],[0,.52*i+.26,0],.048);
    }
    box(crane,bark,0,2.14,0,.7,.55,.49);
    box(crane,lamp,0,2.19,.262,.53,.25,.05);
    beam(crane,red,[-.8,2.54,0],[2.2,2.89,0],.139);
    beam(crane,bark,[-.8,2.54,0],[0,3.21,0],.042);
    beam(crane,bark,[0,3.21,0],[2.2,2.89,0],.042);
    beam(crane,ink,[1.99,2.87,0],[1.99,1.42,0],.037);
    box(crane,brass,1.99,1.31,0,.16,.24,.17);
    for(let i=0;i<3;i++) box(p,[slate,cedar,0x598884][i],i===0?.21:1.29,i===2?.86:.442,1,.94,.4,.43);
  }

  // The garden is the centre of the walk. Trees, friends and lanterns share a single pick target.
  {
    const p=site(3,-.27,4.825,-.19,3.97,8.6,.29);
    deck(p,3.79,2.66);
    box(p,bark,0,.94,-.45,2.65,1.46,1.27);
    lattice(p,0,.94,.21,2.65,1.36,12,milk);
    for(const s of [-1,1]){
      for(const z of [-.97,.91]){
        box(p,lacquer,s*1.5,.965,z,.14,1.52,.14);
        box(p,brass,s*1.5,1.52,z,.23,.13,.23);
      }
      for(const x of [.64,1.13,1.68]){
        box(p,cedar,s*x,.452,1.226,.085,.45,.085);
      }
      box(p,lacquer,s*1.21,.704,1.226,1.25,.08,.11);
      for(const z of [1.032,-.7]){
        const lampion=group(p,s*1.08,1.292,z);
        box(lampion,bark,0,.321,0,.03,.5,.03);
        puff(lampion,red,0,0,0,.203,.268,.205);
        drum(lampion,flame,0,0,0,.19,.23,9);
        box(lampion,brass,0,-.274,0,.04,.23,.04);
      }
    }
    function folded(y,w,d,h) {
      const corners=[[w,d],[-w,d],[-w,-d],[w,-d],[w,d]];
      for(let j=0;j<4;j++){
        const row=(t)=>Array.from({length:11},(_,i)=>{
          const u=i/10;
          const [x,z]=corners[j].map((v,k)=>v+(corners[j+1][k]-v)*u);
          const curl=(1-t)**2*(2*u-1)**4*w*.19;
          return [x*(1-t*.74),y+h*t**1.48+curl,z*(1-t)];
        });
        const a=row(0),b=row(.42),c=row(1);
        stitch(p,0x365263,a,b); stitch(p,0x29404f,b,c);
        stitch(p,lacquer,a,a.map(([x,y,z])=>[x,y-.14,z]));
        for(let i=0;i<10;i++){
          beam(p,brass,a[i],a[i+1],.051);
          if(i%2===0){
            beam(p,i?tile:silk,a[i],b[i],i?.044:.068);
            beam(p,i?tile:silk,b[i],c[i],i?.044:.068);
          }
        }
      }
      box(p,brass,0,y+h,0,w*.68,.113,.13);
    }
    folded(1.74,2.25,1.57,1);
    lattice(p,0,2.68,.563,1.495,.43,6);
    box(p,bark,0,2.57,0,1.5,.59,1.1);
    folded(2.9,1.372,.95,.69);
    drum(p,brass,0,3.772,0,.1,.409,7,.29);
    puff(p,lamp,0,3.987,0,.078,.078,.078);
    for(let i=0;i<4;i++) box(p,i%2?cedar:0xb6794f,0,.185-i*.039,1.445+i*.18,1.31,.091,.203);
    for(const [x,z,h] of [[-2.43,-.12,2.91],[-2.01,1.36,2.12],[-1.77,2.04,1.14],[2.17,-.82,2.84],[2.08,1.09,2.16],[2.125,1.69,1.14]]){
      tree(p,x,z,h,pick(bloom.slice(0,2)),0);
    }
    for(let i=0;i<2;i++){
      const x=i?.29:-.24;
      drum(p,i?0xd45539:ink,x,.429,.855,.112,.305,6,.68);
      puff(p,silk,x,.683,.855,.126,.141,.125);
      puff(p,ink,x,.735,.817,.134,.113,.13);
    }
  }

  // The three engraved rings mark the three completed years on the Dean’s List.
  const dial=site(4,10.11,-3.21,-.28,4.12,7.22,-.1);
  for(let j=0;j<4;j++)drum(dial,j%2?limestone:obsidian,0,.068+j*.133,0,1.72-.147*j,.135,32);
  drum(dial,blue,0,.691,0,.826,.302,24,.78);
  drum(dial,gold,0,.87,0,.691,.072,24);
  drum(dial,obsidian,0,1.117,0,.417,.443,16,.57);
  sites[4].target[1]=2.92;
  const armillary=group(dial,0,2.55,0,-.22);
  function ring(p,c,r,t,x,y,z,n=48){
    const band=part(p,new T.TorusGeometry(r,t,6,n),c);
    band.rotation.set(x,y,z);
    return band;
  }
  ring(armillary,gold,1.544,.073,0,0,0);
  ring(armillary,brass,1.382,.057,.318,1.45,-.09);
  ring(armillary,gold,1.686,.071,1.26,-.105,.13);
  const orbit=group(armillary);
  orbit.userData.moving=true;
  ring(orbit,brass,1.047,.043,1.12,-.32,.2);
  puff(orbit,milk,0,0,0,.434,.434,.434);
  puff(orbit,ice,.992,.082,.323,.13,.13,.13);
  for(let j=0;j<36;j++){
    const a=tau*j/36;
    const hub=group(armillary);
    hub.rotation.z=a;
    box(hub,j%3===0?gold:brass,0,1.46,.018,.041,j%3===0?.256:.121,.086);
  }
  for(const s of [-1,1]){
    beam(dial,brass,[s*.44,.833,0],[s*1.282,1.603,0],.127);
    puff(armillary,lamp,s*1.544,0,0,.114,.114,.114);
  }
  // Maker workshops. Two interlocking timber gables frame a pixel mosaic.
  {
    const p=site(5,-7.65,4.54,.39,2.83,7.55,.74);
    deck(p,3.57,2.67);
    for(const [x,z,h,w] of [[-.8,-.18,2.86,1.92],[.915,.285,2.25,1.59]]){
      const g=group(p,x,.209,z);
      const base=h*.465, top=h*.902;
      box(g,bark,0,base/2,0,w*.9,base,1.918);
      lattice(g,0,base/2,.976,w*.89,base,6,flame);
      sheet(g,silk,[-w/2,base,.953, w/2,base,.953, 0,top,.953]);
      for(const s of [-1,1]){
        const a=[s*w*.585,base-.114,1.084],b=[0,top,1.084];
        stitch(g,s>0?0xd56648:0x9b422f,[a,b],[a,b].map(([x,y])=>[x,y,-1.115]));
        beam(g,bone,a,b,.127);
        for(let j=0;j<8;j++)beam(g,cedar,[a[0],a[1],1.07-.301*j],[0,top,1.07-.301*j],.042);
      }
      for(let j=0;j<5;j++) box(g,ink,(j%3-1)*.21,base+.224+(j>=3?.204:0),1.03,.142,.157,.1);
    }
    for(const x of [-1.58,1.58])post(p,x,1.273,1.04);
  }
  // The Hive. Rounded rooms taper towards the ground around an open atrium.
  {
    const p=site(6,7.222,3.5,-.26,3.44,7.85,-.63);
    drum(p,limestone,0,.106,0,2.077,.212,24);
    const clay=0xca8056, rim=0xf3bf99;
    for(let j=0;j<8;j++){
      const angle=PI*.125+tau*j/8;
      const pod=group(p,...polar(1.291,.208,angle),angle);
      pod.scale.z=1.155;
      const levels=j===0||j===7?5:j===1||j===6?6:7;
      for(let k=0;k<levels;k++){
        const y=.425*k,r=.391+k*.036;
        drum(pod,glass,0,y+.087,0,r*.944,.174,12);
        drum(pod,k%3===0?lamp:teal,0,y+.105,0,r*.957,.053,12);
        drum(pod,clay,0,y+.291,0,r,.275,12,1.061);
        for(let b=0;b<3;b++)drum(pod,rim,0,y+.181+b*.095,0,r*(1.032+b*.02),.052,12);
      }
      drum(pod,limestone,0,.425*levels+.015,0,.405+.036*levels,.052,12);
      drum(pod,slate,0,.425*levels+.044,0,.312+.036*levels,.023,12);
      drum(pod,0x79984e,0,.425*levels+.057,0,.272+.036*levels,.02,12);
      const rooftop=.425*levels+.091;
      box(pod,nickel,0,rooftop,0,.348,.066,.267);
      box(pod,glass,0,rooftop+.038,0,.294,.032,.219);
      for(const x of [-.07,.07])box(pod,bone,x,rooftop+.055,0,.024,.019,.214);
    }
    for(let i=0;i<5;i++){
      drum(p,ink,0,.37+.425*i,0,.973,.168,24);
      drum(p,brass,0,.488+.425*i,0,1.01,.094,24);
    }
    drum(p,glass,0,2.297,0,.831,.313,20,.41);
    drum(p,lamp,0,2.466,0,.35,.063,20);
  }
  // A dedicated shuttle lane follows the inland edge of the promenade.
  const lane=x=>shore(x,-1)-1.032;
  const route=Array.from({length:93},(_,i)=>-7.76+i*13.87/92);
  const stripe=(delta,y)=>route.map(x=>[x,y,lane(x)+delta]);
  stitch(root,0x32404a,stripe(-.452,.39),stripe(.452,.39));
  for(const sign of [-1,1]){
    stitch(root,limestone,stripe(sign*.402,.398),stripe(sign*.438,.398));
    for(const x of [-6.716,5.111]){
      for(let j=0;j<4;j++){
        const dx=x+.108*j;
        box(root,silk,dx,.402,lane(dx)+.235*sign,.058,.011,.261);
      }
    }
  }
  for (const x of [-6.75,-1,3.43]){
    const z=lane(x)-.56;
    box(root,slate,x,.765,z,.053,.799,.053);
    box(root,red,x,1.195,z,.234,.157,.066);
    box(root,milk,x,1.195,z+.038,.163,.049,.01);
  }
  // Reversible electric shuttle. Both cabs face outwards at the terminal stops.
  const shuttle=group(root);
  shuttle.userData.moving=true;
  box(shuttle,blue,0,.168,0,1.359,.172,.492);
  box(shuttle,bone,0,.291,0,1.427,.195,.513);
  box(shuttle,glass,0,.473,0,1.419,.236,.511);
  box(shuttle,0xbf372f,0,.61,0,1.403,.063,.522);
  box(shuttle,bone,0,.658,0,1.302,.067,.507);
  box(shuttle,nickel,0,.718,0,.646,.067,.354);
  for(const s of [-1,1]){
    box(shuttle,0xbf372f,0,.264,s*.259,1.378,.062,.015);
    for(let j=-2;j<=2;j++)box(shuttle,obsidian,.246*j,.475,s*.26,.032,.248,.027);
    for(const x of [-.488,.488]){
      drum(shuttle,obsidian,x,.112,s*.218,.115,.081,10).rotation.x=PI/2;
      drum(shuttle,nickel,x,.112,s*.267,.057,.017,8).rotation.x=PI/2;
      box(shuttle,milk,Math.sign(x)*.717,.266,s*.17,.031,.057,.102);
    }
  }
  // Short timber walks take the bridge landings to the entrances.
  function footpath(points,halfWidth=.22){
    for(let i=1;i<points.length;i++){
      const [x0,z0]=points[i-1], [x1,z1]=points[i];
      const length=Math.hypot(x1-x0,z1-z0), azimuth=Math.atan2(x1-x0,z1-z0);
      const path=group(root,(x0+x1)*.5,.39,(z0+z1)*.5,azimuth);
      box(path,cedar,0,0,0,halfWidth*2,.064,length+.075);
      for(const side of [-1,1])box(path,limestone,side*halfWidth,.018,0,.04,.035,length+.076);
      for(let j=.15;j<length;j+=.18)box(path,bark,0,.033,j-length/2,halfWidth*2,.014,.012);
    }
  }
  footpath([[-5.66,1.68],[-5.73,3.06],[-6.39,4.22]]);
  footpath([[-5.73,3.06],[-4.36,4.52],[-3.35,6.46],[-1.36,7.14],[-.686,6.89]]);
  footpath([[2.62,2.41],[2.72,3.76],[4.33,4.61],[5.86,4.45]]);
  footpath([[2.72,3.76],[2.34,5.39],[.568,6.94],[-.681,6.89]]);
  // Repeated shelter bays make the walk between the main buildings legible.
  function shelter(x1,x2,side) {
    const n=Math.ceil((x2-x1)/.65);
    const plan=Array.from({length:n+1},(_,i)=>x1+(x2-x1)*i/n);
    const rail=(d,y)=>plan.map(x=>[x,y,shore(x,side)+d*side]);
    for(const x of plan){
      const z=shore(x,side)+.454*side;
      box(root,slate,x,.842,z,.058,.95,.062);
      box(root,brass,x,1.272,z,.065,.053,.688);
    }
    for(const s of [-1,1]){
      const a=.454+s*.364;
      stitch(root,teal,rail(a,1.322),rail(.454,1.429));
      stitch(root,nickel,rail(a,1.322),rail(a,1.269));
      stitch(root,lamp,rail(a,1.267),rail(a,1.239));
    }
  }
  shelter(-8.84,-6.37,1);
  shelter(-1.49,.49,-1);
  shelter(5.85,8.17,1);
  shelter(11.16,12.59,-1);
  // A handful of folded fronds distinguish the tropical treeline.
  function palm(x,z,h) {
    const base=[x,.361,z], pivot=[x-.116,.361+h*.53,z];
    const top=[x+.12,.361+h,z+.14];
    beam(root,cedar,base,pivot,.124);
    beam(root,bark,pivot,top,.103);
    for(let i=0;i<9;i++){
      const a=tau*i/9, rise=rand()*.325+.144;
      const leaf=(d,w,y)=>[
        top[0]+cos(a)*d-sin(a)*w,top[1]+y,top[2]+sin(a)*d+cos(a)*w
      ];
      const tip=leaf(.83+rand()*.32,0,-.18+rise*.43);
      for(const s of [-1,1]){
        stitch(root,s>0?0x79984e:jade,[top,leaf(.34,0,rise),leaf(.65,0,rise*.72),tip],
          [top,leaf(.34,.114*s,rise-.057),leaf(.65,.154*s,rise*.72-.067),tip]);
      }
    }
  }
  for(const [x,z,h] of [[-12.25,2.77,2.45],[-9.88,4.96,2.47],[-5.29,5.46,2.55],[-1.66,-4.46,2.19],[.83,-3.39,2.68],[4.4,3.36,2.45],[9.91,3.18,2.54],[11.23,1.17,2.32],[-7.18,-3.07,3.03],[7.13,-4.38,2.63]]) palm(x,z,h);
  // Strings of folded lanterns trace the paths back to the river.
  for(const [x0,x1] of [[-4.65,-2.86],[3.62,5.61]]) {
    const z0=shore(x0,1)+.53,z1=shore(x1,1)+.53;
    const track=t=>[x0+(x1-x0)*t,1.85-1.38*t*(1-t),z0+(z1-z0)*t];
    for(const t of [0,1]){
      const [x,y,z]=track(t);
      box(root,bark,x,y/2,z,.058,y,.058);
      box(root,brass,x,y,z,.101,.092,.101);
    }
    for(let i=0;i<8;i++){
      const a=track(i/8);
      beam(root,bark,a,track((i+1)/8),.03);
      if(i%2){
        const [x,y,z]=a;
        drum(root,i%4===1?flame:lamp,x,y-.16,z,.099,.237,6);
        box(root,lacquer,x,y-.302,z,.147,.057,.147);
      }
    }
  }
  const boat=group(river);
  boat.userData.moving=true;
  const hull=drum(boat,bark,0,.115,0,.43,.195,8,1.23);
  hull.scale.x=.915;hull.scale.z=.286;
  box(boat,cedar,0,.204,0,1.436,.056,.461);
  box(boat,lamp,-.114,.406,0,.74,.399,.414);
  box(boat,tile,-.114,.626,0,.97,.108,.631);
  box(boat,red,.606,.45,0,.068,.512,.068);
  puff(boat,flame,.606,.689,0,.121,.169,.121);
  function tick(t){
    orbit.rotation.y=t*.105;
    const station=-.847+5.862*sin(t*.19-.513);
    shuttle.position.set(station,.402,lane(station));
    shuttle.rotation.y=-Math.atan((lane(station+.49)-lane(station-.49))/.98);
    const x=-3.51+.782*sin(t*.235);
    boat.position.set(x,.017+.016*sin(t*2.136),path(x));
    boat.rotation.y=-Math.atan(-.072+.522*cos(.58*x+.65));
  }
  tick(0);
  const view={target:[0,1.82,0],width:28.3,height:15.5,yaw:.105,pitch:.639};
  return {root,sites,view,tick};
}
