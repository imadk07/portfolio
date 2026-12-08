"""Train the A1 hero network: a 2-8-8-1 MLP on two interleaved moons.

NumPy only, fixed seed, no downloads. Run from the repository root:

    .venv/bin/python scripts/mlp/train.py

Writes:
    public/data/mlp-weights.json       weights the page loads (committed)
    src/ml/__fixtures__/mlp-golden.json  10 fixed inputs with outputs (committed)
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
WEIGHTS_PATH = ROOT / "public" / "data" / "mlp-weights.json"
GOLDEN_PATH = ROOT / "src" / "ml" / "__fixtures__" / "mlp-golden.json"

SEED = 7
SAMPLES_PER_MOON = 200
NOISE = 0.12
LAYER_SIZES = [2, 8, 8, 1]
ACTIVATIONS = ["tanh", "tanh", "sigmoid"]
LEARNING_RATE = 0.4
EPOCHS = 12000
DECIMALS = 6  # weights are rounded before the golden outputs are computed


def make_moons(rng: np.random.Generator) -> tuple[np.ndarray, np.ndarray]:
    """Two interleaved half circles, the same construction as scikit-learn's make_moons."""
    t = rng.uniform(0.0, np.pi, size=SAMPLES_PER_MOON)
    upper = np.stack([np.cos(t), np.sin(t)], axis=1)
    t = rng.uniform(0.0, np.pi, size=SAMPLES_PER_MOON)
    lower = np.stack([1.0 - np.cos(t), 0.5 - np.sin(t)], axis=1)
    x = np.vstack([upper, lower]) + rng.normal(0.0, NOISE, size=(2 * SAMPLES_PER_MOON, 2))
    y = np.concatenate([np.zeros(SAMPLES_PER_MOON), np.ones(SAMPLES_PER_MOON)])
    return x, y


def init_params(rng: np.random.Generator) -> list[tuple[np.ndarray, np.ndarray]]:
    params = []
    for fan_in, fan_out in zip(LAYER_SIZES[:-1], LAYER_SIZES[1:]):
        limit = np.sqrt(6.0 / (fan_in + fan_out))  # Glorot uniform
        w = rng.uniform(-limit, limit, size=(fan_out, fan_in))
        params.append((w, np.zeros(fan_out)))
    return params


def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1.0 / (1.0 + np.exp(-z))


def forward(params, x: np.ndarray) -> list[np.ndarray]:
    """Activations per layer for a batch x of shape (n, 2): [input, h1, h2, output]."""
    acts = [x]
    for i, (w, b) in enumerate(params):
        z = acts[-1] @ w.T + b
        acts.append(sigmoid(z) if ACTIVATIONS[i] == "sigmoid" else np.tanh(z))
    return acts


def train(params, x: np.ndarray, y: np.ndarray):
    n = x.shape[0]
    target = y.reshape(-1, 1)
    for _ in range(EPOCHS):
        acts = forward(params, x)
        # Sigmoid output with binary cross-entropy: dLoss/dz = p - y.
        delta = (acts[-1] - target) / n
        grads = []
        for layer in range(len(params) - 1, -1, -1):
            w, _ = params[layer]
            grads.append((layer, delta.T @ acts[layer], delta.sum(axis=0)))
            if layer > 0:
                delta = (delta @ w) * (1.0 - acts[layer] ** 2)  # tanh'
        for layer, gw, gb in grads:
            w, b = params[layer]
            params[layer] = (w - LEARNING_RATE * gw, b - LEARNING_RATE * gb)
    return params


def accuracy(params, x: np.ndarray, y: np.ndarray) -> float:
    p = forward(params, x)[-1].ravel()
    return float(np.mean((p >= 0.5) == (y == 1.0)))


def main() -> None:
    rng = np.random.default_rng(SEED)
    x, y = make_moons(rng)
    params = train(init_params(rng), x, y)
    params = [(np.round(w, DECIMALS), np.round(b, DECIMALS)) for w, b in params]

    acc = accuracy(params, x, y)
    print(f"training accuracy: {acc:.4f} ({int(round(acc * len(y)))}/{len(y)})")

    pad = 0.3
    input_range = {
        "x": [round(float(x[:, 0].min() - pad), 3), round(float(x[:, 0].max() + pad), 3)],
        "y": [round(float(x[:, 1].min() - pad), 3), round(float(x[:, 1].max() + pad), 3)],
    }

    weights = {
        "description": "2-8-8-1 MLP trained on two interleaved moons by scripts/mlp/train.py",
        "seed": SEED,
        "layerSizes": LAYER_SIZES,
        "activations": ACTIVATIONS,
        "inputRange": input_range,
        "trainingAccuracy": round(acc, 4),
        # weights[l][j][i]: layer l, output unit j, input unit i
        "weights": [w.tolist() for w, _ in params],
        "biases": [b.tolist() for _, b in params],
    }
    WEIGHTS_PATH.parent.mkdir(parents=True, exist_ok=True)
    WEIGHTS_PATH.write_text(json.dumps(weights, indent=1) + "\n")

    # Ten fixed inputs: the four corners and centre of the input range, then five interior points.
    (x0, x1), (y0, y1) = input_range["x"], input_range["y"]
    fixed = [
        [x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, (y0 + y1) / 2],
        [0.0, 1.0], [1.0, -0.5], [0.5, 0.25], [-0.8, 0.4], [1.8, 0.1],
    ]
    cases = []
    for point in fixed:
        acts = forward(params, np.array([point]))
        cases.append(
            {
                "input": point,
                "hidden1": acts[1][0].tolist(),
                "hidden2": acts[2][0].tolist(),
                "output": float(acts[3][0, 0]),
            }
        )
    GOLDEN_PATH.parent.mkdir(parents=True, exist_ok=True)
    GOLDEN_PATH.write_text(json.dumps({"cases": cases}, indent=1) + "\n")
    print(f"wrote {WEIGHTS_PATH.relative_to(ROOT)} and {GOLDEN_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
