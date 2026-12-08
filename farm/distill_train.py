import argparse, json, os, time
import numpy as np, torch
from model import Config, Transformer

ap = argparse.ArgumentParser()
ap.add_argument('--corpus', default='/tmp/distill.jsonl')
ap.add_argument('--init', default='')
ap.add_argument('--max_hours', type=float, default=3.4)
ap.add_argument('--ckpt', default='farm/brain.pt')
ap.add_argument('--log', default='farm/distill_train_log.jsonl')
a = ap.parse_args()
torch.set_num_threads(os.cpu_count() or 2)

t0 = time.time(); chunks = []
with open(a.corpus) as f:
    for line in f:
        d = json.loads(line)
        chunks.append(np.asarray(d['ids'], dtype=np.uint16))
data = np.concatenate(chunks) if chunks else np.zeros(0, dtype=np.uint16)
del chunks
perm = np.random.permutation(len(data))
data = data[perm]
n = len(data); split = max(1, int(n * 0.98))
tr, va = data[:split], data[split:]
print(f'distill tokens {n} train {len(tr)} val {len(va)} load {time.time()-t0:.0f}s', flush=True)

cfg = Config(vocab_size=8192, d_model=448, n_layers=6, n_heads=8, ctx=384, dropout=0.0)
model = Transformer(cfg)
if a.init and os.path.exists(a.init):
    ck = torch.load(a.init, map_location='cpu')
    model.load_state_dict(ck['model'])
    print(f'student initialized from teacher step {ck.get("step", "?")}', flush=True)
opt = torch.optim.AdamW(model.parameters(), lr=2e-4, weight_decay=0.1, betas=(0.9, 0.95), foreach=False)
sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=2e-4, total_steps=200000, pct_start=0.05)

def get_batch(d, bs=4, ctx=384):
    ix = torch.randint(0, max(1, len(d) - ctx - 1), (bs,))
    x = torch.stack([torch.from_numpy(d[i:i+ctx].astype(np.int64)) for i in ix])
    y = torch.stack([torch.from_numpy(d[i+1:i+1+ctx].astype(np.int64)) for i in ix])
    return x, y

@torch.no_grad()
def valeval(nb=8):
    model.eval(); tot = 0.0
    for _ in range(nb):
        x, y = get_batch(va, bs=2)
        _, loss = model(x, y); tot += loss.item()
    model.train(); return tot / nb

model.train()
deadline = time.time() + a.max_hours * 3600
step = 0; best = 1e9
log = open(a.log, 'w')
while time.time() < deadline:
    step += 1
    x, y = get_batch(tr)
    _, loss = model(x, y)
    opt.zero_grad(set_to_none=True); loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step(); sched.step()
    if step % 200 == 0:
        vl = valeval()
        rec = {'step': step, 'loss': round(loss.item(), 4), 'val': round(vl, 4), 'elapsed': round(time.time() - t0)}
        log.write(json.dumps(rec) + '\n'); log.flush()
        print(json.dumps(rec), flush=True)
        if vl < best:
            best = vl
            torch.save({'model': model.state_dict(), 'optimizer': opt.state_dict(), 'step': step, 'val_loss': vl}, a.ckpt)
print(f'DONE step {step} best_val {best:.4f}', flush=True)
