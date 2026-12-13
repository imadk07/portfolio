# feat/ml-data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** The committed data and the pure TypeScript maths the 3D scenes will use: a trained 2-8-8-1 MLP (A1), the loss surface and gradient descent (A3), softmax and co-usage weights (A4, A5), and the attention extraction script (A4, written but not run).

**Architecture:** Python scripts write JSON under `public/data/` (and one golden fixture under `src/ml/__fixtures__/`). Each `src/ml/*.ts` module is pure, has no DOM or three.js import and carries a Vitest file. Golden tests read the committed JSON, so the TypeScript is checked against the Python outputs.

**Spec:** `docs/DESIGN.md` 5.1, 5.2 (A1, A3, A4, A11, A5), 7.2 and the "Real ML" row of section 8. Roadmap Global constraints apply.

## Scope limits

- Touch only `scripts/mlp/`, `scripts/attention/`, `src/ml/`, `public/data/` and this file. No npm dependency changes.
- `scripts/attention/extract.py` is written but **not run**, its requirements are not installed and no model file is downloaded until Imad says go. Only Hugging Face model metadata (the JSON API) is read, to pin a revision.
- The golden test against `public/data/attention.json` is added when that file exists (after the go-ahead).

## Task 1: MLP training script, weights and fixture

**Files:** `scripts/mlp/train.py`, `scripts/mlp/requirements.txt`, `public/data/mlp-weights.json`, `src/ml/__fixtures__/mlp-golden.json`

- [ ] Pin numpy 2.5.5 (newest release at least 7 days old on 8 Dec 2026) with every `--hash=sha256:` line from the PyPI JSON API.
- [ ] Create `.venv/` (git-ignored) and `pip install --require-hashes -r scripts/mlp/requirements.txt`.
- [ ] `train.py`: two interleaved moons from a seeded `numpy.random.Generator`, 2-8-8-1 tanh/tanh/sigmoid, hand-written backprop with full-batch gradient descent on binary cross-entropy. Print training accuracy. Write the weights JSON (layers, activation names, input range) and a golden fixture of 10 fixed inputs with outputs and hidden activations.
- [ ] Run it, check accuracy is high and the output is deterministic (run twice, compare), commit.

## Task 2: `mlp.ts`

- [ ] Test first (`mlp.test.ts`): the forward pass reproduces `mlp-golden.json` to 1e-5; the pointer mapping helper maps the input range corners to the unit square and clamps; a shape mismatch is rejected.
- [ ] Implement `MlpWeights` type, `forward(weights, input)` returning per-layer activations (input, hidden 1, hidden 2, output), and `pointerToInput`.

## Task 3: `lossSurface.ts`

- [ ] Test first: gradient equals central finite differences on a grid; the two minima sit at the stated coordinates (gradient near zero, positive definite Hessian); the deeper one is lower; the ridge point between them is higher than both.
- [ ] Implement `f(x, y)` as the sum of a shallow and a deep Gaussian well plus a gentle quadratic bowl to bound the surface, with the analytic gradient and exported minima.

## Task 4: `descent.ts`

- [ ] Test first: from the known start at learning rate 0.05 it reaches the deeper minimum; at 2 it diverges; momentum changes the path but still converges; a non-finite or out-of-bounds state is flagged as diverged.
- [ ] Implement `createState`, `step(state, gradient, options)` (one step per call, optional momentum, divergence detection) returning a new state.

## Task 5: `attention.ts`

- [ ] Test first: softmax with hand-checked values (uniform row, `[0, ln 3]` gives 0.25 and 0.75), numerical stability with large inputs, scale option, masked entries (`-Infinity`) get zero weight; co-usage weights from project tags (hand-counted).
- [ ] Implement `softmaxRows(matrix, scale?)`, `coUsageMatrix(projectTags, items)` and `coUsageWeights(projectTags, items, scale?)`.

## Task 6: `scripts/attention/extract.py` and requirements (not run)

- [ ] Read the model metadata only (`/api/models/HuggingFaceTB/SmolLM2-135M`) for the current commit sha and the head counts (9 query heads, 3 KV heads, 30 layers, hidden 576).
- [ ] Write `extract.py`: loads the model at that pinned revision with `attn_implementation="eager"`, runs the fixed sentence, saves tokens, Q, K, V for one layer, raw scores, scaled scores, softmax weights, weighted sums for every head, and the grouped-query mapping. It cross-checks its own softmax against the model's returned attention weights before writing.
- [ ] Write `requirements.txt` with exact torch and transformers pins and a comment that hash lines are added when Imad approves the run.
- [ ] Syntax-check only (`python -m py_compile`), never execute.

## Final gate

- [ ] `npm test && npm run typecheck && npm run lint`, push after each task, write `.superpowers/feat-ml-data-report.md`.
