import { CUBE_VERTICES, buildCube, createGeometry, createProgram, createRandom } from '../webgl/helpers';
import { CUBE_FS, CUBE_VS, LIGHT_FS, SCREEN_VS } from './stormShaders';

const CUBES = 800;
/** There is a lot of glow and little detail, so it does not need every pixel of the screen. */
const MAX_DPR = 1.25;

export interface StormFrame {
  center: { x: number; y: number };
  radius: number;
  pull: number;
  burst: number;
  end: number;
  time: number;
}

export type Storm = NonNullable<ReturnType<typeof createStorm>>;

/** Draws the light and the cubes around the wormhole on a see-through canvas above both pages. */
export function createStorm(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: true, premultipliedAlpha: true });
  if (!gl) return null;
  const light = createProgram(gl, SCREEN_VS, LIGHT_FS);
  const cube = createProgram(gl, CUBE_VS, CUBE_FS);
  if (!light || !cube) return null;

  const count = window.matchMedia('(pointer: coarse)').matches ? CUBES / 2 : CUBES;
  const random = createRandom(11);
  const paths = Array.from({ length: count }, () => [
    random() * Math.PI * 2,
    0.18 + 0.82 * random(),
    random(),
    0.35 + 1.1 * random() ** 2,
    random() * 2 - 1,
    random() * 2 - 1,
    random() * 2 - 1,
    random(),
  ]).flat();

  const geometry = createGeometry(gl);
  const screen = geometry.vertexArray(() => {});
  const cubes = geometry.vertexArray(() => {
    geometry.upload(buildCube());
    geometry.layout([[0, 3], [1, 3]]); // prettier-ignore
    geometry.upload(new Float32Array(paths));
    geometry.layout([[2, 4], [3, 4]], 1); // prettier-ignore
  });

  return {
    draw({ center, radius, pull, burst, end, time }: StormFrame) {
      const { innerWidth: width, innerHeight: height } = window;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const [w, h] = [Math.round(width * dpr), Math.round(height * dpr)];
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const { program, uniform } of [light, cube]) {
        gl.useProgram(program);
        gl.uniform2f(uniform('uSize'), width, height);
        gl.uniform2f(uniform('uCenter'), center.x, center.y);
        gl.uniform1f(uniform('uRadius'), radius);
        gl.uniform1f(uniform('uPull'), pull);
        gl.uniform1f(uniform('uBurst'), burst);
        gl.uniform1f(uniform('uEnd'), end);
        gl.uniform1f(uniform('uTime'), time);
      }
      gl.useProgram(light.program);
      gl.uniform1f(light.uniform('uDpr'), dpr);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(screen);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.useProgram(cube.program);
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(cubes);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, CUBE_VERTICES, count);
    },

    /** Gives most of the memory back until the next flight. */
    rest() {
      canvas.width = canvas.height = 1;
    },
  };
}
