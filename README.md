# Chakra Lotus

[Open Chakra Lotus](https://chakra-lotus-web.vercel.app/) · [GitHub Pages](https://babladiabhishek.github.io/chakra-lotus-web/) · [Try the Sanskrit vowel lesson](https://babladiabhishek.github.io/chakra-lotus-web/?chakra=vishuddha&view=vowels#learn) · [Report an issue](https://github.com/babladiabhishek/chakra-lotus-web/issues)

Explore seven interactive lotuses, practise Sanskrit sounds, or set a meditation timer. The app runs in your browser without an account. It stores bookmarks, practice totals and preferences in local browser storage. It never requests microphone access.

<a href="https://babladiabhishek.github.io/chakra-lotus-web/"><img src="docs/mandala-studio/fractals/vishuddha-preview.webp" width="360" alt="The blue, sixteen-petalled Throat lotus"></a>

## V18 · Pronunciation and website activity

Learn defaults to the female AI tutor. The voice selector remembers an explicit choice of Original. The tutor covers 91 of the 98 written forms, at normal and slow speeds. The seven exceptions are लं, वं, रं, यं, हं, ॐ and ओं. Learn marks these sounds and the 15-minute chant currently uses the original recordings for all its cues.

The two live sites share an aggregate counter. It stores counts by day in India time for loads, pronunciation clicks, chant starts and all other clicks. A click can be a tap or keyboard activation. Totals exclude automatic playback. Counts are approximate and can include bots or miss blocked and offline requests. There are no unique visitor counts. The app sends small batches without a visitor identifier and respects Do Not Track and Global Privacy Control.

The counter is disabled on localhost. For a fork, change the production origin and allowed GitHub Pages path in `docs/metrics.js` and `api/count.js` before deployment. The server requires a connected private Vercel Blob store. Run `npm ci` and `npm test` for the server and player tests. With authorized access to the production store, run `vercel env run -e production -- node tools/report.mjs` for totals. Keep credentials outside the repository.

## V17 · Light trails

Each lotus has its own motion. Follow embers at the Root, curling tides at the Sacral, sun rays at the Navel, paired pulses at the Heart, twin filaments at the Throat, crossing arcs at the Brow and rotating starlight at the Crown.

The light follows the breathing cycle and the loudness of the recorded chant cues. Muting the cues leaves the breath animation running. Choose the pause control under the artwork for a still view. The app starts with motion off when your device requests reduced motion. Learn dims the trails, zoom hides them, and PNG exports always use the original artwork.

The animation uses a separate Canvas layer with two small buffers that retain and gradually fade the previous light. It works with and without WebGL. The recorded cues have precomputed volume levels at 40 ms intervals. After changing the source WAVs, run `python3 tools/measure-cues.py` to regenerate those levels.

## V16 · Seven-chakra chant

Open [My Practice](https://babladiabhishek.github.io/chakra-lotus-web/#practice) and select **Seven-chakra chant**. The 15-minute sequence begins at the Root, regardless of the selected lotus or single-session timer.

| Start | Chakra | Chant |
| --- | --- | --- |
| 0:00 | Root | लं · laṃ |
| 2:00 | Sacral | वं · vaṃ |
| 4:00 | Navel | रं · raṃ |
| 6:00 | Heart | यं · yaṃ |
| 8:00 | Throat | हं · haṃ |
| 10:00 | Brow | ॐ · oṃ |
| 12:00 | Crown | Continue Om or sit in silence |

Each ten-second round starts with a short spoken example. Breathe at a comfortable pace and chant during the exhale. Use the speaker button to mute cues for silent practice. The Crown has no seed syllable in Learn. This sequence offers Om there as an optional continuation.

The session pauses when the tab is hidden. Supported browsers keep the display awake while the chant runs. Only a completed session adds 15 minutes to your totals. Run `node --test tools/chant.test.mjs` with Node 22.12 or later to check the timing and recordings.

## V15 · One lotus across views

Choose a lotus and a finish in Explore. Learn lays Sanskrit letters over that same artwork. In Meditate, switch the letters on or off without changing the lotus.

The main petals run from Root to Third Eye in counts of 4, 6, 10, 12, 16 and 2. The Crown has 20 rings of 50 petals. Its 50 letters appear in groups of ten for readability. The arrangement draws on the [Ṣaṭcakranirūpaṇa and its commentary](https://theemeraldtablet.com/books/woodroffe-serpent-power-1924/shatchakranirupana/).

## Try it

- **Explore** the seven lotuses and bookmark one for later.
- **Learn** a sound by selecting a petal. Use **Repeat ×3** to practise aloud or **Guide all** to move around the ring. Choose normal or slow playback.
- **Meditate** for 1 to 20 minutes with artwork or Sanskrit labels.
- **Create** a square PNG print from a fractal or sculpted lotus.
- **My Practice** starts the guided chant and shows your bookmarks and completed sessions on this device.

The guide combines synthesized tutor examples and edited human recordings. A Sanskrit teacher has yet to review the examples. To suggest a correction, [open an issue](https://github.com/babladiabhishek/chakra-lotus-web/issues/new) with the lotus, syllable and speed.

## Run locally

From the repository root, run the following command and open [localhost](http://127.0.0.1:8765/).

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

The HTML, CSS, JavaScript modules and media in `docs/` run directly. GitHub Pages serves that directory from `main`. Keep links relative so the app also works under a project path. The optional scripts in `tools/` generate the artwork. Running the app does not require Blender or Python graphics packages.

To check the rendered petal counts, run `python3 tools/check-lotuses.py` with NumPy and Pillow installed. The test checks the artwork in both preview and full resolution, including all 20 Crown rings.

## License and recordings

The source code, documentation and project artwork are available under the [MIT license](LICENSE). Audio is credited separately.

- The default tutor clips in `docs/audio/tutor/` are AI-generated speech made with Sound. The code license does not cover these clips.
- Ramkumaran released the 49 original Sanskrit recordings into the public domain. The [recording notes](https://babladiabhishek.github.io/chakra-lotus-web/audio/credits.html) link to each source and explain how the 98 examples were assembled.
