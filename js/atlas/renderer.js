import {vertex, fragment, depthVertex, depthFragment} from './lighting.js';

function projection(camera) {
  return new Float32Array(camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements);
}

// Own the context from setup to disposal. No GL resources are shared between scenes.
export function renderer(gl, world, resolution = 1536) {
  const release = [];
  function allocate(type, ...args) {
    const object = gl['create'+type](...args);
    if (!object) throw Error('Could not allocate '+type);
    release.push(() => gl['delete'+type](object));
    return object;
  }
  function dispose() {
    while (release.length) release.pop()();
  }
  function program(vs,fs,names) {
    const p = allocate('Program');
    for (const [type, source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const s = allocate('Shader',type);
      gl.shaderSource(s,source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    const locations = Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(p,name)]));
    gl.uniformMatrix4fv(locations.lightView,false,projection(world.shadowCamera));
    return locations;
  }
  function upload({parent,data,elements}) {
    const vao = allocate('VertexArray');
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, allocate('Buffer'));
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for (const [index,size,offset] of [[0,3,0],[1,3,12],[2,1,24]]) {
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,size,gl.FLOAT,false,28,offset);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, allocate('Buffer'));
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,elements,gl.STATIC_DRAW);
    const matrix = new Float32Array(16);
    return location => {
      if (location != null) gl.uniformMatrix4fv(location,false,parent.matrixWorld.toArray(matrix));
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES,elements.length,gl.UNSIGNED_INT,0);
    };
  }
  try {
    const draws = world.batches.map(upload);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);
    const depth = allocate('Texture');
    gl.bindTexture(gl.TEXTURE_2D,depth);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,resolution,resolution,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for (const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST);
    for (const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,allocate('Framebuffer'));
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,
      depth,0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Shadow buffer unavailable');
    program(depthVertex,depthFragment,['lightView']);
    gl.viewport(0,0,resolution,resolution);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    draws[0]();
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);

    const u = program(vertex,fragment,['lightView','sun','depthMap','seconds','model','view','eye']);
    gl.uniform1i(u.depthMap,0);
    gl.uniform3f(u.sun,...world.light.toArray());
    function draw(camera,seconds) {
      world.update(seconds);
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(u.view,false,projection(camera));
      const m = camera.matrixWorld.elements;
      gl.uniform3f(u.eye,m[8],m[9],m[10]);
      gl.uniform1f(u.seconds,seconds);
      for (const run of draws) run(u.model);
    }
    return {draw,dispose};
  } catch(error) {
    dispose();
    throw error;
  }
}
