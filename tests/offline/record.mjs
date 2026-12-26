// Offline capture for the local Mesa QA harness. Query responses at record time
// let the successful path run. check.py performs the actual GLES checks.
import { writeFileSync } from 'node:fs';

const enums = {
  TEXTURE1: 0x84C1, COLOR_ATTACHMENT0: 0x8CE0, RGBA8:0x8058, FALSE: 0, TRUE: 1, NONE: 0, NO_ERROR: 0, ZERO: 0, ONE: 1,
  TRIANGLES: 4, TRIANGLE_STRIP: 5, LINES: 1, POINTS: 0,
  BYTE: 0x1400, UNSIGNED_BYTE: 0x1401, SHORT: 0x1402, UNSIGNED_SHORT: 0x1403,
  INT: 0x1404, UNSIGNED_INT: 0x1405, FLOAT: 0x1406, HALF_FLOAT: 0x140B,
  VERTEX_SHADER: 0x8B31, FRAGMENT_SHADER: 0x8B30,
  COMPILE_STATUS: 0x8B81, LINK_STATUS: 0x8B82, VALIDATE_STATUS: 0x8B83,
  ARRAY_BUFFER: 0x8892, ELEMENT_ARRAY_BUFFER: 0x8893,
  STATIC_DRAW: 0x88E4, DYNAMIC_DRAW: 0x88E8, STREAM_DRAW: 0x88E0,
  COLOR_BUFFER_BIT: 0x4000, DEPTH_BUFFER_BIT: 0x0100, STENCIL_BUFFER_BIT: 0x0400,
  DEPTH_TEST: 0x0B71, CULL_FACE: 0x0B44, DITHER: 0x0BD0, BLEND: 0x0BE2,
  POLYGON_OFFSET_FILL: 0x8037, SCISSOR_TEST: 0x0C11, BACK: 0x0405, FRONT: 0x0404,
  CW: 0x0900, CCW: 0x0901, LESS: 0x0201, LEQUAL: 0x0203, GREATER: 0x0204, ALWAYS: 0x0207,
  SRC_ALPHA: 0x0302, ONE_MINUS_SRC_ALPHA: 0x0303, FUNC_ADD: 0x8006,
  TEXTURE0: 0x84C0, TEXTURE1: 0x84C1, TEXTURE2: 0x84C2, TEXTURE_2D: 0x0DE1,
  TEXTURE_MIN_FILTER: 0x2801, TEXTURE_MAG_FILTER: 0x2800,
  TEXTURE_WRAP_S: 0x2802, TEXTURE_WRAP_T: 0x2803, CLAMP_TO_EDGE: 0x812F, REPEAT: 0x2901,
  TEXTURE_COMPARE_MODE: 0x884C, TEXTURE_COMPARE_FUNC: 0x884D, COMPARE_REF_TO_TEXTURE: 0x884E,
  NEAREST: 0x2600, LINEAR: 0x2601, RGB: 0x1907, RGBA: 0x1908, RGBA8: 0x8058,
  DEPTH_COMPONENT: 0x1902, DEPTH_COMPONENT24: 0x81A6, DEPTH_COMPONENT16: 0x81A5,
  FRAMEBUFFER: 0x8D40, FRAMEBUFFER_COMPLETE: 0x8CD5, DEPTH_ATTACHMENT: 0x8D00,
  COLOR_ATTACHMENT0: 0x8CE0, READ_FRAMEBUFFER: 0x8CA8, DRAW_FRAMEBUFFER: 0x8CA9,
  MAX_TEXTURE_SIZE: 0x0D33, MAX_RENDERBUFFER_SIZE: 0x84E8, MAX_VERTEX_ATTRIBS: 0x8869,
};

export function recorder(width, height) {
  const commands = [], chunks = [];
  let next = 1, offset = 0;
  const snapshot = value => {
    if (value === undefined || (typeof value === 'number' && !Number.isFinite(value))) {
      throw new Error('Invalid argument in command ' + commands.length);
    }
    if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer) {
      const bytes = Buffer.from(new Uint8Array(value.buffer ?? value, value.byteOffset ?? 0, value.byteLength));
      const id = {offset, size: bytes.length};
      chunks.push(bytes);
      offset += bytes.length;
      return id;
    }
    return value;
  };
  const api = {
    ...enums, drawingBufferWidth: width, drawingBufferHeight: height, canvas: {width, height},
    getError: () => 0, isContextLost: () => false,
    getShaderParameter: () => true, getProgramParameter: () => true,
    getShaderInfoLog: () => '', getProgramInfoLog: () => '',
    getContextAttributes: () => ({alpha: true, depth: true, antialias: false}),
    getParameter(p) {
      if (p === enums.MAX_TEXTURE_SIZE || p === enums.MAX_RENDERBUFFER_SIZE) return 16384;
      if (p === enums.MAX_VERTEX_ATTRIBS) return 16;
      throw new Error('Unsupported query ' + p);
    },
    checkFramebufferStatus(target) {
      commands.push(['checkFramebufferStatus', target]);
      return enums.FRAMEBUFFER_COMPLETE;
    }
  };
  for (const op of ['createShader','createProgram','createBuffer','createVertexArray','createTexture',
                    'createFramebuffer','getUniformLocation','getAttribLocation']) {
    api[op] = (...args) => {
      const id = next++;
      commands.push([op, id, ...args.map(snapshot)]);
      return Object.freeze({ref: id});
    };
  }
  const methods = [
    'shaderSource','compileShader','attachShader','detachShader','linkProgram','useProgram','deleteShader',
    'deleteProgram','bindAttribLocation','validateProgram','bindVertexArray','deleteVertexArray','bindBuffer',
    'bufferData','bufferSubData','enableVertexAttribArray','disableVertexAttribArray','vertexAttribPointer','vertexAttribDivisor','drawElementsInstanced',
    'deleteBuffer','uniformMatrix4fv','uniformMatrix3fv','uniform4fv','uniform3fv','uniform2fv','uniform1fv',
    'uniform4f','uniform3f','uniform2f','uniform1f','uniform1i','activeTexture','bindTexture','texImage2D',
    'texStorage2D','texParameteri','deleteTexture','bindFramebuffer','framebufferTexture2D','drawBuffers',
    'readBuffer','deleteFramebuffer','enable','disable','depthFunc','depthMask','colorMask','blendFunc',
    'blendEquation','cullFace','frontFace','polygonOffset','viewport','scissor','clearDepth','clearColor',
    'clear','drawElements','drawArrays','finish','flush'
  ];
  for (const op of methods) {
    api[op] = (...args) => {
      if (op === 'drawBuffers') args[0] = Array.from(args[0]);
      if (op.startsWith('uniform') && op.endsWith('fv') && Array.isArray(args.at(-1))) {
        args[args.length - 1] = new Float32Array(args.at(-1));
      }
      commands.push([op, ...args.map(snapshot)]);
    };
  }
  const gl = new Proxy(api, {
    get(target, prop) {
      if (typeof prop === 'string' && !(prop in target)) throw new Error('Unknown WebGL command or enum: ' + prop);
      return target[prop];
    }
  });
  function save(prefix) {
    writeFileSync(prefix + '.gl.json', JSON.stringify({width, height, commands}));
    writeFileSync(prefix + '.gl.bin', Buffer.concat(chunks));
  }
  return {gl, save};
}
