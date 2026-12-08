"""Subset Newsreader to the glyphs the site uses, pinned at weight 400, keeping the opsz axis.

Run from the repo root, with a venv outside the repo or in the git-ignored .venv/:

    python3 -m venv .venv
    .venv/bin/pip install --require-hashes -r scripts/fonts/requirements.txt
    .venv/bin/python scripts/fonts/subset.py

Reads the fontsource file from node_modules (run npm ci first). No network access.
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SOURCE = Path("node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2")
OUTPUT = Path("src/assets/fonts/newsreader-opsz-400-subset.woff2")

# Keep in step with the unicode-range of the Newsreader face in src/styles/fonts.css.
# U+2014 is kept only so the glyph exists if it is ever needed; copy rules still forbid em dashes.
UNICODES = "U+0020-007E,U+00A0,U+00A9,U+00B7,U+2013,U+2014,U+2018-2019,U+201C-201D,U+2022,U+2026,U+2192"
FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk"]


def main() -> None:
    options = subset.Options()
    options.layout_features = FEATURES
    options.flavor = None  # instance as plain sfnt, compress once at the end
    font = TTFont(SOURCE)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=subset.parse_unicodes(UNICODES))
    subsetter.subset(font)

    font = instancer.instantiateVariableFont(font, {"wght": 400})

    font.flavor = "woff2"
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    font.save(OUTPUT)

    check = TTFont(OUTPUT)
    axes = [(a.axisTag, a.minValue, a.maxValue) for a in check["fvar"].axes]
    assert axes == [("opsz", 6, 72)], f"unexpected axes: {axes}"
    print(f"wrote {OUTPUT} ({OUTPUT.stat().st_size} bytes), axes {axes}")


if __name__ == "__main__":
    main()
