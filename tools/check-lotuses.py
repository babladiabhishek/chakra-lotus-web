"""Verify the petal geometry in exported WebP files with Pillow and NumPy."""
from argparse import ArgumentParser
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ART = (ROOT / "docs" if (ROOT / "docs").is_dir() else ROOT / "dist") / "mandala-studio/fractals"
COUNTS = dict(muladhara=4, svadhisthana=6, manipura=10, anahata=12,
              vishuddha=16, ajna=2, sahasrara=1000)


def sample(image, radii):
    """Measure brightness around circles, starting at twelve o'clock."""
    theta = np.linspace(0, 2*np.pi, 3600, endpoint=False)
    center = (image.shape[0]-1)/2
    y = np.rint(center*(1-radii[:, None]*np.cos(theta))).astype(int)
    x = np.rint(center*(1+radii[:, None]*np.sin(theta))).astype(int)
    return image[y, x].mean(axis=2)


def verify(name, count, suffix):
    path = ART / f"{name}{suffix}.webp"
    with Image.open(path) as source:
        image = np.asarray(source.convert("RGB"))
    crown = name == "sahasrara"
    # The largest nonconstant frequency around the rim counts primary petals.
    radii = np.linspace(.893, .925, 60) if crown else np.linspace(.79, .90, 100)
    profile = sample(image, radii).mean(axis=0)
    folds = int(np.argmax(abs(np.fft.rfft(profile)[1:])) + 1)
    rings = 20 if crown else 1
    assert folds * rings == count, (path, folds, rings)
    if crown:
        # Each successive row of the Crown is offset by half a petal.
        # Measure the alternating phase just inside the tips of all 20 rings.
        f = np.arange(rings)/(rings-1)
        tips = .154 + .77*f**1.34
        rows = sample(image, tips-.12*(.047+.071*f))
        phase = np.fft.rfft(rows, axis=1, norm="forward")[:, folds].real
        assert np.all(phase * (-1)**(1+np.arange(rings)) > 3), (path, phase)


def verify_throat_render(path):
    """Check a square #position screenshot, including the animated GPU layer."""
    with Image.open(path) as source:
        image = np.asarray(source.convert("RGB"))
    assert abs(image.shape[0] - image.shape[1]) <= 1, "Capture the #position element only"
    profile = sample(image, np.linspace(.79, .90, 100)).mean(axis=0)
    folds = int(np.argmax(abs(np.fft.rfft(profile)[1:])) + 1)
    assert folds == 16, (path, "expected 16 outer petals", folds)
    # Exclude the Sanskrit labels and center. A shifted row stride creates
    # much stronger changes between rows than between columns.
    h, w = image.shape[:2]
    y, x = np.ogrid[-1:1:h*1j, -1:1:w*1j]
    r = np.hypot(x, y)
    band = (r > .28) & (r < .56)
    gray = image.mean(axis=2)
    rows = np.abs(np.diff(gray, axis=0))[band[:-1]].mean()
    cols = np.abs(np.diff(gray, axis=1))[band[:, :-1]].mean()
    assert 0 < rows < 2 * cols, (path, "horizontal streaks", rows, cols)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--throat-render", type=Path, nargs="+", help="Screenshots of the Throat #position element at 100%% zoom")
    for path in parser.parse_args().throat_render or []:
        verify_throat_render(path)
        print(f"{path}: rendered Throat verified")
    for name, count in COUNTS.items():
        for suffix in ("", "-preview"):
            verify(name, count, suffix)
        print(f"{name}: {count} petals verified in preview and print")
