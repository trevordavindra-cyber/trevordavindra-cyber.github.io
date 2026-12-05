import argparse, json, math, os, time
import numpy as np, torch
from model import Config, Transformer

ap = argparse.ArgumentParser()
ap.add_argument('--parquet'); ap.add_argument('--text')
ap.add_argument('--tok', default='farm/bpe_8k.json')
ap.add_argument('--pairs', default='farm/bpe_min.bin')
ap.add_argument('--steps', type=int, default=12000)
ap.add_argument('--max_hours', type=float, default=4.3)
ap.add_argument('--cap_tokens', type=int, default=150_000_000)
ap.add_argument('--ckpt', default='brain.pt')
ap.add_argument('--log', default='training_log.jsonl')
a = ap.parse_args()
torch.set_num_threads(os.cpu_count() or 2)

from tokenizers import Tokenizer
from tokenizers.models import BPE
from tokenizers import pre_tokenizers, decoders

def tok_from_min(path):
    b = open(path, 'rb').read(); off = 0
    def rs():
        nonlocal off
        n = b[off]; off += 1
        s = b[off:off+n].decode('utf-8'); off += n
        return s
    nsp = int.from_bytes(b[off:off+2], 'little'); off += 2
    strings = [rs() for _ in range(nsp)]
    nb = int.from_bytes(b[off:off+2], 'little'); off += 2
    strings += [rs() for _ in range(nb)]
    nm = int.from_bytes(b[off:off+2], 'little'); off += 2
    pr = np.frombuffer(b[off:off+nm*4], dtype='<u2').reshape(nm, 2); off += nm*4
    assert off == len(b) and len(strings) + nm == 8192
    merges = []
    for l, r in pr:
        merges.append((strings[l], strings[r]))
        strings.append(strings[l] + strings[r])
    vocab = {s: i for i, s in enumerate(strings)}
    assert len(vocab) == 8192
    tk = Tokenizer(BPE(vocab=vocab, merges=merges, unk_token=None))
    tk.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False, trim_offsets=True, use_regex=True)
    tk.decoder = decoders.ByteLevel()
    return tk

try:
    tok = Tokenizer.from_file(a.tok)
except Exception:
    tok = tok_from_min(a.pairs)
    print('tokenizer built from', a.pairs, flush=True)

def texts():
    if a.parquet:
        import pyarrow.parquet as pq
        pf = pq.ParquetFile(a.parquet)
        for rg in range(pf.num_row_groups):
            col = pf.read_row_group(rg, columns=['text']).column(0).to_pylist()
            for t in col:
                yield t
    else:
        with open(a.text, encoding='utf-8', errors='ignore') as f:
            while True:
                chunk = f.read(2_000_000)
                if not chunk: break
                yield chunk

t0 = time.time(); chunks = []; total = 0
for t in texts():
    ids = tok.encode(t).ids
    chunks.append(np.asarray(ids, dtype=np.uint16)); total += len(ids)
    if total >= a.cap_tokens: break
    if total % 10_000_000 < len(ids):
        print(f'tokenized {total/1e6:.0f}m tokens {time.time()-t0:.0f}s', flush=True)
data = np.concatenate(chunks) if chunks else np.zeros(0, dtype=np.uint16)
del chunks
n = len(data); split = max(1, int(n * 0.98))
tr, va = data[:split], data[split:]
print(f'tokens {n} train {len(tr)} val {len(va)} tokenize {time.time()-t0:.0f}s', flush=True)

cfg = Config(vocab_size=8192, d_model=448, n_layers=6, n_heads=8, ctx=384, dropout=0.0)
model = Transformer(cfg)
opt = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.1, betas=(0.9, 0.95), foreach=False)
start_step = 0
if os.path.exists(a.ckpt):
    ck = torch.load(a.ckpt, map_location='cpu')
    model.load_state_dict(ck['model']); opt.load_state_dict(ck['optimizer']); start_step = ck['step']
    print(f'resumed at step {start_step}', flush=True)
total_steps = start_step + a.steps
sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=3e-4, total_steps=total_steps, pct_start=0.1)
for _ in range(start_step): sched.step()

def get_batch(d, bs=4, ctx=384):
    ix = torch.randint(0, max(1, len(d) - ctx - 1), (bs,))
    x = torch.stack([torch.from_numpy(d[i:i+ctx].astype(np.int64)) for i in ix])
    y = torch.stack([torch.from_numpy(d[i+1:i+1+ctx].astype(np.int64)) for i in ix])
    return x, y

model.train(); deadline = time.time() + a.max_hours * 3600
for step in range(start_step + 1, total_steps + 1):
    x, y = get_batch(tr)
    _, loss = model(x, y)
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step(); sched.step(); opt.zero_grad(set_to_none=True)
    if step % 50 == 0 and time.time() > deadline:
        print(f'time limit hit at step {step}', flush=True); break
    if step % 100 == 0:
        print(f'step {step} loss {loss.item():.4f} lr {sched.get_last_lr()[0]:.2e}', flush=True)
    if step % 200 == 0:
        model.eval(); vl = 0.0
        for _ in range(4):
            xv, yv = get_batch(va); _, l = model(xv, yv); vl += l.item()
        vl /= 4; model.train()
        with open(a.log, 'a') as f:
            f.write(json.dumps({'step': step, 'val_loss': round(vl, 4), 'val_ppl': round(math.exp(min(vl, 20)), 1)}) + '\n')
        print(f'  VAL step {step}: loss {vl:.4f} ppl {math.exp(min(vl, 20)):.1f}', flush=True)
        torch.save({'model': model.state_dict(), 'optimizer': opt.state_dict(), 'step': step}, a.ckpt)
print('done at step', step, 'total steps', start_step + (step - start_step), flush=True)
