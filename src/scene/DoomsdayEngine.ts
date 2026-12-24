import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AUDIO_DURATION,
  SceneId,
  evaluateCameraState,
  getActiveCaption,
  getActiveShot,
  getBlendedPalette,
} from './timeline';
import { RealSfxPlayer } from './sfx';
import { DoomsdayStage, applyStageAtTime, createDoomsdayStage } from './stage';

export interface EngineSnapshot {
  time: number;
  duration: number;
  playing: boolean;
  muted: boolean;
  freeCam: boolean;
  sceneId: SceneId;
  actTitle: string;
  shotId: string;
  stamp?: string;
  stampSub?: string;
  captionBefore: string;
  captionHighlight: string;
  captionAfter: string;
  captionColor: string;
  panelFrame: number;
  iris: number;
  accent: string;
  flashStrength: number;
  flashColor: string;
  monochrome: number;
  audioReady: boolean;
  hasInteracted: boolean;
}

const VOICEOVER_URL = '/assets/aistudio/doomsday-voiceover_8e833256.wav';

export class DoomsdayEngine {
  private container: HTMLElement;
  private onSnapshot: (snap: EngineSnapshot) => void;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private stage: DoomsdayStage;
  private audio: HTMLAudioElement;
  private sfx: RealSfxPlayer;

  private time = 0;
  private playing = false;
  private muted = false;
  private freeCam = false;
  private hasInteracted = false;
  private audioReady = false;
  private lastTickMs = 0;
  private lastHudEmitMs = 0;
  private frameId = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    onSnapshot: (snap: EngineSnapshot) => void,
    initialTime = 0,
  ) {
    this.container = container;
    this.onSnapshot = onSnapshot;
    this.time = Math.max(0, Math.min(AUDIO_DURATION, initialTime));

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'doomsday-canvas');
    container.appendChild(this.renderer.domElement);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    this.scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 180);
    this.camera.position.set(6.2, 2.0, 9.2);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxDistance = 24;
    this.controls.minDistance = 1.1;
    this.controls.enabled = false;

    this.stage = createDoomsdayStage(this.scene, {
      maxAnisotropy: maxAniso,
      isSoftwareGl: this.isSoftwareGl,
      onTexturesReady: () => {
        if (!this.disposed) {
          this.renderer.render(this.scene, this.camera);
        }
      },
    });
    this.sfx = new RealSfxPlayer();

    this.audio = new Audio(VOICEOVER_URL);
    this.audio.preload = 'auto';
    this.audio.addEventListener('canplaythrough', () => {
      this.audioReady = true;
      this.emitSnapshot(true);
    });
    this.audio.addEventListener('ended', () => {
      this.playing = false;
      this.time = AUDIO_DURATION;
      this.emitSnapshot(true);
    });

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.applyState(this.time);
    this.emitSnapshot(true);
    this.renderer.render(this.scene, this.camera);

    this.lastTickMs = performance.now();
    this.scheduleNextFrame();
  }

  private applyState(t: number): void {
    applyStageAtTime(this.stage, this.scene, this.camera, t, {
      updateCamera: !this.freeCam,
      exposureTarget: this.renderer,
      controlsTarget: this.freeCam ? undefined : this.controls.target,
    });
  }

  private handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (!this.playing) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (sync && state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(() => this.tick(), 80);
        }
      };
      this.frameId = window.setTimeout(poll, 8);
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private tick(): void {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.1, Math.max(0.001, (now - this.lastTickMs) / 1000));
    this.lastTickMs = now;

    if (this.playing) {
      if (!this.audio.paused && Number.isFinite(this.audio.currentTime) && !this.muted) {
        this.time = Math.min(AUDIO_DURATION, this.audio.currentTime);
      } else {
        this.time += dt;
        if (this.time >= AUDIO_DURATION) {
          this.time = AUDIO_DURATION;
          this.playing = false;
          this.audio.pause();
        }
      }
    }

    this.applyState(this.time);
    if (this.freeCam) {
      this.controls.update();
    }
    const { shot } = getActiveShot(this.time);
    this.sfx.update(this.time, this.playing, shot.scene);

    this.renderer.render(this.scene, this.camera);

    if (now - this.lastHudEmitMs > 85 || !this.playing) {
      this.emitSnapshot(false);
      this.lastHudEmitMs = now;
    }

    this.scheduleNextFrame();
  }

  public play(): void {
    this.hasInteracted = true;
    if (this.time >= AUDIO_DURATION - 0.1) {
      this.seek(0);
    }
    this.playing = true;
    this.lastTickMs = performance.now();
    this.sfx.setMuted(this.muted);
    this.sfx.onSeek(this.time);
    this.audio.currentTime = this.time;
    this.audio.muted = this.muted;
    this.audio.play().catch(() => {});
    this.emitSnapshot(true);
  }

  public pause(): void {
    this.playing = false;
    this.audio.pause();
    this.sfx.stopAll();
    this.emitSnapshot(true);
  }

  public togglePlay(): void {
    if (this.playing) this.pause();
    else this.play();
  }

  public seek(targetSec: number): void {
    this.time = Math.max(0, Math.min(AUDIO_DURATION, targetSec));
    this.sfx.onSeek(this.time);
    if (Number.isFinite(this.audio.duration) || this.audio.readyState > 0) {
      try {
        this.audio.currentTime = this.time;
      } catch {
        // Ignore seek errors before metadata finishes loading
      }
    }
    this.applyState(this.time);
    this.renderer.render(this.scene, this.camera);
    this.emitSnapshot(true);
  }

  public replay(): void {
    this.seek(0);
    this.play();
  }

  public toggleMute(): void {
    this.muted = !this.muted;
    this.audio.muted = this.muted;
    this.sfx.setMuted(this.muted);
    this.emitSnapshot(true);
  }

  public toggleFreeCam(): void {
    this.freeCam = !this.freeCam;
    this.controls.enabled = this.freeCam;
    if (!this.freeCam) {
      this.applyState(this.time);
    }
    this.emitSnapshot(true);
  }

  public getSnapshot(): EngineSnapshot {
    const { shot } = getActiveShot(this.time);
    const palette = getBlendedPalette(this.time);
    const caption = getActiveCaption(this.time);
    const cam = evaluateCameraState(this.time);
    return {
      time: this.time,
      duration: AUDIO_DURATION,
      playing: this.playing,
      muted: this.muted,
      freeCam: this.freeCam,
      sceneId: shot.scene,
      actTitle: shot.actTitle,
      shotId: shot.id,
      stamp: shot.stamp,
      stampSub: shot.stampSub,
      captionBefore: caption.before,
      captionHighlight: caption.highlight,
      captionAfter: caption.after,
      captionColor: caption.color,
      panelFrame: palette.panelFrame,
      iris: palette.iris,
      accent: palette.accent,
      flashStrength: cam.flashStrength,
      flashColor: cam.flashColor,
      monochrome: palette.monochrome,
      audioReady: this.audioReady,
      hasInteracted: this.hasInteracted,
    };
  }

  private emitSnapshot(_force: boolean): void {
    this.onSnapshot(this.getSnapshot());
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.audio.pause();
    this.audio.src = '';
    this.sfx.dispose();
    this.stage.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
