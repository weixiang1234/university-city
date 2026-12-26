"""Development-only GLES3 replay of freshly recorded Atlas commands.

Run python3 tests/offline/check.py on Linux. Pass --proofs NEW_DIRECTORY
for transparent PNGs of the fallback camera views. No site files are modified.
"""
import argparse
import subprocess
import tempfile
import ctypes as C
import json
import os
from pathlib import Path
import sys

os.environ.setdefault('EGL_PLATFORM', 'surfaceless')
os.environ['LIBGL_ALWAYS_SOFTWARE'] = '1'
egl = C.CDLL('libEGL.so.1')
gles = C.CDLL('libGLESv2.so.2')
I, U, P, S, F, B = C.c_int, C.c_uint, C.c_void_p, C.c_char_p, C.c_float, C.c_ubyte
types = dict(i=I, u=U, p=P, s=S, f=F, b=B, z=C.c_ssize_t)


def bind(lib, name, result=None, spec=''):
    fn = getattr(lib, name)
    fn.argtypes = [types[x] for x in spec]
    fn.restype = result
    return fn


def attrs(*values):
    return (I * (len(values) + 1))(*values, 0x3038)


def egl_call(name, result, spec, *args):
    value = bind(egl, 'egl' + name, result, spec)(*args)
    if not value:
        err = bind(egl, 'eglGetError', I)()
        raise RuntimeError(f'egl{name} failed: 0x{err:x}')
    return value


def start(width, height):
    display = egl_call('GetDisplay', P, 'p', None)
    major, minor = I(), I()
    egl_call('Initialize', U, 'ppp', display, C.byref(major), C.byref(minor))
    egl_call('BindAPI', U, 'u', 0x30A0)  # OPENGL_ES_API
    config, count = P(), I()
    requirements = attrs(0x3033, 1, 0x3040, 0x40,  # PBUFFER_BIT, OPENGL_ES3_BIT
                         0x3024, 8, 0x3023, 8, 0x3022, 8, 0x3021, 8, 0x3025, 24,
                         0x3032, 0)
    egl_call('ChooseConfig', U, 'pppip', display, requirements, C.byref(config), 1, C.byref(count))
    if count.value != 1:
        raise RuntimeError('No GLES3 RGBA8 + depth24 pbuffer config')
    surface = egl_call('CreatePbufferSurface', P, 'ppp', display, config, attrs(0x3057, width, 0x3056, height))
    context = egl_call('CreateContext', P, 'pppp', display, config, None, attrs(0x3098, 3))
    egl_call('MakeCurrent', U, 'pppp', display, surface, surface, context)
    get_string = bind(gles, 'glGetString', S, 'u')
    print(f'EGL {major.value}.{minor.value}', get_string(0x1F02).decode(), get_string(0x1F01).decode(), sep=' | ')
    return display, surface, context


def stop(display, surface, context):
    egl_call('MakeCurrent', U, 'pppp', display, None, None, None)
    egl_call('DestroySurface', U, 'pp', display, surface)
    egl_call('DestroyContext', U, 'pp', display, context)
    egl_call('Terminate', U, 'p', display)


get_error = bind(gles, 'glGetError', U)


def verify_gl(where):
    err = get_error()
    if err:
        raise RuntimeError(f'{where}: GL error 0x{err:04x}')


def verify_build(kind, handle, status):
    ok, length = I(), I()
    query = bind(gles, 'glGet' + kind + 'iv', None, 'uup')
    query(handle, status, C.byref(ok))
    query(handle, 0x8B84, C.byref(length))
    log = C.create_string_buffer(max(1, length.value))
    bind(gles, 'glGet' + kind + 'InfoLog', None, 'uipp')(handle, len(log), None, log)
    message = log.value.decode(errors='replace').strip()
    if not ok.value:
        raise RuntimeError(f'{kind} {handle} failed: {message or "no info log"}')
    if message:
        print(f'{kind} {handle}: {message}', file=sys.stderr)


# gl argument types for commands that have a direct WebGL equivalent.
direct = {
    'compileShader': 'u', 'attachShader': 'uu', 'detachShader': 'uu', 'linkProgram': 'u',
    'validateProgram': 'u', 'useProgram': 'u', 'deleteProgram': 'u', 'deleteShader': 'u',
    'bindAttribLocation': 'uus', 'bindVertexArray': 'u', 'bindBuffer': 'uu',
    'enableVertexAttribArray': 'u', 'disableVertexAttribArray': 'u', 'vertexAttribPointer': 'uiubip',
    'uniform4f': 'iffff', 'uniform3f': 'ifff', 'uniform2f': 'iff', 'uniform1f': 'if', 'uniform1i': 'ii',
    'activeTexture': 'u', 'bindTexture': 'uu', 'texImage2D': 'uiiiiiuup', 'texStorage2D': 'uiuii',
    'texParameteri': 'uui', 'bindFramebuffer': 'uu', 'framebufferTexture2D': 'uuuui',
    'readBuffer': 'u', 'enable': 'u', 'disable': 'u', 'depthFunc': 'u', 'depthMask': 'b',
    'colorMask': 'bbbb', 'blendFunc': 'uu', 'blendEquation': 'u', 'cullFace': 'u', 'frontFace': 'u',
    'polygonOffset': 'ff', 'viewport': 'iiii', 'scissor': 'iiii', 'clearColor': 'ffff', 'clear': 'u',
    'vertexAttribDivisor':'uu','drawElementsInstanced':'uiupi','drawElements': 'uiup', 'drawArrays': 'uii', 'finish': '', 'flush': '',
}
generated = ('Buffer', 'VertexArray', 'Texture', 'Framebuffer')


def replay(commands, blob):
    objects = {}
    draws = 0
    backing = C.create_string_buffer(blob, len(blob) + 1)

    def resolve(v):
        if isinstance(v, dict):
            if 'ref' in v:
                return objects[v['ref']]
            start, size = v['offset'], v['size']
            if start < 0 or size < 0 or start + size > len(blob):
                raise ValueError('Truncated data block')
            return C.addressof(backing) + start
        if isinstance(v, str):
            return v.encode()
        return v if v is not None else 0

    for number, (op, *raw) in enumerate(commands):
        args = [resolve(x) for x in raw]
        method = 'gl' + op[:1].upper() + op[1:]
        try:
            if op in direct:
                if op.startswith('uniform') and raw[0] is None:
                    continue
                bind(gles, method, None, direct[op])(*args)
                if op == 'compileShader':
                    verify_build('Shader', args[0], 0x8B81)
                if op in ('linkProgram', 'validateProgram'):
                    verify_build('Program', args[0], 0x8B82 if op == 'linkProgram' else 0x8B83)
                if op in ('drawElements','drawElementsInstanced', 'drawArrays'):
                    draws += 1
            elif op in ('createShader', 'createProgram'):
                objects[args[0]] = bind(gles, method, U, 'u' if op == 'createShader' else '')(*args[1:])
            elif op.startswith('create') and op[6:] in generated:
                item = U()
                bind(gles, 'glGen' + op[6:] + 's', None, 'ip')(1, C.byref(item))
                objects[args[0]] = item.value
            elif op.startswith('delete') and op[6:] in generated:
                bind(gles, method + 's', None, 'ip')(1, C.byref(U(args[0])))
            elif op == 'shaderSource':
                bind(gles, method, None, 'uipp')(args[0], 1, C.byref(S(args[1])), None)
            elif op in ('getUniformLocation', 'getAttribLocation'):
                objects[args[0]] = bind(gles, method, I, 'us')(*args[1:])
            elif op == 'bufferData':
                target, data, usage = args
                size, ptr = (raw[1]['size'], data) if isinstance(raw[1], dict) else (data, None)
                bind(gles, method, None, 'uzpu')(target, size, ptr, usage)
            elif op == 'bufferSubData':
                target, offset, data = args
                bind(gles, method, None, 'uzzp')(target, offset, raw[2]['size'], data)
            elif op in ('uniformMatrix4fv', 'uniformMatrix3fv', 'uniform1fv', 'uniform2fv', 'uniform3fv', 'uniform4fv'):
                if raw[0] is None:
                    continue
                matrix = 'Matrix' in op
                stride = 4 * int(op[-3]) ** (2 if matrix else 1)
                count, extra = divmod(raw[-1]['size'], stride)
                if extra:
                    raise ValueError('Bad uniform byte count')
                bind(gles, method, None, 'iibp' if matrix else 'iip')(args[0], count, *args[1:])
            elif op == 'drawBuffers':
                values = args[0]
                bind(gles, method, None, 'ip')(len(values), (U * len(values))(*values))
            elif op == 'checkFramebufferStatus':
                status = bind(gles, method, U, 'u')(*args)
                if status != 0x8CD5:
                    raise RuntimeError(f'Incomplete framebuffer 0x{status:x}')
            elif op == 'clearDepth':
                bind(gles, 'glClearDepthf', None, 'f')(*args)
            else:
                raise ValueError('Unknown method ' + op)
            verify_gl(method)
        except Exception as exc:
            raise RuntimeError(f'Command {number} ({op}) failed: {exc}') from exc
    return draws


def render(prefix):
    record = json.loads(Path(prefix + '.gl.json').read_text())
    width, height = record['width'], record['height']
    if not (0 < width <= 16384 and 0 < height <= 16384):
        raise ValueError('Invalid output dimensions')
    egl_state = start(width, height)
    try:
        verify_gl('GLES initialization')
        draws = replay(record['commands'], Path(prefix + '.gl.bin').read_bytes())
        bind(gles, 'glBindFramebuffer', None, 'uu')(0x8D40, 0)
        bind(gles, 'glFinish')()
        verify_gl('finish')
        rgba = (C.c_ubyte * (width * height * 4))()
        bind(gles, 'glReadPixels', None, 'iiiiuup')(0, 0, width, height, 0x1908, 0x1401, rgba)
        verify_gl('readback')
        Path(prefix + '.rgba').write_bytes(rgba)
        print(f'PASS | {len(record["commands"])} commands | {draws} draws | {width} x {height} RGBA8 | {prefix}.rgba')
    finally:
        stop(*egl_state)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--proofs', type=Path, help='New directory for camera proofs (needs ImageMagick)')
    output = parser.parse_args().proofs
    if output:
        output.mkdir(parents=True, exist_ok=False)
    mode = 'proofs' if output else 'tiers'
    capture = Path(__file__).with_name('capture.mjs')
    # Never use commands from a downloaded capture or an HTTP request.
    with tempfile.TemporaryDirectory(prefix='atlas-') as folder:
        subprocess.run(['node', str(capture), folder, mode], check=True)
        records = sorted(Path(folder).glob('*.gl.json'))
        if len(records) != (27 if output else 24):
            raise RuntimeError('Incomplete scene set')
        for path in records:
            prefix = str(path).removesuffix('.gl.json')
            render(prefix)
            raw = prefix + '.rgba'
            alpha = Path(raw).read_bytes()[3::4]
            if min(alpha.count(0), alpha.count(255)) < len(alpha) // 100:
                raise RuntimeError('Missing foreground or transparent sky')
            if output:
                subprocess.run(['convert', '-size', '2480x1600', '-depth', '8',
                                'rgba:' + raw, '-flip', '-resize', '1550x1000',
                                str(output / (Path(prefix).name + '.png'))], check=True)
        print(len(records), 'offline GLES3 checks passed')


if __name__ == '__main__':
    main()
