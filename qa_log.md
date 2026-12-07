# ILLUMINATI ANSWER BRAIN — HARD QUESTION LOG
Rule (Trevor, Dec 6 2026): every upgrade gets a hard question, graded 1-10.
Over 45 seconds = automatic fail on speed. Under 10 = upgrade again.

## Q1 — Dec 6, hell457 (v24) — "A clock's hour and minute hands overlap exactly once in the 12 hours after 3:30 AM. What time is it, and why?"
Response: code salad, no coherent answer.
Grade: 1/10.

## Q2 — Dec 6, hell458 (v25) — "Why does ice float, and what would happen to lakes in winter if ice sank instead?"
Response: never landed. Fast answer got hidden behind the fuse hold screen, the fuse got stuck rate-limit cooling, the rescue stream died on the stub "Ice". 15 minutes, no usable answer.
Grade: 1/10 (speed fail: 15 min vs the 45-second rule).

## Fix shipped after Q2 — upgrade536 v26 (hell459)
- The fast answer stays visible the whole time; the fused answer silently patches it. No more hold screen over a real answer.
- Fleet wait capped at 45s; fuse retries cut to 1 with a 30s wait; a good fast answer stands with no fuse retry.
- Rescue: trained in-browser brain first (no network), then the fast brain.
- Stub guard: a stalled stream can never leave a stub like "Ice" in the row; the fast answer comes back.
- Short answers can no longer overwrite long real answers.
