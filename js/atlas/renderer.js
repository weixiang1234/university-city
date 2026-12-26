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
    gl.useProgram(null);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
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
  function upload({parent,data,elements,records}) {
    const vao = allocate('VertexArray');
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, allocate('Buffer'));
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    function attribute(i,n,stride,offset){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride,offset);
    }
    if (records) {
      attribute(0,3,12,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,allocate('Buffer'));
      gl.bufferData(gl.ARRAY_BUFFER,records,gl.STATIC_DRAW);
      attribute(1,3,80,64);
      attribute(2,1,80,76);
      for (let i=0;i<4;i++) attribute(i+3,4,80,i*16);
      for (let i=1;i<=6;i++) gl.vertexAttribDivisor(i,1);
    } else {
      attribute(0,3,28,0);
      attribute(1,3,28,12);
      attribute(2,1,28,24);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, allocate('Buffer'));
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,elements,gl.STATIC_DRAW);
    const matrix = new Float32Array(16);
    return u => {
      gl.uniform1i(u.repeated,records ? 1 : 0);
      gl.bindVertexArray(vao);
      if (records) {
        gl.drawElementsInstanced(gl.TRIANGLES,elements.length,gl.UNSIGNED_INT,0,records.length/20);
      } else {
        if (u.model!=null) gl.uniformMatrix4fv(u.model,false,parent.matrixWorld.toArray(matrix));
        gl.drawElements(gl.TRIANGLES,elements.length,gl.UNSIGNED_INT,0);
      }
    };
  }
  function texture(width,height,depth) {
    const tex = allocate('Texture');
    gl.bindTexture(gl.TEXTURE_2D,tex);
    if(depth) gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,width,height,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for (const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,p,depth?gl.NEAREST:gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    return tex;
  }
  function target(width,height,withColor) {
    const buffer = allocate('Framebuffer');
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
    const depth = texture(width,height,true);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
    let color;
    if(withColor) {
      color=texture(width,height,false);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
    } else {
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Offscreen buffer unavailable');
    return {buffer,color,depth,width,height};
  }
  try {
    const draws = world.batches.map(upload);
    const shared = world.instanced.map(upload);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);
    gl.activeTexture(gl.TEXTURE0);
    const shadow = target(resolution,resolution,false);
    const depth = program(depthVertex,depthFragment,['lightView','repeated']);
    gl.viewport(0,0,resolution,resolution);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    draws[0](depth);
    for(const run of shared) run(depth);
    const high = resolution>=2048;
    const mirror = high && Number.isFinite(world.waterLevel) ? target(620,400,true) : null;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,shadow.depth);
    const u = program(vertex,fragment,['lightView','sun','depthMap','seconds','model','view','eye',
      'repeated','radius','viewport','reflectionMap','mirrorPass','hasReflection']);
    gl.uniform1i(u.depthMap,0);
    gl.uniform1i(u.reflectionMap,1);
    gl.uniform1i(u.radius,high?2:resolution>=1024?1:0);
    gl.uniform1i(u.hasReflection,mirror?1:0);
    gl.uniform3f(u.sun,...world.light.toArray());
    if(!mirror) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,shadow.depth);
    }
    const level=mirror?world.waterLevel:0;
    function pass(matrix,reflected,w,h) {
      gl.viewport(0,0,w,h);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(u.view,false,matrix);
      gl.uniform1i(u.mirrorPass,reflected?1:0);
      gl.uniform3f(u.viewport,w,h,level);
      for (const run of draws) run(u);
      for (const run of shared) run(u);
    }
    function draw(camera,seconds) {
      world.update(seconds);
      const m=camera.matrixWorld.elements;
      gl.uniform3f(u.eye,m[8],m[9],m[10]);
      gl.uniform1f(u.seconds,seconds);
      const matrix=projection(camera);
      if (mirror) {
        // Reflect across the main water plane. Never sample the attached texture.
        const flip=matrix.slice();
        for(let i=0;i<4;i++) {
          flip[12+i]+=2*level*matrix[4+i];
          flip[4+i]*=-1;
        }
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D,shadow.depth);
        gl.bindFramebuffer(gl.FRAMEBUFFER,mirror.buffer);
        pass(flip,true,mirror.width,mirror.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.bindTexture(gl.TEXTURE_2D,mirror.color);
      }
      pass(matrix,false,gl.drawingBufferWidth,gl.drawingBufferHeight);
    }
    return {draw,dispose,reflection:Boolean(mirror)};
  } catch(error) {
    dispose();
    throw error;
  }
}
