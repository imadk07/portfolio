# Stack · Blender revision 2

The five clusters follow the groups in `content/stack.ts`. Review the [overview](stack-v2-overview.png) and [portrait scroll study](stack-v2-phone.png). The [off-axis Web detail](stack-v2-angle.png) shows the chrome shoulders and front-to-back separation. The [first overview](stack-overview.png) is retained for comparison. No site integration yet.

Each cluster has its own tilt, open orbit and staggered logo placement. The perspective camera and bright strips emphasise depth. The portrait image is a vertical scroll study, not a browser capture.

- [ML and data](stack-v2-data.png) · Python, pandas, NumPy, scikit-learn, Jupyter and ChromaDB.
- [Web and backend](stack-v2-web.png) · React, JavaScript, TypeScript, Node.js, Express, Next.js and FastAPI.
- [Cloud and delivery](stack-v2-cloud.png) · Docker, AWS, GitHub Actions and Git.
- [AI engineering and agents](stack-v2-agents.png) · connected nodes for agents, brackets for tool calling, a checked chart for evaluations, a lens for retrieval, stacked layers for local models and the OpenTelemetry mark.
- [Deep learning](stack-v2-learning.png) · PyTorch at the intersection of the clusters.

Vector outlines from [Simple Icons 13.21.0](https://www.npmjs.com/package/simple-icons/v/13.21.0) are stored beside the script with the CC0 text. Marks remain the property of their respective owners. React uses three modelled loops and ChromaDB uses three overlapping discs. The concept symbols are original geometry.

## Reproduce

Run Blender from the repository root. The first command renders the studies. The next two create an isolated size estimate in the ignored build directory.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P scripts/blender/world/stack.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P scripts/blender/world/stack.py -- budget
node_modules/.bin/gltf-transform optimize build/stack-v2/prototype.glb build/stack-v2/estimate.glb --compress meshopt --join false --flatten false
```

The estimate measured 144,312 bytes, 16,652 triangles and 25 mesh primitives across five batches. It excludes captions, separate chrome backings, bevels, decorative particle meshes and Blender lighting. For integration, use accessible HTML labels, one points buffer and shared metallic materials. Verify the appearance of small cutouts and the cost on mobile before shipping.
