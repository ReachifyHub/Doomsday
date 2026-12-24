/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { DoomsdayEngine, EngineSnapshot } from './scene/DoomsdayEngine';
import { AUDIO_DURATION } from './scene/timeline';
import { ComicOverlay } from './components/ComicOverlay';
import { ControlDock } from './components/ControlDock';

const INITIAL_SNAPSHOT: EngineSnapshot = {
  time: 0,
  duration: AUDIO_DURATION,
  playing: false,
  muted: false,
  freeCam: false,
  sceneId: 'void_pod',
  actTitle: 'Distress Call',
  shotId: 's01_pod_drift',
  stamp: 'OPENING',
  stampSub: 'DEEP VOID',
  captionBefore: 'An escape pod drifts through space, sending out a ',
  captionHighlight: 'distress call',
  captionAfter: ' nobody answers.',
  captionColor: '#e85b4c',
  panelFrame: 0,
  iris: 0.35,
  accent: '#e85b4c',
  flashStrength: 0,
  flashColor: '#ffffff',
  monochrome: 0.05,
  audioReady: false,
  hasInteracted: false,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<DoomsdayEngine | null>(null);

  const [snapshot, setSnapshot] = useState<EngineSnapshot>(INITIAL_SNAPSHOT);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const params = new URLSearchParams(window.location.search);
    const startTimeParam = parseFloat(params.get('t') ?? '0');
    const initialTime = Number.isFinite(startTimeParam) ? startTimeParam : 0;

    const engine = new DoomsdayEngine(mount, (nextSnap) => {
      setSnapshot(nextSnap);
      document.body.dataset.scene = nextSnap.sceneId;
      document.body.dataset.shot = nextSnap.shotId;
      document.body.dataset.state = nextSnap.playing ? 'playing' : 'paused';
    }, initialTime);

    engineRef.current = engine;

    if (params.get('autostart') === '1') {
      engine.play();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        engine.togglePlay();
      } else if (e.key === 'h' || e.key === 'H') {
        setDockExpanded((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        engine.toggleMute();
      } else if (e.key === 'r' || e.key === 'R') {
        engine.replay();
      } else if (e.key === 'ArrowRight') {
        engine.seek(engine.getSnapshot().time + 2.5);
      } else if (e.key === 'ArrowLeft') {
        engine.seek(engine.getSnapshot().time - 2.5);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-[#0a0c10]">
      {/* Centered 9:16 portrait Reel viewport matching the rendered 1080x1920 video */}
      <div className="relative aspect-[9/16] h-full max-w-full overflow-hidden bg-[#111319] shadow-[0_0_60px_rgba(0,0,0,0.75)]">
        {/* Isolated WebGL canvas mount container (never torn down by HUD re-renders) */}
        <div
          ref={mountRef}
          className="absolute inset-0 h-full w-full"
          aria-label="Interactive 3D comic-halftone portrait reel animation"
        />

        <ComicOverlay
          snapshot={snapshot}
          showCaptions={showCaptions}
          dockExpanded={dockExpanded}
          onStartPlayback={() => engineRef.current?.play()}
        />
      </div>

      <ControlDock
        snapshot={snapshot}
        expanded={dockExpanded}
        showCaptions={showCaptions}
        onToggleExpand={() => setDockExpanded((v) => !v)}
        onTogglePlay={() => engineRef.current?.togglePlay()}
        onReplay={() => engineRef.current?.replay()}
        onSeek={(t) => engineRef.current?.seek(t)}
        onToggleMute={() => engineRef.current?.toggleMute()}
        onToggleFreeCam={() => engineRef.current?.toggleFreeCam()}
        onToggleCaptions={() => setShowCaptions((v) => !v)}
      />
    </main>
  );
}
