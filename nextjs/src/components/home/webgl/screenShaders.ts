export const SCREEN_VS = `#version 300 es
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/** Smears the light away from its source. Run twice: long, then short to hide the steps. */
export const RAYS_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSource;
uniform vec2 uCenter;
uniform float uLength, uDecay;
out vec4 outColor;
const int STEPS = 36;
void main() {
  vec2 delta = (vUv - uCenter) * uLength / float(STEPS);
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec2 uv = vUv - delta * jitter;
  vec3 sum = vec3(0.0);
  float weight = 1.0, total = 0.0;
  for (int i = 0; i < STEPS; i++) {
    sum += texture(uSource, uv).rgb * weight;
    total += weight;
    weight *= uDecay;
    uv -= delta;
  }
  outColor = vec4(sum / total, 1.0);
}`;

export const BRIGHT_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uThreshold;
out vec4 outColor;
void main() {
  vec3 c = 0.25 * (texture(uSource, vUv + uTexel * vec2(-1, -1)).rgb + texture(uSource, vUv + uTexel * vec2(1, -1)).rgb
                 + texture(uSource, vUv + uTexel * vec2(-1, 1)).rgb + texture(uSource, vUv + uTexel * vec2(1, 1)).rgb);
  float peak = max(c.r, max(c.g, c.b));
  outColor = vec4(c * smoothstep(uThreshold, 1.0, peak), 1.0);
}`;

export const BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSource;
uniform vec2 uStep;
out vec4 outColor;
void main() {
  vec3 c = texture(uSource, vUv).rgb * 0.227;
  c += (texture(uSource, vUv + uStep * 1.385).rgb + texture(uSource, vUv - uStep * 1.385).rgb) * 0.316;
  c += (texture(uSource, vUv + uStep * 3.231).rgb + texture(uSource, vUv - uStep * 3.231).rgb) * 0.0705;
  outColor = vec4(c, 1.0);
}`;

export const COMPOSE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene, uRays, uGlow, uWideGlow;
uniform float uTime, uRayStrength, uAspect, uRadius;
uniform vec2 uCenter;
out vec4 outColor;
void main() {
  vec4 scene = texture(uScene, vUv);
  // The view through the opening stays clear, the light belongs to what surrounds it.
  float r = length((vUv - uCenter) * vec2(uAspect, 1.0)) / uRadius;
  float outside = smoothstep(0.75, 1.25, r);
  // More contrast between the shafts, and less haze right on top of the cubes.
  vec3 rays = texture(uRays, vUv).rgb;
  rays *= smoothstep(0.02, 0.42, max(rays.r, max(rays.g, rays.b))) * mix(0.22, 1.0, smoothstep(1.1, 2.0, r));
  vec3 light = rays * uRayStrength * mix(0.06, 1.0, outside)
             + texture(uGlow, vUv).rgb * mix(0.12, 0.5, outside)
             + texture(uWideGlow, vUv).rgb * mix(0.08, 0.35, outside);
  // Screen blending keeps the picture in the gate from burning out.
  vec3 color = scene.rgb + light * (1.0 - 0.75 * scene.rgb);
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
  outColor = vec4(color + (grain - 0.5) / 160.0, scene.a);
}`;
