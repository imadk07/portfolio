# Contact · Output Layer and Black King

Blender studies only. [Desktop](contact-desktop.png), [crown detail](contact-detail.png), [portrait layout](contact-phone.png).

The final pullback can follow the connecting stream into this glass neuron. The king is turned black chrome with a small crimson crest. Email and GitHub branch to either side on wide screens and below the neuron on phones. Keep the email address and profile available as direct HTML links, with no animation required to use either.

The crest reuses the Koveras Geass outline from the project checkpoints, adapted as a red inlay under CC BY-SA 3.0. See [credits](../../public/credits.txt). The GitHub outline comes from Simple Icons 13.21.0, with the [CC0 text](../../scripts/blender/world/stack-marks/LICENSE.txt) beside it.

## Reproduce

Run from the portfolio root with Blender 5.2 and the project dependencies installed.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -t 5 --python-exit-code 1 -P scripts/blender/world/output.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -t 4 --python-exit-code 1 -P scripts/blender/world/output.py -- budget
node_modules/.bin/gltf-transform optimize build/output-preview/contact.glb build/output-preview/estimate.glb --compress meshopt --join false --flatten false
```

The desktop geometry estimate is 124,672 bytes after meshopt, 18,178 triangles and 20 primitives. It keeps the king, glass shell, two symbols and branch wiring separate. The background stream, decorative particles and Blender lighting are excluded. For web integration, reuse the journey stream, batch the particle dots, and give the glass a view-dependent reflective rim to avoid a separate refraction pass. Verify draw calls, material appearance and frame timing in the browser at integration.
