import * as THREE from 'three';

const PETAL_SHADER_KEY = 'botanica-petal-shading-v2';

export function createPetalMaterial({ peony = false, dahlia = false, rose = false } = {}) {
  const finish = peony
    ? { roughness: 0.68, sheen: 0.34, sheenColor: '#f2c8ca', backscatter: 0.082, edgeColor: 'vec3(0.96, 0.68, 0.72)' }
      : dahlia
      ? { roughness: 0.92, sheen: 0.16, sheenColor: '#a96b7a', backscatter: 0.042, edgeColor: 'vec3(0.56, 0.2, 0.32)' }
      : rose
        ? { roughness: 0.82, sheen: 0.2, sheenColor: '#c85461', backscatter: 0.048, edgeColor: 'vec3(0.72, 0.2, 0.27)' }
        : { roughness: 0.68, sheen: 0.22, sheenColor: '#f2b2c0', backscatter: 0.055, edgeColor: 'vec3(0.96, 0.68, 0.72)' };
  const profile = peony ? 'peony' : dahlia ? 'dahlia' : rose ? 'rose' : 'standard';
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: finish.roughness,
    metalness: 0,
    sheen: finish.sheen,
    sheenColor: new THREE.Color(finish.sheenColor),
    sheenRoughness: dahlia || rose ? 0.9 : 0.82,
  });

  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float petalThickness;\nvarying vec2 vPetalUv;\nvarying float vPetalThickness;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPetalUv = uv;\nvPetalThickness = petalThickness;');

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec2 vPetalUv;
varying float vPetalThickness;
float petalGrain(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float petalBranch(vec2 uv) {
  float u = uv.y;
  float x = abs(uv.x - 0.5);
  float midrib = 1.0 - smoothstep(0.003, 0.011, x);
  float branchPhase = fract(u * 7.0 + 0.035);
  float reach = 0.018 + 0.205 * smoothstep(0.015, 0.72, branchPhase);
  float curve = 0.025 * sin(branchPhase * 3.14159);
  float branch = 1.0 - smoothstep(0.004, 0.012, abs(x - reach - curve));
  branch *= smoothstep(0.08, 0.2, branchPhase) * (1.0 - smoothstep(0.72, 0.98, branchPhase));
  return max(midrib, branch * (1.0 - smoothstep(0.34, 0.47, x)));
}
float petalPigment(vec2 uv) {
  float broad = sin(uv.y * 4.1 + sin(uv.x * 5.2) * 1.4);
  float blush = sin(uv.y * 2.2 + uv.x * 3.0);
  return broad * 0.5 + blush * 0.5;
}
float petalEdge(vec2 uv) {
  return smoothstep(0.74, 0.99, abs(uv.x * 2.0 - 1.0));
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float edgeLight = petalEdge(vPetalUv);
float vein = petalBranch(vPetalUv);
float grain = petalGrain(floor(vPetalUv * vec2(420.0, 680.0)));
float microfold = sin(vPetalUv.y * 78.0 + sin(vPetalUv.x * 15.0) * 1.2);
float pigment = petalPigment(vPetalUv);
 diffuseColor.rgb *= 0.985 + pigment * 0.024 + vein * ${dahlia || rose ? '0.012' : '0.035'} + microfold * 0.003 + (grain - 0.5) * 0.006;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${finish.edgeColor}, edgeLight * ${dahlia || rose ? '0.035' : '0.055'});`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
 roughnessFactor = clamp(roughnessFactor + pigment * 0.026 + (grain - 0.5) * 0.025 + edgeLight * 0.04, 0.68, ${dahlia ? '0.98' : rose ? '0.94' : '0.9'});`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 float tissueTransmission = exp(-vPetalThickness * 18.0);
float petalBackscatter = pow(max(dot(-normal, directionalLights[0].direction), 0.0), 1.25);
vec3 transmissionLight = directionalLights[0].color * petalBackscatter;
#if NUM_DIR_LIGHTS > 1
float roseBackscatter = pow(max(dot(-normal, directionalLights[1].direction), 0.0), 1.25);
transmissionLight += directionalLights[1].color * roseBackscatter;
#endif
#if NUM_DIR_LIGHTS > 2
float fillBackscatter = pow(max(dot(-normal, directionalLights[2].direction), 0.0), 1.25);
transmissionLight += directionalLights[2].color * fillBackscatter;
#endif
float petalRim = pow(1.0 - max(dot(normal, normalize(vViewPosition)), 0.0), 3.2);
 totalEmissiveRadiance += diffuseColor.rgb * transmissionLight * tissueTransmission * ${finish.backscatter};
 totalEmissiveRadiance += diffuseColor.rgb * directionalLights[0].color * petalRim * 0.008;
 totalEmissiveRadiance += diffuseColor.rgb * vec3(0.24, 0.055, 0.075) * edgeLight * 0.035;`);
  };
  material.customProgramCacheKey = () => `${PETAL_SHADER_KEY}-${profile}`;
  return material;
}
