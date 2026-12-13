/** A1: the trained 2-8-8-1 MLP, run in the browser as a plain forward pass. */

export type Activation = 'tanh' | 'sigmoid';

export type MlpWeights = {
  layerSizes: readonly number[];
  activations: readonly Activation[];
  /** Pointer positions map into this rectangle of the dataset's input space. */
  inputRange: { x: readonly [number, number]; y: readonly [number, number] };
  /** weights[l][j][i]: layer l, output unit j, input unit i. */
  weights: readonly (readonly (readonly number[])[])[];
  biases: readonly (readonly number[])[];
};

const ACTIVATIONS: Record<Activation, (z: number) => number> = {
  tanh: Math.tanh,
  sigmoid: (z) => 1 / (1 + Math.exp(-z)),
};

function isActivation(name: string): name is Activation {
  return name === 'tanh' || name === 'sigmoid';
}

/** Validate the JSON written by `scripts/mlp/train.py` and return it typed. */
export function parseWeights(json: {
  layerSizes: number[];
  activations: string[];
  inputRange: { x: number[]; y: number[] };
  weights: number[][][];
  biases: number[][];
}): MlpWeights {
  const { layerSizes, activations, weights, biases, inputRange } = json;
  const layers = layerSizes.length - 1;
  if (activations.length !== layers || weights.length !== layers || biases.length !== layers) {
    throw new Error('mlp weights: layer count does not match layerSizes');
  }
  const names = activations.map((name) => {
    if (!isActivation(name)) throw new Error(`mlp weights: unknown activation "${name}"`);
    return name;
  });
  for (let l = 0; l < layers; l++) {
    const rows = weights[l]!;
    if (rows.length !== layerSizes[l + 1] || biases[l]!.length !== rows.length) {
      throw new Error(`mlp weights: layer ${l} has the wrong number of units`);
    }
    if (rows.some((row) => row.length !== layerSizes[l])) {
      throw new Error(`mlp weights: layer ${l} has the wrong number of inputs`);
    }
  }
  const [x0, x1] = inputRange.x;
  const [y0, y1] = inputRange.y;
  if (x0 === undefined || x1 === undefined || y0 === undefined || y1 === undefined) {
    throw new Error('mlp weights: inputRange needs two values per axis');
  }
  return { layerSizes, activations: names, inputRange: { x: [x0, x1], y: [y0, y1] }, weights, biases };
}

/** Run the network. Returns the activations of every layer: [input, hidden 1, hidden 2, output]. */
export function forward(net: MlpWeights, input: readonly number[]): number[][] {
  if (input.length !== net.layerSizes[0]) {
    throw new Error(`mlp forward: input needs ${net.layerSizes[0]} values, got ${input.length}`);
  }
  const acts: number[][] = [[...input]];
  for (let l = 0; l < net.weights.length; l++) {
    const prev = acts[l]!;
    const activate = ACTIVATIONS[net.activations[l]!];
    acts.push(
      net.weights[l]!.map((row, j) => {
        let z = net.biases[l]![j]!;
        for (let i = 0; i < row.length; i++) z += row[i]! * prev[i]!;
        return activate(z);
      }),
    );
  }
  return acts;
}

/**
 * Map a pointer position in the unit square (0,0 top left, 1,1 bottom right)
 * to the network's 2D input space. Positions outside the square are clamped.
 */
export function pointerToInput(net: MlpWeights, u: number, v: number): [number, number] {
  const cu = Math.min(1, Math.max(0, u));
  const cv = Math.min(1, Math.max(0, v));
  const { x, y } = net.inputRange;
  return [x[0] + cu * (x[1] - x[0]), y[1] - cv * (y[1] - y[0])];
}
