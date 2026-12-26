// Metres are symbolic. All six islands share a ground plane at y = 0.
export function workshop(T) {
  const root = new T.Group(), sites = [], animations = [];
  const finishes = new Map(), materials = new Map(), shapes = new Map();
  let seed = 20230718;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
  const pick = list => list[Math.floor(rand()*list.length)];
  function finish(kind,...colors) {
    for (const color of colors) finishes.set(color,kind);
  }
  function material(color) {
    if (!materials.has(color)) {
      const kind = finishes.get(color);
      const C = kind === 'light' ? T.MeshBasicMaterial : T.MeshLambertMaterial;
      const m = new C({color,side:T.DoubleSide});
      m.userData.finish = kind;
      materials.set(color,m);
    }
    return materials.get(color);
  }
  function group(parent,x=0,y=0,z=0,yaw=0) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x,y,z);
    g.rotation.y=yaw;
    return g;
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
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    return part(p,g,c);
  }
  function stitch(p,c,a,b) {
    const out=[];
    for(let j=1;j<a.length;j++) out.push(...a[j-1],...b[j-1],...a[j], ...a[j],...b[j-1],...b[j]);
    return sheet(p,c,out);
  }
  const polar=(r,y,a,x=0,z=0)=>[x+r*Math.sin(a),y,z+r*Math.cos(a)];
  function site(index,x,z,angle,cy,height,span,yaw,pitch=.55) {
    const g = group(root,x,0,z,angle);
    sites[index] = {group:g,target:[x,cy,z],height,span,yaw,pitch};
    return g;
  }
  const leaves = {
    green:[0x123937,0x286354,0x499577],
    sage:[0x274c40,0x577948,0x9fb868],
    amber:[0x9e4632,0xd97843,0xf5b667],
    pink:[0x8d3b48,0xd26465,0xffaa92]
  };
  finish('leaf',...Object.values(leaves).flat());
  finish('light',0xffdb91,0xffefa9);
  finish('metal',0xb18047);
  function tree(p,x,z,height,palette='green',ground=0) {
    const colors = leaves[palette] || palette;
    const trunk = 0x694035;
    const g=group(p,x,ground,z,rand()*Math.PI*2);
    g.scale.setScalar(height);
    puff(g,0x233c36,.04,.01,.01,.345,.022,.31);
    beam(g,trunk,[0,0,0],[.039,.7,0],.068);
    for(let j=0;j<4;j++){
      const a=j*1.58, dx=Math.cos(a)*.174, dz=Math.sin(a)*.174;
      const h=.52+.155*rand();
      beam(g,trunk,[.02,.29,0],[dx,h,dz],.031);
      puff(g,colors[0],dx,h,dz,.22,.205,.21,a);
      puff(g,colors[1],dx-.01,h+.078,dz,.213,.2,.21,a);
    }
    puff(g,colors[1],0,.733,0,.301,.242,.291);
    puff(g,colors[2],-.05,.82,-.006,.217,.184,.227,.43);
    return g;
  }
  function post(p,x,z,h=1,ground=0) {
    const g=group(p,x,ground,z);
    drum(g,0x243544,0,h*.47,0,.043,.94*h,6,.68);
    drum(g,0xb18047,0,h-.09,0,.104,.05,8);
    drum(g,0xffdb91,0,h+.038,0,.086,.213,8,1.12);
    drum(g,0x233645,0,h+.178,0,.128,.086,8,.38);
    return g;
  }
  function moving(g,update) {
    g.userData.moving = true;
    animations.push(t => update(g,t));
    return g;
  }
  function build(view,sun=[-.68,.94,.52]) {
    const tick = t => { for (const update of animations) update(t); };
    tick(0);
    return {root,sites,tick,view,sun};
  }
  return {root,group,box,drum,puff,beam,sheet,stitch,polar,site,tree,post,moving,finish,rand,pick,build};
}
