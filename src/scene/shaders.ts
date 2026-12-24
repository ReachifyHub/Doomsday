import * as THREE from 'three';

/**
 * Shared dynamic uniforms updated once per frame so every material, sky,
 * ground plane, and ink hatch shifts color palette and lighting mood together.
 */
export interface ComicShaderGlobals {
  uTime: { value: number };
  uLightDir: { value: THREE.Vector3 };
  uRimLightDir: { value: THREE.Vector3 };
  uKeyColor: { value: THREE.Color };
  uFillColor: { value: THREE.Color };
  uRimColor: { value: THREE.Color };
  uHatchColor: { value: THREE.Color };
  uSkyTop: { value: THREE.Color };
  uSkyHorizon: { value: THREE.Color };
  uFogColor: { value: THREE.Color };
  uGroundColor: { value: THREE.Color };
  uGroundShadow: { value: THREE.Color };
  uAccent: { value: THREE.Color };
  uMonochrome: { value: number };
  uDrama: { value: number };
  uFogDensity: { value: number };
}

export function createComicShaderGlobals(): ComicShaderGlobals {
  return {
    uTime: { value: 0 },
    uLightDir: { value: new THREE.Vector3(0.58, 0.76, 0.48).normalize() },
    uRimLightDir: { value: new THREE.Vector3(-0.62, 0.45, -0.68).normalize() },
    uKeyColor: { value: new THREE.Color('#ffe8bc') },
    uFillColor: { value: new THREE.Color('#4d6884') },
    uRimColor: { value: new THREE.Color('#ff8066') },
    uHatchColor: { value: new THREE.Color('#141418') },
    uSkyTop: { value: new THREE.Color('#0d1526') },
    uSkyHorizon: { value: new THREE.Color('#23324a') },
    uFogColor: { value: new THREE.Color('#1a263b') },
    uGroundColor: { value: new THREE.Color('#1d2838') },
    uGroundShadow: { value: new THREE.Color('#0b1019') },
    uAccent: { value: new THREE.Color('#e85b4c') },
    uMonochrome: { value: 0.05 },
    uDrama: { value: 0.15 },
    uFogDensity: { value: 0.022 },
  };
}

export interface ComicToonOptions {
  color: string | number;
  emissive?: string | number;
  emissiveIntensity?: number;
  hatchScale?: number;
  hatchStrength?: number; // subtle shadow hatching (0 = clean face/skin)
  halftoneScale?: number;
  halftoneStrength?: number; // shadow halftone dots ONLY (never muddy midtones)
  rimStrength?: number;
  specularStrength?: number;
  roughness?: number; // 0.15 = gleaming steel, 0.85 = matte cloth/stone
  metallic?: number; // tints specular reflection with albedo
  subsurface?: number; // subtle warm skin bounce terminator
  tintInfluence?: number; // how strongly global mood key/fill tint this surface
  monoResist?: number; // 0 = desaturates on noir beats, 1 = selective color pop
  side?: THREE.Side;
  map?: THREE.Texture | null;
  normalMap?: THREE.Texture | null;
  normalScale?: number;
  mapRepeat?: [number, number];
  mapMix?: number; // how strongly diffuse texture drives surface detail (1.0 = full)
  doubleSided?: boolean;
}

const COMIC_NOISE_GLSL = /* glsl */ `
float comicHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float comicNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = comicHash(i);
  float b = comicHash(i + vec2(1.0, 0.0));
  float c = comicHash(i + vec2(0.0, 1.0));
  float d = comicHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float comicHalftone(vec2 fragCoord, float scale, float coverage) {
  float angle = 0.785398;
  mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec2 cell = fract(rot * fragCoord * scale) - 0.5;
  float dist = length(cell);
  float radius = clamp(coverage, 0.0, 1.0) * 0.44;
  return 1.0 - smoothstep(radius - 0.05, radius + 0.05, dist);
}

float comicHatch(vec2 fragCoord, float freq, float thickness) {
  float line1 = abs(fract((fragCoord.x + fragCoord.y) * freq) - 0.5);
  return 1.0 - smoothstep(thickness - 0.035, thickness + 0.035, line1);
}

float comicCrossHatch(vec2 fragCoord, float freq, float thickness) {
  float h1 = comicHatch(fragCoord, freq, thickness);
  float line2 = abs(fract((fragCoord.x - fragCoord.y) * freq) - 0.5);
  float h2 = 1.0 - smoothstep(thickness - 0.035, thickness + 0.035, line2);
  return max(h1, h2);
}

// Tangent-less cotangent-frame normal perturbation (works on any procedural geometry!)
vec3 perturbNormal(vec3 N, vec3 pos, vec2 uv, vec3 mapN, float strength) {
  vec3 dp1 = dFdx(pos);
  vec3 dp2 = dFdy(pos);
  vec2 duv1 = dFdx(uv);
  vec2 duv2 = dFdy(uv);
  vec3 dp2perp = cross(dp2, N);
  vec3 dp1perp = cross(N, dp1);
  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
  float invmax = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-6);
  vec3 nSample = mapN * 2.0 - 1.0;
  nSample.xy *= strength;
  return normalize(T * (nSample.x * invmax) + B * (nSample.y * invmax) + N * nSample.z);
}
`;

export function createComicToonMaterial(
  globals: ComicShaderGlobals,
  opts: ComicToonOptions,
): THREE.ShaderMaterial {
  const hasMap = Boolean(opts.map);
  const hasNormal = Boolean(opts.normalMap);
  const rep = opts.mapRepeat ?? [1, 1];
  return new THREE.ShaderMaterial({
    side: opts.doubleSided ? THREE.DoubleSide : (opts.side ?? THREE.FrontSide),
    uniforms: {
      uTime: globals.uTime,
      uLightDir: globals.uLightDir,
      uRimLightDir: globals.uRimLightDir,
      uKeyColor: globals.uKeyColor,
      uFillColor: globals.uFillColor,
      uRimColor: globals.uRimColor,
      uHatchColor: globals.uHatchColor,
      uFogColor: globals.uFogColor,
      uMonochrome: globals.uMonochrome,
      uFogDensity: globals.uFogDensity,
      uBaseColor: { value: new THREE.Color(opts.color) },
      uEmissive: { value: new THREE.Color(opts.emissive ?? 0x000000) },
      uEmissiveIntensity: { value: opts.emissiveIntensity ?? 0.0 },
      uHatchScale: { value: opts.hatchScale ?? 0.19 },
      uHatchStrength: { value: opts.hatchStrength ?? 0.15 },
      uHalftoneScale: { value: opts.halftoneScale ?? 0.19 },
      uHalftoneStrength: { value: opts.halftoneStrength ?? 0.22 },
      uRimStrength: { value: opts.rimStrength ?? 0.34 },
      uSpecularStrength: { value: opts.specularStrength ?? 0.35 },
      uRoughness: { value: opts.roughness ?? 0.55 },
      uMetallic: { value: opts.metallic ?? 0.0 },
      uSubsurface: { value: opts.subsurface ?? 0.0 },
      uTintInfluence: { value: opts.tintInfluence ?? 0.36 },
      uMonoResist: { value: opts.monoResist ?? 0.0 },
      uHasMap: { value: hasMap ? 1.0 : 0.0 },
      uMap: { value: opts.map ?? null },
      uHasNormal: { value: hasNormal ? 1.0 : 0.0 },
      uNormalMap: { value: opts.normalMap ?? null },
      uNormalScale: { value: opts.normalScale ?? 0.85 },
      uMapRepeat: { value: new THREE.Vector2(rep[0], rep[1]) },
      uMapMix: { value: opts.mapMix ?? 1.0 },
      uMapLift: {
        value:
          hasMap && hasNormal && new THREE.Color(opts.color).getHex() !== 0xffffff ? 1.0 : 0.0,
      },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vFogDepth;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 mvPos = viewMatrix * worldPos;
        vFogDepth = -mvPos.z;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uLightDir;
      uniform vec3 uRimLightDir;
      uniform vec3 uKeyColor;
      uniform vec3 uFillColor;
      uniform vec3 uRimColor;
      uniform vec3 uHatchColor;
      uniform vec3 uFogColor;
      uniform float uMonochrome;
      uniform float uFogDensity;
      uniform vec3 uBaseColor;
      uniform vec3 uEmissive;
      uniform float uEmissiveIntensity;
      uniform float uHatchScale;
      uniform float uHatchStrength;
      uniform float uHalftoneScale;
      uniform float uHalftoneStrength;
      uniform float uRimStrength;
      uniform float uSpecularStrength;
      uniform float uRoughness;
      uniform float uMetallic;
      uniform float uSubsurface;
      uniform float uTintInfluence;
      uniform float uMonoResist;
      uniform float uHasMap;
      uniform sampler2D uMap;
      uniform float uHasNormal;
      uniform sampler2D uNormalMap;
      uniform float uNormalScale;
      uniform vec2 uMapRepeat;
      uniform float uMapMix;
      uniform float uMapLift;

      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vFogDepth;

      ${COMIC_NOISE_GLSL}

      void main() {
        vec2 uv = vUv * uMapRepeat;
        vec3 baseN = normalize(vWorldNormal);
        vec3 N = baseN;
        if (uHasNormal > 0.5) {
          vec3 mapN = texture2D(uNormalMap, uv).rgb;
          N = perturbNormal(baseN, vWorldPos, uv, mapN, uNormalScale);
        }

        vec3 L = normalize(uLightDir);
        vec3 Lback = normalize(uRimLightDir);
        vec3 V = normalize(cameraPosition - vWorldPos);

        // Realistic albedo + balanced mid-gain lift for real photo PBR maps (leaves painted faces/logos exact)
        vec3 albedo = uBaseColor;
        if (uHasMap > 0.5) {
          vec3 texCol = texture2D(uMap, uv).rgb;
          if (uMapLift > 0.5) {
            vec3 texLifted = clamp(pow(max(texCol, vec3(0.002)), vec3(0.52)) * 1.24, 0.34, 1.3);
            albedo = mix(albedo, albedo * texLifted, uMapMix);
          } else {
            albedo = mix(albedo, albedo * texCol, uMapMix);
          }
        }

        // Smooth physical-hybrid lighting (blends realistic falloff + crisp Franco-Belgian cel readability!)
        float ndl = dot(N, L);
        float softDiff = smoothstep(-0.22, 0.72, ndl);
        float celDiff = smoothstep(-0.08, 0.06, ndl) * 0.55 + smoothstep(0.32, 0.46, ndl) * 0.45;
        float diff = mix(softDiff, celDiff, 0.34);

        // Hemisphere ambient bounce (sky fill above + subtle warm ground bounce below)
        float hemi = baseN.y * 0.5 + 0.5;
        vec3 skyFill = mix(uFillColor * 0.55, uFillColor * 1.15, hemi);
        vec3 bounce = uKeyColor * (1.0 - hemi) * 0.14;
        float backFill = max(dot(N, Lback), 0.0) * 0.28;

        // Warm key color mixed cleanly with realistic sky fill
        vec3 moodTint = mix(skyFill + 0.18, uKeyColor * 1.08, diff);
        vec3 lighting = mix(vec3(0.28 + 0.80 * diff), moodTint, uTintInfluence);

        // Subtle warm subsurface scattering along skin shadow terminator
        float sssBand = smoothstep(-0.35, 0.05, ndl) * (1.0 - smoothstep(0.05, 0.38, ndl));
        vec3 sss = vec3(0.95, 0.42, 0.24) * sssBand * uSubsurface * 0.28;

        vec3 litColor = albedo * (lighting + bounce + uRimColor * backFill * 0.35) + sss * albedo;

        // Micro-roughness specular highlight (sharp steel gleam vs matte cloth!)
        vec3 H = normalize(L + V);
        float ndh = max(dot(N, H), 0.0);
        float glossPow = mix(96.0, 7.0, clamp(uRoughness, 0.05, 1.0));
        float specRaw = pow(ndh, glossPow) * (1.0 - uRoughness * 0.55);
        vec3 specTint = mix(uKeyColor, albedo * 1.25 + uKeyColor * 0.35, uMetallic);
        litColor += specTint * specRaw * uSpecularStrength * (0.35 + 0.65 * diff);

        // Secondary soft sheen from rim light
        vec3 H2 = normalize(Lback + V);
        float spec2 = pow(max(dot(N, H2), 0.0), mix(42.0, 6.0, uRoughness)) * 0.25 * uSpecularStrength;
        litColor += uRimColor * spec2;

        // Clean delicate woodcut hatching ONLY inside deeper shadows (never muddies bright skin/suits!)
        float shadowMask = 1.0 - smoothstep(-0.18, 0.32, ndl);
        if (uHatchStrength > 0.01 && shadowMask > 0.02) {
          float hatch = comicHatch(gl_FragCoord.xy, uHatchScale, 0.11);
          litColor = mix(litColor, mix(litColor, uHatchColor, 0.45), hatch * shadowMask * uHatchStrength);
        }

        // Ultra-clean Ben-Day halftone strictly in deep cast terminator!
        float deepShadow = 1.0 - smoothstep(-0.32, 0.02, ndl);
        if (uHalftoneStrength > 0.01 && deepShadow > 0.02) {
          float dots = comicHalftone(gl_FragCoord.xy, uHalftoneScale, deepShadow * 0.72);
          litColor = mix(litColor, mix(litColor, uHatchColor, 0.58), dots * deepShadow * uHalftoneStrength);
        }

        // Clean atmospheric Fresnel rim + razor-thin dark comic silhouette contour
        float fresnel = 1.0 - max(dot(baseN, V), 0.0);
        float rimBand = smoothstep(0.58, 0.86, fresnel);
        float inkEdge = smoothstep(0.86, 0.94, fresnel);
        litColor += uRimColor * rimBand * uRimStrength * (0.35 + 0.65 * max(dot(baseN, Lback) * 0.5 + 0.5, 0.2));
        litColor = mix(litColor, uHatchColor * 0.32, inkEdge * 0.42);

        // Very subtle filmic paper micro-grain
        float grain = (comicHash(gl_FragCoord.xy + floor(uTime * 12.0)) - 0.5) * 0.022;
        litColor += grain;

        // Emissive glow accents
        litColor += uEmissive * uEmissiveIntensity;

        // Smooth noir monochrome desaturation with selective accent pop
        float luma = dot(litColor, vec3(0.299, 0.587, 0.114));
        vec3 noirCol = mix(vec3(luma), vec3(smoothstep(0.08, 0.92, luma)), 0.45);
        noirCol = mix(noirCol, uHatchColor, comicCrossHatch(gl_FragCoord.xy, uHatchScale * 1.15, 0.10) * (1.0 - smoothstep(0.16, 0.46, luma)) * 0.48);
        float monoAmount = uMonochrome * (1.0 - uMonoResist);
        litColor = mix(litColor, noirCol, monoAmount);

        // Atmospheric distance fog blended cleanly into sky horizon
        float fogFactor = 1.0 - exp(-pow(vFogDepth * uFogDensity, 1.75));
        litColor = mix(litColor, uFogColor, clamp(fogFactor, 0.0, 0.88));

        gl_FragColor = vec4(litColor, 1.0);
      }
    `,
  });
}

/**
 * Clean razor-crisp inverted-hull ink outline shader.
 */
export function createOutlineMaterial(thickness = 0.015, color = '#111114'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uThickness: { value: thickness },
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        float distScale = clamp(-mvPos.z * 0.11, 0.45, 1.85);
        vec3 extruded = position + normalize(normal) * (uThickness * distScale);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
  });
}

/**
 * Dynamic atmospheric sky dome with volumetric-style clouds, horizon glow,
 * subtle halftone depth, and radial comic drama speed-lines.
 */
export function createSkyDomeMaterial(globals: ComicShaderGlobals): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: globals.uTime,
      uSkyTop: globals.uSkyTop,
      uSkyHorizon: globals.uSkyHorizon,
      uAccent: globals.uAccent,
      uHatchColor: globals.uHatchColor,
      uDrama: globals.uDrama,
      uMonochrome: globals.uMonochrome,
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      varying vec4 vClipPos;
      void main() {
        vDir = normalize(position);
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vClipPos = clip;
        gl_Position = clip;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uAccent;
      uniform vec3 uHatchColor;
      uniform float uDrama;
      uniform float uMonochrome;
      varying vec3 vDir;
      varying vec4 vClipPos;

      ${COMIC_NOISE_GLSL}

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        float grad = smoothstep(0.36, 0.90, h);
        vec3 col = mix(uSkyHorizon, uSkyTop, grad);

        // Multi-octave atmospheric clouds hovering softly above horizon
        float c1 = comicNoise(vec2(d.x * 3.2 + uTime * 0.02, d.y * 7.5 + d.z * 2.2));
        float c2 = comicNoise(vec2(d.x * 7.0 - uTime * 0.015, d.y * 14.0 + d.z * 4.5));
        float clouds = smoothstep(0.42, 0.78, c1 * 0.68 + c2 * 0.32) * (1.0 - smoothstep(0.46, 0.82, h)) * smoothstep(0.28, 0.44, h);
        col = mix(col, mix(uSkyHorizon * 1.28, uAccent * 1.1, 0.16), clouds * 0.55);

        // Subtle atmospheric sun/glow scatter near horizon
        float horizonGlow = exp(-abs(d.y - 0.04) * 5.2);
        col += mix(uSkyHorizon, uAccent, 0.35) * horizonGlow * 0.24;

        // Ultra-delicate vintage halftone sky grain
        float skyDots = comicHalftone(gl_FragCoord.xy, 0.085, 0.22 * (h * 0.6 + 0.1));
        col = mix(col, uHatchColor, skyDots * 0.06);

        // Radial comic speed-lines during intense/shock beats
        vec2 ndc = vClipPos.xy / max(vClipPos.w, 0.0001);
        float r = length(ndc);
        float ang = atan(ndc.y, ndc.x);
        float rays = pow(abs(sin(ang * 28.0 + floor(uTime * 12.0) * 1.37)), 14.0);
        float rayMask = smoothstep(0.36, 1.15, r) * uDrama;
        col = mix(col, uHatchColor, rays * rayMask * 0.52);
        col += uAccent * (1.0 - smoothstep(0.0, 0.65, r)) * uDrama * 0.14;

        // Smooth monochrome shift
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col, vec3(luma), uMonochrome * 0.9);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Real CC0 PBR-textured Ground Shader (switches cleanly between real wood planks,
 * veined marble, volcanic dark rock, and cracked desert earth per act!) with
 * subtle comic fracture cracks and atmospheric distance fog.
 */
export function createGroundShaderMaterial(globals: ComicShaderGlobals): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: globals.uTime,
      uLightDir: globals.uLightDir,
      uKeyColor: globals.uKeyColor,
      uGroundColor: globals.uGroundColor,
      uGroundShadow: globals.uGroundShadow,
      uHatchColor: globals.uHatchColor,
      uFogColor: globals.uFogColor,
      uAccent: globals.uAccent,
      uMonochrome: globals.uMonochrome,
      uFogDensity: globals.uFogDensity,
      uCrackStrength: { value: 0.3 },
      uGridStyle: { value: 0.0 },
      uHasTex: { value: 0.0 },
      uTexScale: { value: 0.28 },
      uGroundMap: { value: null },
      uGroundNormal: { value: null },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying float vFogDepth;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 mvPos = viewMatrix * worldPos;
        vFogDepth = -mvPos.z;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uLightDir;
      uniform vec3 uKeyColor;
      uniform vec3 uGroundColor;
      uniform vec3 uGroundShadow;
      uniform vec3 uHatchColor;
      uniform vec3 uFogColor;
      uniform vec3 uAccent;
      uniform float uMonochrome;
      uniform float uFogDensity;
      uniform float uCrackStrength;
      uniform float uGridStyle;
      uniform float uHasTex;
      uniform float uTexScale;
      uniform sampler2D uGroundMap;
      uniform sampler2D uGroundNormal;
      varying vec3 vWorldPos;
      varying float vFogDepth;

      ${COMIC_NOISE_GLSL}

      void main() {
        vec2 p = vWorldPos.xz;
        vec2 uv = p * uTexScale;
        float dist = length(p);

        vec3 baseAlbedo = uGroundColor;
        vec3 N = vec3(0.0, 1.0, 0.0);

        if (uHasTex > 0.5) {
          vec3 rawDiff = texture2D(uGroundMap, uv).rgb;
          vec3 texDiff = clamp(pow(max(rawDiff, vec3(0.002)), vec3(0.72)) * 1.18, 0.0, 1.25);
          vec3 texNorm = texture2D(uGroundNormal, uv).rgb;
          N = perturbNormal(vec3(0.0, 1.0, 0.0), vWorldPos, uv, texNorm, 1.15);
          // Blend photographic PBR grain naturally with the act's mood ground tint
          baseAlbedo = mix(texDiff, texDiff * uGroundColor * 1.55, 0.45);
        } else {
          float n = comicNoise(p * 0.42);
          baseAlbedo = mix(uGroundShadow, uGroundColor, smoothstep(0.18, 0.78, n));
        }

        // Physical key-light shading across real surface bumps
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = max(dot(N, L), 0.0);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), mix(18.0, 48.0, uGridStyle)) * mix(0.08, 0.24, uGridStyle);

        vec3 col = baseAlbedo * (0.42 + 0.72 * ndl) * mix(vec3(1.0), uKeyColor * 1.05, 0.28) + uKeyColor * spec;

        // Subtle radial comic impact/fracture cracks near center on battle scenes
        float n = comicNoise(p * 0.42);
        float angle = atan(p.y, p.x);
        float crackWave = abs(sin(angle * 7.0 + n * 3.8));
        float crack = (1.0 - smoothstep(0.0, 0.048, crackWave)) * (1.0 - smoothstep(1.2, 6.8, dist)) * uCrackStrength;
        col = mix(col, uHatchColor, crack * 0.65);

        // Soft spotlight falloff grounding the hero characters
        float centerLift = (1.0 - smoothstep(0.0, 10.5, dist)) * 0.14;
        col += baseAlbedo * centerLift;

        // Monochrome shift
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col, vec3(luma), uMonochrome * 0.88);

        // Distance horizon fog fade
        float fogFactor = 1.0 - exp(-pow(vFogDepth * uFogDensity * 1.15, 1.7));
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Animated energy shader for TVA doorways, World Heart,
 * Odinforce lightning rings, and Doom's emerald chest blast.
 */
export function createEnergyShaderMaterial(
  globals: ComicShaderGlobals,
  colorA: string,
  colorB: string,
  opacity = 0.92,
  speed = 2.6,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: globals.uTime,
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uOpacity: { value: opacity },
      uSpeed: { value: speed },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uOpacity;
      uniform float uSpeed;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      ${COMIC_NOISE_GLSL}

      void main() {
        float n = comicNoise(vUv * 6.5 + vec2(uTime * uSpeed * 0.25, -uTime * uSpeed * 0.45));
        float n2 = comicNoise(vUv * 12.0 - vec2(uTime * uSpeed * 0.4, uTime * uSpeed * 0.2));
        float wave = n * 0.6 + n2 * 0.4;
        float band = smoothstep(0.28, 0.72, wave);

        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.2);
        vec3 col = mix(uColorA, uColorB, clamp(band + fresnel * 0.65, 0.0, 1.0));

        float alpha = uOpacity * clamp(0.38 + band * 0.62 + fresnel * 0.35, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Detailed Earth shader for multiverse globes (Earth-616, Earth-828, Earth-10005).
 */
export function createEarthShaderMaterial(
  globals: ComicShaderGlobals,
  oceanHex: string,
  landHex: string,
  accentHex: string,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: globals.uTime,
      uLightDir: globals.uLightDir,
      uOcean: { value: new THREE.Color(oceanHex) },
      uLand: { value: new THREE.Color(landHex) },
      uAccent: { value: new THREE.Color(accentHex) },
      uCrack: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vLocal;
      varying vec3 vWorldPos;
      void main() {
        vLocal = normalize(position);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uLightDir;
      uniform vec3 uOcean;
      uniform vec3 uLand;
      uniform vec3 uAccent;
      uniform float uCrack;
      varying vec3 vNormal;
      varying vec3 vLocal;
      varying vec3 vWorldPos;

      ${COMIC_NOISE_GLSL}

      void main() {
        vec2 sph = vec2(atan(vLocal.z, vLocal.x) / 3.14159, vLocal.y);
        float cont = comicNoise(sph * 4.5 + vec2(1.2, 0.4)) * 0.6 + comicNoise(sph * 9.5) * 0.3 + comicNoise(sph * 18.0) * 0.1;
        float isLand = smoothstep(0.49, 0.54, cont);
        float cloud = smoothstep(0.58, 0.78, comicNoise(sph * 6.5 + vec2(uTime * 0.08, 0.2)));
        vec3 base = mix(uOcean, uLand, isLand);
        base = mix(base, vec3(0.95, 0.96, 0.98), cloud * 0.45);

        vec3 N = normalize(vNormal);
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = smoothstep(-0.12, 0.65, dot(N, L));
        float oceanSpec = pow(max(dot(N, normalize(L + V)), 0.0), 28.0) * (1.0 - isLand) * 0.42 * ndl;
        vec3 col = base * (0.28 + 0.80 * ndl) + vec3(0.92, 0.96, 1.0) * oceanSpec;

        float rim = pow(1.0 - max(dot(N, V), 0.0), 2.8);
        col += uAccent * rim * 0.68;

        // Glowing collapse fissure lines when uCrack > 0
        float crackWave = comicNoise(sph * 11.0 + uTime * 0.4);
        float fissure = (1.0 - smoothstep(0.0, 0.065, abs(crackWave - 0.5))) * uCrack;
        col = mix(col, vec3(1.0, 0.48, 0.22), fissure);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Helper to attach a crisp inverted-hull black ink outline child to any mesh.
 */
export function addInkOutline(
  mesh: THREE.Mesh,
  outlineMat: THREE.ShaderMaterial,
): THREE.Mesh {
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.name = `${mesh.name || 'mesh'}_ink_outline`;
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return outline;
}
