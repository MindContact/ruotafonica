# ruotafonica

*[Italiano](README.it.md)*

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
| `src/voices.js` | `Voices`, `TICK_RATE`: the device played with several voices, outside a tracker. `setInstrument(fields)`, `setPreset(name)`, `configure(settings)`, `noteOn(note, velocity)`, `noteOff(note)`, `allNotesOff()`, `command(letter, param)`, `bend`, `gain`, `render(left, right, n)` |
| `src/worklet.js` | the AudioWorklet processor `'ruotafonica'`: `Voices` behind a message port |
| `src/node.js` | `createRuotafonicaNode(ctx, { voices })`: loads the worklet, returns the node |
| `src/editor.js` | the instrument editor for a host page (default export): `{ id, build(kit, instrument) }` |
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

## In a page

`src/node.js` loads the worklet and gives back an `AudioWorkletNode` that
plays the device with several voices, no tracker needed:

```js
import { createRuotafonicaNode } from './ruotafonica/src/node.js';

const ctx = new AudioContext();
const node = await createRuotafonicaNode(ctx, { voices: 8 });
node.connect(ctx.destination);
node.port.postMessage({ type: 'preset', name: 'Organ jazz' });
node.port.postMessage({ type: 'noteOn', note: 60, velocity: 0.9 });
node.port.postMessage({ type: 'noteOff', note: 60 });
```

The messages: `instrument` (the fields of the table above), `preset`,
`configure`, `noteOn`, `noteOff`, `allNotesOff`, `command`, `bend`, `gain`;
they are listed at the top of `src/worklet.js`.

Without a worklet (in Node, in a test, in your own processor) use `Voices`:

```js
import { Voices } from './ruotafonica/src/index.js';

const voices = new Voices(48000, { voices: 8 });
voices.setPreset('Organ jazz');
voices.noteOn(60);
voices.render(left, right, 128);        // stereo, overwrites the buffers
voices.noteOff(60);
```

## As a plugin

A host that speaks Hexline's device interface takes two modules: the device
(`src/device.js`, pure computation, for the audio thread) and the editor of
its instrument (`src/editor.js`, DOM, for the page). The editor exports
`{ id, build(kit, instrument) }`: `build` returns the controls, made with
the `kit` the host passes (`kit.range`, `kit.select`, `kit.section`...,
described in Hexline's `docs/devices.md`), so it carries no styles and no
framework. In Hexline the two lines are:

```js
import tonewheel from '../../lib/ruotafonica/src/device.js';     // src/devices/index.js
import tonewheel from '../../lib/ruotafonica/src/editor.js';     // src/devices/editors.js
```

## Development

```bash
npm test        # node:test, no dependencies
npm run demo    # serves the repo on :8151, open /examples/ (node tools/serve.mjs [port])
```

The page in `examples/` plays a short phrase with each preset.

## License

[MIT](LICENSE) © MindContact | Roberto Luttino
