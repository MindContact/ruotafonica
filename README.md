# ruotafonica

A tonewheel organ in plain JavaScript, stereo, as a tracker device, in the
style of the electromechanical organs of the 1950s and 60s: nine drawbars of
sine tonewheels, percussion on the second or third harmonic, key click, the
scanner vibrato and chorus, overdrive and a rotary speaker whose horn and
drum spin at their own speeds, with their own inertia.

The name: *ruota fonica* is "tonewheel" in Italian.

No dependencies, no build: ES modules that run in an AudioWorklet in the
browser and in Node, where you can test and render offline. Born inside
[Hexline](https://github.com/MindContact/hexline), the tracker that plays it.

## Modules

| Module | What it exports |
|---|---|
| `src/device.js` | the tracker device (default export) and `FOOTAGES`, the names of the nine drawbars |
| `src/dsp.js` | the pieces it is built from: a state-variable filter, noise |

## As a tracker device

`src/device.js` exports a descriptor in Hexline's device interface
(`docs/devices.md` there, api 1): `id` `'tonewheel'`, `createInstrument()`,
`presets()`, `commands` and `create(sampleRate)`. An instance plays one note
at a time: `noteOn(instrument, pitch)`, `noteOff()`, `command(letter, param)`,
`tick(pitch)` once per tick and `render(...)` in blocks.

```js
import device from './ruotafonica/src/device.js';

const synth = device.create(48000);
const instrument = { ...device.createInstrument(), ...device.presets()[0] };
synth.noteOn(instrument, 60);           // MIDI note
synth.tick(60);                         // once per tick: 50 times a second at 125 BPM
synth.render(left, right, 960);         // stereo
synth.noteOff();
```

## The instrument

| Field | Meaning |
|---|---|
| `drawbars` | nine values 0–8: 16', 5⅓', 8', 4', 2⅔', 2', 1⅗', 1⅓', 1' |
| `perc`, `percHarmonic`, `percFast`, `percSoft` | percussion on, on harmonic 2 or 3, short, quiet |
| `click` | key click, 0–1 |
| `vibrato` | `off`, `v1`–`v3`, `c1`–`c3` |
| `drive` | overdrive |
| `rotary`, `rotarySpeed` | rotary speaker on; 0 slow, 1 fast, 2 brake |
| `volume` | 0–1 |

Commands: `Hxy` on the note row plays a chord (the note, +x and +y
semitones); `Sxx` sets the rotary: `S00` slow, `S01` fast, `S02` brake.

## Development

```bash
npm test        # node:test, no dependencies
npm run demo    # serves the repo on :8151, open /examples/ (node tools/serve.mjs [port])
```

The page in `examples/` plays a short phrase with each preset.
