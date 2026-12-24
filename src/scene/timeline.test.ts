import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTS,
  AUDIO_DURATION,
  SHOT_CUES,
  evaluateCameraState,
  formatTimecode,
  getActiveCaption,
  getActiveShot,
  getBlendedPalette,
  lerpColorHex,
} from './timeline';

test('shots cover the full 93.03s voiceover without gaps or overlaps', () => {
  assert.equal(SHOT_CUES[0].start, 0);
  assert.equal(SHOT_CUES[SHOT_CUES.length - 1].end, AUDIO_DURATION);
  for (let i = 1; i < SHOT_CUES.length; i++) {
    assert.equal(
      SHOT_CUES[i].start,
      SHOT_CUES[i - 1].end,
      `Gap or overlap between ${SHOT_CUES[i - 1].id} and ${SHOT_CUES[i].id}`,
    );
    assert.ok(SHOT_CUES[i].end > SHOT_CUES[i].start, `Shot ${SHOT_CUES[i].id} has non-positive duration`);
  }
});

test('acts partition the full audio duration cleanly', () => {
  assert.equal(ACTS[0].start, 0);
  assert.equal(ACTS[ACTS.length - 1].end, AUDIO_DURATION);
  for (let i = 1; i < ACTS.length; i++) {
    assert.equal(ACTS[i].start, ACTS[i - 1].end);
  }
});

test('all shot highlights appear inside their caption text', () => {
  for (const shot of SHOT_CUES) {
    const parts = getActiveCaption(shot.start + 0.05);
    assert.equal(
      `${parts.before}${parts.highlight}${parts.after}`,
      shot.caption,
      `Caption split mismatch for ${shot.id}`,
    );
    assert.ok(parts.highlight.length > 0, `Missing highlight word for ${shot.id}`);
  }
});

test('palette smoothly transitions between warm TVA lab and stark noir blast', () => {
  const beforeBlast = getBlendedPalette(18.5);
  const duringCut = getBlendedPalette(19.15);
  const afterBlast = getBlendedPalette(20.5);

  assert.equal(beforeBlast.monochrome, 0.0);
  assert.ok(duringCut.monochrome > beforeBlast.monochrome && duringCut.monochrome <= afterBlast.monochrome);
  assert.ok(afterBlast.monochrome > 0.85);
});

test('palette reaches stark monochrome on the Stark? mask freeze beat', () => {
  const freeze = getBlendedPalette(46.7);
  assert.ok(freeze.monochrome > 0.9);
  assert.ok(freeze.drama > 0.9);
});

test('lerpColorHex interpolates black to white accurately', () => {
  assert.equal(lerpColorHex('#000000', '#ffffff', 0), '#000000');
  assert.equal(lerpColorHex('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(lerpColorHex('#000000', '#ffffff', 0.5), '#808080');
});

test('evaluateCameraState clamps endpoints and fires impact shake/flash on chest blast', () => {
  const startCam = evaluateCameraState(0);
  assert.ok(startCam.fov >= 38 && startCam.fov <= 45);

  const blastImpact = evaluateCameraState(48.95);
  assert.ok(blastImpact.shakeTrauma > 0.3, `Expected blast shake trauma, got ${blastImpact.shakeTrauma}`);

  const endShot = getActiveShot(AUDIO_DURATION);
  assert.equal(endShot.shot.id, 's30_finale');
});

test('formatTimecode produces m:ss strings', () => {
  assert.equal(formatTimecode(0), '0:00');
  assert.equal(formatTimecode(9.9), '0:09');
  assert.equal(formatTimecode(65), '1:05');
  assert.equal(formatTimecode(93.03), '1:33');
  assert.equal(formatTimecode(-4), '0:00');
});
