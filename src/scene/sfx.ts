/**
 * Pure real-audio SFX cue timeline backed strictly by downloaded CC0 OGG recordings
 * in /public/assets/sfx/. Zero synthesis / Web Audio oscillator fallbacks.
 */

export type SfxId =
  | 'pod_beep'
  | 'portal_amb'
  | 'teleport'
  | 'blast_boom'
  | 'whoosh_fall'
  | 'earth_shatter'
  | 'rock_break'
  | 'thunder_hit'
  | 'mask_clank'
  | 'gong_freeze'
  | 'doom_laser'
  | 'mjolnir_thud'
  | 'sword_clash'
  | 'crash_impact'
  | 'hatch_open'
  | 'rocket_fall'
  | 'power_charge';

export const SFX_URLS: Record<SfxId, string> = {
  pod_beep: '/assets/sfx/pod_beep.ogg',
  portal_amb: '/assets/sfx/portal_amb.ogg',
  teleport: '/assets/sfx/teleport.ogg',
  blast_boom: '/assets/sfx/blast_boom.ogg',
  whoosh_fall: '/assets/sfx/whoosh_fall.ogg',
  earth_shatter: '/assets/sfx/earth_shatter.ogg',
  rock_break: '/assets/sfx/rock_break.ogg',
  thunder_hit: '/assets/sfx/thunder_hit.ogg',
  mask_clank: '/assets/sfx/mask_clank.ogg',
  gong_freeze: '/assets/sfx/gong_freeze.ogg',
  doom_laser: '/assets/sfx/doom_laser.ogg',
  mjolnir_thud: '/assets/sfx/mjolnir_thud.ogg',
  sword_clash: '/assets/sfx/sword_clash.ogg',
  crash_impact: '/assets/sfx/crash_impact.ogg',
  hatch_open: '/assets/sfx/hatch_open.ogg',
  rocket_fall: '/assets/sfx/rocket_fall.ogg',
  power_charge: '/assets/sfx/power_charge.ogg',
};

export interface SfxCue {
  id: string;
  time: number;
  sfx: SfxId;
  volume: number;
  rate?: number;
}

/**
 * Carefully timed real CC0 sound effects locked to the 93.03s voiceover beats.
 * Volumes stay calibrated underneath the narration so speech remains crisp.
 */
export const SFX_CUES: SfxCue[] = [
  // Act 1: Void Escape Pod drifting
  { id: 'c_pod_ping_1', time: 0.4, sfx: 'pod_beep', volume: 0.22 },
  { id: 'c_pod_ping_2', time: 3.1, sfx: 'pod_beep', volume: 0.24, rate: 0.96 },
  { id: 'c_pod_ping_3', time: 6.4, sfx: 'pod_beep', volume: 0.28, rate: 1.04 },
  { id: 'c_pod_ping_4', time: 8.8, sfx: 'pod_beep', volume: 0.30, rate: 1.08 },

  // Act 2: TVA / Earth-828 Origin
  { id: 'c_tva_portal', time: 10.1, sfx: 'teleport', volume: 0.34 },
  { id: 'c_tva_charge', time: 15.2, sfx: 'power_charge', volume: 0.24, rate: 0.85 },
  { id: 'c_tva_overload', time: 17.8, sfx: 'power_charge', volume: 0.32, rate: 1.15 },
  { id: 'c_tva_blast', time: 19.0, sfx: 'blast_boom', volume: 0.48 },

  // Act 3: Yggdrasil / Loki falls / Heart ripped
  { id: 'c_ygg_magic', time: 22.4, sfx: 'teleport', volume: 0.28, rate: 0.72 },
  { id: 'c_loki_fall', time: 25.55, sfx: 'whoosh_fall', volume: 0.38 },
  { id: 'c_loki_thud', time: 26.35, sfx: 'mjolnir_thud', volume: 0.34, rate: 0.75 },
  { id: 'c_heart_rip', time: 28.4, sfx: 'power_charge', volume: 0.34, rate: 1.25 },
  { id: 'c_heart_pop', time: 29.8, sfx: 'thunder_hit', volume: 0.32, rate: 0.8 },

  // Act 4: Multiverse collapse
  { id: 'c_earth_shatter', time: 31.05, sfx: 'earth_shatter', volume: 0.46 },
  { id: 'c_earth_crumble', time: 31.7, sfx: 'rock_break', volume: 0.42 },
  { id: 'c_merge_boom', time: 35.4, sfx: 'thunder_hit', volume: 0.34, rate: 0.7 },

  // Act 5: Latveria Duel (Odinforce, Mask Pull, "Stark?" Freeze, Chest Blast)
  { id: 'c_lat_clash_1', time: 38.4, sfx: 'thunder_hit', volume: 0.42, rate: 1.05 },
  { id: 'c_lat_hit_2', time: 40.1, sfx: 'mjolnir_thud', volume: 0.38, rate: 0.9 },
  { id: 'c_mask_clank', time: 41.85, sfx: 'mask_clank', volume: 0.48 },
  { id: 'c_mask_drop', time: 42.9, sfx: 'mask_clank', volume: 0.32, rate: 0.78 },
  { id: 'c_stark_freeze', time: 46.15, sfx: 'gong_freeze', volume: 0.50 },
  { id: 'c_doom_charge', time: 47.4, sfx: 'power_charge', volume: 0.38, rate: 1.2 },
  { id: 'c_doom_blast', time: 48.65, sfx: 'doom_laser', volume: 0.52 },
  { id: 'c_thor_impact', time: 49.0, sfx: 'blast_boom', volume: 0.42, rate: 1.08 },

  // Act 6: Mjolnir Sacrifice
  { id: 'c_mjol_call', time: 51.4, sfx: 'mjolnir_thud', volume: 0.38, rate: 0.85 },
  { id: 'c_mjol_unworthy', time: 54.8, sfx: 'mask_clank', volume: 0.32, rate: 0.65 },
  { id: 'c_soul_hum', time: 58.6, sfx: 'gong_freeze', volume: 0.30, rate: 0.78 },
  { id: 'c_soul_merge', time: 62.1, sfx: 'teleport', volume: 0.36, rate: 0.82 },

  // Act 7: Battleworld & Nomad Arena
  { id: 'c_bw_rise', time: 65.2, sfx: 'gong_freeze', volume: 0.34, rate: 0.68 },
  { id: 'c_bw_court', time: 72.9, sfx: 'mask_clank', volume: 0.22, rate: 1.1 },
  { id: 'c_nomad_sword_1', time: 77.6, sfx: 'sword_clash', volume: 0.42 },
  { id: 'c_nomad_sword_2', time: 79.3, sfx: 'sword_clash', volume: 0.36, rate: 0.9 },

  // Act 8: Escape Pod Crash & Cliffhanger
  { id: 'c_pod_reentry', time: 81.8, sfx: 'rocket_fall', volume: 0.42 },
  { id: 'c_pod_crash', time: 83.2, sfx: 'crash_impact', volume: 0.54 },
  { id: 'c_pod_debris', time: 83.7, sfx: 'rock_break', volume: 0.36 },
  { id: 'c_pod_hatch', time: 86.9, sfx: 'hatch_open', volume: 0.46 },
  { id: 'c_cliff_gong', time: 90.2, sfx: 'gong_freeze', volume: 0.32, rate: 0.88 },
];

export function findTriggeredCues(
  prevTime: number,
  nextTime: number,
  firedIds: ReadonlySet<string>,
): SfxCue[] {
  if (nextTime < prevTime) return [];
  const windowEnd = nextTime;
  const windowStart = Math.max(0, prevTime - 0.05);
  return SFX_CUES.filter(
    (c) => !firedIds.has(c.id) && c.time >= windowStart && c.time <= windowEnd,
  );
}

/**
 * Manages preloaded real CC0 HTMLAudioElements with zero synthesis fallback.
 * Includes a subtle looping ambient bed underneath space/TVA/World scenes.
 */
export class RealSfxPlayer {
  private pool = new Map<SfxId, HTMLAudioElement[]>();
  private ambient: HTMLAudioElement;
  private active = new Set<HTMLAudioElement>();
  private fired = new Set<string>();
  private lastTime = 0;
  private muted = false;

  constructor() {
    this.ambient = new Audio(SFX_URLS.portal_amb);
    this.ambient.loop = true;
    this.ambient.volume = 0.07;
    this.ambient.preload = 'auto';

    (Object.keys(SFX_URLS) as SfxId[]).forEach((id) => {
      if (id === 'portal_amb') return;
      const a = new Audio(SFX_URLS[id]);
      a.preload = 'auto';
      this.pool.set(id, [a]);
    });
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.ambient.muted = muted;
    this.active.forEach((a) => {
      a.muted = muted;
    });
  }

  public onSeek(time: number): void {
    this.stopAll();
    this.lastTime = time;
    this.fired.clear();
    // Mark cues already in the past as fired so scrubbing doesn't burst old audio
    for (const c of SFX_CUES) {
      if (c.time < time - 0.05) {
        this.fired.add(c.id);
      }
    }
  }

  public update(time: number, playing: boolean, sceneId: string): void {
    if (!playing || this.muted) {
      if (!this.ambient.paused) this.ambient.pause();
      if (!playing) this.stopAll();
      this.lastTime = time;
      return;
    }

    // Gentle real-recorded ambient bed calibrated per mood
    const targetAmbVol =
      sceneId === 'void_pod' || sceneId === 'yggdrasil' || sceneId === 'multiverse'
        ? 0.08
        : sceneId === 'tva_lab'
          ? 0.055
          : sceneId === 'latveria_duel'
            ? 0.065
            : 0.04;
    this.ambient.volume = targetAmbVol;
    this.ambient.muted = this.muted;
    if (this.ambient.paused) {
      this.ambient.play().catch(() => {});
    }

    const due = findTriggeredCues(this.lastTime, time, this.fired);
    for (const cue of due) {
      this.fired.add(cue.id);
      this.playOneShot(cue);
    }
    this.lastTime = time;
  }

  private playOneShot(cue: SfxCue): void {
    const list = this.pool.get(cue.sfx);
    if (!list) return;
    let el = list.find((a) => a.paused || a.ended);
    if (!el && list.length < 3) {
      el = new Audio(SFX_URLS[cue.sfx]);
      el.preload = 'auto';
      list.push(el);
    }
    if (!el) el = list[0];

    try {
      el.currentTime = 0;
    } catch {
      // Ignore if metadata not loaded yet
    }
    el.volume = Math.max(0, Math.min(1, cue.volume));
    el.playbackRate = cue.rate ?? 1.0;
    el.muted = this.muted;
    this.active.add(el);
    el.onended = () => {
      this.active.delete(el!);
    };
    el.play().catch(() => {});
  }

  public stopAll(): void {
    if (!this.ambient.paused) this.ambient.pause();
    this.active.forEach((a) => {
      a.pause();
      try {
        a.currentTime = 0;
      } catch {
        // Ignore
      }
    });
    this.active.clear();
  }

  public dispose(): void {
    this.stopAll();
    this.ambient.src = '';
    this.pool.forEach((list) =>
      list.forEach((a) => {
        a.pause();
        a.src = '';
      }),
    );
    this.pool.clear();
  }
}
