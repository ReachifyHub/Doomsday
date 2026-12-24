import { EngineSnapshot } from '../scene/DoomsdayEngine';
import { Play } from 'lucide-react';

interface ComicOverlayProps {
  snapshot: EngineSnapshot;
  showCaptions: boolean;
  dockExpanded: boolean;
  onStartPlayback: () => void;
}

export function ComicOverlay({
  snapshot,
  showCaptions,
  dockExpanded,
  onStartPlayback,
}: ComicOverlayProps) {
  const showStartHint = !snapshot.playing && !snapshot.hasInteracted && snapshot.time < 0.2;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* Subtle radial iris vignette responding to dramatic tension */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(8, 9, 12, 0.86) 100%)',
          opacity: Math.max(0.18, snapshot.iris * 0.92),
        }}
      />

      {/* Crisp graphic comic panel border on cutaway/exposition beats (mirrors reference videos) */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: snapshot.panelFrame,
          boxShadow: 'inset 0 0 0 12px #ece4d2, inset 0 0 0 16px #121215',
        }}
      />

      {/* Impact flash on blast/mask-freeze/crash frames */}
      {snapshot.flashStrength > 0.02 && (
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: snapshot.flashColor,
            opacity: snapshot.flashStrength * 0.72,
          }}
        />
      )}

      {/* Optional play affordance positioned below the hero Escape Pod before first playback */}
      {showStartHint && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-[225px] flex justify-center px-4">
          <button
            type="button"
            onClick={onStartPlayback}
            aria-label="Play animated sequence with voiceover"
            className="comic-stamp group flex items-center gap-2.5 border-[3px] border-[#111114] bg-[#f5b942] px-5 py-2.5 text-[#111114] transition-transform duration-150 hover:scale-[1.04] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4efe6]"
          >
            <Play className="h-4 w-4 fill-[#111114]" aria-hidden="true" />
            <span className="text-xs font-extrabold tracking-wide whitespace-nowrap">
              Play Reel with Voiceover
            </span>
          </button>
        </div>
      )}

      {/* Diegetic bold comic captions synced to exact narration beats */}
      {showCaptions && snapshot.captionBefore + snapshot.captionHighlight + snapshot.captionAfter !== '' && (
        <div
          className="absolute inset-x-0 flex justify-center px-5 transition-all duration-200"
          style={{
            bottom: dockExpanded ? '148px' : '64px',
          }}
        >
          <p
            className="comic-caption max-w-[90%] text-center text-[clamp(0.78rem,1.95vh,1.02rem)] leading-snug text-[#faf7f0]"
            style={{ textWrap: 'balance' }}
          >
            {snapshot.captionBefore}
            {snapshot.captionHighlight && (
              <span style={{ color: snapshot.captionColor }}>
                {snapshot.captionHighlight}
              </span>
            )}
            {snapshot.captionAfter}
          </p>
        </div>
      )}
    </div>
  );
}
