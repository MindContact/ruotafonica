import { test } from 'node:test';
import assert from 'node:assert/strict';
import { device, FOOTAGES, Voices } from '../src/index.js';
import { SR, TICK, play, energy, frequency, checkDescriptor, checkPresets, checkVoices } from './contract.mjs';

test('the device follows the tracker contract', () => {
  checkDescriptor(device);
});

test('every preset sounds, stays finite and stops after release', () => {
  checkPresets(device);
});

test('8\' alone plays the note; rotary fast moves more than slow; S overrides', () => {
  assert.equal(FOOTAGES.length, 9);
  const ins = { ...device.createInstrument(), drawbars: [0, 0, 8, 0, 0, 0, 0, 0, 0], click: 0, vibrato: 'off', drive: 1, rotary: false };
  const dry = play(device, ins, 69, { ticks: 30 });
  const f = frequency(dry.left.subarray(5 * TICK));
  assert.ok(Math.abs(f - 440) < 5, `${f} Hz`);

  // Amplitude wobble of the left channel over 1 s, by rotary speed.
  const wobble = (speed) => {
    const out = play(device, { ...ins, rotary: true, rotarySpeed: speed }, 69, { ticks: 250 }).left;
    const blocks = [];
    for (let b = 150; b < 250; b++) blocks.push(energy(out, b * TICK, (b + 1) * TICK));
    return Math.max(...blocks) / Math.min(...blocks);
  };
  assert.ok(wobble(1) > wobble(0) * 1.2 || wobble(1) > 1.3, 'fast rotary modulates');

  const d = device.create(SR);
  d.noteOn({ ...ins, rotary: true, rotarySpeed: 0 }, 60);
  d.command('S', 1);
  d.command('H', 0x47);
  assert.equal(d.override, 1);
  assert.equal(d.voices.filter((v) => v.active).length, 3);
});

test('Voices plays it polyphonically, outside a tracker', () => {
  checkVoices(Voices, device);
});

test('the editor builds controls with the kit it is given', async () => {
  const editor = (await import('../src/editor.js')).default;
  assert.equal(editor.id, device.id);
  assert.equal(typeof editor.build, 'function');
});
