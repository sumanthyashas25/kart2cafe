import * as THREE from 'three';
import { ProceduralTrackTextures } from './kartTextures';

export interface CustomShaderUniforms {
  uTime: { value: number };
  uWetness: { value: number };
}

/**
 * Custom GLSL PBR Asphalt Shader (MeshPhysicalMaterial.onBeforeCompile):
 *  - Multi-octave world-space stone aggregate grain (eliminates repeating UV tiles)
 *  - Rubbered-in racing grooves & braking-zone skid darkening
 *  - Damp tarmac specular variation + crisp tar crack veins
 *  - Sunlit micro-aggregate normal perturbation
 */
export function createRoadPbrMaterial(
  textures: ProceduralTrackTextures,
  sharedUniforms: CustomShaderUniforms,
  isSoftwareGl: boolean
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    map: textures.asphaltMap,
    normalMap: textures.asphaltNormalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: textures.asphaltRoughnessMap,
    roughness: 0.90,
    metalness: 0.05,
    clearcoat: isSoftwareGl ? 0.14 : 0.28,
    clearcoatRoughness: 0.34,
    ior: 1.52,
    reflectivity: 0.65,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });

  mat.customProgramCacheKey = () => 'k2c-aaa-pbr-road-v2';

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRoadTime = sharedUniforms.uTime;
    shader.uniforms.uRoadWetness = sharedUniforms.uWetness;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vRoadWorldPos;
        varying vec2 vRoadRawUv;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vRoadRawUv = uv;
        vRoadWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uRoadTime;
        uniform float uRoadWetness;
        varying vec3 vRoadWorldPos;
        varying vec2 vRoadRawUv;

        float roadHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float roadNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(roadHash(i + vec2(0.0, 0.0)), roadHash(i + vec2(1.0, 0.0)), u.x),
            mix(roadHash(i + vec2(0.0, 1.0)), roadHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float roadFbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * roadNoise(p);
            p *= 2.07;
            a *= 0.5;
          }
          return v;
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float microGrain = roadNoise(vRoadWorldPos.xz * 26.0) * 0.14 + roadNoise(vRoadWorldPos.xz * 6.5) * 0.10;
        float macroWear = roadFbm(vRoadWorldPos.xz * 0.075);
        float grooveL = exp(-pow((vRoadRawUv.x - 0.35) * 5.4, 2.0));
        float grooveR = exp(-pow((vRoadRawUv.x - 0.65) * 5.4, 2.0));
        float centerGroove = exp(-pow((vRoadRawUv.x - 0.50) * 3.2, 2.0));
        float rubberMask = clamp(grooveL * 0.68 + grooveR * 0.68 + centerGroove * 0.32, 0.0, 1.0);

        float crackNoise = abs(roadFbm(vRoadWorldPos.xz * 0.34) - 0.5);
        float tarCrack = 1.0 - smoothstep(0.0, 0.015, crackNoise);

        diffuseColor.rgb *= (0.87 + microGrain + macroWear * 0.13);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.70, rubberMask * 0.52);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04, 0.04, 0.05), tarCrack * 0.48);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float rGrooveL = exp(-pow((vRoadRawUv.x - 0.35) * 5.4, 2.0));
        float rGrooveR = exp(-pow((vRoadRawUv.x - 0.65) * 5.4, 2.0));
        float rRubber = clamp(rGrooveL * 0.72 + rGrooveR * 0.72, 0.0, 1.0);
        float dampPatch = smoothstep(0.58, 0.78, roadFbm(vRoadWorldPos.xz * 0.068 + vec2(4.2, -1.9)));
        float specularTarmac = clamp(rRubber * 0.45 + dampPatch * (0.35 + uRoadWetness * 0.35), 0.0, 0.85);
        roughnessFactor = mix(roughnessFactor, 0.26, specularTarmac);`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        float gn0 = roadNoise(vRoadWorldPos.xz * 28.0);
        float gnx = roadNoise(vRoadWorldPos.xz * 28.0 + vec2(0.18, 0.0));
        float gnz = roadNoise(vRoadWorldPos.xz * 28.0 + vec2(0.0, 0.18));
        vec3 microBump = normalize(vec3((gn0 - gnx) * 0.42, 1.0, (gn0 - gnz) * 0.42));
        normal = normalize(normal + vec3(microBump.x, 0.0, microBump.z) * 0.16);`
      );
  };

  return mat;
}

/**
 * Custom GLSL Bengaluru Outdoor Terrain Shader:
 *  - World-space meadow grass + dry warm savannah patches + Bengaluru red laterite soil
 *  - Slope-based granite outcrop blending
 *  - Eliminates UV tiling across the entire valley
 */
export function createTerrainPbrMaterial(textures: ProceduralTrackTextures): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: textures.grassMap,
    normalMap: textures.grassNormalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    vertexColors: true,
    roughness: 0.93,
    metalness: 0.01
  });

  mat.customProgramCacheKey = () => 'k2c-aaa-pbr-terrain-bengaluru-v2';

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vTerrWorldPos;
        varying vec3 vTerrWorldNormal;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vTerrWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vTerrWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vTerrWorldPos;
        varying vec3 vTerrWorldNormal;

        float terrHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float terrNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(terrHash(i + vec2(0.0, 0.0)), terrHash(i + vec2(1.0, 0.0)), u.x),
            mix(terrHash(i + vec2(0.0, 1.0)), terrHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float terrFbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * terrNoise(p);
            p *= 2.03;
            a *= 0.5;
          }
          return v;
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float macroPatch = terrFbm(vTerrWorldPos.xz * 0.026);
        float soilPatch = terrFbm(vTerrWorldPos.xz * 0.068 + vec2(7.3, -4.1));
        float fineBlades = terrNoise(vTerrWorldPos.xz * 7.2);
        float slopeFactor = smoothstep(0.84, 0.96, vTerrWorldNormal.y);

        vec3 warmSavannah = vec3(0.28, 0.30, 0.14);
        vec3 redLaterite = vec3(0.32, 0.21, 0.14);
        vec3 shadedCanopy = vec3(0.11, 0.17, 0.09);
        vec3 graniteRock = vec3(0.26, 0.25, 0.22);

        diffuseColor.rgb *= (0.82 + fineBlades * 0.26);
        diffuseColor.rgb = mix(diffuseColor.rgb, warmSavannah, smoothstep(0.54, 0.84, macroPatch) * 0.36);
        diffuseColor.rgb = mix(diffuseColor.rgb, redLaterite, smoothstep(0.64, 0.86, soilPatch) * 0.42);
        diffuseColor.rgb = mix(diffuseColor.rgb, shadedCanopy, (1.0 - smoothstep(0.24, 0.50, soilPatch)) * 0.26);
        diffuseColor.rgb = mix(graniteRock, diffuseColor.rgb, slopeFactor);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float bladeSheen = terrNoise(vTerrWorldPos.xz * 4.2);
        roughnessFactor = mix(0.84, 0.97, bladeSheen);`
      );
  };

  return mat;
}

/**
 * Custom GLSL Polished Pit Concrete Floor Shader for Garage Menu & Showroom
 */
export function createGarageFloorMaterial(textures: ProceduralTrackTextures): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    map: textures.pitConcreteMap,
    normalMap: textures.pitConcreteNormalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.44,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.28,
    ior: 1.48
  });

  mat.customProgramCacheKey = () => 'k2c-garage-concrete-v1';

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGarWorldPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGarWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vGarWorldPos;
        float garHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float garNoise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); vec2 u = f*f*(3.0-2.0*f);
          return mix(mix(garHash(i), garHash(i+vec2(1,0)), u.x), mix(garHash(i+vec2(0,1)), garHash(i+vec2(1,1)), u.x), u.y);
        }`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float polishPatch = garNoise(vGarWorldPos.xz * 0.45);
        float bayGlow = exp(-dot(vGarWorldPos.xz, vGarWorldPos.xz) * 0.025);
        roughnessFactor = mix(0.24, 0.58, polishPatch * 0.8 + (1.0 - bayGlow) * 0.2);`
      );
  };

  return mat;
}

/**
 * GPU vertex wind-sway for InstancedMesh grass & foliage materials.
 */
export function applyFoliageWindShader(
  mat: THREE.MeshStandardMaterial,
  sharedUniforms: CustomShaderUniforms,
  swayAmplitude: number,
  heightStart: number,
  cacheTag: string
): void {
  mat.customProgramCacheKey = () => `k2c-wind-${cacheTag}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = sharedUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float swayWeight = max(0.0, (position.y - ${heightStart.toFixed(2)}));
        #ifdef USE_INSTANCING
          vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 instPos = vec3(0.0);
        #endif
        float phase = instPos.x * 0.37 + instPos.z * 0.29 + uWindTime * 1.7;
        transformed.x += sin(phase) * ${swayAmplitude.toFixed(3)} * swayWeight;
        transformed.z += cos(phase * 0.83) * ${(swayAmplitude * 0.72).toFixed(3)} * swayWeight;`
      );
  };
}
