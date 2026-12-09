/** A4 and A5: softmax, and the softmax-normalised co-usage weights for the stack tokens. */

/**
 * Row-wise softmax of `scale * score`. `-Infinity` entries (causal mask) get
 * zero weight, and a row of only `-Infinity` entries returns all zeros. Each
 * row subtracts its maximum first, so large scores are safe.
 */
export function softmaxRows(matrix: readonly (readonly number[])[], scale = 1): number[][] {
  return matrix.map((row) => {
    const scaled = row.map((v) => (v === Number.NEGATIVE_INFINITY ? v : v * scale));
    const max = Math.max(...scaled);
    const exps = scaled.map((v) => (v === Number.NEGATIVE_INFINITY ? 0 : Math.exp(v - max)));
    const sum = exps.reduce((a, b) => a + b, 0);
    // A fully masked row (all -Infinity) has no valid weights: return zeros, not NaN.
    if (max === Number.NEGATIVE_INFINITY || sum === 0) return exps.map(() => 0);
    return exps.map((e) => e / sum);
  });
}

/** counts[a][b]: how many projects list both items. The diagonal is zero. */
export function coUsageMatrix(
  projectTags: readonly (readonly string[])[],
  items: readonly string[],
): number[][] {
  const counts = items.map(() => items.map(() => 0));
  for (const tags of projectTags) {
    const present = items.map((item) => tags.includes(item));
    for (let a = 0; a < items.length; a++) {
      for (let b = 0; b < items.length; b++) {
        if (a !== b && present[a] && present[b]) counts[a]![b]! += 1;
      }
    }
  }
  return counts;
}

/**
 * Softmax over each item's co-usage counts with every other item (the item
 * itself is masked out), so each row sums to 1 and its own weight is 0.
 */
export function coUsageWeights(
  projectTags: readonly (readonly string[])[],
  items: readonly string[],
  scale = 1,
): number[][] {
  const masked = coUsageMatrix(projectTags, items).map((row, a) =>
    row.map((v, b) => (a === b ? Number.NEGATIVE_INFINITY : v)),
  );
  return softmaxRows(masked, scale);
}
