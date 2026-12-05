"""FRONTIER decoder-only transformer (original implementation).
Configurable: dims, layers, heads, context, RoPE attention, SwiGLU-free FFN, RMSNorm, residuals."""
import math, torch, torch.nn as nn, torch.nn.functional as F

class Config:
    def __init__(self, vocab_size=8192, d_model=128, n_layers=2, n_heads=4, ctx=256, dropout=0.0):
        self.vocab_size, self.d_model, self.n_layers, self.n_heads, self.ctx, self.dropout = \
            vocab_size, d_model, n_layers, n_heads, ctx, dropout

def rope_tables(ctx, head_dim, device):
    inv = 1.0 / (10000 ** (torch.arange(0, head_dim, 2, device=device).float() / head_dim))
    t = torch.arange(ctx, device=device).float()
    freqs = torch.outer(t, inv)
    return torch.cos(freqs), torch.sin(freqs)

class Attention(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.h, self.d = cfg.n_heads, cfg.d_model // cfg.n_heads
        self.qkv = nn.Linear(cfg.d_model, 3 * cfg.d_model, bias=False)
        self.proj = nn.Linear(cfg.d_model, cfg.d_model, bias=False)
        self.register_buffer('cos', None, persistent=False); self.register_buffer('sin', None, persistent=False)

    def forward(self, x, cos, sin):
        B, T, C = x.shape
        q, k, v = self.qkv(x).split(C, dim=2)
        q, k, v = (t.view(B, T, self.h, self.d).transpose(1, 2) for t in (q, k, v))
        hd = self.d // 2
        q1, q2 = q[..., :hd], q[..., hd:]
        k1, k2 = k[..., :hd], k[..., hd:]
        c, s = cos[:T].view(1, 1, T, hd), sin[:T].view(1, 1, T, hd)
        qr = torch.cat([q1 * c - q2 * s, q2 * c + q1 * s], dim=-1)
        kr = torch.cat([k1 * c - k2 * s, k2 * c + k1 * s], dim=-1)
        y = F.scaled_dot_product_attention(qr, kr, v, is_causal=True)
        y = y.transpose(1, 2).contiguous().view(B, T, C)
        return self.proj(y)

class Block(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.n1 = nn.RMSNorm(cfg.d_model); self.attn = Attention(cfg)
        self.n2 = nn.RMSNorm(cfg.d_model); self.ffn = nn.Sequential(
            nn.Linear(cfg.d_model, 4 * cfg.d_model), nn.GELU(), nn.Linear(4 * cfg.d_model, cfg.d_model))
        self.drop = nn.Dropout(cfg.dropout)

    def forward(self, x, cos, sin):
        x = x + self.drop(self.attn(self.n1(x), cos, sin))
        x = x + self.drop(self.ffn(self.n2(x)))
        return x

class Transformer(nn.Module):
    def __init__(self, cfg: Config):
        super().__init__()
        self.cfg = cfg
        self.tok = nn.Embedding(cfg.vocab_size, cfg.d_model)
        self.pos = nn.Embedding(cfg.ctx, cfg.d_model)
        self.blocks = nn.ModuleList([Block(cfg) for _ in range(cfg.n_layers)])
        self.norm = nn.RMSNorm(cfg.d_model)
        self.head = nn.Linear(cfg.d_model, cfg.vocab_size, bias=False)
        self.head.weight = self.tok.weight
        cos, sin = rope_tables(cfg.ctx, cfg.d_model // cfg.n_heads, 'cpu')
        self.register_buffer('rcos', cos, persistent=False)
        self.register_buffer('rsin', sin, persistent=False)
        self.apply(self._init)

    def _init(self, m):
        if isinstance(m, nn.Linear):
            nn.init.normal_(m.weight, 0.0, 0.02)
            if m.bias is not None: nn.init.zeros_(m.bias)
        elif isinstance(m, nn.Embedding):
            nn.init.normal_(m.weight, 0.0, 0.02)

    def forward(self, idx, targets=None):
        B, T = idx.shape
        x = self.tok(idx) + self.pos(torch.arange(T, device=idx.device))
        for b in self.blocks: x = b(x, self.rcos, self.rsin)
        x = self.norm(x)
        if targets is None:
            return self.head(x[:, -1:, :]), None
        logits = self.head(x)
        loss = F.cross_entropy(logits.view(-1, logits.size(-1)), targets.view(-1))
        return logits, loss

    @torch.no_grad()
    def generate(self, idx, max_new, temperature=1.0, top_k=None):
        for _ in range(max_new):
            idx = idx[:, -self.cfg.ctx:]
            logits, _ = self(idx)
            logits = logits[:, -1, :] / max(temperature, 1e-6)
            if top_k:
                v, _ = torch.topk(logits, top_k); logits[logits < v[:, [-1]]] = float('-inf')
            p = F.softmax(logits, dim=-1)
            idx = torch.cat([idx, torch.multinomial(p, 1)], dim=1)
        return idx
