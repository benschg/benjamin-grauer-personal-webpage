/** Lengths are in CSS pixels, with the origin at the centre of the wall and z towards the viewer. */
export const WALL_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aCell;   // x, y, turn to arrive (0 to 1), seed
layout(location = 3) in vec4 aSpring; // offset, heat
uniform vec2 uSize, uCell;
uniform vec3 uFrom, uSpread; // where cubes come from, and how scattered they are
uniform float uPhase, uOverlap;
out vec2 vUv;
out vec3 vNormal, vLocalNormal, vFace;
out float vLoose, vHeat, vSeed;

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

void main() {
  float seed = aCell.w, seedB = hash(seed + 3.7), seedC = hash(seed + 9.1);

  // One after the other, but slightly out of order.
  float order = aCell.z * 0.75 + seed * 0.25;
  float arrival = clamp((uPhase * 1.3 - order) / 0.3, 0.0, 1.0);
  float gone = pow(1.0 - arrival, 2.0);

  vec3 size = vec3(uCell + uOverlap, uCell.x) * (1.0 - gone);
  size *= gone > 0.98 ? 0.0 : 1.0;
  vec3 v = aPos * size;
  v.z -= size.z * 0.5;
  vec3 n = aNormal;

  float turn = gone * 5.0 * (seedC - 0.5) + length(aSpring.xyz) * 0.028 * (seed - 0.5) * 2.0;
  mat2 a = rot(turn), b = rot(turn * 1.3 * sign(seedB - 0.5));
  v.yz = a * v.yz; n.yz = a * n.yz;
  v.xz = b * v.xz; n.xz = b * n.xz;

  v.xy += aCell.xy;
  v += (uFrom + uSpread * vec3(seedB - 0.5, seedC - 0.5, seed)) * gone;
  v += aSpring.xyz;

  vUv = (aCell.xy + aPos.xy * (uCell + uOverlap)) / uSize + 0.5;
  vNormal = n; vLocalNormal = aNormal; vFace = aPos;
  vLoose = gone; vHeat = aSpring.w; vSeed = seed;

  const float CAMERA = 900.0;
  float w = (CAMERA - v.z) / CAMERA;
  gl_Position = vec4(v.xy / (uSize * 0.5), -v.z / 1200.0 * w, w);
}`;

export const WALL_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vNormal, vLocalNormal, vFace;
in float vLoose, vHeat, vSeed;
uniform sampler2D uPicture;
uniform vec2 uCover, uFocus, uSize;
uniform float uGlitch, uTime, uCutout;
uniform vec3 uInk;
out vec4 outColor;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
void main() {
  // The glitch is a fault in the signal: it shifts what is shown on the cubes, never the
  // cubes themselves. Those belong to the cursor, so both can happen at once.
  float beat = floor(uTime * 9.0);
  float band = floor(vUv.y * uSize.y / (5.0 + 16.0 * hash(beat + 0.5)));
  float torn = step(0.86, hash(band * 7.3 + beat)) * uGlitch;
  float tear = (hash(band + beat * 3.1) - 0.5) * 26.0 / uSize.x * torn;

  // The same crop as object-fit: cover with object-position.
  vec2 uv = vec2(vUv.x + tear, 1.0 - vUv.y);
  uv = uFocus + (uv - uFocus) * uCover;
  float disturbed = clamp(max(vLoose, vHeat), 0.0, 1.0);
  vec2 split = vec2(0.03 * disturbed * (vSeed - 0.5) + 0.003 * uGlitch + 0.008 * torn, 0.0);
  vec3 color = vec3(texture(uPicture, uv + split).r, texture(uPicture, uv).g, texture(uPicture, uv - split).b);

  vec3 n = normalize(vNormal);
  float front = step(0.5, vLocalNormal.z);

  // Letters: a cube is solid while it is on its way, and only its part of the letter remains
  // once it has arrived.
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  float alpha = texture(uPicture, uv).a * inside.x * inside.y;
  if (uCutout > 0.5) {
    color = uInk;
    alpha = mix(texture(uPicture, uv).a * front, 1.0, smoothstep(0.02, 0.2, disturbed));
  }
  if (alpha < 0.004) discard;
  float light = 0.30 + 0.75 * max(dot(n, normalize(vec3(-0.35, 0.5, 0.8))), 0.0);
  color *= mix(1.0, light, disturbed) * mix(0.35, 1.0, front);

  vec3 f = abs(vFace) * 2.0;
  vec3 e = smoothstep(0.78, 0.98, f) * (1.0 - abs(vLocalNormal));
  float edge = max(e.x, max(e.y, e.z));
  vec3 ember = vec3(1.0, 0.45, 0.16), ice = vec3(0.45, 0.78, 1.0);
  color += ember * smoothstep(0.0, 0.25, vLoose) * (0.12 + 0.95 * edge);
  color += ice * vHeat * (0.10 + 0.95 * edge);
  outColor = vec4(color * alpha, alpha);
}`;
