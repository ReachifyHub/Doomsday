import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SFX_CUES, SFX_URLS, findTriggeredCues } from './sfx.ts';
import { AUDIO_DURATION } from './timeline.ts';

test('all SFX cues lie within the voiceover duration and have unique IDs', () => {
  const ids = new Set<string>();
  for (const cue of SFX_CUES) {
    assert.ok(!ids.has(cue.id), `duplicate cue id: ${cue.id}`);
    ids.add(cue.id);
    assert.ok(cue.time >= 0 && cue.time <= AUDIO_DURATION, `out of bounds cue: ${cue.id} @ ${cue.time}`);
    assert.ok(cue.volume > 0 && cue.volume <= 0.65, `volume out of balanced range for ${cue.id}`);
    assert.ok(SFX_URLS[cue.sfx], `missing URL for ${cue.sfx}`);
  }
});

test('all referenced CC0 SFX files exist locally as real OGG audio', () => {
  for (const [id, url] of Object.entries(SFX_URLS)) {
    const filePath = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
    assert.ok(fs.existsSync(filePath), `missing audio file for ${id}: ${filePath}`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 4096, `audio file suspiciously small for ${id}`);
    const header = Buffer.alloc(4);
    const fd = fs.openSync(filePath, 'r');
    fs.readSync(fd, header, 0, 4, 0);
    fs.closeSync(fd);
    assert.equal(header.toString('ascii'), 'OggS', `invalid OGG header for ${id}`);
  }
});

test('findTriggeredCues fires cues cleanly without repeats', () => {
  const fired = new Set<string>();
  const batch1 = findTriggeredCues(46.0, 46.5, fired);
  assert.ok(batch1.some((c) => c.id === 'c_stark_freeze'));
  batch1.forEach((c) => fired.add(c.id));
  const batch2 = findTriggeredCues(46.5, 46.9, fired);
  assert.ok(!batch2.some((c) => c.id === 'c_stark_freeze'));
});
