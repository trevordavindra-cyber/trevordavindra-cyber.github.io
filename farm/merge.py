import glob, os, sys, torch
parts_dir, out = sys.argv[1], sys.argv[2]
paths = sorted(glob.glob(os.path.join(parts_dir, 'brain-w*', 'brain.pt')))
assert len(paths) >= 2, f'need at least 2 worker brains, got {len(paths)}'
print('merging', len(paths), 'worker brains')
base = torch.load(paths[0], map_location='cpu')
avg = {k: v.clone().float() for k, v in base['model'].items()}
for p in paths[1:]:
    ck = torch.load(p, map_location='cpu')
    for k in avg:
        avg[k] += ck['model'][k].float()
for k in avg:
    avg[k] = (avg[k] / len(paths)).to(base['model'][k].dtype)
torch.save({'model': avg, 'step': max(torch.load(p, map_location='cpu')['step'] for p in paths)}, out)
print('wrote', out)
