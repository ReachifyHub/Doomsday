import * as THREE from 'three';
import {
  SceneId,
  clamp01,
  evaluateCameraState,
  getActiveShot,
  getBlendedPalette,
  lerp,
} from './timeline';
import {
  ComicShaderGlobals,
  addInkOutline,
  createComicShaderGlobals,
  createComicToonMaterial,
  createGroundShaderMaterial,
  createSkyDomeMaterial,
} from './shaders';
import {
  BattleworldRig,
  DoomRig,
  EscapePodRig,
  MjolnirSceneRig,
  MultiverseRig,
  ThorRig,
  TvaLabRig,
  YggdrasilRig,
  buildBattleworldScene,
  buildDoomFigure,
  buildEscapePod,
  buildMjolnirSacrificeScene,
  buildMultiverseScene,
  buildSharedOutlineMat,
  buildThorFigure,
  buildTvaLabScene,
  buildYggdrasilScene,
  setActivePbrLibrary,
} from './models';
import { createRadialShadowTexture } from './textures';
import { PbrLibrary, loadPbrLibrary } from './pbrTextures';

// Module-scoped scratch helpers for zero per-frame allocations
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();

export interface DoomsdayStage {
  globals: ComicShaderGlobals;
  outlineMat: THREE.ShaderMaterial;
  shadowTex: THREE.CanvasTexture;
  pbr: PbrLibrary;
  keyLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  skyDome: THREE.Mesh;
  groundMesh: THREE.Mesh;
  groundMat: THREE.ShaderMaterial;
  stars: THREE.Points;
  embers: THREE.Points;
  voidPodStage: THREE.Group;
  voidPodRig: EscapePodRig;
  tvaRig: TvaLabRig;
  yggRig: YggdrasilRig;
  multiRig: MultiverseRig;
  latveriaStage: THREE.Group;
  latThor: ThorRig;
  latDoom: DoomRig;
  mjolnirRig: MjolnirSceneRig;
  bwRig: BattleworldRig;
  crashStage: THREE.Group;
  crashPodRig: EscapePodRig;
  crashDustRing: THREE.Mesh;
  sceneGroups: Record<SceneId, THREE.Group>;
  dispose: () => void;
}

export interface CreateStageOptions {
  maxAnisotropy: number;
  isSoftwareGl: boolean;
  onTexturesReady?: () => void;
  resolveAssetUrl?: (relPath: string) => string;
}

function createStarfield(): THREE.Points {
  const count = 360;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 18 + ((i * 37) % 30);
    const theta = (i * 2.39996) % (Math.PI * 2);
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: '#f2ead9',
    size: 0.24,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
  });
  return new THREE.Points(geo, mat);
}

function createEmbers(): THREE.Points {
  const count = 90;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 16;
    positions[i * 3 + 1] = (((i * 41) % 100) / 100) * 6.5;
    positions[i * 3 + 2] = (((i * 59) % 100) / 100 - 0.5) * 12;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: '#ffbe66',
    size: 0.14,
    transparent: true,
    opacity: 0.72,
    sizeAttenuation: true,
  });
  return new THREE.Points(geo, mat);
}

/**
 * Pure deterministic stage builder shared by both the live interactive preview
 * (DoomsdayEngine) and Remotion (<ThreeCanvas>). Contains zero timers, zero RAF,
 * and zero Math.random().
 */
export function createDoomsdayStage(
  scene: THREE.Scene,
  options: CreateStageOptions,
): DoomsdayStage {
  const { maxAnisotropy, isSoftwareGl, onTexturesReady, resolveAssetUrl } = options;

  scene.background = new THREE.Color('#131b2b');
  scene.fog = new THREE.FogExp2('#1a263b', 0.025);

  const globals = createComicShaderGlobals();
  const outlineMat = buildSharedOutlineMat();
  const shadowTex = createRadialShadowTexture();
  const pbr = loadPbrLibrary(maxAnisotropy, onTexturesReady, resolveAssetUrl);
  setActivePbrLibrary(pbr);

  const hemiLight = new THREE.HemisphereLight('#c6dcf5', '#2a2832', 0.92);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffe8be', 2.4);
  keyLight.position.set(7.5, 11.0, 6.5);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 38;
    const d = 13;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#ff8f70', 1.15);
  rimLight.position.set(-7.5, 5.5, -8.2);
  scene.add(rimLight);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(72, 28, 20),
    createSkyDomeMaterial(globals),
  );
  scene.add(skyDome);

  const groundMat = createGroundShaderMaterial(globals);
  const groundMesh = new THREE.Mesh(new THREE.CircleGeometry(46, 48), groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  const stars = createStarfield();
  scene.add(stars);
  const embers = createEmbers();
  scene.add(embers);

  // Act 1: Void Escape Pod
  const voidPodStage = new THREE.Group();
  const voidPodRig = buildEscapePod(globals, outlineMat, maxAnisotropy, false);
  voidPodStage.add(voidPodRig.root);
  const rockMat = createComicToonMaterial(globals, {
    color: '#8f9fb2',
    map: pbr.rock.diff,
    normalMap: pbr.rock.normal,
    normalScale: 1.2,
    mapRepeat: [1.5, 1.5],
    mapMix: 0.85,
    roughness: 0.88,
    hatchScale: 0.18,
    hatchStrength: 0.18,
    halftoneStrength: 0.16,
  });
  for (let i = 0; i < 8; i++) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (i % 3) * 0.14, 0), rockMat);
    const a = (i / 8) * Math.PI * 2;
    rock.position.set(
      Math.cos(a) * (4.2 + (i % 2) * 1.4),
      ((i % 3) - 1) * 1.8,
      Math.sin(a) * 3.8 - 2.2,
    );
    rock.rotation.set(i * 0.7, i * 1.2, 0);
    addInkOutline(rock, outlineMat);
    voidPodStage.add(rock);
  }
  scene.add(voidPodStage);

  const tvaRig = buildTvaLabScene(globals, outlineMat, shadowTex, maxAnisotropy);
  scene.add(tvaRig.root);

  const yggRig = buildYggdrasilScene(globals, outlineMat, shadowTex, maxAnisotropy);
  scene.add(yggRig.root);

  const multiRig = buildMultiverseScene(globals, outlineMat, maxAnisotropy);
  scene.add(multiRig.root);

  // Act 5: Latveria duel
  const latveriaStage = new THREE.Group();
  const latThor = buildThorFigure(globals, outlineMat, shadowTex, maxAnisotropy);
  latThor.root.position.set(-1.1, 0, 0.1);
  latThor.root.rotation.y = 1.25;
  const latDoom = buildDoomFigure(globals, outlineMat, shadowTex, false, maxAnisotropy);
  latDoom.root.position.set(0.95, 0, 0);
  latDoom.root.rotation.y = -0.35;
  latveriaStage.add(latThor.root, latDoom.root);
  const spireMat = createComicToonMaterial(globals, {
    color: '#7c8d9f',
    map: pbr.rock.diff,
    normalMap: pbr.rock.normal,
    normalScale: 1.35,
    mapRepeat: [2, 3],
    mapMix: 0.88,
    roughness: 0.9,
    hatchScale: 0.14,
    hatchStrength: 0.2,
    halftoneStrength: 0.18,
  });
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const h = 4.2 + (Math.abs(i) % 3) * 1.8;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.95, h, 6), spireMat);
    spire.position.set(i * 2.8, h * 0.5 - 0.1, -5.2 - (Math.abs(i) % 2) * 1.5);
    addInkOutline(spire, outlineMat);
    latveriaStage.add(spire);
  }
  scene.add(latveriaStage);

  const mjolnirRig = buildMjolnirSacrificeScene(globals, outlineMat, shadowTex, maxAnisotropy);
  scene.add(mjolnirRig.root);

  const bwRig = buildBattleworldScene(globals, outlineMat, shadowTex, maxAnisotropy);
  scene.add(bwRig.root);

  // Act 8: Pod Crash on Battleworld
  const crashStage = new THREE.Group();
  const crashPodRig = buildEscapePod(globals, outlineMat, maxAnisotropy, true);
  crashStage.add(crashPodRig.root);
  const dustMat = new THREE.MeshBasicMaterial({
    color: '#e5ba82',
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const crashDustRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 2.8, 32), dustMat);
  crashDustRing.rotation.x = -Math.PI / 2;
  crashDustRing.position.y = 0.08;
  crashStage.add(crashDustRing);
  const colMat = createComicToonMaterial(globals, {
    color: '#efe2c7',
    map: pbr.marble.diff,
    normalMap: pbr.marble.normal,
    normalScale: 1.0,
    mapRepeat: [1.2, 3],
    mapMix: 0.82,
    roughness: 0.48,
    specularStrength: 0.4,
    hatchScale: 0.14,
    hatchStrength: 0.14,
    halftoneStrength: 0.12,
  });
  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.4, 0.75), colMat);
    col.position.set(i * 2.6, 2.7, -8.5);
    addInkOutline(col, outlineMat);
    crashStage.add(col);
  }
  scene.add(crashStage);

  const sceneGroups: Record<SceneId, THREE.Group> = {
    void_pod: voidPodStage,
    tva_lab: tvaRig.root,
    yggdrasil: yggRig.root,
    multiverse: multiRig.root,
    latveria_duel: latveriaStage,
    mjolnir_sacrifice: mjolnirRig.root,
    battleworld: bwRig.root,
    pod_crash: crashStage,
  };

  const dispose = () => {
    scene.remove(
      hemiLight,
      keyLight,
      rimLight,
      skyDome,
      groundMesh,
      stars,
      embers,
      voidPodStage,
      tvaRig.root,
      yggRig.root,
      multiRig.root,
      latveriaStage,
      mjolnirRig.root,
      bwRig.root,
      crashStage,
    );
    pbr.dispose();
    shadowTex.dispose();
    outlineMat.dispose();
    groundMat.dispose();
  };

  return {
    globals,
    outlineMat,
    shadowTex,
    pbr,
    keyLight,
    rimLight,
    hemiLight,
    skyDome,
    groundMesh,
    groundMat,
    stars,
    embers,
    voidPodStage,
    voidPodRig,
    tvaRig,
    yggRig,
    multiRig,
    latveriaStage,
    latThor,
    latDoom,
    mjolnirRig,
    bwRig,
    crashStage,
    crashPodRig,
    crashDustRing,
    sceneGroups,
    dispose,
  };
}

/**
 * Evaluates every single light, shader uniform, stage rig, particle layer,
 * and camera transform deterministically from timestamp `t` (seconds).
 */
export function applyStageAtTime(
  stage: DoomsdayStage,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  t: number,
  options: {
    updateCamera?: boolean;
    exposureTarget?: { toneMappingExposure: number };
    controlsTarget?: THREE.Vector3;
  } = {},
): void {
  const { shot, progress } = getActiveShot(t);
  const palette = getBlendedPalette(t);

  stage.globals.uTime.value = t;
  stage.globals.uSkyTop.value.set(palette.skyTop);
  stage.globals.uSkyHorizon.value.set(palette.skyHorizon);
  stage.globals.uFogColor.value.set(palette.fogColor);
  stage.globals.uKeyColor.value.set(palette.keyColor);
  stage.globals.uFillColor.value.set(palette.fillColor);
  stage.globals.uRimColor.value.set(palette.rimColor);
  stage.globals.uGroundColor.value.set(palette.groundColor);
  stage.globals.uGroundShadow.value.set(palette.groundShadow);
  stage.globals.uHatchColor.value.set(palette.hatchColor);
  stage.globals.uAccent.value.set(palette.accent);
  stage.globals.uMonochrome.value = palette.monochrome;
  stage.globals.uDrama.value = palette.drama;

  if (options.exposureTarget) {
    options.exposureTarget.toneMappingExposure = palette.exposure;
  }
  stage.keyLight.color.set(palette.keyColor);
  stage.keyLight.intensity = palette.keyIntensity;
  stage.rimLight.color.set(palette.rimColor);
  stage.hemiLight.color.set(palette.skyHorizon);
  stage.hemiLight.groundColor.set(palette.groundShadow);
  stage.globals.uLightDir.value.copy(stage.keyLight.position).normalize();
  stage.globals.uRimLightDir.value.copy(stage.rimLight.position).normalize();

  _color.set(palette.fogColor);
  if (scene.background instanceof THREE.Color) {
    scene.background.copy(_color);
  } else {
    scene.background = _color.clone();
  }
  const portraitPullback =
    camera.aspect < 1.0 ? Math.min(2.05, 1.0 + (1.0 - camera.aspect) * 2.05) : 1.0;

  if (scene.fog instanceof THREE.FogExp2) {
    const baseDensity =
      shot.scene === 'void_pod' || shot.scene === 'multiverse' ? 0.015 : 0.026;
    scene.fog.color.copy(_color);
    scene.fog.density = baseDensity / Math.sqrt(portraitPullback);
    stage.globals.uFogDensity.value = scene.fog.density;
  }

  (Object.keys(stage.sceneGroups) as SceneId[]).forEach((id) => {
    stage.sceneGroups[id].visible = id === shot.scene;
  });

  const isSpace =
    shot.scene === 'void_pod' || shot.scene === 'multiverse' || shot.scene === 'yggdrasil';
  stage.groundMesh.visible = shot.scene !== 'void_pod' && shot.scene !== 'multiverse';
  stage.stars.visible = isSpace;
  stage.embers.visible = !isSpace;
  if (stage.embers.visible) {
    stage.embers.rotation.y = t * 0.08;
    (stage.embers.material as THREE.PointsMaterial).color.set(palette.accent);
  }

  stage.groundMat.uniforms.uGridStyle.value =
    shot.scene === 'tva_lab' || shot.scene === 'battleworld' ? 1.0 : 0.0;
  stage.groundMat.uniforms.uCrackStrength.value =
    shot.scene === 'mjolnir_sacrifice' ||
    shot.scene === 'pod_crash' ||
    shot.scene === 'latveria_duel'
      ? 0.72
      : 0.16;
  if (stage.groundMesh.visible) {
    stage.groundMat.uniforms.uHasTex.value = 1.0;
    if (shot.scene === 'tva_lab') {
      stage.groundMat.uniforms.uGroundMap.value = stage.pbr.wood.diff;
      stage.groundMat.uniforms.uGroundNormal.value = stage.pbr.wood.normal;
      stage.groundMat.uniforms.uTexScale.value = 0.26;
    } else if (shot.scene === 'battleworld') {
      stage.groundMat.uniforms.uGroundMap.value = stage.pbr.marble.diff;
      stage.groundMat.uniforms.uGroundNormal.value = stage.pbr.marble.normal;
      stage.groundMat.uniforms.uTexScale.value = 0.18;
    } else if (shot.scene === 'pod_crash') {
      stage.groundMat.uniforms.uGroundMap.value = stage.pbr.sand.diff;
      stage.groundMat.uniforms.uGroundNormal.value = stage.pbr.sand.normal;
      stage.groundMat.uniforms.uTexScale.value = 0.22;
    } else {
      stage.groundMat.uniforms.uGroundMap.value = stage.pbr.rock.diff;
      stage.groundMat.uniforms.uGroundNormal.value = stage.pbr.rock.normal;
      stage.groundMat.uniforms.uTexScale.value = 0.22;
    }
  }

  // Update camera first so beacon billboard lookAt always matches current frame camera
  if (options.updateCamera !== false) {
    const cam = evaluateCameraState(t);
    const shakePower = cam.shakeTrauma * cam.shakeTrauma;
    const sx = (Math.sin(t * 61.3) * 0.55 + Math.cos(t * 43.1) * 0.45) * shakePower * 0.35;
    const sy = (Math.cos(t * 53.7) * 0.55 + Math.sin(t * 37.9) * 0.45) * shakePower * 0.3;

    // Pull camera smoothly along look ray in 9:16 portrait so full hero casts stay inside frame
    const rawDx = cam.position.x - cam.target.x;
    const rawDy = cam.position.y - cam.target.y;
    const rawDz = cam.position.z - cam.target.z;
    const px = cam.target.x + rawDx * portraitPullback + sx;
    const py = Math.max(stage.groundMesh.visible ? 0.45 : -20, cam.target.y + rawDy * portraitPullback + sy);
    const pz = cam.target.z + rawDz * portraitPullback;

    const targetFov =
      camera.aspect < 1.0
        ? Math.min(56, cam.fov + (1.0 - camera.aspect) * 26)
        : cam.fov;

    camera.position.set(px, py, pz);
    camera.lookAt(cam.target.x, cam.target.y, cam.target.z);
    camera.rotateZ(THREE.MathUtils.degToRad(cam.rollDeg) + shakePower * 0.08 * Math.sin(t * 47));
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
    if (options.controlsTarget) {
      options.controlsTarget.set(cam.target.x, cam.target.y, cam.target.z);
    }
  }

  switch (shot.scene) {
    case 'void_pod': {
      const pod = stage.voidPodRig.root;
      pod.position.set(Math.sin(t * 0.55) * 0.22, Math.cos(t * 0.42) * 0.16, 0);
      pod.rotation.set(
        0.22 + Math.sin(t * 0.35) * 0.09,
        -0.35 + t * 0.08,
        -0.28 + Math.cos(t * 0.3) * 0.06,
      );
      const pulse = Math.sin(t * 5.2) * 0.5 + 0.5;
      const haloScale = 1 + pulse * (shot.stageBeat === 'beacon_zoom' ? 3.8 : 2.5);
      stage.voidPodRig.beaconHalo.scale.setScalar(haloScale);
      stage.voidPodRig.beaconHalo.lookAt(camera.position);
      stage.stars.rotation.y = t * 0.015;
      break;
    }
    case 'tva_lab': {
      const beat = shot.stageBeat;
      stage.tvaRig.arcRing.rotation.z = t * (beat === 'experiment_overload' ? 6.0 : 1.1);
      const isBlast = beat === 'blast_aftermath';
      const isOverload = beat === 'experiment_overload' && progress > 0.3;

      stage.tvaRig.blastCore.visible = isOverload || (isBlast && progress < 0.25);
      if (stage.tvaRig.blastCore.visible) {
        const s = isOverload ? 0.6 + progress * 3.8 : 2.6 - progress * 8.0;
        stage.tvaRig.blastCore.scale.setScalar(Math.max(0.2, s));
      }

      stage.tvaRig.doomRig.setScarred(isBlast);
      stage.tvaRig.familySilhouettes.visible = !isBlast || progress < 0.12;
      stage.tvaRig.doomRig.root.rotation.y = isBlast ? -0.15 : -0.45 + Math.sin(t * 0.8) * 0.08;
      stage.tvaRig.steveGroup.position.x = -2.05 + (beat === 'tva_breach' ? progress * 0.45 : 0);
      stage.tvaRig.peggyGroup.position.x = -1.32 + (beat === 'tva_breach' ? progress * 0.45 : 0);
      break;
    }
    case 'yggdrasil': {
      const beat = shot.stageBeat;
      stage.yggRig.heartGroup.rotation.y = t * 1.4;
      stage.yggRig.heartGroup.rotation.x = Math.sin(t * 1.8) * 0.25;
      stage.yggRig.leaves.rotation.y = Math.sin(t * 0.35) * 0.05;

      if (beat === 'loki_fall') {
        stage.yggRig.lokiGroup.rotation.z = lerp(0, 1.38, clamp01(progress * 1.9));
        stage.yggRig.lokiGroup.position.y = lerp(0, 0.22, clamp01(progress * 1.9));
        stage.yggRig.heartGroup.position.set(0, 2.95 + Math.sin(t * 2) * 0.12, 0.25);
        stage.yggRig.doomSilhouette.rightArmPivot.rotation.x = -0.3;
      } else if (beat === 'heart_rip') {
        stage.yggRig.lokiGroup.rotation.z = 1.38;
        stage.yggRig.lokiGroup.position.y = 0.22;
        stage.yggRig.heartGroup.position.set(
          lerp(0, 0.65, clamp01((progress - 0.35) * 2.2)),
          lerp(2.95, 3.65, clamp01((progress - 0.35) * 2.2)),
          lerp(0.25, 1.2, clamp01((progress - 0.35) * 2.2)),
        );
        stage.yggRig.doomSilhouette.rightArmPivot.rotation.x = -1.6;
      } else {
        stage.yggRig.lokiGroup.rotation.z = 0;
        stage.yggRig.lokiGroup.position.y = 0;
        stage.yggRig.heartGroup.position.set(0, 2.95 + Math.sin(t * 2) * 0.12, 0.25);
        stage.yggRig.doomSilhouette.rightArmPivot.rotation.x = -0.3;
      }
      break;
    }
    case 'multiverse': {
      stage.multiRig.earth616.rotation.y = t * 0.35;
      stage.multiRig.earth828.rotation.y = -t * 0.3;

      if (shot.stageBeat === 'earth_10005_shatter') {
        const shatterT = clamp01((progress - 0.26) / 0.7);
        stage.multiRig.earth10005.visible = shatterT < 0.75;
        stage.multiRig.earth10005.scale.setScalar(Math.max(0.05, 1 - shatterT * 1.1));
        stage.multiRig.earth10005Mat.uniforms.uCrack.value = clamp01(progress * 2.2);
        stage.multiRig.shards.visible = shatterT > 0.02;

        for (let i = 0; i < stage.multiRig.shardSeeds.length; i++) {
          const seed = stage.multiRig.shardSeeds[i];
          _pos.copy(seed.base).addScaledVector(seed.dir, shatterT * seed.speed * 2.5);
          _pos.y += 0.55;
          _pos.z += 0.6;
          _euler.set(seed.spin.x * t, seed.spin.y * t, seed.spin.z * t);
          _quat.setFromEuler(_euler);
          const s = Math.max(0.01, 1 - shatterT * 0.35);
          _scale.set(s, s, s);
          _mat4.compose(_pos, _quat, _scale);
          stage.multiRig.shards.setMatrixAt(i, _mat4);
        }
        stage.multiRig.shards.instanceMatrix.needsUpdate = true;
        stage.multiRig.mergeCore.visible = false;
        stage.multiRig.earth616.position.x = -2.35;
        stage.multiRig.earth828.position.x = 2.35;
      } else {
        stage.multiRig.earth10005.visible = false;
        stage.multiRig.shards.visible = false;
        stage.multiRig.mergeCore.visible = true;
        stage.multiRig.mergeCore.scale.setScalar(0.85 + Math.sin(t * 4.5) * 0.14);
        stage.multiRig.earth616.position.x = lerp(-2.35, -1.65, progress);
        stage.multiRig.earth828.position.x = lerp(2.35, 1.65, progress);
      }
      break;
    }
    case 'latveria_duel': {
      const beat = shot.stageBeat;
      stage.latThor.odinRings.rotation.y = t * 3.8;
      stage.latThor.odinRings.rotation.z = t * 1.4;
      stage.latThor.capePivot.rotation.x = 0.15 + Math.sin(t * 5.0) * 0.08;

      const mask = stage.latDoom.maskPivot;
      if (beat === 'odinforce_clash') {
        stage.latThor.root.position.set(-1.1 + progress * 0.4, 0, 0.1);
        stage.latThor.bodyGroup.rotation.z = 0;
        stage.latThor.rightArmPivot.rotation.x = -1.1 + Math.sin(t * 14) * 0.4;
        stage.latDoom.leftArmPivot.rotation.x = -0.3;
        mask.position.set(0, 0.008, 0.058);
        mask.rotation.set(0, 0, 0);
        stage.latDoom.setScarred(false);
        stage.latDoom.blastBeam.visible = false;
        stage.latThor.odinRings.visible = true;
      } else if (beat === 'mask_pull') {
        stage.latThor.root.position.set(-0.5, 0, 0.15);
        stage.latThor.bodyGroup.rotation.z = 0;
        stage.latThor.rightArmPivot.rotation.x = -1.45;
        stage.latDoom.leftArmPivot.rotation.x = -0.3;
        const lift = clamp01((progress - 0.18) * 1.8);
        mask.position.set(-lift * 0.72, 0.008 - lift * 0.24, 0.058 + lift * 0.56);
        mask.rotation.set(lift * 0.45, -lift * 0.85, lift * 0.35);
        stage.latDoom.setScarred(true);
        stage.latDoom.blastBeam.visible = false;
        stage.latThor.odinRings.visible = true;
      } else if (beat === 'stark_freeze') {
        stage.latThor.root.position.set(-0.5, 0, 0.15);
        stage.latThor.bodyGroup.rotation.z = 0;
        stage.latThor.rightArmPivot.rotation.x = -1.45;
        stage.latDoom.leftArmPivot.rotation.x = -0.3;
        mask.position.set(-0.72, -0.23, 0.62);
        mask.rotation.set(0.45, -0.85, 0.35);
        stage.latDoom.setScarred(true);
        stage.latDoom.blastBeam.visible = false;
        stage.latThor.odinRings.visible = false;
      } else if (beat === 'doom_charge') {
        stage.latThor.root.position.set(-0.5, 0, 0.15);
        stage.latThor.bodyGroup.rotation.z = 0;
        mask.position.set(-0.72, -0.23, 0.62);
        mask.rotation.set(0.45, -0.85, 0.35);
        stage.latDoom.setScarred(true);
        stage.latDoom.leftArmPivot.rotation.x = -1.55;
        stage.latDoom.blastBeam.visible = false;
        stage.latThor.odinRings.visible = false;
      } else if (beat === 'chest_blast') {
        mask.position.set(-0.72, -0.23, 0.62);
        mask.rotation.set(0.45, -0.85, 0.35);
        stage.latDoom.setScarred(true);
        stage.latDoom.leftArmPivot.rotation.x = -1.55;
        stage.latDoom.blastBeam.visible = true;
        stage.latDoom.blastBeam.scale.set(1 + Math.sin(t * 28) * 0.2, 1, 1);
        const knock = clamp01(progress * 1.8);
        stage.latThor.root.position.set(-0.5 - knock * 2.1, knock * 0.35, 0.15);
        stage.latThor.bodyGroup.rotation.z = knock * 1.15;
        stage.latThor.odinRings.visible = false;
      }
      break;
    }
    case 'mjolnir_sacrifice': {
      const beat = shot.stageBeat;
      const isAlt = beat === 'james_altar' || beat === 'soul_merge';
      stage.mjolnirRig.steveRig.rightArmPivot.rotation.x =
        beat === 'steve_calls' ? -1.45 + Math.sin(t * 9) * 0.08 : -0.35;
      stage.mjolnirRig.steveRig.rightArmPivot.rotation.z = beat === 'steve_unworthy' ? 0.12 : 0.28;
      stage.mjolnirRig.mjolnirProp.position.set(0.15, 0.06, 0.8);

      stage.mjolnirRig.soulPillar.visible = isAlt;
      if (isAlt) {
        const s = beat === 'soul_merge' ? 1.45 : 0.72 + progress * 0.35;
        stage.mjolnirRig.soulPillar.scale.set(s, 1, s);
        stage.mjolnirRig.jamesGroup.position.y =
          0.65 + (beat === 'soul_merge' ? 0.8 + progress * 1.6 : progress * 0.45);
      } else {
        stage.mjolnirRig.jamesGroup.position.y = 0.65;
      }

      stage.mjolnirRig.mergeOrbs.visible = beat === 'soul_merge';
      if (beat === 'soul_merge') {
        const a = stage.mjolnirRig.mergeOrbs.children[0];
        const b = stage.mjolnirRig.mergeOrbs.children[1];
        const pull = clamp01(progress * 1.15);
        a.position.set(lerp(-2.2, -0.3, pull), 0, Math.sin(pull * Math.PI) * 0.5);
        b.position.set(lerp(2.2, 0.3, pull), 0, -Math.sin(pull * Math.PI) * 0.5);
        stage.mjolnirRig.mergeOrbs.rotation.y = t * 1.4;
      }
      break;
    }
    case 'battleworld': {
      stage.bwRig.emperorDoom.setGodEmperor(true);
      stage.bwRig.emperorDoom.maskPivot.visible = true;
      stage.bwRig.emperorDoom.setScarred(false);
      stage.bwRig.emperorDoom.maskPivot.position.set(0, 0.008, 0.058);
      stage.bwRig.emperorDoom.maskPivot.rotation.set(0, 0, 0);
      stage.bwRig.emperorDoom.root.rotation.y = Math.sin(t * 0.35) * 0.08;
      stage.bwRig.reedGroup.rotation.y = 0.4 + Math.sin(t * 1.8) * 0.16;
      stage.bwRig.nomadRig.rightArmPivot.rotation.x =
        shot.stageBeat === 'nomad_arena' ? -0.95 + Math.sin(t * 7.5) * 0.45 : -0.4;
      break;
    }
    case 'pod_crash': {
      const beat = shot.stageBeat;
      const pod = stage.crashPodRig.root;
      stage.crashPodRig.flameTrail.visible = beat === 'crash_impact' && progress < 0.52;
      if (beat === 'crash_impact') {
        const fall = clamp01(progress / 0.48);
        pod.position.set(lerp(-4.8, 0, fall), lerp(7.8, 0.85, fall * fall), 0);
        pod.rotation.set(0.15, -0.15, lerp(0.85, -0.32, fall));
        const dustScale = fall >= 1 ? 0.8 + (progress - 0.48) * 4.5 : 0.1;
        stage.crashDustRing.visible = fall >= 0.96;
        stage.crashDustRing.scale.setScalar(dustScale);
        (stage.crashDustRing.material as THREE.MeshBasicMaterial).opacity = Math.max(
          0,
          0.65 - (progress - 0.48) * 1.1,
        );
        stage.crashPodRig.hatchPivot.rotation.y = 0;
      } else if (beat === 'hull_closeup') {
        pod.position.set(0, 0.85, 0);
        pod.rotation.set(0.15, -0.22, -0.32);
        stage.crashDustRing.visible = false;
        stage.crashPodRig.hatchPivot.rotation.y = 0;
      } else {
        pod.position.set(0, 0.85, 0);
        pod.rotation.set(0.08, 0.02, -0.08);
        stage.crashDustRing.visible = false;
        const openAmt = beat === 'cliffhanger' ? 1 : clamp01(progress * 1.8);
        stage.crashPodRig.hatchPivot.rotation.y = -openAmt * 1.78;
      }
      stage.crashPodRig.beaconHalo.scale.setScalar(1.2 + Math.sin(t * 6.5) * 0.6);
      stage.crashPodRig.beaconHalo.lookAt(camera.position);
      break;
    }
  }

  scene.updateMatrixWorld(true);
}
