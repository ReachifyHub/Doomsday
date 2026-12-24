import * as THREE from 'three';

export interface PbrTextureSet {
  diff: THREE.Texture;
  normal: THREE.Texture;
}

export type PbrMaterialKey =
  | 'wood'
  | 'marble'
  | 'rock'
  | 'metal'
  | 'bark'
  | 'sand'
  | 'fabric'
  | 'leather';

const PBR_PATHS: Record<PbrMaterialKey, { diff: string; normal: string }> = {
  wood: {
    diff: 'assets/textures/brown_planks_04_diff.jpg',
    normal: 'assets/textures/brown_planks_04_nor.jpg',
  },
  marble: {
    diff: 'assets/textures/marble_01_diff.jpg',
    normal: 'assets/textures/marble_01_nor.jpg',
  },
  rock: {
    diff: 'assets/textures/dark_rock_diff.jpg',
    normal: 'assets/textures/dark_rock_nor.jpg',
  },
  metal: {
    diff: 'assets/textures/metal_plate_02_diff.jpg',
    normal: 'assets/textures/metal_plate_02_nor.jpg',
  },
  bark: {
    diff: 'assets/textures/bark_brown_01_diff.jpg',
    normal: 'assets/textures/bark_brown_01_nor.jpg',
  },
  sand: {
    diff: 'assets/textures/dry_ground_01_diff.jpg',
    normal: 'assets/textures/dry_ground_01_nor.jpg',
  },
  fabric: {
    diff: 'assets/textures/fabric_pattern_05_diff.jpg',
    normal: 'assets/textures/fabric_pattern_05_nor.jpg',
  },
  leather: {
    diff: 'assets/textures/brown_leather_diff.jpg',
    normal: 'assets/textures/brown_leather_nor.jpg',
  },
};

export interface PbrLibrary {
  wood: PbrTextureSet;
  marble: PbrTextureSet;
  rock: PbrTextureSet;
  metal: PbrTextureSet;
  bark: PbrTextureSet;
  sand: PbrTextureSet;
  fabric: PbrTextureSet;
  leather: PbrTextureSet;
  dispose: () => void;
}

/**
 * Loads real CC0 Poly Haven 1K PBR diffuse + OpenGL normal textures once,
 * configured with RepeatWrapping, proper color spaces, and max anisotropy.
 * Optional resolveUrl lets Remotion pass staticFile() cleanly.
 */
export function loadPbrLibrary(
  anisotropy: number,
  onReady?: () => void,
  resolveUrl: (relPath: string) => string = (relPath) => `/${relPath}`,
): PbrLibrary {
  const manager = new THREE.LoadingManager(
    () => {
      onReady?.();
    },
    undefined,
    () => {
      // Ensure failed textures never stall delayRender permanently
      onReady?.();
    },
  );
  const loader = new THREE.TextureLoader(manager);
  const allTextures: THREE.Texture[] = [];

  const loadTex = (relPath: string, isColor: boolean): THREE.Texture => {
    const tex = loader.load(resolveUrl(relPath));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = Math.min(8, Math.max(1, anisotropy));
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    allTextures.push(tex);
    return tex;
  };

  const makeSet = (key: PbrMaterialKey): PbrTextureSet => ({
    diff: loadTex(PBR_PATHS[key].diff, true),
    normal: loadTex(PBR_PATHS[key].normal, false),
  });

  return {
    wood: makeSet('wood'),
    marble: makeSet('marble'),
    rock: makeSet('rock'),
    metal: makeSet('metal'),
    bark: makeSet('bark'),
    sand: makeSet('sand'),
    fabric: makeSet('fabric'),
    leather: makeSet('leather'),
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
