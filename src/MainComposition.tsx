import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { Audio } from '@remotion/media';
import {
  AbsoluteFill,
  Sequence,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  evaluateCameraState,
  getActiveCaption,
  getActiveShot,
  getBlendedPalette,
} from './scene/timeline';
import { SFX_CUES, SFX_URLS } from './scene/sfx';
import { applyStageAtTime, createDoomsdayStage } from './scene/stage';

const VOICEOVER_ASSET = 'assets/aistudio/doomsday-voiceover_8e833256.wav';

function toPublicPath(url: string): string {
  return url.replace(/^\/+/, '');
}

interface StageSceneProps {
  time: number;
}

/**
 * Deterministic R3F inner component for Remotion CPU SwANGLE rendering:
 * - Creates RoomEnvironment PMREM lighting + all 8 PBR stages synchronously in useMemo()
 * - Waits for Poly Haven PBR textures via delayRender() / continueRender() with safe fallback
 * - Applies camera, shader uniforms, and stage rigs inside useLayoutEffect() before WebGL draws
 * - Zero useFrame() and zero setState() inside effects
 */
const StageScene: React.FC<StageSceneProps> = ({ time }) => {
  const { gl, scene, camera } = useThree();
  const handleRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  const stage = useMemo(() => {
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;

    const pmrem = new THREE.PMREMGenerator(gl);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const releaseRender = () => {
      if (!doneRef.current && handleRef.current !== null) {
        doneRef.current = true;
        continueRender(handleRef.current);
        handleRef.current = null;
      }
    };

    if (typeof window !== 'undefined' && handleRef.current === null && !doneRef.current) {
      handleRef.current = delayRender('loading-doomsday-pbr-textures');
    }

    const built = createDoomsdayStage(scene, {
      maxAnisotropy: gl.capabilities.getMaxAnisotropy(),
      isSoftwareGl: true,
      onTexturesReady: releaseRender,
      resolveAssetUrl: (relPath) => staticFile(relPath),
    });

    // Apply Frame 0 immediately so initial render has full lighting & pose
    applyStageAtTime(built, scene, camera as THREE.PerspectiveCamera, time, {
      updateCamera: true,
      exposureTarget: gl,
    });

    return { built, envTarget, releaseRender };
  }, [gl, scene, camera]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      stage.releaseRender();
    }, 10000);
    return () => {
      window.clearTimeout(timer);
      stage.releaseRender();
      stage.built.dispose();
      stage.envTarget.dispose();
    };
  }, [stage]);

  useLayoutEffect(() => {
    applyStageAtTime(stage.built, scene, camera as THREE.PerspectiveCamera, time, {
      updateCamera: true,
      exposureTarget: gl,
    });
  }, [stage, scene, camera, gl, time]);

  return null;
};

export const MainComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const time = frame / fps;

  // Responsive scale factor so Draft Preview (0.5x, 540x960) matches Full 9:16 Reel (1080x1920)
  const uiScale = width / 1080;

  // Pure synchronous calculation of overlays & captions (zero per-frame setState)
  const { shot } = getActiveShot(time);
  const palette = getBlendedPalette(time);
  const caption = getActiveCaption(time);
  const cam = evaluateCameraState(time);

  const hasCaption = caption.before + caption.highlight + caption.after !== '';

  const ambientVol =
    shot.scene === 'void_pod' || shot.scene === 'yggdrasil' || shot.scene === 'multiverse'
      ? 0.08
      : shot.scene === 'tva_lab'
        ? 0.055
        : shot.scene === 'latveria_duel'
          ? 0.065
          : 0.04;

  // Ensure web fonts settle cleanly before headless capture
  const fontHandleRef = useRef<number | null>(null);
  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts?.ready) return;
    let cancelled = false;
    const handle = delayRender('loading-doomsday-fonts');
    fontHandleRef.current = handle;
    const timer = window.setTimeout(() => {
      if (!cancelled && fontHandleRef.current !== null) {
        continueRender(fontHandleRef.current);
        fontHandleRef.current = null;
      }
    }, 4000);
    document.fonts.ready.finally(() => {
      window.clearTimeout(timer);
      if (!cancelled && fontHandleRef.current !== null) {
        continueRender(fontHandleRef.current);
        fontHandleRef.current = null;
      }
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (fontHandleRef.current !== null) {
        continueRender(fontHandleRef.current);
        fontHandleRef.current = null;
      }
    };
  }, []);

  return (
    <AbsoluteFill style={{ backgroundColor: '#111319', overflow: 'hidden' }}>
      {/* Narration voiceover WAV */}
      <Audio src={staticFile(VOICEOVER_ASSET)} />

      {/* Subtle real-recorded CC0 ambient bed */}
      <Audio src={staticFile(toPublicPath(SFX_URLS.portal_amb))} loop volume={ambientVol} />

      {/* Real CC0 recorded SFX cues placed deterministically on the timeline */}
      {SFX_CUES.map((cue) => (
        <Sequence key={cue.id} from={Math.max(0, Math.round(cue.time * fps))} layout="none">
          <Audio
            src={staticFile(toPublicPath(SFX_URLS[cue.sfx]))}
            volume={cue.volume}
            playbackRate={cue.rate ?? 1}
          />
        </Sequence>
      ))}

      {/* Deterministic 3D WebGL scene */}
      <ThreeCanvas
        width={width}
        height={height}
        dpr={1}
        camera={{ fov: 50, near: 0.1, far: 180, position: [6.2, 2.0, 9.2] }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <StageScene time={time} />
      </ThreeCanvas>

      {/* Radial vignette iris responding to dramatic tension */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(8, 9, 12, 0.86) 100%)',
          opacity: Math.max(0.18, palette.iris * 0.92),
        }}
      />

      {/* Crisp graphic comic panel border on cutaway/exposition beats */}
      {palette.panelFrame > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            opacity: palette.panelFrame,
            boxShadow: `inset 0 0 0 ${Math.round(22 * uiScale)}px #ece4d2, inset 0 0 0 ${Math.round(30 * uiScale)}px #121215`,
          }}
        />
      )}

      {/* Impact flash on blast / mask-freeze / crash frames */}
      {cam.flashStrength > 0.02 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            backgroundColor: cam.flashColor,
            opacity: cam.flashStrength * 0.72,
          }}
        />
      )}

      {/* Bold comic captions synced to exact narration beats in 9:16 Reel safe zone */}
      {hasCaption && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: `${Math.round(210 * uiScale)}px`,
            display: 'flex',
            justifyContent: 'center',
            paddingLeft: `${Math.round(52 * uiScale)}px`,
            paddingRight: `${Math.round(52 * uiScale)}px`,
            pointerEvents: 'none',
          }}
        >
          <p
            style={{
              maxWidth: `${Math.round(960 * uiScale)}px`,
              textAlign: 'center',
              fontFamily: '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
              fontWeight: 800,
              fontSize: `${Math.round(36 * uiScale)}px`,
              lineHeight: 1.15,
              letterSpacing: '-0.01em',
              color: '#faf7f0',
              margin: 0,
              textWrap: 'balance',
              textShadow: `${-2.5 * uiScale}px ${-2.5 * uiScale}px 0 #111111, ${2.5 * uiScale}px ${-2.5 * uiScale}px 0 #111111, ${-2.5 * uiScale}px ${2.5 * uiScale}px 0 #111111, ${2.5 * uiScale}px ${2.5 * uiScale}px 0 #111111, 0 ${3.5 * uiScale}px 0 #111111, 0 ${6 * uiScale}px ${16 * uiScale}px rgba(0, 0, 0, 0.6)`,
            }}
          >
            {caption.before}
            {caption.highlight && (
              <span style={{ color: caption.color }}>{caption.highlight}</span>
            )}
            {caption.after}
          </p>
        </div>
      )}
    </AbsoluteFill>
  );
};
