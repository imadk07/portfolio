# Contact · Output Layer and Black King

Blender studies with the three-point crown. [Desktop](contact-desktop.png), [crown detail](contact-detail.png), [portrait layout](contact-phone.png).

The final camera approach follows the connecting stream into this glass neuron. The king is turned black chrome with a small crimson crest. Email and GitHub branch to either side on wide screens and below the neuron on phones. Keep the email address and profile available as direct HTML links, with no animation required to use either.

The crest reuses the Koveras Geass outline from the project checkpoints, adapted as a red inlay under CC BY-SA 3.0. See [credits](../../public/credits.txt). The GitHub outline comes from Simple Icons 13.21.0, with the [CC0 text](../../scripts/blender/world/stack-marks/LICENSE.txt) beside it.

## Reproduce

Run from the portfolio root with Blender 5.2 and the project dependencies installed.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -t 5 --python-exit-code 1 -P scripts/blender/world/output.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -t 4 --python-exit-code 1 -P scripts/blender/world/output.py -- export
node_modules/.bin/gltf-transform optimize build/output-preview/contact.glb public/models/contact.glb --compress meshopt --join false --flatten false --palette false
```

The 68,820-byte model loads from Stack onward. The browser adds a Fresnel shell, responsive filaments and a single buffer of glints and travelling particles. The native links also provide the projected icon hit areas. Hover or keyboard focus highlights the associated branch. Reduced motion uses a still and the same text links.

[Live desktop](contact-live-1280.jpg) · [Live phone layout](contact-live-390.jpg)

[Phase 1 performance review](../network-journey-review.md) · [Desktop approach](contact-live-motion.webp) · [Phone approach](contact-phone-motion.webp)
