import {
  Camera,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ACTS, AUDIO_DURATION, formatTimecode } from '../scene/timeline';
import { EngineSnapshot } from '../scene/DoomsdayEngine';

interface ControlDockProps {
  snapshot: EngineSnapshot;
  expanded: boolean;
  showCaptions: boolean;
  onToggleExpand: () => void;
  onTogglePlay: () => void;
  onReplay: () => void;
  onSeek: (timeSec: number) => void;
  onToggleMute: () => void;
  onToggleFreeCam: () => void;
  onToggleCaptions: () => void;
}

export function ControlDock({
  snapshot,
  expanded,
  showCaptions,
  onToggleExpand,
  onTogglePlay,
  onReplay,
  onSeek,
  onToggleMute,
  onToggleFreeCam,
  onToggleCaptions,
}: ControlDockProps) {
  const progressPct = Math.max(0, Math.min(100, (snapshot.time / AUDIO_DURATION) * 100));

  return (
    <div
      className="fixed bottom-4 left-1/2 z-20 flex w-[min(1100px,96vw)] flex-col items-center transition-transform duration-200"
      style={{
        transform: expanded ? 'translate(-50%, 0)' : 'translate(-50%, calc(100% - 34px))',
      }}
    >
      {/* Collapse / Expand toggle tab pinned to top edge of dock */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        aria-label={expanded ? 'Hide controls' : 'Show controls'}
        className="mb-1.5 flex items-center gap-1.5 rounded-sm border border-[#111114] bg-[#16181f]/92 px-3 py-1 text-[11px] font-semibold text-[#f4efe6]/90 transition-colors hover:bg-[#232732] hover:text-white cursor-pointer whitespace-nowrap"
      >
        {expanded ? (
          <>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hide Controls</span>
          </>
        ) : (
          <>
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Show Controls</span>
          </>
        )}
      </button>

      {/* Main single-line compact control surface (solid rgba, zero backdrop-filter over WebGL) */}
      <div className="w-full rounded-sm border-2 border-[#111114] bg-[#14171f]/94 px-3.5 py-2.5 shadow-[4px_4px_0_#111114]">
        {/* Act quick-jump bar + scrubber */}
        <div className="relative mb-2 flex items-center">
          <div className="relative h-2 w-full overflow-hidden rounded-[2px] bg-[#2a2f3d]">
            {/* Act color segments */}
            <div className="flex h-full w-full opacity-40">
              {ACTS.map((act) => (
                <div
                  key={act.id}
                  style={{
                    width: `${((act.end - act.start) / AUDIO_DURATION) * 100}%`,
                    backgroundColor: act.swatch,
                  }}
                />
              ))}
            </div>
            {/* Progress fill */}
            <div
              className="pointer-events-none absolute inset-y-0 left-0 bg-[#f5b942]"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <input
            type="range"
            min={0}
            max={AUDIO_DURATION}
            step={0.05}
            value={snapshot.time}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Timeline scrubber"
            className="reel-scrubber absolute inset-x-0 top-1/2 h-5 w-full -translate-y-1/2"
          />
        </div>

        {/* Bottom row: Transport + Timecode + Act jump pills + Utility buttons */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={snapshot.playing ? 'Pause reel' : 'Play reel'}
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#111114] bg-[#f5b942] text-[#111114] transition-transform hover:scale-105 cursor-pointer"
            >
              {snapshot.playing ? (
                <Pause className="h-4 w-4 fill-[#111114]" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-[#111114]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onReplay}
              aria-label="Replay from start"
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-white/15 bg-[#202430] text-[#f4efe6] hover:bg-[#2c3140] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <span
              className="ml-1.5 text-xs font-semibold tabular-nums text-[#f4efe6]/90 whitespace-nowrap"
              style={{ fontFamily: 'var(--font-mono)' }}
              data-testid="timecode"
            >
              {formatTimecode(snapshot.time)} / {formatTimecode(AUDIO_DURATION)}
            </span>
          </div>

          {/* Interactive Act chapter jump buttons */}
          <div className="hidden shrink-0 items-center gap-1 lg:flex" role="group" aria-label="Jump to act">
            {ACTS.map((act, idx) => {
              const isActive = snapshot.sceneId === act.id;
              const shortLabels: Record<string, string> = {
                void_pod: 'Pod',
                tva_lab: 'Origin',
                yggdrasil: 'Heart',
                multiverse: 'Collapse',
                latveria_duel: 'Duel',
                mjolnir_sacrifice: 'Sacrifice',
                battleworld: 'Battleworld',
                pod_crash: 'Crash',
              };
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onSeek(act.start + 0.05)}
                  title={`${idx + 1}. ${act.title}`}
                  className={`rounded-sm px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#f4efe6] text-[#111114]'
                      : 'bg-[#202430] text-[#f4efe6]/75 hover:bg-[#2c3242] hover:text-white'
                  }`}
                >
                  {shortLabels[act.id] ?? act.title}
                </button>
              );
            })}
          </div>

          {/* Utility toggles */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={snapshot.muted ? 'Unmute voiceover' : 'Mute voiceover'}
              className={`flex h-8 w-8 items-center justify-center rounded-sm border border-white/15 transition-colors cursor-pointer ${
                snapshot.muted
                  ? 'bg-[#7d322c] text-white'
                  : 'bg-[#202430] text-[#f4efe6] hover:bg-[#2c3140]'
              }`}
            >
              {snapshot.muted ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleCaptions}
              aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
              className={`flex h-8 items-center gap-1 rounded-sm border border-white/15 px-2 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showCaptions
                  ? 'bg-[#2d3b4e] text-[#f4efe6]'
                  : 'bg-[#202430] text-[#f4efe6]/60 hover:bg-[#2c3140]'
              }`}
            >
              <Subtitles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Captions</span>
            </button>

            <button
              type="button"
              onClick={onToggleFreeCam}
              aria-label={snapshot.freeCam ? 'Return to director camera' : 'Enable free orbit camera'}
              className={`flex h-8 items-center gap-1 rounded-sm border border-white/15 px-2 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                snapshot.freeCam
                  ? 'bg-[#f5b942] text-[#111114] border-[#111114]'
                  : 'bg-[#202430] text-[#f4efe6]/85 hover:bg-[#2c3140]'
              }`}
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{snapshot.freeCam ? 'Free Cam' : 'Orbit'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
