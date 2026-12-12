"""Extract real attention numbers from SmolLM2-135M for the A4 and A11 scenes.

Model: HuggingFaceTB/SmolLM2-135M, licensed Apache-2.0.

This run was approved by Imad and done on 8 December 2026. The model was
deleted afterwards. To reproduce it:

    1. Create a venv outside the repository.
    2. pip install --require-hashes -r scripts/attention/requirements.txt
    3. Set a temporary HF_HOME outside the repository (the script aborts if it
       is unset or inside the repository):
           HF_HOME=/path/to/tmp/hf-home python scripts/attention/extract.py
    4. Delete the temporary HF_HOME afterwards.

Writes public/data/attention.json: the tokens, Q, K and V for one layer, and
for every head the raw scores, scaled scores, softmax weights and weighted sums.
"""

from __future__ import annotations

import json
import math
import os
import sys
from pathlib import Path

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.models.llama.modeling_llama import apply_rotary_pos_emb

MODEL_ID = "HuggingFaceTB/SmolLM2-135M"
# Pinned commit of the model repository (from the Hugging Face model API on 8 Dec 2026).
REVISION = "93efa2f097d58c2a74874c7e644dbc9b0cee75a2"
SENTENCE = "The pump vibrated harder the week before it failed."
LAYER = 15  # one chosen layer of 30
DECIMALS = 6
OUT_PATH = Path(__file__).resolve().parents[2] / "public" / "data" / "attention.json"


def r(t: torch.Tensor) -> list:
    """Round to DECIMALS places and convert to nested lists. Masked (-inf) entries become null."""
    out = torch.round(t.double() * 10**DECIMALS) / 10**DECIMALS
    return json.loads(json.dumps(out.tolist()).replace("-Infinity", "null"))


def check_hf_home() -> None:
    """Abort unless HF_HOME is set and resolves to a path outside the repository."""
    hf_home = os.environ.get("HF_HOME")
    if not hf_home:
        sys.exit("HF_HOME is not set. Set it to a temporary directory outside the repository.")
    repo_root = Path(__file__).resolve().parents[2]
    resolved = Path(hf_home).expanduser().resolve()
    if resolved == repo_root or repo_root in resolved.parents:
        sys.exit(f"HF_HOME ({resolved}) is inside the repository ({repo_root}). Use a path outside it.")


def main() -> None:
    check_hf_home()
    torch.manual_seed(0)
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID, revision=REVISION, use_fast=True, token=False)
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        revision=REVISION,
        dtype=torch.float32,
        attn_implementation="eager",
        use_safetensors=True,
        trust_remote_code=False,
        token=False,
    ).eval()

    cfg = model.config
    n_heads = cfg.num_attention_heads
    n_kv = cfg.num_key_value_heads
    head_dim = cfg.hidden_size // n_heads
    assert (n_heads, n_kv, head_dim) == (9, 3, 64), (n_heads, n_kv, head_dim)
    group = n_heads // n_kv

    captured: dict = {}

    def grab_inputs(_module, args, kwargs):
        captured["hidden"] = kwargs["hidden_states"] if "hidden_states" in kwargs else args[0]
        captured["cos_sin"] = kwargs["position_embeddings"]

    attn = model.model.layers[LAYER].self_attn
    handle = attn.register_forward_pre_hook(grab_inputs, with_kwargs=True)

    enc = tokenizer(SENTENCE, return_tensors="pt")
    with torch.no_grad():
        out = model(**enc, output_attentions=True)
    handle.remove()

    tokens = tokenizer.convert_ids_to_tokens(enc["input_ids"][0])
    t = len(tokens)
    hidden = captured["hidden"]
    cos, sin = captured["cos_sin"]

    with torch.no_grad():
        q = attn.q_proj(hidden).view(1, t, n_heads, head_dim).transpose(1, 2)
        k = attn.k_proj(hidden).view(1, t, n_kv, head_dim).transpose(1, 2)
        v = attn.v_proj(hidden).view(1, t, n_kv, head_dim).transpose(1, 2)
        q, k = apply_rotary_pos_emb(q, k, cos, sin)  # Q and K as they enter the scores

        k_full = k.repeat_interleave(group, dim=1)
        v_full = v.repeat_interleave(group, dim=1)
        raw = q @ k_full.transpose(-1, -2)  # (1, heads, t, t)
        scaled = raw / math.sqrt(head_dim)
        causal = torch.tril(torch.ones(t, t, dtype=torch.bool))
        masked = scaled.masked_fill(~causal, float("-inf"))
        weights = torch.softmax(masked, dim=-1)
        sums = weights @ v_full  # (1, heads, t, head_dim)

    # The model's own attention weights must match what we recompute.
    reference = out.attentions[LAYER]
    err = (weights - reference).abs().max().item()
    assert err < 1e-4, f"recomputed softmax differs from the model's attention by {err}"

    data = {
        "model": MODEL_ID,
        "license": "Apache-2.0",
        "revision": REVISION,
        "sentence": SENTENCE,
        "layer": LAYER,
        "numLayers": cfg.num_hidden_layers,
        "numQueryHeads": n_heads,
        "numKvHeads": n_kv,
        "headDim": head_dim,
        "scale": 1 / math.sqrt(head_dim),
        "decimals": DECIMALS,
        "note": "q and k are after rotary embedding. Masked (future) scores are null and have weight 0.",
        "tokens": tokens,
        # Grouped-query mapping: query head h reads key and value head kvHeadOfQueryHead[h].
        "kvHeadOfQueryHead": [h // group for h in range(n_heads)],
        "queryHeadsOfKvHead": [list(range(g * group, (g + 1) * group)) for g in range(n_kv)],
        "q": r(q[0]),  # [query head][token][dim]
        "k": r(k[0]),  # [kv head][token][dim]
        "v": r(v[0]),  # [kv head][token][dim]
        "rawScores": r(raw[0].masked_fill(~causal, float("-inf"))),
        "scaledScores": r(masked[0]),  # [query head][token][token]
        "weights": r(weights[0]),
        "weightedSums": r(sums[0]),  # [query head][token][dim]
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(data, separators=(",", ":")) + "\n")
    print(f"tokens: {tokens}")
    print(f"max |softmax - model attention| = {err:.2e}")
    print(f"wrote {OUT_PATH} ({OUT_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
