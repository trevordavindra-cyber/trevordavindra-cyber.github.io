import argparse, json, os, time, random
import numpy as np, torch
from model import Config, Transformer

ap = argparse.ArgumentParser()
ap.add_argument('--ckpt', default='farm/brain.pt')
ap.add_argument('--out', default='farm/distill.jsonl')
ap.add_argument('--parquet', default='/tmp/shard.parquet')
ap.add_argument('--tok', default='farm/bpe_8k.json')
ap.add_argument('--minutes', type=float, default=45.0)
ap.add_argument('--prompt_len', type=int, default=96)
ap.add_argument('--gen_len', type=int, default=256)
ap.add_argument('--temperature', type=float, default=0.9)
ap.add_argument('--top_k', type=int, default=50)
ap.add_argument('--teacher', type=int, default=-1)
a = ap.parse_args()
torch.set_num_threads(os.cpu_count() or 2)

from tokenizers import Tokenizer
tok = Tokenizer.from_file(a.tok)

import pyarrow.parquet as pq
pf = pq.ParquetFile(a.parquet)
seeds = []
need = 400
for rg in range(pf.num_row_groups):
    if len(seeds) >= need: break
    col = pf.read_row_group(rg, columns=['text']).column(0).to_pylist()
    for t in col:
        if len(seeds) >= need: break
        ids = tok.encode(t).ids
        if len(ids) >= a.prompt_len + 8:
            start = random.randrange(0, max(1, len(ids) - a.prompt_len - 1))
            seeds.append(ids[start:start + a.prompt_len])
if not seeds:
    seeds = [tok.encode('The history of science is full of moments where one idea changed everything.').ids]
print(f'{len(seeds)} prompt seeds', flush=True)

cfg = Config(vocab_size=8192, d_model=448, n_layers=6, n_heads=8, ctx=384, dropout=0.0)
m = Transformer(cfg)
ck = torch.load(a.ckpt, map_location='cpu')
m.load_state_dict(ck['model']); m.eval()
print(f'teacher loaded step {ck.get("step", "?")}', flush=True)

t0 = time.time(); n = 0
with open(a.out, 'w') as f, torch.no_grad():
    while time.time() - t0 < a.minutes * 60:
        seed = random.choice(seeds)
        idx = torch.tensor([seed], dtype=torch.long)
        gen = m.generate(idx, a.gen_len, temperature=a.temperature, top_k=a.top_k)
        f.write(json.dumps({'ids': gen[0].tolist(), 'teacher': a.teacher}) + '\n')
        n += 1
        if n % 50 == 0:
            print(f'{n} samples {time.time()-t0:.0f}s', flush=True)
print(f'DONE {n} samples in {time.time()-t0:.0f}s', flush=True)
