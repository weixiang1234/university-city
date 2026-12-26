import * as T from './three.core.min.js';

const finishes = ['matte', 'metal', 'glass', 'water', 'wood', 'stone', 'leaf', 'light'];
export const aspect = 1.55;

export function framing(view, site) {
  const {target, yaw, pitch = view.pitch} = site || view;
  const width = site ? site.span : Math.max(view.width, view.height * aspect) * 1.055;
  return {target: [...target], yaw, pitch, width};
}

export function cameraFor({target, yaw, pitch, width}, ratio = aspect) {
  const w = width / 2, h = w / ratio;
  const camera = new T.OrthographicCamera(-w, w, h, -h, .1, 140);
  camera.position.set(Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), Math.cos(yaw)*Math.cos(pitch))
    .multiplyScalar(65).add(new T.Vector3(...target));
  camera.lookAt(...target);
  camera.updateMatrixWorld();
  return camera;
}

export function project(camera, [x, y, z]) {
  const v = new T.Vector3(x, y, z).project(camera);
  return [(1 + v.x)*50, (1 - v.y)*50];
}

// Only rigid parts can move. Pack all fixed scenery into one indexed draw.
// The same triangles drive picking, including occlusion by unselectable scenery.
function pack(parent, meshes, siteIndex) {
  let vertices = 0, indices = 0;
  for (const mesh of meshes) {
    const g = mesh.geometry;
    vertices += g.attributes.position.count;
    indices += g.index?.count ?? g.attributes.position.count;
  }
  const data = new Float32Array(vertices * 7), elements = new Uint32Array(indices);
  const owner = new Int8Array(indices / 3);
  const inverse = parent.matrixWorld.clone().invert(), transform = new T.Matrix4();
  const point = new T.Vector3(), color = new T.Color();
  let i = 0, v = 0;
  for (const mesh of meshes) {
    const {geometry: g, material: m} = mesh;
    const attr = g.attributes.position, count = g.index?.count ?? attr.count;
    transform.multiplyMatrices(inverse, mesh.matrixWorld);
    color.copy(m.color).convertLinearToSRGB();
    const finish = m.isMeshBasicMaterial ? 7 : Math.max(0, finishes.indexOf(m.userData.finish));
    owner.fill(siteIndex.get(mesh), i/3, (i+count)/3);
    for (let k=0; k<count; k++) elements[i++] = v + (g.index ? g.index.getX(k) : k);
    for (let k=0; k<attr.count; k++) {
      point.fromBufferAttribute(attr,k).applyMatrix4(transform);
      const start = v++ * 7;
      point.toArray(data, start);
      color.toArray(data, start+3);
      data[start+6] = finish;
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(data,7),3,0));
  geometry.setIndex(new T.BufferAttribute(elements,1));
  const pickMesh = new T.Mesh(geometry, new T.MeshBasicMaterial({side:T.DoubleSide}));
  pickMesh.matrixWorld = parent.matrixWorld;
  pickMesh.userData.owner = owner;
  return {parent, data, elements, pickMesh};
}

// Preserve a single base geometry for repeated rigid parts. Matrix and finish
// travel together in a per-instance stream, shared by the shadow and color passes.
function instances(meshes, ids) {
  const base = meshes[0].geometry;
  const material = new T.MeshBasicMaterial({side:T.DoubleSide});
  const pickMesh = new T.InstancedMesh(base,material,meshes.length);
  const records = new Float32Array(meshes.length*20);
  const color = new T.Color();
  pickMesh.userData.owner = Int8Array.from(meshes,m=>ids.get(m));
  meshes.forEach(({matrixWorld,material:m},i) => {
    pickMesh.setMatrixAt(i,matrixWorld);
    matrixWorld.toArray(records,i*20);
    color.copy(m.color).convertLinearToSRGB().toArray(records,i*20+16);
    records[i*20+19] = m.isMeshBasicMaterial ? 7 : Math.max(0,finishes.indexOf(m.userData.finish));
  });
  const data = base.attributes.position.array;
  const elements = base.index ? new Uint32Array(base.index.array)
    : Uint32Array.from({length:data.length/3},(_,i)=>i);
  return {records,data,elements,pickMesh};
}

export function build(factory) {
  const {root, sites, view, tick, sun = [-.68,.94,.52]} = factory(T);
  root.updateMatrixWorld(true);
  const groups = new Map([[root,[]]]), ids = new Map(sites.map((s,i)=>[s.group,i]));
  function visit(node, group, id) {
    if (!node.visible) return;
    if (node.userData.moving) {
      group = node;
      groups.set(node,[]);
    }
    if (ids.has(node)) id = ids.get(node);
    if (node.isMesh) {
      ids.set(node,id);
      groups.get(group).push(node);
    }
    for (const child of node.children) visit(child,group,id);
  }
  visit(root,root,-1);
  const reusable = new Map();
  let waterLevel = -Infinity;
  for (const mesh of groups.get(root)) {
    const g = mesh.geometry;
    if (!reusable.has(g)) reusable.set(g,[]);
    reusable.get(g).push(mesh);
    if (mesh.material.userData.finish === 'water') {
      if (!g.boundingBox) g.computeBoundingBox();
      waterLevel = Math.max(waterLevel,g.boundingBox.clone().applyMatrix4(mesh.matrixWorld).max.y);
    }
  }
  const frequent = [...reusable.values()].filter(a=>a.length>=64).sort((a,b)=>b.length-a.length).slice(0,4);
  const instanced = frequent.map(a=>instances(a,ids));
  const used = new Set(frequent.map(a=>a[0].geometry));
  const batches = Array.from(groups, ([parent,meshes]) => pack(parent,
    parent===root ? meshes.filter(m=>!used.has(m.geometry)) : meshes,ids));
  // Source meshes are no longer needed. Retain the transform hierarchy for animations.
  for (const meshes of groups.values()) for (const m of meshes) m.removeFromParent();
  const ray = new T.Raycaster(), targets = [...batches,...instanced].map(b => b.pickMesh);
  function update(time) {
    tick(time);
    for (let i=1; i<batches.length; i++) batches[i].parent.updateWorldMatrix(true,false);
  }
  function pick(camera,x,y) {
    ray.setFromCamera({x,y},camera);
    const hit = ray.intersectObjects(targets, false)[0];
    return hit ? hit.object.userData.owner[hit.instanceId ?? hit.faceIndex] : -1;
  }
  const light = new T.Vector3(...sun).normalize();
  const shadowCamera = cameraFor({target:[0,1,0],width:view.width*1.15,
    yaw:Math.atan2(light.x,light.z),pitch:Math.asin(light.y)},1);
  const stats = [...batches,...instanced].reduce((s,b)=>{
    const count = b.records ? b.records.length/20 : 1;
    s.triangles += b.elements.length/3*count;
    s.instances += b.records ? count : 0;
    s.bytes += b.data.byteLength + b.elements.byteLength + (b.records?.byteLength || 0);
    s.draws++;
    return s;
  },{triangles:0,instances:0,bytes:0,draws:0});
  return {sites, view, batches, instanced, stats, waterLevel, update, pick, shadowCamera, light};
}
