# Chakra Lotus

[Open Chakra Lotus](https://babladiabhishek.github.io/chakra-lotus-web/) · [Try the Sanskrit vowel lesson](https://babladiabhishek.github.io/chakra-lotus-web/?chakra=vishuddha&view=vowels#learn) · [Report an issue](https://github.com/babladiabhishek/chakra-lotus-web/issues)

Explore seven interactive lotuses, practise Sanskrit sounds, or set a meditation timer. The app runs in your browser without an account. It stores bookmarks, practice totals and preferences in local browser storage. It never requests microphone access.

<a href="https://babladiabhishek.github.io/chakra-lotus-web/"><img src="docs/mandala-studio/fractals/vishuddha-preview.webp" width="360" alt="The blue, sixteen-petalled Throat lotus"></a>

## V15 · One lotus across views

Choose a lotus and a finish in Explore. Learn lays Sanskrit letters over that same artwork. In Meditate, switch the letters on or off without changing the lotus.

The main petals run from Root to Third Eye in counts of 4, 6, 10, 12, 16 and 2. The Crown has 20 rings of 50 petals. Its 50 letters appear in groups of ten for readability. The arrangement draws on the [Ṣaṭcakranirūpaṇa and its commentary](https://theemeraldtablet.com/books/woodroffe-serpent-power-1924/shatchakranirupana/).

## Try it

- **Explore** the seven lotuses and bookmark one for later.
- **Learn** a sound by selecting a petal. Use **Repeat ×3** to practise aloud or **Guide all** to move around the ring. Choose normal or slow playback.
- **Meditate** for 1 to 20 minutes with artwork or Sanskrit labels.
- **Create** a square PNG print from a fractal or sculpted lotus.
- **My Practice** shows your bookmarks and completed sessions on this device.

The pronunciation guide uses edited human recordings. A Sanskrit teacher has yet to review the examples. To suggest a correction, [open an issue](https://github.com/babladiabhishek/chakra-lotus-web/issues/new) with the lotus, syllable and speed.

## Run locally

From the repository root, run the following command and open [localhost](http://127.0.0.1:8765/).

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

The HTML, CSS, JavaScript modules and media in `docs/` run directly. GitHub Pages serves that directory from `main`. Keep links relative so the app also works under a project path. The optional scripts in `tools/` generate the artwork. Running the app does not require Blender or Python graphics packages.

To check the rendered petal counts, run `python3 tools/check-lotuses.py` with NumPy and Pillow installed. The test checks the artwork in both preview and full resolution, including all 20 Crown rings.

## License and recordings

The source code, documentation and project artwork are available under the [MIT license](LICENSE). Audio is credited separately.

- Ramkumaran released the 49 original Sanskrit recordings into the public domain. The [recording notes](https://babladiabhishek.github.io/chakra-lotus-web/audio/credits.html) link to each source and explain how the 98 examples were assembled.
