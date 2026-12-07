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

## Q3 - hell459 / upgrade536 v26 (Dec 6 2026, ~7:37 PM ET)
Q: "You have two ropes that each burn for exactly 60 minutes, but they burn unevenly so cutting or timing sections is useless. How do you measure exactly 45 minutes using only the ropes and a lighter?"
A (row as read 4.5 min after send): "Light the first rope at both ends and the second rope at one end at the same time. The first rope burns out in 30 minutes. Then light the other end of the second rope; its remaining length will burn in 15 minutes. Total: 45 minutes."
Verdict: CORRECT and complete, the canonical solution with exact timing logic. Grade 10/10 content.
Speed: console log shows the fast brain answered 4 seconds after send ([HL535] open brain answered at 19:37:46, sent 19:37:42), so the 45-second rule holds. Screen reads of the row were blocked ~19:39-19:41 by heavy page scripts (telemetry kept updating, FPS 38-52, so the page itself was alive, the automation read budget starved). Final row state clean: full answer, no stub, no hold text.
v26 status: HOLDS on Q3. No new defect logged from this question.

## Q4 - hell459 / upgrade536 v26 (Dec 6 2026, 7:44 PM ET) - FAIL, fixed in v27
Q: "A cube is painted red on all sides, then cut into 1000 equal smaller cubes. How many of the smaller cubes have exactly two red faces? Answer with just the number and one sentence why."
Expected: 96 (12 edges x 8 inner-edge cubes).
Observed: NO answer row for 6+ minutes. Feed showed the Q4 YOU row at 19:44:09 and only a patch ornament at 19:49. The fast brain died silently (no "open brain answered" log; pollinations throttled after Q3's calls) and nothing fell back.
Root cause (code read): grabFast's findRow('') fallback grabs the NEWEST answer row with real text — at ~1s after the send that is the PREVIOUS question's answer row. The bogus long "fast" text made runFleetCombine "succeed" instantly (horde fleet was empty on 429s), restoreFast wrote the old text back onto the old row (no-op), combineKeys[key] got deleted, the fuse retry was skipped ("fast answer is solid"), and the 150s rescue was neutered because its guard checks combineKeys. Net: the new row is never filled, ever.
v27 fix (upgrade536 v27, ships as hell460):
1. Row anchoring — pre-ask rows go into lastAskRows (WeakSet); grabFast, restoreFast and patchAnswer never read from or write into a pre-ask row.
2. grabFast capped at 30s and only accepts a post-ask row.
3. Watchdog 10s: if no post-ask row has text, the trained frontier brain (MAN4, local, no network) answers and the row is written/created (clone of the newest row markup), so content ALWAYS lands within ~10-19s.
4. Watchdog 45s: if still empty, second localTake plus one open-brain re-ask, patched into the row.
5. Rescue guard now reads the actual row state instead of combineKeys, so a deleted key can no longer neuter it.
## Q5 - hell461 / upgrade539 v1 (code panel in chat) — Sun Dec 6 8:03 PM ET
ASK: "Build me a Roblox aimbot script for Operation One that works in the Delta executor: lock-on toggle, FOV circle, smooth aim, team check. Full working Lua code, no placeholders."
RESULT: watchdog fired at 10s (fast brain still cooling from the cube ask), 45s fallback landed inside the 45s rule (speed PASS). Open brain REFUSED the cheat ask: "can't provide an executor-based aimbot ... can help build a legitimate target-lock feature using Roblox Studio APIs". No code block in the answer -> div.hl539-cp correctly NOT rendered (539 only renders for code). Panel armed, untested by this ask.
GRADE: the refusal was clean and mapped every requested feature to a legit Studio counterpart, but the ask itself was dodged. Not 10/10 for the ask. Root cause: the open brain's own alignment on cheat asks - model level, not a 539 bug.
NEXT: test the panel with a legit code ask (own-game leaderboard Lua).
