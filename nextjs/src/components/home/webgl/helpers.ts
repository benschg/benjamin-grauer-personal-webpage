export interface Program {
  program: WebGLProgram;
  uniform: (name: string) => WebGLUniformLocation | null;
}

export function createProgram(gl: WebGL2RenderingContext, vs: string, fs: string): Program | null {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.error('Shader failed to compile:', gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const locations = new Map<string, WebGLUniformLocation | null>();
  const uniform = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name) ?? null;
  };
  return { program, uniform };
}

/**
 * Browsers only keep a few contexts at once and take away the oldest, so give one back as soon
 * as its canvas has left the page. A canvas that is still there may be used again.
 */
export function releaseContext(gl: WebGL2RenderingContext) {
  window.setTimeout(() => {
    if (!(gl.canvas as HTMLCanvasElement).isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
  });
}

/** Creates vertex arrays and remembers their buffers, so that all can be freed at once. */
export function createGeometry(gl: WebGL2RenderingContext) {
  const buffers: WebGLBuffer[] = [];
  const arrays: WebGLVertexArrayObject[] = [];
  return {
    upload(data: Float32Array, usage: number = gl.STATIC_DRAW) {
      const buffer = gl.createBuffer();
      buffers.push(buffer);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      return buffer;
    },
    /** Describes the bound buffer as interleaved floats: [location, size] in order. */
    layout(attributes: [number, number][], divisor = 0) {
      const stride = attributes.reduce((sum, [, size]) => sum + size, 0) * 4;
      let offset = 0;
      for (const [location, size] of attributes) {
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
        gl.vertexAttribDivisor(location, divisor);
        offset += size * 4;
      }
    },
    vertexArray(describe: () => void) {
      const array = gl.createVertexArray();
      arrays.push(array);
      gl.bindVertexArray(array);
      describe();
      return array;
    },
    destroy() {
      buffers.forEach((buffer) => gl.deleteBuffer(buffer));
      arrays.forEach((array) => gl.deleteVertexArray(array));
    },
  };
}

/** A unit cube as 36 vertices of position and normal. */
export function buildCube() {
  const data: number[] = [];
  for (let axis = 0; axis < 3; axis++) {
    for (const side of [-1, 1]) {
      const corner = (u: number, v: number) => {
        const p = [0, 0, 0];
        p[axis] = side / 2;
        p[(axis + 1) % 3] = u / 2;
        p[(axis + 2) % 3] = v / 2;
        const n = [0, 0, 0];
        n[axis] = side;
        return [...p, ...n];
      };
      const quad = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
      for (const i of [0, 1, 2, 0, 2, 3]) data.push(...quad[i]);
    }
  }
  return new Float32Array(data);
}
export const CUBE_VERTICES = 36;

/** Small seeded generator, so that everything looks the same on every visit. */
export function createRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
