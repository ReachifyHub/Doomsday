import * as THREE from 'three';
import {
  ComicShaderGlobals,
  addInkOutline,
  createComicToonMaterial,
  createEarthShaderMaterial,
  createEnergyShaderMaterial,
  createOutlineMaterial,
} from './shaders';
import {
  createEarthBadgeTexture,
  createRadialShadowTexture,
  createStarkSolutionsDecalTexture,
  createTvaDialTexture,
} from './textures';
import {
  ComicFaceSpec,
  createComicFaceTexture,
  createDoomArmorTexture,
  createDoomMaskTexture,
  createFFSuitTexture,
  createThorArmorTexture,
} from './characterArt';
import { PbrLibrary } from './pbrTextures';

let activePbr: PbrLibrary | null = null;
export function setActivePbrLibrary(pbr: PbrLibrary): void {
  activePbr = pbr;
}

export interface EscapePodRig {
  root: THREE.Group;
  beaconLightMat: THREE.ShaderMaterial;
  beaconHalo: THREE.Mesh;
  hatchPivot: THREE.Group;
  tonyGroup: THREE.Group;
  arcReactorMat: THREE.ShaderMaterial;
  flameTrail: THREE.Group;
}

export interface DoomRig {
  root: THREE.Group;
  maskPivot: THREE.Group;
  headGroup: THREE.Group;
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  cloakMats: THREE.ShaderMaterial[];
  armorMats: THREE.ShaderMaterial[];
  scarGroup: THREE.Group;
  blastBeam: THREE.Mesh;
  setGodEmperor: (on: boolean) => void;
  setScarred: (on: boolean) => void;
}

export interface ThorRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  rightArmPivot: THREE.Group;
  capePivot: THREE.Group;
  odinRings: THREE.Group;
}

export interface SteveRig {
  root: THREE.Group;
  rightArmPivot: THREE.Group;
  shieldMesh: THREE.Mesh;
  swordMesh: THREE.Mesh;
  setNomadMode: (on: boolean) => void;
}

export interface MultiverseRig {
  root: THREE.Group;
  earth616: THREE.Group;
  earth828: THREE.Group;
  earth10005: THREE.Group;
  earth10005Mat: THREE.ShaderMaterial;
  shards: THREE.InstancedMesh;
  shardSeeds: Array<{ dir: THREE.Vector3; speed: number; spin: THREE.Vector3; base: THREE.Vector3 }>;
  mergeCore: THREE.Mesh;
}

export interface YggdrasilRig {
  root: THREE.Group;
  heartGroup: THREE.Group;
  heartMat: THREE.ShaderMaterial;
  lokiGroup: THREE.Group;
  doomSilhouette: DoomRig;
  leaves: THREE.InstancedMesh;
}

export interface TvaLabRig {
  root: THREE.Group;
  portalMesh: THREE.Mesh;
  arcRing: THREE.Group;
  steveGroup: THREE.Group;
  peggyGroup: THREE.Group;
  doomRig: DoomRig;
  familySilhouettes: THREE.Group;
  blastCore: THREE.Mesh;
}

export interface BattleworldRig {
  root: THREE.Group;
  emperorDoom: DoomRig;
  reedGroup: THREE.Group;
  ffCourt: THREE.Group;
  crowd: THREE.InstancedMesh;
  nomadRig: SteveRig;
  arenaPit: THREE.Group;
}

export interface MjolnirSceneRig {
  root: THREE.Group;
  steveRig: SteveRig;
  mjolnirProp: THREE.Group;
  doomRig: DoomRig;
  jamesGroup: THREE.Group;
  soulPillar: THREE.Mesh;
  mergeOrbs: THREE.Group;
}

function makeContactShadow(tex: THREE.CanvasTexture, radius = 1.1, opacity = 0.52): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 32), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  mesh.renderOrder = 1;
  return mesh;
}

export function buildSharedOutlineMat(): THREE.ShaderMaterial {
  return createOutlineMaterial(0.014, '#101014');
}

/**
 * Shared sculpted elongated comic head (Franco-Belgian / Mr. Smirk proportions):
 * tapered LatheGeometry jaw/cranium, curved outer 3D ears, sculpted 3D nose bridge,
 * and a high-resolution hand-inked portrait texture wrapped onto the front face.
 */
function buildSculptedComicHead(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  faceSpec: ComicFaceSpec,
  anisotropy = 4,
  scale = 1.0,
): { headGroup: THREE.Group; faceMat: THREE.ShaderMaterial } {
  const headGroup = new THREE.Group();

  // Elongated skull/jaw silhouette (matches reference videos' expressive pear-oval heads!)
  const headProfile = [
    new THREE.Vector2(0.005, -0.21), // pointed rounded chin
    new THREE.Vector2(0.075, -0.195),
    new THREE.Vector2(0.115, -0.13), // sculpted jawline
    new THREE.Vector2(0.145, -0.02), // cheekbones
    new THREE.Vector2(0.155, 0.08), // temples
    new THREE.Vector2(0.148, 0.165), // brow / crown
    new THREE.Vector2(0.105, 0.225),
    new THREE.Vector2(0.005, 0.245),
  ];
  const skullGeo = new THREE.LatheGeometry(headProfile, 22);
  skullGeo.scale(1.0, 1.0, 0.92);
  const skinMat = createComicToonMaterial(globals, {
    color: faceSpec.skin,
    map: faceSpec.rocky ? activePbr?.rock.diff : null,
    normalMap: faceSpec.rocky ? activePbr?.rock.normal : null,
    normalScale: faceSpec.rocky ? 1.25 : 0.0,
    mapMix: faceSpec.rocky ? 0.65 : 0.0,
    roughness: faceSpec.rocky ? 0.88 : 0.68,
    subsurface: faceSpec.rocky ? 0.0 : 0.72,
    specularStrength: faceSpec.rocky ? 0.14 : 0.16,
    hatchStrength: faceSpec.rocky ? 0.12 : 0.0,
    halftoneStrength: faceSpec.rocky ? 0.18 : 0.04,
  });
  const skull = new THREE.Mesh(skullGeo, skinMat);
  addInkOutline(skull, outlineMat);
  headGroup.add(skull);

  // Curved front illustrated portrait mask wrapping crisply across the face front
  const faceTex = createComicFaceTexture(faceSpec, anisotropy);
  const faceMat = createComicToonMaterial(globals, {
    color: '#ffffff',
    map: faceTex,
    normalMap: faceSpec.rocky ? activePbr?.rock.normal : null,
    normalScale: faceSpec.rocky ? 0.75 : 0.0,
    tintInfluence: 0.24,
    monoResist: faceSpec.scar ? 0.22 : 0.08,
    roughness: faceSpec.rocky ? 0.86 : 0.68,
    subsurface: faceSpec.rocky ? 0.0 : 0.65,
    specularStrength: 0.14,
    hatchStrength: 0.0,
    halftoneStrength: 0.04,
  });
  const faceGeo = new THREE.SphereGeometry(0.164, 24, 20, -Math.PI * 0.34, Math.PI * 0.68, 0.32, Math.PI * 0.72);
  faceGeo.rotateY(Math.PI * 0.5); // point front U=0.5 directly toward +Z camera!
  faceGeo.scale(0.98, 1.24, 0.92);
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.set(0, 0.012, 0.018);
  headGroup.add(faceMesh);

  // Sculpted 3D nose bridge projecting subtly outward to catch real cel rim light
  const noseGeo = new THREE.ConeGeometry(0.022, 0.072, 6);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.position.set(0, -0.008, 0.162);
  nose.rotation.x = Math.PI * 0.44;
  nose.scale.set(0.72, 1.0, 0.56);
  addInkOutline(nose, outlineMat);
  headGroup.add(nose);

  // Expressive sculpted side ears (classic Mr. Smirk silhouette cue!)
  if (!faceSpec.rocky) {
    const earGeo = new THREE.SphereGeometry(0.044, 12, 10);
    earGeo.scale(0.45, 1.25, 0.8);
    const earL = new THREE.Mesh(earGeo, skinMat);
    earL.position.set(-0.152, 0.015, -0.012);
    earL.rotation.z = 0.12;
    addInkOutline(earL, outlineMat);
    const earR = earL.clone();
    earR.position.x = 0.152;
    earR.rotation.z = -0.12;
    headGroup.add(earL, earR);
  }

  // Sculpted hair cap crowning the skull + lush forward hairline fringe (never bald!)
  if (!faceSpec.rocky) {
    const hairMat = createComicToonMaterial(globals, {
      color: faceSpec.hair,
      specularStrength: 0.18,
      hatchScale: 0.22,
    });
    const hairCapGeo = new THREE.SphereGeometry(0.168, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56);
    hairCapGeo.scale(1.03, 1.08, 1.05);
    const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
    hairCap.position.set(0, 0.088, -0.008);
    hairCap.rotation.x = -0.22;
    addInkOutline(hairCap, outlineMat);
    headGroup.add(hairCap);

    // Sculpted front hair wave bridging cap smoothly above forehead without hiding brows
    const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.132, 16, 10), hairMat);
    fringe.scale.set(1.06, 0.34, 0.62);
    fringe.position.set(0, 0.215, 0.052);
    fringe.rotation.x = 0.15;
    addInkOutline(fringe, outlineMat);
    headGroup.add(fringe);
  }

  headGroup.scale.setScalar(scale);
  return { headGroup, faceMat };
}

/**
 * Helper for sculpted tapered torso + sloped shoulders + rounded hands/boots.
 */
function buildRoundedBoot(
  mat: THREE.ShaderMaterial,
  outlineMat: THREE.ShaderMaterial,
  x: number,
): THREE.Group {
  const g = new THREE.Group();
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.26), mat);
  foot.position.set(x, 0.055, 0.055);
  addInkOutline(foot, outlineMat);
  const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.44, 12), mat);
  calf.position.set(x, 0.30, 0);
  addInkOutline(calf, outlineMat);
  g.add(foot, calf);
  return g;
}

/**
 * Adds a curved front-facing (+Z) chest panel over a tapered torso cylinder
 * so hand-inked emblems ("4", Thor discs, Doom tabard & belt buckle) always
 * center squarely on the character's chest instead of wrapping to the back.
 */
function addFrontChestPanel(
  parent: THREE.Object3D,
  rTop: number,
  rBot: number,
  height: number,
  y: number,
  scaleX: number,
  scaleZ: number,
  mat: THREE.ShaderMaterial,
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(
    rTop + 0.008,
    rBot + 0.008,
    height * 0.96,
    16,
    1,
    true,
    -Math.PI * 0.42,
    Math.PI * 0.84,
  );
  const panel = new THREE.Mesh(geo, mat);
  panel.scale.set(scaleX, 1.0, scaleZ);
  panel.position.set(0, y, 0);
  parent.add(panel);
  return panel;
}

export function buildMjolnirMesh(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const metalMat = createComicToonMaterial(globals, {
    color: '#b0bac4',
    map: activePbr?.metal.diff,
    normalMap: activePbr?.metal.normal,
    normalScale: 0.9,
    mapMix: 0.52,
    roughness: 0.26,
    metallic: 0.82,
    specularStrength: 0.92,
    rimStrength: 0.45,
    tintInfluence: 0.4,
    hatchStrength: 0.08,
    halftoneStrength: 0.14,
  });
  const handleMat = createComicToonMaterial(globals, {
    color: '#6b472f',
    map: activePbr?.leather.diff,
    normalMap: activePbr?.leather.normal,
    normalScale: 1.0,
    mapMix: 0.72,
    roughness: 0.78,
    specularStrength: 0.22,
  });
  const bandMat = createComicToonMaterial(globals, {
    color: '#d9b566',
    normalMap: activePbr?.metal.normal,
    normalScale: 0.5,
    roughness: 0.25,
    metallic: 0.85,
    specularStrength: 0.88,
  });

  const shape = new THREE.Shape();
  shape.moveTo(-0.22, -0.14);
  shape.lineTo(0.22, -0.14);
  shape.lineTo(0.26, -0.09);
  shape.lineTo(0.26, 0.09);
  shape.lineTo(0.22, 0.14);
  shape.lineTo(-0.22, 0.14);
  shape.lineTo(-0.26, 0.09);
  shape.lineTo(-0.26, -0.09);
  shape.closePath();

  const headGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  headGeo.center();
  const head = new THREE.Mesh(headGeo, metalMat);
  head.position.y = 0.54;
  addInkOutline(head, outlineMat);
  g.add(head);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.04, 0.56, 12), handleMat);
  handle.position.y = 0.22;
  addInkOutline(handle, outlineMat);
  g.add(handle);

  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.06, 12), bandMat);
  pommel.position.y = -0.05;
  addInkOutline(pommel, outlineMat);
  g.add(pommel);

  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 18), handleMat);
  strap.position.set(0, -0.12, 0);
  strap.rotation.y = Math.PI / 2;
  g.add(strap);

  return g;
}

export function buildEscapePod(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  anisotropy: number,
  includeInteriorTony = true,
): EscapePodRig {
  const root = new THREE.Group();

  const hullMat = createComicToonMaterial(globals, {
    color: '#d1ccc0',
    map: activePbr?.metal.diff,
    normalMap: activePbr?.metal.normal,
    normalScale: 0.85,
    mapRepeat: [2, 1.5],
    mapMix: 0.55,
    roughness: 0.36,
    metallic: 0.65,
    specularStrength: 0.72,
    rimStrength: 0.48,
    hatchStrength: 0.08,
    halftoneStrength: 0.14,
  });
  const darkTrimMat = createComicToonMaterial(globals, {
    color: '#2e343d',
    normalMap: activePbr?.metal.normal,
    normalScale: 0.75,
    roughness: 0.34,
    metallic: 0.75,
    specularStrength: 0.68,
    rimStrength: 0.38,
  });
  const heatshieldMat = createComicToonMaterial(globals, {
    color: '#5c3c2c',
    map: activePbr?.rock.diff,
    normalMap: activePbr?.rock.normal,
    normalScale: 1.0,
    mapMix: 0.55,
    roughness: 0.85,
    specularStrength: 0.18,
  });
  const stripeMat = createComicToonMaterial(globals, {
    color: '#e08f2c',
    normalMap: activePbr?.metal.normal,
    normalScale: 0.4,
    roughness: 0.45,
    specularStrength: 0.35,
    monoResist: 0.45,
  });
  const beaconLightMat = createEnergyShaderMaterial(globals, '#e84135', '#ff9b59', 0.96, 3.8);
  const arcReactorMat = createEnergyShaderMaterial(globals, '#4ce2ff', '#ffffff', 1.0, 4.5);

  const lathePts = [
    new THREE.Vector2(0.01, -1.05),
    new THREE.Vector2(0.82, -1.02),
    new THREE.Vector2(1.02, -0.78),
    new THREE.Vector2(1.06, -0.18),
    new THREE.Vector2(0.92, 0.56),
    new THREE.Vector2(0.68, 1.06),
    new THREE.Vector2(0.38, 1.32),
    new THREE.Vector2(0.01, 1.38),
  ];
  const hull = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 28), hullMat);
  addInkOutline(hull, outlineMat);
  root.add(hull);

  const shield = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 0.88, 0.28, 24), heatshieldMat);
  shield.position.y = -0.9;
  addInkOutline(shield, outlineMat);
  root.add(shield);

  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.045, 10, 28), darkTrimMat);
  ringMid.rotation.x = Math.PI / 2;
  ringMid.position.y = 0.06;
  addInkOutline(ringMid, outlineMat);
  root.add(ringMid);

  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.036, 10, 24), stripeMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 0.96;
  addInkOutline(ringTop, outlineMat);
  root.add(ringTop);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.34), darkTrimMat);
    fin.position.set(Math.cos(a) * 1.02, -0.45, Math.sin(a) * 1.02);
    fin.rotation.y = -a;
    addInkOutline(fin, outlineMat);
    root.add(fin);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.2, 12), heatshieldMat);
    nozzle.position.set(Math.cos(a) * 1.05, -0.9, Math.sin(a) * 1.05);
    addInkOutline(nozzle, outlineMat);
    root.add(nozzle);
  }

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.038, 0.68, 10), darkTrimMat);
  mast.position.set(0, 1.62, 0);
  addInkOutline(mast, outlineMat);
  root.add(mast);

  const beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), beaconLightMat);
  beaconOrb.position.set(0, 1.98, 0);
  root.add(beaconOrb);

  const beaconHalo = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.26, 28), beaconLightMat);
  beaconHalo.position.set(0, 1.98, 0);
  root.add(beaconHalo);

  // Proud curved STARK SOLUTIONS stenciled hull plate
  const decalTex = createStarkSolutionsDecalTexture(anisotropy);
  const decalMat = createComicToonMaterial(globals, {
    color: '#ffffff',
    map: decalTex,
    tintInfluence: 0.25,
    monoResist: 0.65,
    specularStrength: 0.16,
    hatchScale: 0.28,
  });
  const decalPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.065, 1.095, 0.54, 28, 1, true, 0.42, 1.48),
    decalMat,
  );
  decalPlate.position.y = -0.14;
  decalPlate.rotation.y = 0.08;
  root.add(decalPlate);

  const cabin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.48, 0.26, 20),
    new THREE.MeshBasicMaterial({ color: '#10141c' }),
  );
  cabin.rotation.x = Math.PI / 2;
  cabin.position.set(0, 0.44, 0.80);
  root.add(cabin);

  const hatchFrame = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.06, 10, 24), darkTrimMat);
  hatchFrame.position.set(0, 0.44, 0.90);
  addInkOutline(hatchFrame, outlineMat);
  root.add(hatchFrame);

  const hatchPivot = new THREE.Group();
  hatchPivot.position.set(-0.48, 0.44, 0.92);
  const hatchDoor = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 22), hullMat);
  hatchDoor.rotation.x = Math.PI / 2;
  hatchDoor.position.set(0.48, 0, 0);
  addInkOutline(hatchDoor, outlineMat);
  hatchPivot.add(hatchDoor);

  const viewportGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 20),
    new THREE.MeshBasicMaterial({ color: '#638ab3', transparent: true, opacity: 0.72 }),
  );
  viewportGlass.position.set(0.48, 0, 0.046);
  hatchPivot.add(viewportGlass);
  root.add(hatchPivot);

  // Armored Tony Stark silhouette inside the open hatch!
  const tonyGroup = new THREE.Group();
  tonyGroup.position.set(0, 0.22, 0.65);
  tonyGroup.visible = includeInteriorTony;

  const tonyRedMat = createComicToonMaterial(globals, {
    color: '#9e2a24',
    specularStrength: 0.65,
    rimStrength: 0.55,
    monoResist: 0.35,
  });
  const tonyGoldMat = createComicToonMaterial(globals, {
    color: '#d9a441',
    specularStrength: 0.75,
    rimStrength: 0.5,
    monoResist: 0.35,
  });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.21, 0.46, 12), tonyRedMat);
  torso.position.y = 0.08;
  addInkOutline(torso, outlineMat);
  tonyGroup.add(torso);

  const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), tonyGoldMat);
  shoulderL.position.set(-0.29, 0.22, 0);
  addInkOutline(shoulderL, outlineMat);
  tonyGroup.add(shoulderL);
  const shoulderR = shoulderL.clone();
  shoulderR.position.x = 0.29;
  tonyGroup.add(shoulderR);

  const arcRing = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20), arcReactorMat);
  arcRing.position.set(0, 0.14, 0.22);
  tonyGroup.add(arcRing);

  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 16), tonyRedMat);
  helm.scale.set(0.88, 1.16, 0.96);
  helm.position.set(0, 0.46, 0.02);
  addInkOutline(helm, outlineMat);
  tonyGroup.add(helm);

  const faceplate = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.23, 0.05), tonyGoldMat);
  faceplate.position.set(0, 0.45, 0.13);
  tonyGroup.add(faceplate);

  const eyeMat = new THREE.MeshBasicMaterial({ color: '#c4f8ff' });
  const eyeL = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.022), eyeMat);
  eyeL.position.set(-0.048, 0.49, 0.16);
  eyeL.rotation.z = -0.15;
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.048;
  eyeR.rotation.z = 0.15;
  tonyGroup.add(eyeL, eyeR);

  root.add(tonyGroup);

  const flameTrail = new THREE.Group();
  flameTrail.visible = false;
  const flameMat = createEnergyShaderMaterial(globals, '#ff5926', '#ffe382', 0.9, 5.2);
  const outerCone = new THREE.Mesh(new THREE.ConeGeometry(1.18, 4.2, 18, 1, true), flameMat);
  outerCone.position.y = 1.65;
  flameTrail.add(outerCone);
  root.add(flameTrail);

  return {
    root,
    beaconLightMat,
    beaconHalo,
    hatchPivot,
    tonyGroup,
    arcReactorMat,
    flameTrail,
  };
}

/**
 * Doctor Doom (Robert Downey Jr. — Avengers: Doomsday)
 * Elongated comic portrait of RDJ Tony/Victor beneath the hood + chiseled riveted
 * metallic faceplate engraved with Latverian borders + heavy emerald hooded cloak
 * with twin brass clasps & chunky buckled belt. Swaps seamlessly to white/gold
 * God Emperor Doom in Battleworld!
 */
export function buildDoomFigure(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  shadowTex: THREE.CanvasTexture,
  godEmperorDefault = false,
  anisotropy = 4,
): DoomRig {
  const root = new THREE.Group();

  const cloakColor = godEmperorDefault ? '#f2eee4' : '#1b4f3a';
  const armorColor = godEmperorDefault ? '#dfd6c2' : '#7b848d';
  const trimColor = godEmperorDefault ? '#d6a43e' : '#c99b44';

  const doomArmorTex = createDoomArmorTexture(godEmperorDefault, anisotropy);
  const doomArmorTexWhite = createDoomArmorTexture(true, anisotropy);
  const maskTex = createDoomMaskTexture(false, anisotropy);
  const maskTexGold = createDoomMaskTexture(true, anisotropy);

  const cloakMat = createComicToonMaterial(globals, {
    color: cloakColor,
    map: activePbr?.fabric.diff,
    normalMap: activePbr?.fabric.normal,
    normalScale: 0.8,
    mapRepeat: [2, 2],
    mapMix: 0.38,
    roughness: 0.9,
    specularStrength: 0.12,
    rimStrength: 0.42,
    hatchStrength: 0.08,
    halftoneStrength: 0.14,
    doubleSided: true,
  });
  const armorMat = createComicToonMaterial(globals, {
    color: armorColor,
    map: activePbr?.metal.diff,
    normalMap: activePbr?.metal.normal,
    normalScale: 0.85,
    mapMix: 0.42,
    roughness: 0.26,
    metallic: 0.84,
    specularStrength: 0.92,
    rimStrength: 0.48,
    hatchStrength: 0.06,
    halftoneStrength: 0.12,
  });
  const chestMat = createComicToonMaterial(globals, {
    color: '#ffffff',
    map: doomArmorTex,
    normalMap: activePbr?.metal.normal,
    normalScale: 0.55,
    tintInfluence: 0.32,
    roughness: 0.3,
    metallic: 0.72,
    specularStrength: 0.78,
    hatchStrength: 0.04,
    halftoneStrength: 0.08,
  });
  const maskMat = createComicToonMaterial(globals, {
    color: '#ffffff',
    map: godEmperorDefault ? maskTexGold : maskTex,
    normalMap: activePbr?.metal.normal,
    normalScale: 0.45,
    tintInfluence: 0.28,
    roughness: 0.24,
    metallic: 0.86,
    specularStrength: 0.95,
    hatchStrength: 0.0,
    halftoneStrength: 0.06,
  });
  const trimMat = createComicToonMaterial(globals, {
    color: trimColor,
    normalMap: activePbr?.metal.normal,
    normalScale: 0.45,
    roughness: 0.24,
    metallic: 0.88,
    specularStrength: 0.9,
    rimStrength: 0.42,
    monoResist: 0.18,
  });

  root.add(makeContactShadow(shadowTex, 0.82, 0.58));

  // Tapered armored legs + grounded boots
  const thighGeo = new THREE.CylinderGeometry(0.105, 0.082, 0.48, 12);
  const thighL = new THREE.Mesh(thighGeo, armorMat);
  thighL.position.set(-0.15, 0.70, 0);
  addInkOutline(thighL, outlineMat);
  const thighR = thighL.clone();
  thighR.position.x = 0.15;
  root.add(thighL, thighR, buildRoundedBoot(armorMat, outlineMat, -0.15), buildRoundedBoot(armorMat, outlineMat, 0.15));

  // Flowing pleated emerald / ivory robe skirt
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.50, 0.88, 18, 1, false, -0.55, Math.PI * 1.45),
    cloakMat,
  );
  skirt.position.set(0, 0.50, -0.05);
  skirt.rotation.y = Math.PI;
  addInkOutline(skirt, outlineMat);
  root.add(skirt);

  // Tapered sculpted armored torso with Latverian engraved chest panel facing +Z
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.23, 0.68, 14), armorMat);
  torso.scale.set(1.06, 1.0, 0.68);
  torso.position.set(0, 1.24, 0);
  addInkOutline(torso, outlineMat);
  root.add(torso);
  addFrontChestPanel(root, 0.32, 0.23, 0.68, 1.24, 1.06, 0.68, chestMat);

  // Front draped cloak tabard
  const tabard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 0.06), cloakMat);
  tabard.position.set(0, 0.64, 0.16);
  addInkOutline(tabard, outlineMat);
  root.add(tabard);

  // Chunky utility belt & square buckle plate
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.25, 0.11, 16), trimMat);
  belt.scale.set(1.08, 1.0, 0.72);
  belt.position.set(0, 0.92, 0);
  addInkOutline(belt, outlineMat);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.07), armorMat);
  buckle.position.set(0, 0.92, 0.17);
  addInkOutline(buckle, outlineMat);
  root.add(belt, buckle);

  // Twin brass shoulder clasps pinning cloak
  const claspL = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.048, 16), trimMat);
  claspL.rotation.x = Math.PI / 2;
  claspL.position.set(-0.22, 1.49, 0.18);
  addInkOutline(claspL, outlineMat);
  const claspR = claspL.clone();
  claspR.position.x = 0.22;
  root.add(claspL, claspR);

  // Flowing heavy hooded cape draped down back
  const cape = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.78, 1.66, 16, 1, true, Math.PI * 0.58, Math.PI * 0.84),
    cloakMat,
  );
  cape.position.set(0, 0.88, -0.14);
  addInkOutline(cape, outlineMat);
  root.add(cape);

  // Tapered arms with engraved pauldrons & armored gauntlets/fists
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.38, 1.48, 0);
  const pauldronR = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 14), armorMat);
  pauldronR.scale.set(1.12, 0.86, 1.05);
  addInkOutline(pauldronR, outlineMat);
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.58, 12), armorMat);
  armR.position.set(0.03, -0.30, 0);
  addInkOutline(armR, outlineMat);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), armorMat);
  handR.position.set(0.03, -0.61, 0);
  addInkOutline(handR, outlineMat);
  rightArmPivot.add(pauldronR, armR, handR);
  root.add(rightArmPivot);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.38, 1.48, 0);
  const pauldronL = pauldronR.clone();
  const armL = armR.clone();
  armL.position.x = -0.03;
  const handL = handR.clone();
  handL.position.x = -0.03;
  leftArmPivot.add(pauldronL, armL, handL);
  root.add(leftArmPivot);

  // Green arcane energy beam from gauntlet
  const beamMat = createEnergyShaderMaterial(globals, '#2aff8a', '#e8fff0', 0.95, 6.0);
  const blastBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 4.2, 14, 1, true), beamMat);
  blastBeam.rotation.z = Math.PI / 2;
  blastBeam.position.set(-1.6, 1.32, 0.28);
  blastBeam.visible = false;
  root.add(blastBeam);

  // Neck cylinder
  const neckMat = createComicToonMaterial(globals, { color: '#d4ab88', specularStrength: 0.1 });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.078, 0.18, 12), neckMat);
  neck.position.set(0, 1.62, 0);
  addInkOutline(neck, outlineMat);
  root.add(neck);

  // Sculpted Robert Downey Jr. elongated comic head with goatee, intense eyes & burn scar!
  const unscarredFaceTex = createComicFaceTexture(
    {
      skin: '#dfb592',
      shade: '#b38361',
      hair: '#1c1816',
      eyeColor: '#4c3424',
      expression: 'smirk',
      beard: 'goatee',
      underEyeBags: true,
    },
    anisotropy,
  );
  const scarredFaceTex = createComicFaceTexture(
    {
      skin: '#dfb592',
      shade: '#b38361',
      hair: '#1c1816',
      eyeColor: '#4c3424',
      expression: 'grim',
      beard: 'goatee',
      scar: true,
      underEyeBags: true,
    },
    anisotropy,
  );

  const { headGroup, faceMat } = buildSculptedComicHead(
    globals,
    outlineMat,
    {
      skin: '#dfb592',
      shade: '#b38361',
      hair: '#1c1816',
      eyeColor: '#4c3424',
      expression: 'smirk',
      beard: 'goatee',
      underEyeBags: true,
    },
    anisotropy,
    1.12,
  );
  headGroup.position.set(0, 1.82, 0.02);

  // Explicit scar toggle (avoids THREE.Group.onBeforeRender which Three.js skips)
  const scarGroup = new THREE.Group();
  scarGroup.visible = false;
  headGroup.add(scarGroup);

  const setScarred = (on: boolean) => {
    scarGroup.visible = on;
    faceMat.uniforms.uMap.value = on ? scarredFaceTex : unscarredFaceTex;
  };

  // Sculpted outer hood opening cleanly forward toward +Z so face/mask always read crisply!
  const hood = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    cloakMat,
  );
  hood.scale.set(1.06, 1.15, 1.18);
  hood.position.set(0, 0.02, -0.02);
  hood.rotation.x = -Math.PI * 0.46;
  addInkOutline(hood, outlineMat);
  headGroup.add(hood);

  // Curved cowl rim framing face
  const cowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.042, 10, 22, Math.PI * 1.38), cloakMat);
  cowlRim.position.set(0, 0.01, 0.088);
  cowlRim.rotation.z = -0.19 * Math.PI;
  addInkOutline(cowlRim, outlineMat);
  headGroup.add(cowlRim);

  // Detachable chiseled tapered steel/gold faceplate mask hugging the jawline!
  const maskPivot = new THREE.Group();
  maskPivot.position.set(0, 0.008, 0.058);
  const maskBackMat = createComicToonMaterial(globals, {
    color: godEmperorDefault ? '#8a6d33' : '#2d3238',
    specularStrength: 0.45,
    doubleSided: true,
  });
  const maskCurveGeo = new THREE.CylinderGeometry(
    0.184,
    0.118,
    0.375,
    20,
    1,
    true,
    -Math.PI * 0.42,
    Math.PI * 0.84,
  );
  maskCurveGeo.scale(1.12, 1.04, 0.96);
  const maskPlate = new THREE.Mesh(maskCurveGeo, maskMat);
  addInkOutline(maskPlate, outlineMat);
  const maskLiner = new THREE.Mesh(maskCurveGeo.clone(), maskBackMat);
  maskLiner.scale.setScalar(0.96);
  maskPivot.add(maskLiner, maskPlate);
  headGroup.add(maskPivot);

  root.add(headGroup);

  const setGodEmperor = (on: boolean) => {
    cloakMat.uniforms.uBaseColor.value.set(on ? '#f2eee4' : '#1b4f3a');
    armorMat.uniforms.uBaseColor.value.set(on ? '#dfd6c2' : '#7b848d');
    trimMat.uniforms.uBaseColor.value.set(on ? '#d6a43e' : '#c99b44');
    maskBackMat.uniforms.uBaseColor.value.set(on ? '#8a6d33' : '#2d3238');
    chestMat.uniforms.uMap.value = on ? doomArmorTexWhite : doomArmorTex;
    maskMat.uniforms.uMap.value = on ? maskTexGold : maskTex;
  };

  return {
    root,
    maskPivot,
    headGroup,
    rightArmPivot,
    leftArmPivot,
    cloakMats: [cloakMat],
    armorMats: [armorMat],
    scarGroup,
    blastBeam,
    setGodEmperor,
    setScarred,
  };
}

/**
 * Thor (Chris Hemsworth — Avengers: Doomsday)
 * Sleeveless dark charcoal/black Asgardian armor with gold trim & 6 circular chest discs,
 * short rugged Infinity-War-style hair & full well-groomed beard, crimson cape, Mjolnir!
 */
export function buildThorFigure(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  shadowTex: THREE.CanvasTexture,
  anisotropy = 4,
): ThorRig {
  const root = new THREE.Group();
  root.add(makeContactShadow(shadowTex, 0.8, 0.56));

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const armorMat = createComicToonMaterial(globals, {
    color: '#252a33',
    map: activePbr?.leather.diff,
    normalMap: activePbr?.leather.normal,
    normalScale: 0.85,
    mapMix: 0.36,
    roughness: 0.44,
    metallic: 0.42,
    specularStrength: 0.56,
    rimStrength: 0.48,
    hatchStrength: 0.06,
    halftoneStrength: 0.12,
  });
  const chestTex = createThorArmorTexture(anisotropy);
  const chestMat = createComicToonMaterial(globals, {
    color: '#ffffff',
    map: chestTex,
    normalMap: activePbr?.metal.normal,
    normalScale: 0.45,
    tintInfluence: 0.32,
    roughness: 0.36,
    metallic: 0.62,
    specularStrength: 0.68,
    hatchStrength: 0.04,
    halftoneStrength: 0.08,
  });
  const capeMat = createComicToonMaterial(globals, {
    color: '#a82c26',
    map: activePbr?.fabric.diff,
    normalMap: activePbr?.fabric.normal,
    normalScale: 0.75,
    mapRepeat: [2, 2],
    mapMix: 0.36,
    roughness: 0.88,
    specularStrength: 0.14,
    doubleSided: true,
    monoResist: 0.35,
  });
  const skinMat = createComicToonMaterial(globals, {
    color: '#dfb390',
    roughness: 0.68,
    subsurface: 0.72,
    specularStrength: 0.16,
    hatchStrength: 0.0,
    halftoneStrength: 0.05,
  });
  const goldMat = createComicToonMaterial(globals, {
    color: '#d4a342',
    normalMap: activePbr?.metal.normal,
    normalScale: 0.4,
    roughness: 0.25,
    metallic: 0.86,
    specularStrength: 0.9,
  });

  // Legs + boots
  const thighL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.088, 0.46, 12), armorMat);
  thighL.position.set(-0.155, 0.68, 0);
  addInkOutline(thighL, outlineMat);
  const thighR = thighL.clone();
  thighR.position.x = 0.155;
  bodyGroup.add(thighL, thighR, buildRoundedBoot(armorMat, outlineMat, -0.155), buildRoundedBoot(armorMat, outlineMat, 0.155));

  // Sleeveless broad heroic torso with 6 signature silver-gold discs centered on +Z front
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.23, 0.68, 14), armorMat);
  torso.scale.set(1.06, 1.0, 0.72);
  torso.position.set(0, 1.24, 0);
  addInkOutline(torso, outlineMat);
  bodyGroup.add(torso);
  addFrontChestPanel(bodyGroup, 0.35, 0.23, 0.68, 1.24, 1.06, 0.72, chestMat);

  // Flowing crimson cape
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 1.54, -0.18);
  const capeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.48, 0.065), capeMat);
  capeMesh.position.y = -0.74;
  capeMesh.rotation.x = 0.14;
  addInkOutline(capeMesh, outlineMat);
  capePivot.add(capeMesh);
  bodyGroup.add(capePivot);

  // Neck + sculpted Chris Hemsworth comic head (rugged beard, short dirty-blonde hair, blue eyes!)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.088, 0.18, 12), skinMat);
  neck.position.set(0, 1.62, 0);
  addInkOutline(neck, outlineMat);
  bodyGroup.add(neck);

  const { headGroup } = buildSculptedComicHead(
    globals,
    outlineMat,
    {
      skin: '#dfb390',
      shade: '#b58460',
      hair: '#694e32',
      eyeColor: '#4c94bf',
      browThickness: 18,
      expression: 'stern',
      beard: 'full_thor',
      underEyeBags: true,
    },
    anisotropy,
    1.12,
  );
  headGroup.position.set(0, 1.82, 0.02);
  // 3D sculpted rugged beard guard so Thor's beard reads cleanly in side profile too!
  const beardMat = createComicToonMaterial(globals, { color: '#694e32', specularStrength: 0.12 });
  const beardGuard = new THREE.Mesh(
    new THREE.SphereGeometry(0.142, 14, 10, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.56, Math.PI * 0.44),
    beardMat,
  );
  beardGuard.rotation.y = Math.PI * 0.5;
  beardGuard.scale.set(0.96, 1.24, 1.02);
  beardGuard.position.set(0, -0.022, 0.028);
  addInkOutline(beardGuard, outlineMat);
  headGroup.add(beardGuard);
  bodyGroup.add(headGroup);

  // Muscular bare arms (sleeveless Doomsday armor!) with Asgardian bracers
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.41, 1.49, 0);
  const bicepR = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), skinMat);
  addInkOutline(bicepR, outlineMat);
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.072, 0.56, 12), skinMat);
  armR.position.set(0.04, -0.28, 0);
  addInkOutline(armR, outlineMat);
  const bracerR = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.074, 0.22, 12), goldMat);
  bracerR.position.set(0.04, -0.44, 0);
  addInkOutline(bracerR, outlineMat);
  rightArmPivot.add(bicepR, armR, bracerR);

  const hammer = buildMjolnirMesh(globals, outlineMat);
  hammer.position.set(0.04, -0.60, 0.08);
  hammer.rotation.x = Math.PI / 2;
  rightArmPivot.add(hammer);
  bodyGroup.add(rightArmPivot);

  const bicepL = bicepR.clone();
  bicepL.position.set(-0.41, 1.49, 0);
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.072, 0.56, 12), skinMat);
  armL.position.set(-0.43, 1.21, 0.04);
  armL.rotation.z = 0.18;
  addInkOutline(armL, outlineMat);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), skinMat);
  handL.position.set(-0.47, 0.94, 0.04);
  addInkOutline(handL, outlineMat);
  bodyGroup.add(bicepL, armL, handL);

  // Odinforce crackling rings
  const odinRings = new THREE.Group();
  odinRings.position.set(0, 1.25, 0);
  const odinMat = createEnergyShaderMaterial(globals, '#2ec4ff', '#d6f7ff', 0.85, 6.2);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.88 + i * 0.28, 0.024, 8, 32), odinMat);
    ring.rotation.set(i * 0.9, i * 0.5, i * 0.4);
    odinRings.add(ring);
  }
  root.add(odinRings);

  return { root, bodyGroup, rightArmPivot, capePivot, odinRings };
}

/**
 * Steve Rogers (Chris Evans — Avengers: Doomsday)
 * Grounded "suburban dad" civilian jacket/jeans in early acts; gritty gladiator
 * harness + blade + buckler shield as NOMAD in Battleworld!
 */
export function buildSteveFigure(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  shadowTex: THREE.CanvasTexture,
  startNomad = false,
  anisotropy = 4,
): SteveRig {
  const root = new THREE.Group();
  root.add(makeContactShadow(shadowTex, 0.72, 0.52));

  const pantsMat = createComicToonMaterial(globals, {
    color: startNomad ? '#5a4334' : '#354861',
    map: startNomad ? activePbr?.leather.diff : activePbr?.fabric.diff,
    normalMap: startNomad ? activePbr?.leather.normal : activePbr?.fabric.normal,
    normalScale: 0.75,
    mapMix: 0.35,
    roughness: 0.86,
    specularStrength: 0.14,
    hatchStrength: 0.05,
    halftoneStrength: 0.08,
  });
  const topMat = createComicToonMaterial(globals, {
    color: startNomad ? '#845736' : '#4f6856',
    map: startNomad ? activePbr?.leather.diff : activePbr?.fabric.diff,
    normalMap: startNomad ? activePbr?.leather.normal : activePbr?.fabric.normal,
    normalScale: 0.8,
    mapMix: 0.42,
    roughness: startNomad ? 0.68 : 0.86,
    specularStrength: startNomad ? 0.28 : 0.15,
    hatchStrength: 0.05,
    halftoneStrength: 0.08,
  });
  const accentMat = createComicToonMaterial(globals, {
    color: startNomad ? '#a6462e' : '#e6e0d4',
    map: activePbr?.fabric.diff,
    normalMap: activePbr?.fabric.normal,
    normalScale: 0.5,
    mapMix: 0.25,
    roughness: 0.88,
    specularStrength: 0.12,
    monoResist: 0.25,
  });
  const skinMat = createComicToonMaterial(globals, {
    color: '#dfb390',
    roughness: 0.68,
    subsurface: 0.72,
    specularStrength: 0.16,
    hatchStrength: 0.0,
    halftoneStrength: 0.05,
  });
  const metalMat = createComicToonMaterial(globals, {
    color: '#b4bec8',
    normalMap: activePbr?.metal.normal,
    normalScale: 0.75,
    roughness: 0.24,
    metallic: 0.88,
    specularStrength: 0.92,
  });

  // Seamless hips bridging thighs & torso
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.22, 14), pantsMat);
  hips.scale.set(1.04, 1.0, 0.72);
  hips.position.set(0, 0.88, 0);
  addInkOutline(hips, outlineMat);
  root.add(hips);

  const thighL = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.084, 0.52, 12), pantsMat);
  thighL.position.set(-0.13, 0.66, 0);
  addInkOutline(thighL, outlineMat);
  const thighR = thighL.clone();
  thighR.position.x = 0.13;
  root.add(thighL, thighR, buildRoundedBoot(pantsMat, outlineMat, -0.13), buildRoundedBoot(pantsMat, outlineMat, 0.13));

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.22, 0.62, 14), topMat);
  torso.scale.set(1.05, 1.0, 0.68);
  torso.position.set(0, 1.24, 0);
  addInkOutline(torso, outlineMat);
  root.add(torso);

  // Shirt front / Nomad sash
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.56, 0.06), accentMat);
  sash.position.set(0, 1.24, 0.16);
  addInkOutline(sash, outlineMat);
  root.add(sash);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.18, 12), skinMat);
  neck.position.set(0, 1.60, 0);
  addInkOutline(neck, outlineMat);
  root.add(neck);

  const { headGroup } = buildSculptedComicHead(
    globals,
    outlineMat,
    {
      skin: '#dfb390',
      shade: '#b58460',
      hair: '#694e32',
      eyeColor: '#3f7aa8',
      expression: startNomad ? 'grim' : 'warm',
      beard: startNomad ? 'stubble' : 'none',
      underEyeBags: startNomad,
    },
    anisotropy,
    1.08,
  );
  headGroup.position.set(0, 1.79, 0.02);
  root.add(headGroup);

  const armMatR = startNomad ? skinMat : topMat;
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.35, 1.46, 0);
  const shoulderR = new THREE.Mesh(new THREE.SphereGeometry(0.098, 12, 10), topMat);
  addInkOutline(shoulderR, outlineMat);
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.064, 0.56, 12), armMatR);
  armR.position.set(0.03, -0.26, 0);
  addInkOutline(armR, outlineMat);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 10), skinMat);
  handR.position.set(0.03, -0.56, 0);
  addInkOutline(handR, outlineMat);
  rightArmPivot.add(shoulderR, armR, handR);

  const swordMesh = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.98, 0.018), metalMat);
  swordMesh.position.set(0.04, -0.78, 0.18);
  swordMesh.rotation.x = 1.1;
  swordMesh.visible = startNomad;
  addInkOutline(swordMesh, outlineMat);
  rightArmPivot.add(swordMesh);
  root.add(rightArmPivot);

  const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.098, 12, 10), topMat);
  shoulderL.position.set(-0.35, 1.46, 0);
  addInkOutline(shoulderL, outlineMat);
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.064, 0.56, 12), armMatR);
  armL.position.set(-0.38, 1.20, 0.03);
  addInkOutline(armL, outlineMat);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 10), skinMat);
  handL.position.set(-0.38, 0.90, 0.03);
  addInkOutline(handL, outlineMat);
  root.add(shoulderL, armL, handL);

  const shieldMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 22), metalMat);
  shieldMesh.rotation.z = Math.PI / 2;
  shieldMesh.position.set(-0.46, 1.05, 0.1);
  shieldMesh.visible = startNomad;
  addInkOutline(shieldMesh, outlineMat);
  root.add(shieldMesh);

  const setNomadMode = (on: boolean) => {
    topMat.uniforms.uBaseColor.value.set(on ? '#7c5334' : '#4d6152');
    accentMat.uniforms.uBaseColor.value.set(on ? '#9e432c' : '#e0dbd0');
    shieldMesh.visible = on;
    swordMesh.visible = on;
  };

  return { root, rightArmPivot, shieldMesh, swordMesh, setNomadMode };
}

/**
 * Illustrated stylized character builder for Peggy Carter, James, Reed Richards,
 * Sue Storm, Johnny Storm, Ben Grimm (The Thing), Loki, and Doom's family.
 */
export function buildIllustratedCharacter(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  shadowTex: THREE.CanvasTexture,
  anisotropy: number,
  opts: {
    bodyHex: string;
    accentHex: string;
    chestTex?: THREE.CanvasTexture;
    face: ComicFaceSpec;
    heightScale?: number;
    widthScale?: number;
    skirtDress?: boolean;
    hairStyle?: 'bob' | 'quiff' | 'rolls';
    lokiHorns?: boolean;
  },
): THREE.Group {
  const g = new THREE.Group();
  const hScale = opts.heightScale ?? 1.0;
  const wScale = opts.widthScale ?? 1.0;
  g.add(makeContactShadow(shadowTex, 0.54 * wScale * hScale, 0.48));

  const isRocky = Boolean(opts.face.rocky);
  const bodyTexSet = isRocky ? activePbr?.rock : activePbr?.fabric;
  const bodyMat = opts.chestTex
    ? createComicToonMaterial(globals, {
        color: '#ffffff',
        map: opts.chestTex,
        normalMap: activePbr?.fabric.normal,
        normalScale: 0.5,
        tintInfluence: 0.28,
        roughness: 0.84,
        specularStrength: 0.18,
        hatchStrength: 0.04,
        halftoneStrength: 0.08,
      })
    : createComicToonMaterial(globals, {
        color: opts.bodyHex,
        map: bodyTexSet?.diff,
        normalMap: bodyTexSet?.normal,
        normalScale: isRocky ? 1.25 : 0.6,
        mapMix: isRocky ? 0.62 : 0.32,
        roughness: 0.86,
        specularStrength: 0.16,
      });
  const solidMat = createComicToonMaterial(globals, {
    color: opts.bodyHex,
    map: bodyTexSet?.diff,
    normalMap: bodyTexSet?.normal,
    normalScale: isRocky ? 1.2 : 0.55,
    mapMix: isRocky ? 0.62 : 0.3,
    roughness: 0.86,
    specularStrength: 0.16,
    hatchStrength: 0.05,
    halftoneStrength: 0.08,
  });
  const accentMat = createComicToonMaterial(globals, {
    color: opts.accentHex,
    normalMap: activePbr?.fabric.normal,
    normalScale: 0.5,
    roughness: 0.82,
    specularStrength: 0.18,
  });
  const skinMat = createComicToonMaterial(globals, {
    color: opts.face.skin,
    normalMap: isRocky ? activePbr?.rock.normal : null,
    normalScale: isRocky ? 1.25 : 0.0,
    roughness: isRocky ? 0.88 : 0.68,
    subsurface: isRocky ? 0.0 : 0.72,
    specularStrength: 0.16,
    hatchStrength: 0.0,
    halftoneStrength: 0.05,
  });

  if (opts.skirtDress) {
    // Classic 1950s/60s mid-century pleated dress silhouette (Peggy Carter & Loki robes!)
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.36, 0.90, 16), solidMat);
    skirt.position.y = 0.50;
    addInkOutline(skirt, outlineMat);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.09, 16), accentMat);
    belt.position.y = 0.94;
    g.add(skirt, belt);
  } else {
    // Seamless pelvis/trunks bridging legs directly into torso (ZERO floating gap!)
    const pelvisMat = opts.face.rocky ? accentMat : solidMat;
    const pelvis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.205 * wScale, 0.21 * wScale, 0.24, 14),
      pelvisMat,
    );
    pelvis.scale.set(1.04, 1.0, 0.72);
    pelvis.position.y = 0.85;
    addInkOutline(pelvis, outlineMat);
    g.add(pelvis);

    const legGeo = new THREE.CylinderGeometry(0.09 * wScale, 0.072 * wScale, 0.86, 12);
    const legL = new THREE.Mesh(legGeo, solidMat);
    legL.position.set(-0.115 * wScale, 0.43, 0);
    addInkOutline(legL, outlineMat);
    const legR = legL.clone();
    legR.position.x = 0.115 * wScale;
    g.add(legL, legR);
  }

  // Tapered tailored chest/torso (front panel keeps FF "4" & lapels facing +Z!)
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26 * wScale, 0.195 * wScale, 0.62, 14),
    solidMat,
  );
  torso.scale.set(1.06, 1.0, 0.68);
  torso.position.y = 1.22;
  addInkOutline(torso, outlineMat);
  g.add(torso);
  if (opts.chestTex) {
    addFrontChestPanel(g, 0.26 * wScale, 0.195 * wScale, 0.62, 1.22, 1.06, 0.68, bodyMat);
  }

  // Rounded spherical shoulder joints + seamless tapered arms + hands!
  const shRadius = opts.face.rocky ? 0.135 * wScale : 0.092 * wScale;
  const shoulderGeo = new THREE.SphereGeometry(shRadius, 12, 10);
  const shL = new THREE.Mesh(shoulderGeo, solidMat);
  shL.position.set(-0.285 * wScale, 1.44, 0.0);
  addInkOutline(shL, outlineMat);
  const shR = shL.clone();
  shR.position.x = 0.285 * wScale;

  const armGeo = new THREE.CylinderGeometry(0.074 * wScale, 0.058 * wScale, 0.56, 12);
  const armL = new THREE.Mesh(armGeo, solidMat);
  armL.position.set(-0.315 * wScale, 1.18, 0.01);
  armL.rotation.z = 0.08;
  addInkOutline(armL, outlineMat);
  const armR = armL.clone();
  armR.position.x = 0.315 * wScale;
  armR.rotation.z = -0.08;
  const handGeo = new THREE.SphereGeometry(0.064 * wScale, 10, 10);
  const handL = new THREE.Mesh(handGeo, skinMat);
  handL.position.set(-0.335 * wScale, 0.89, 0.01);
  addInkOutline(handL, outlineMat);
  const handR = handL.clone();
  handR.position.x = 0.335 * wScale;
  g.add(shL, shR, armL, armR, handL, handR);

  // Neck cylinder
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * wScale, 0.072 * wScale, 0.18, 12), skinMat);
  neck.position.y = 1.56;
  addInkOutline(neck, outlineMat);
  g.add(neck);

  // Sculpted expressive comic head
  const { headGroup } = buildSculptedComicHead(
    globals,
    outlineMat,
    opts.face,
    anisotropy,
    opts.face.rocky ? 1.16 : 1.05,
  );
  headGroup.position.set(0, 1.76, 0.015);
  g.add(headGroup);

  // Iconic craggy rounded rocky brow ridges nestled flush above Ben Grimm's blue eyes
  if (opts.face.rocky) {
    const browL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.068, 1), skinMat);
    browL.scale.set(1.38, 0.52, 0.72);
    browL.position.set(-0.072, 0.145, 0.125);
    browL.rotation.z = -0.14;
    addInkOutline(browL, outlineMat);
    const browR = browL.clone();
    browR.position.x = 0.072;
    browR.rotation.z = 0.14;
    const browMid = new THREE.Mesh(new THREE.DodecahedronGeometry(0.05, 1), skinMat);
    browMid.scale.set(1.15, 0.48, 0.68);
    browMid.position.set(0, 0.132, 0.138);
    addInkOutline(browMid, outlineMat);
    headGroup.add(browL, browR, browMid);
  }

  // Loki Season 2 God of Stories sweeping curved gold horned crown!
  if (opts.lokiHorns) {
    const goldMat = createComicToonMaterial(globals, {
      color: '#d4a342',
      specularStrength: 0.78,
      monoResist: 0.3,
    });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.025, 8, 22), goldMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.12, 0);
    headGroup.add(band);

    for (const side of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.12, 0.12, 0.05),
        new THREE.Vector3(side * 0.28, 0.28, 0.12),
        new THREE.Vector3(side * 0.34, 0.48, 0.04),
        new THREE.Vector3(side * 0.22, 0.62, -0.06),
      ]);
      const horn = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.032, 8, false), goldMat);
      addInkOutline(horn, outlineMat);
      headGroup.add(horn);
    }
  }

  // Distinct sculpted hair silhouettes (Peggy vintage curls, Sue 60s blonde bob, Johnny quiff)
  if (opts.hairStyle) {
    const hMat = createComicToonMaterial(globals, { color: opts.face.hair, specularStrength: 0.2 });
    if (opts.hairStyle === 'bob') {
      for (const side of [-1, 1]) {
        const lock = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), hMat);
        lock.scale.set(0.55, 2.05, 1.05);
        lock.position.set(side * 0.145, -0.02, -0.01);
        lock.rotation.z = side * 0.12;
        addInkOutline(lock, outlineMat);
        headGroup.add(lock);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.72), hMat);
      back.position.set(0, 0.02, -0.04);
      back.rotation.x = -0.35;
      addInkOutline(back, outlineMat);
      headGroup.add(back);
    } else if (opts.hairStyle === 'rolls') {
      for (const side of [-1, 1]) {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(0.084, 12, 10), hMat);
        curl.scale.set(0.58, 1.85, 0.96);
        curl.position.set(side * 0.14, -0.03, -0.02);
        curl.rotation.z = side * 0.16;
        addInkOutline(curl, outlineMat);
        headGroup.add(curl);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), hMat);
      back.scale.set(0.96, 1.08, 0.88);
      back.position.set(0, 0.02, -0.055);
      addInkOutline(back, outlineMat);
      headGroup.add(back);
    } else if (opts.hairStyle === 'quiff') {
      const crest = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), hMat);
      crest.scale.set(1.05, 0.65, 1.18);
      crest.position.set(0, 0.215, 0.055);
      crest.rotation.x = -0.22;
      addInkOutline(crest, outlineMat);
      headGroup.add(crest);
    }
  }

  g.scale.setScalar(hScale);
  return g;
}

export function buildTvaLabScene(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  shadowTex: THREE.CanvasTexture,
  anisotropy: number,
): TvaLabRig {
  const root = new THREE.Group();

  const deskMat = createComicToonMaterial(globals, {
    color: '#7c5838',
    map: activePbr?.wood.diff,
    normalMap: activePbr?.wood.normal,
    normalScale: 1.0,
    mapMix: 0.72,
    roughness: 0.68,
    specularStrength: 0.25,
  });
  const brassMat = createComicToonMaterial(globals, {
    color: '#d49d44',
    map: activePbr?.metal.diff,
    normalMap: activePbr?.metal.normal,
    normalScale: 0.75,
    mapMix: 0.38,
    roughness: 0.28,
    metallic: 0.86,
    specularStrength: 0.9,
    rimStrength: 0.48,
  });
  const stoneMat = createComicToonMaterial(globals, {
    color: '#9c8b70',
    map: activePbr?.marble.diff,
    normalMap: activePbr?.marble.normal,
    normalScale: 0.9,
    mapRepeat: [1, 2],
    mapMix: 0.65,
    roughness: 0.72,
    specularStrength: 0.22,
  });

  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 5.2, 10), stoneMat);
    col.position.set(i * 2.4, 2.6, -2.9);
    addInkOutline(col, outlineMat);
    root.add(col);
  }

  const portalFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.2, 0.25), brassMat);
  portalFrame.position.set(-1.7, 1.6, -0.75);
  addInkOutline(portalFrame, outlineMat);
  root.add(portalFrame);

  const portalMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.92, 2.86),
    createEnergyShaderMaterial(globals, '#d97a26', '#ffe399', 0.92, 2.1),
  );
  portalMesh.position.set(-1.7, 1.6, -0.6);
  root.add(portalMesh);

  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({ map: createTvaDialTexture(anisotropy) }),
  );
  dial.position.set(-1.7, 3.65, -0.58);
  root.add(dial);

  // Grounded Steve ("suburban dad") & mid-century Peggy Carter!
  const steveGroup = buildSteveFigure(globals, outlineMat, shadowTex, false, anisotropy).root;
  steveGroup.position.set(-2.05, 0, -0.05);
  root.add(steveGroup);

  const peggyGroup = buildIllustratedCharacter(globals, outlineMat, shadowTex, anisotropy, {
    bodyHex: '#962e2a',
    accentHex: '#d9c59e',
    skirtDress: true,
    hairStyle: 'rolls',
    heightScale: 0.95,
    face: {
      skin: '#e8c1a0',
      shade: '#bc8e6b',
      hair: '#42281c',
      eyeColor: '#4c3424',
      expression: 'warm',
      lipstick: true,
    },
  });
  peggyGroup.position.set(-1.26, 0, 0.08);
  root.add(peggyGroup);

  const arcRing = new THREE.Group();
  arcRing.position.set(1.9, 1.85, -1.25);
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.14, 12, 32), brassMat);
  addInkOutline(outerRing, outlineMat);
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.065, 10, 28),
    createEnergyShaderMaterial(globals, '#43d98d', '#d9ffe6', 0.9, 3.4),
  );
  arcRing.add(outerRing, innerRing);
  root.add(arcRing);

  const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.8), deskMat);
  consoleBase.position.set(1.9, 0.325, -1.25);
  addInkOutline(consoleBase, outlineMat);
  root.add(consoleBase);

  const doomRig = buildDoomFigure(globals, outlineMat, shadowTex, false, anisotropy);
  doomRig.root.position.set(1.9, 0, -0.45);
  doomRig.maskPivot.visible = false;
  doomRig.scarGroup.visible = false;
  root.add(doomRig.root);

  const familySilhouettes = new THREE.Group();
  const wife = buildIllustratedCharacter(globals, outlineMat, shadowTex, anisotropy, {
    bodyHex: '#3f5266',
    accentHex: '#d9b589',
    skirtDress: true,
    heightScale: 0.92,
    face: {
      skin: '#e2b997',
      shade: '#b58460',
      hair: '#2b201a',
      eyeColor: '#3f5266',
      expression: 'warm',
      lipstick: true,
    },
  });
  wife.position.set(2.9, 0, -0.65);
  const son = buildIllustratedCharacter(globals, outlineMat, shadowTex, anisotropy, {
    bodyHex: '#6b4d34',
    accentHex: '#d9a452',
    heightScale: 0.56,
    face: {
      skin: '#e5be9e',
      shade: '#ba8b66',
      hair: '#2b201a',
      eyeColor: '#3d2c20',
      expression: 'warm',
      freckles: true,
    },
  });
  son.position.set(3.45, 0, -0.45);
  familySilhouettes.add(wife, son);
  root.add(familySilhouettes);

  const blastCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 20, 20),
    createEnergyShaderMaterial(globals, '#ff6d24', '#fff5cc', 0.95, 7.5),
  );
  blastCore.position.set(1.9, 1.65, -0.45);
  blastCore.visible = false;
  root.add(blastCore);

  return {
    root,
    portalMesh,
    arcRing,
    steveGroup,
    peggyGroup,
    doomRig,
    familySilhouettes,
    blastCore,
  };
}

export function buildYggdrasilScene(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  shadowTex: THREE.CanvasTexture,
  anisotropy = 4,
): YggdrasilRig {
  const root = new THREE.Group();

  const barkMat = createComicToonMaterial(globals, {
    color: '#345844',
    map: activePbr?.bark.diff,
    normalMap: activePbr?.bark.normal,
    normalScale: 1.35,
    mapRepeat: [2, 6],
    mapMix: 0.78,
    roughness: 0.9,
    specularStrength: 0.16,
    rimStrength: 0.55,
  });
  const branchMat = createEnergyShaderMaterial(globals, '#27b878', '#d4ffab', 0.88, 1.8);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pts = [
      new THREE.Vector3(Math.cos(a) * 1.4, -0.2, Math.sin(a) * 1.4),
      new THREE.Vector3(Math.cos(a + 0.5) * 0.65, 1.8, Math.sin(a + 0.5) * 0.65),
      new THREE.Vector3(Math.cos(a + 1.0) * 0.55, 3.6, Math.sin(a + 1.0) * 0.55),
      new THREE.Vector3(Math.cos(a + 1.4) * 2.6, 5.8, Math.sin(a + 1.4) * 2.2),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.28, 10, false), barkMat);
    addInkOutline(tube, outlineMat);
    root.add(tube);

    const vein = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.08, 8, false), branchMat);
    vein.position.y = 0.08;
    root.add(vein);
  }

  const leafGeo = new THREE.IcosahedronGeometry(0.45, 0);
  const leafMat = createComicToonMaterial(globals, {
    color: '#46c489',
    emissive: '#1e6e4a',
    emissiveIntensity: 0.35,
    rimStrength: 0.6,
  });
  const count = 48;
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 * 3;
    const rad = 1.1 + ((i * 7) % 10) * 0.32;
    const h = 4.2 + ((i * 11) % 7) * 0.42;
    dummy.position.set(Math.cos(ang) * rad, h, Math.sin(ang) * rad * 0.78);
    const sc = 0.65 + ((i * 13) % 5) * 0.16;
    dummy.scale.setScalar(sc);
    dummy.rotation.set(i * 0.4, i * 0.8, 0);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
  }
  leaves.instanceMatrix.needsUpdate = true;
  leaves.computeBoundingSphere();
  root.add(leaves);

  const heartGroup = new THREE.Group();
  heartGroup.position.set(0, 2.95, 0.25);
  const heartMat = createEnergyShaderMaterial(globals, '#2cff9c', '#fff4a3', 0.96, 4.2);
  const heartCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 1), heartMat);
  heartGroup.add(heartCore);
  const cageRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.045, 10, 28), branchMat);
  const cageRing2 = cageRing1.clone();
  cageRing2.rotation.y = Math.PI / 2;
  heartGroup.add(cageRing1, cageRing2);
  root.add(heartGroup);

  // Loki — God of Stories (Season 2 green layered robes + grand sweeping gold horns!)
  const lokiGroup = new THREE.Group();
  lokiGroup.position.set(-1.35, 0, 0.9);
  const lokiBody = buildIllustratedCharacter(globals, outlineMat, shadowTex, anisotropy, {
    bodyHex: '#18422b',
    accentHex: '#d4a342',
    skirtDress: true,
    heightScale: 0.98,
    lokiHorns: true,
    face: {
      skin: '#e0c6b1',
      shade: '#ad907b',
      hair: '#17171a',
      eyeColor: '#48a87c',
      expression: 'grim',
      underEyeBags: true,
    },
  });
  lokiGroup.add(lokiBody);
  root.add(lokiGroup);

  const doomSilhouette = buildDoomFigure(globals, outlineMat, shadowTex, false, anisotropy);
  doomSilhouette.root.position.set(1.2, 0, 0.85);
  doomSilhouette.root.rotation.y = -0.6;
  root.add(doomSilhouette.root);

  return { root, heartGroup, heartMat, lokiGroup, doomSilhouette, leaves };
}

export function buildMultiverseScene(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  anisotropy: number,
): MultiverseRig {
  const root = new THREE.Group();

  const makeEarth = (
    name: string,
    sub: string,
    ocean: string,
    land: string,
    accent: string,
    radius = 0.95,
  ) => {
    const g = new THREE.Group();
    const mat = createEarthShaderMaterial(globals, ocean, land, accent);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), mat);
    addInkOutline(sphere, outlineMat);
    g.add(sphere);

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.24, 0.022, 8, 40),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.65 }),
    );
    orbit.rotation.x = 1.25;
    g.add(orbit);

    const badgeTex = createEarthBadgeTexture(name, sub, accent, anisotropy);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false }),
    );
    sprite.scale.set(2.0, 0.62, 1);
    sprite.position.set(0, -radius - 0.56, 0.2);
    g.add(sprite);

    return { group: g, mat };
  };

  const e616 = makeEarth('EARTH-616', 'SURVIVES', '#2b5876', '#4a9e6b', '#59d2ff', 0.92);
  e616.group.position.set(-2.35, 0.4, 0);
  root.add(e616.group);

  const e828 = makeEarth('EARTH-828', 'SURVIVES', '#31576e', '#c9a659', '#f5b942', 0.92);
  e828.group.position.set(2.35, 0.4, 0);
  root.add(e828.group);

  const e10005 = makeEarth('EARTH-10005', 'COLLAPSING', '#592929', '#a65e44', '#ff5d4d', 1.05);
  e10005.group.position.set(0, 0.55, 0.6);
  root.add(e10005.group);

  const shardCount = 54;
  const shardGeo = new THREE.TetrahedronGeometry(0.18, 0);
  const shardMat = createComicToonMaterial(globals, {
    color: '#c95e42',
    emissive: '#ff4221',
    emissiveIntensity: 0.42,
    monoResist: 0.6,
  });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
  const shardSeeds: MultiverseRig['shardSeeds'] = [];
  for (let i = 0; i < shardCount; i++) {
    const theta = (i * 2.39996) % (Math.PI * 2);
    const phi = Math.acos(1 - (2 * (i + 0.5)) / shardCount);
    const dir = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.cos(phi),
      Math.sin(phi) * Math.sin(theta),
    ).normalize();
    shardSeeds.push({
      dir,
      speed: 1.6 + ((i * 19) % 10) * 0.35,
      spin: new THREE.Vector3((i % 5) * 0.6, ((i + 2) % 5) * 0.5, ((i + 1) % 4) * 0.7),
      base: dir.clone().multiplyScalar(0.85),
    });
  }
  shards.frustumCulled = false;
  root.add(shards);

  const mergeCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 20, 20),
    createEnergyShaderMaterial(globals, '#4cd996', '#fff2a6', 0.9, 4.5),
  );
  mergeCore.position.set(0, 0.4, 0);
  mergeCore.visible = false;
  root.add(mergeCore);

  return {
    root,
    earth616: e616.group,
    earth828: e828.group,
    earth10005: e10005.group,
    earth10005Mat: e10005.mat,
    shards,
    shardSeeds,
    mergeCore,
  };
}

export function buildMjolnirSacrificeScene(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  shadowTex: THREE.CanvasTexture,
  anisotropy = 4,
): MjolnirSceneRig {
  const root = new THREE.Group();

  const steveRig = buildSteveFigure(globals, outlineMat, shadowTex, false, anisotropy);
  steveRig.root.position.set(-1.35, 0, -0.35);
  steveRig.root.rotation.y = 0.78;
  root.add(steveRig.root);

  const mjolnirProp = buildMjolnirMesh(globals, outlineMat);
  mjolnirProp.position.set(0.15, 0.06, 0.8);
  mjolnirProp.rotation.set(0.32, 0.6, -0.52);
  mjolnirProp.scale.setScalar(1.38);
  root.add(mjolnirProp);

  const doomRig = buildDoomFigure(globals, outlineMat, shadowTex, false, anisotropy);
  doomRig.root.position.set(1.65, 0, -1.0);
  doomRig.root.rotation.y = -0.6;
  root.add(doomRig.root);

  const altarMat = createComicToonMaterial(globals, {
    color: '#62526a',
    map: activePbr?.rock.diff,
    normalMap: activePbr?.rock.normal,
    normalScale: 1.2,
    mapMix: 0.72,
    roughness: 0.85,
    specularStrength: 0.18,
  });
  const altar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.65, 1.0), altarMat);
  altar.position.set(0.55, 0.325, -1.1);
  addInkOutline(altar, outlineMat);
  root.add(altar);

  const jamesGroup = buildIllustratedCharacter(globals, outlineMat, shadowTex, anisotropy, {
    bodyHex: '#8f6544',
    accentHex: '#f5b942',
    heightScale: 0.56,
    face: {
      skin: '#e5be9e',
      shade: '#ba8b66',
      hair: '#6e5034',
      eyeColor: '#487ca8',
      expression: 'shock',
      freckles: true,
    },
  });
  jamesGroup.position.set(0.55, 0.65, -1.1);
  root.add(jamesGroup);

  const soulPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.78, 9.0, 18, 1, true),
    createEnergyShaderMaterial(globals, '#ef6351', '#fff0a6', 0.82, 3.8),
  );
  soulPillar.position.set(0.55, 4.5, -1.1);
  soulPillar.visible = false;
  root.add(soulPillar);

  const mergeOrbs = new THREE.Group();
  mergeOrbs.position.set(0.55, 4.2, -1.1);
  const orbA = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 22, 18),
    createEarthShaderMaterial(globals, '#2b5876', '#4a9e6b', '#59d2ff'),
  );
  orbA.position.x = -1.6;
  const orbB = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 22, 18),
    createEarthShaderMaterial(globals, '#31576e', '#c9a659', '#f5b942'),
  );
  orbB.position.x = 1.6;
  mergeOrbs.add(orbA, orbB);
  mergeOrbs.visible = false;
  root.add(mergeOrbs);

  return { root, steveRig, mjolnirProp, doomRig, jamesGroup, soulPillar, mergeOrbs };
}

export function buildBattleworldScene(
  globals: ComicShaderGlobals,
  outlineMat: THREE.ShaderMaterial,
  shadowTex: THREE.CanvasTexture,
  anisotropy = 4,
): BattleworldRig {
  const root = new THREE.Group();

  const marbleMat = createComicToonMaterial(globals, {
    color: '#f2ece0',
    map: activePbr?.marble.diff,
    normalMap: activePbr?.marble.normal,
    normalScale: 0.85,
    mapRepeat: [2, 2],
    mapMix: 0.72,
    roughness: 0.42,
    specularStrength: 0.48,
    hatchStrength: 0.05,
    halftoneStrength: 0.08,
  });
  const goldMat = createComicToonMaterial(globals, {
    color: '#d9a642',
    normalMap: activePbr?.metal.normal,
    normalScale: 0.45,
    roughness: 0.24,
    metallic: 0.88,
    specularStrength: 0.94,
    monoResist: 0.2,
  });
  const bannerMat = createComicToonMaterial(globals, {
    color: '#2d5e80',
    map: activePbr?.fabric.diff,
    normalMap: activePbr?.fabric.normal,
    normalScale: 0.65,
    mapMix: 0.42,
    roughness: 0.88,
    doubleSided: true,
  });

  for (let i = 0; i < 3; i++) {
    const w = 9.0 - i * 2.1;
    const d = 5.4 - i * 1.1;
    const step = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, d), marbleMat);
    step.position.set(0, 0.275 + i * 0.55, -1.6 - i * 0.2);
    addInkOutline(step, outlineMat);
    root.add(step);
  }

  for (let i = -3; i <= 3; i++) {
    if (Math.abs(i) === 1) continue;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 7.6, 12), marbleMat);
    col.position.set(i * 2.2, 3.8, -4.6);
    addInkOutline(col, outlineMat);
    root.add(col);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 1.05), goldMat);
    cap.position.set(i * 2.2, 7.6, -4.6);
    root.add(cap);

    if (Math.abs(i) === 2) {
      const banner = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.4, 0.06), bannerMat);
      banner.position.set(i * 2.2, 4.9, -4.0);
      addInkOutline(banner, outlineMat);
      root.add(banner);
    }
  }

  const throneBack = new THREE.Mesh(new THREE.BoxGeometry(1.95, 3.25, 0.36), goldMat);
  throneBack.position.set(0, 3.28, -2.45);
  addInkOutline(throneBack, outlineMat);
  const throneSeat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.58, 0.95), marbleMat);
  throneSeat.position.set(0, 1.92, -2.18);
  addInkOutline(throneSeat, outlineMat);
  root.add(throneBack, throneSeat);

  // God Emperor Doom standing commanding on the dais
  const emperorDoom = buildDoomFigure(globals, outlineMat, shadowTex, true, anisotropy);
  emperorDoom.root.position.set(0, 1.65, -1.32);
  root.add(emperorDoom.root);

  // Fantastic Four movie-accurate retro-60s blue/white "4" knit uniforms (+ Reed's Doomsday white coat!)
  const ffReedTex = createFFSuitTexture('#2a6b9e', true, anisotropy);
  const ffStandardTex = createFFSuitTexture('#2e73ab', false, anisotropy);

  // Reed Richards (Pedro Pascal — silver temples, trimmed goatee, white over-jacket over FF blue suit!)
  const reedGroup = buildIllustratedCharacter(globals, outlineMat, shadowTex, anisotropy, {
    bodyHex: '#2a6b9e',
    accentHex: '#f2eee4',
    chestTex: ffReedTex,
    heightScale: 1.0,
    face: {
      skin: '#d9ad8c',
      shade: '#ac7d5d',
      hair: '#2a221d',
      eyeColor: '#3f2e22',
      expression: 'smirk',
      beard: 'goatee',
      templesSilver: true,
    },
  });
  reedGroup.position.set(-2.15, 0.55, -0.35);
  reedGroup.rotation.y = 0.4;
  root.add(reedGroup);

  const ffCourt = new THREE.Group();
  // Sue Storm (Vanessa Kirby — 60s blonde bob, blue & white FF knit suit)
  const sue = buildIllustratedCharacter(globals, outlineMat, shadowTex, anisotropy, {
    bodyHex: '#2e73ab',
    accentHex: '#f2eee4',
    chestTex: ffStandardTex,
    hairStyle: 'bob',
    heightScale: 0.94,
    face: {
      skin: '#e8c4a6',
      shade: '#bf9372',
      hair: '#d6ab56',
      eyeColor: '#4c88b5',
      expression: 'warm',
      lipstick: true,
    },
  });
  sue.position.set(-1.35, 1.1, -1.25);

  // Johnny Storm (Joseph Quinn — dirty-blonde 60s hair, blue & white FF knit suit)
  const johnny = buildIllustratedCharacter(globals, outlineMat, shadowTex, anisotropy, {
    bodyHex: '#2e73ab',
    accentHex: '#f2eee4',
    chestTex: ffStandardTex,
    hairStyle: 'quiff',
    heightScale: 0.98,
    face: {
      skin: '#e5bc9c',
      shade: '#ba8d6c',
      hair: '#8f693e',
      eyeColor: '#3d6d8f',
      expression: 'smirk',
    },
  });
  johnny.position.set(1.45, 1.1, -1.25);

  // Ben Grimm / The Thing (Ebon Moss-Bachrach — bulky vivid orange cracked stone hide & blue shorts!)
  const ben = buildIllustratedCharacter(globals, outlineMat, shadowTex, anisotropy, {
    bodyHex: '#e38439',
    accentHex: '#285e8c',
    heightScale: 1.06,
    widthScale: 1.38,
    face: {
      skin: '#e38439',
      shade: '#a3551f',
      hair: '#a3551f',
      eyeColor: '#59a6d9',
      expression: 'stern',
      rocky: true,
    },
  });
  ben.position.set(2.45, 0.55, -0.35);
  ffCourt.add(sue, johnny, ben);
  root.add(ffCourt);

  const crowdGeo = new THREE.CylinderGeometry(0.18, 0.24, 1.15, 8);
  const crowdMat = createComicToonMaterial(globals, { color: '#3b3936', hatchScale: 0.2 });
  const crowdCount = 42;
  const crowd = new THREE.InstancedMesh(crowdGeo, crowdMat, crowdCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < crowdCount; i++) {
    const row = Math.floor(i / 14);
    const col = i % 14;
    const x = (col - 6.5) * 0.95 + (row % 2) * 0.4;
    const z = 3.2 + row * 1.15;
    dummy.position.set(x, 0.58, z);
    dummy.scale.set(1, 0.85 + ((i * 7) % 4) * 0.1, 1);
    dummy.updateMatrix();
    crowd.setMatrixAt(i, dummy.matrix);
  }
  crowd.instanceMatrix.needsUpdate = true;
  crowd.computeBoundingSphere();
  root.add(crowd);

  const arenaPit = new THREE.Group();
  arenaPit.position.set(5.4, 0, 4.6);
  const pitWallMat = createComicToonMaterial(globals, {
    color: '#c98a52',
    map: activePbr?.sand.diff,
    normalMap: activePbr?.sand.normal,
    normalScale: 1.25,
    mapRepeat: [4, 1],
    mapMix: 0.78,
    roughness: 0.9,
  });
  const pitRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.34, 10, 28), pitWallMat);
  pitRing.rotation.x = Math.PI / 2;
  pitRing.position.y = 0.3;
  addInkOutline(pitRing, outlineMat);
  arenaPit.add(pitRing);

  const nomadRig = buildSteveFigure(globals, outlineMat, shadowTex, true, anisotropy);
  nomadRig.root.rotation.y = 0.32;
  arenaPit.add(nomadRig.root);
  root.add(arenaPit);

  return { root, emperorDoom, reedGroup, ffCourt, crowd, nomadRig, arenaPit };
}
