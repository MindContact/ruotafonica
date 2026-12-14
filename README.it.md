# ruotafonica

*[English](README.md)*

Un organo a ruote foniche in JavaScript puro, stereo, come device per
tracker, nello stile degli organi elettromeccanici degli anni '50 e '60: nove
drawbar di ruote foniche sinusoidali, percussione sulla seconda o sulla terza
armonica, key click, il vibrato e il chorus a scanner, overdrive e un
altoparlante rotante in cui tromba e tamburo girano ognuno alla sua velocità,
con la sua inerzia.

Il nome: *ruota fonica*, in inglese "tonewheel".

Nessuna dipendenza, nessuna build: moduli ES che girano in un AudioWorklet
nel browser e in Node, dove si può provare e renderizzare offline. Nata
dentro [Hexline](https://github.com/MindContact/hexline), il tracker che la
suona.

## Moduli

| Modulo | Cosa esporta |
|---|---|
| `src/device.js` | il device per tracker (export di default) e `FOOTAGES`, i nomi dei nove drawbar |
| `src/voices.js` | `Voices`, `TICK_RATE`: il device suonato con più voci, fuori da un tracker. `setInstrument(fields)`, `setPreset(name)`, `configure(settings)`, `noteOn(note, velocity)`, `noteOff(note)`, `allNotesOff()`, `command(letter, param)`, `bend`, `gain`, `render(left, right, n)` |
| `src/worklet.js` | il processor AudioWorklet `'ruotafonica'`: `Voices` dietro una porta di messaggi |
| `src/node.js` | `createRuotafonicaNode(ctx, { voices })`: carica il worklet, restituisce il nodo |
| `src/editor.js` | l'editor dello strumento per una pagina host (export di default): `{ id, build(kit, instrument) }` |
| `src/dsp.js` | i pezzi di cui è fatto: un filtro a stato variabile, rumore |

## Come device di un tracker

`src/device.js` esporta un descrittore nell'interfaccia dei device di Hexline
(`docs/devices.md` in quel repository, api 1): `id` `'tonewheel'`,
`createInstrument()`, `presets()`, `commands` e `create(sampleRate)`.
Un'istanza suona una nota alla volta: `noteOn(instrument, pitch)`,
`noteOff()`, `command(letter, param)`, `tick(pitch)` una volta per tick e
`render(...)` a blocchi.

```js
import device from './ruotafonica/src/device.js';

const synth = device.create(48000);
const instrument = { ...device.createInstrument(), ...device.presets()[0] };
synth.noteOn(instrument, 60);           // nota MIDI
synth.tick(60);                         // una volta per tick: 50 volte al secondo a 125 BPM
synth.render(left, right, 960);         // stereo
synth.noteOff();
```

## Lo strumento

| Campo | Significato |
|---|---|
| `drawbars` | nove valori 0–8: 16', 5⅓', 8', 4', 2⅔', 2', 1⅗', 1⅓', 1' |
| `perc`, `percHarmonic`, `percFast`, `percSoft` | percussione attiva, sull'armonica 2 o 3, corta, piano |
| `click` | key click, 0–1 |
| `vibrato` | `off`, `v1`–`v3`, `c1`–`c3` |
| `drive` | overdrive |
| `rotary`, `rotarySpeed` | altoparlante rotante attivo; 0 lento, 1 veloce, 2 freno |
| `volume` | 0–1 |

Comandi: `Hxy` sulla riga della nota suona un accordo (la nota, +x e +y
semitoni); `Sxx` imposta l'altoparlante rotante: `S00` lento, `S01` veloce,
`S02` freno.

## In una pagina

`src/node.js` carica il worklet e restituisce un `AudioWorkletNode` che suona
il device con più voci, senza bisogno di un tracker:

```js
import { createRuotafonicaNode } from './ruotafonica/src/node.js';

const ctx = new AudioContext();
const node = await createRuotafonicaNode(ctx, { voices: 8 });
node.connect(ctx.destination);
node.port.postMessage({ type: 'preset', name: 'Organ jazz' });
node.port.postMessage({ type: 'noteOn', note: 60, velocity: 0.9 });
node.port.postMessage({ type: 'noteOff', note: 60 });
```

I messaggi: `instrument` (i campi della tabella qui sopra), `preset`,
`configure`, `noteOn`, `noteOff`, `allNotesOff`, `command`, `bend`, `gain`;
sono elencati in cima a `src/worklet.js`.

Senza worklet (in Node, in un test, in un tuo processor) usa `Voices`:

```js
import { Voices } from './ruotafonica/src/index.js';

const voices = new Voices(48000, { voices: 8 });
voices.setPreset('Organ jazz');
voices.noteOn(60);
voices.render(left, right, 128);        // stereo, sovrascrive i buffer
voices.noteOff(60);
```

## Come plugin

Un host che parla l'interfaccia dei device di Hexline prende due moduli: il
device (`src/device.js`, puro calcolo, per il thread audio) e l'editor del
suo strumento (`src/editor.js`, DOM, per la pagina). L'editor esporta `{ id,
build(kit, instrument) }`: `build` restituisce i controlli, fatti con il
`kit` che l'host gli passa (`kit.range`, `kit.select`, `kit.section`...,
descritto in `docs/devices.md` di Hexline), quindi non porta stili né
framework. In Hexline le due righe sono:

```js
import tonewheel from '../../lib/ruotafonica/src/device.js';     // src/devices/index.js
import tonewheel from '../../lib/ruotafonica/src/editor.js';     // src/devices/editors.js
```

## Sviluppo

```bash
npm test        # node:test, nessuna dipendenza
npm run demo    # serve il repo su :8151, apri /examples/ (node tools/serve.mjs [porta])
```

La pagina in `examples/` suona una breve frase con ogni preset.

## Licenza

[MIT](LICENSE) © MindContact | Roberto Luttino
