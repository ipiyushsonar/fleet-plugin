---
name: diagnose
description: Find and fix the cause of a bug or performance regression with a red feedback loop, a minimal repro, ranked hypotheses and a regression test. Use when the user says "diagnose"/"debug this", or reports something broken/throwing/failing/slow and wants it fixed. Phase 0 checks it is a real bug first. For a ticket or report that only needs a verdict, use `bug-triage`.
---

# Diagnosing Bugs

A discipline for hard bugs. Skip phases only when explicitly justified.

**Two modes.** *Triage only* (the user asked for triage, analysis, or a verdict): hand over to `bug-triage` and stop there. *Fix* (the default): run Phase 0, then continue to Phase 1 only if the verdict is **Real bug**; otherwise report the verdict and stop.

Before exploring, read `GLOSSARY.md` (if it exists) and the ADRs in the area you're touching.

## Redact

Redact every secret in commands, outputs and captured artifacts as `<REDACTED>`. Build loops against env vars so credentials stay out of what you show, and quote only the lines that carry the signal (artifacts carry auth headers). If redacted output isn't enough to diagnose, say so and ask the user.

## Phase 0: Triage

Run `bug-triage` steps 0–4 (get the report, pin it, gather evidence, classify, test branch claims). Skip them when a triage report or `TRIAGE-*.ai.md` for this issue already exists in the conversation or repo; read it instead.

Continue to Phase 1 only when the verdict is **Real bug**. Otherwise report the verdict and stop. In triage-only mode, run all of `bug-triage` and stop.

## Phase 1: Build a feedback loop

**This is the skill.** With a **tight** pass/fail signal that goes red on _this_ bug, you will find the cause; bisection, hypotheses and instrumentation all just consume it. Without one, staring at code won't save you. Spend disproportionate effort here.

### Ways to construct one, roughly in this order

1. A failing test at whatever seam reaches the bug (unit, integration, e2e).
2. A `curl` or HTTP script against a running dev server.
3. A CLI run on a fixture input, diffing stdout against a known-good snapshot.
4. A headless browser script (Playwright, Puppeteer) asserting on DOM, console and network.
5. A replay of a captured trace (request, payload, event log) through the code path in isolation.
6. A throwaway harness: a minimal subset of the system with mocked dependencies and a single function call.
7. A property or fuzz loop: 1000 random inputs for "sometimes wrong output".
8. A bisection harness for a bug that appeared between two known states (commit, dataset, version): automate "boot at state X, check" so `git bisect run` works.9. A differential loop: the same input through the old and new version, or two configs, diffing the outputs.
10. A human-in-the-loop script, as a last resort: drive the human with `scripts/hitl-loop.template.ps1` (the `.sh` twin is for POSIX hosts) so the loop stays structured.

### Tighten the loop

Make it faster (cache setup, narrow the scope), sharper (assert the specific symptom, not "didn't crash") and more deterministic (pin time, seed RNG, isolate the filesystem, freeze the network). A flaky 30-second loop is barely better than none; a deterministic 2-second one is a debugging superpower.

### Non-deterministic bugs

Aim for a higher reproduction rate, not a clean repro: loop the trigger 100×, parallelise, add stress, narrow timing windows, inject sleeps. A 50% flake is debuggable; 1% is not.

### When you can't build a loop

Stop and say so. List what you tried and ask, with `AskUserQuestion`, for (a) access to an environment that reproduces it, (b) a redacted captured artifact (HAR, log dump, core dump, timestamped recording), or (c) permission to add temporary production instrumentation. Don't hypothesise without a loop.

### Done when: a tight loop that goes red

You can name **one command** (script, test invocation, curl) that you have **already run** (show the invocation and its redacted output) and that is:

- [ ] **Red-capable:** it drives the real bug path and asserts the user's exact symptom, so it goes red on this bug and green once fixed. "Runs without erroring" doesn't count.
- [ ] **Deterministic:** the same verdict every run (flaky bugs: a pinned, high reproduction rate).
- [ ] **Fast:** seconds, not minutes.
- [ ] **Agent-runnable:** unattended, apart from `scripts/hitl-loop.template.ps1` when a human must click.

If you catch yourself building a theory from the code before this command exists, stop: that is the exact failure this skill prevents. No red-capable command, no Phase 2.

## Phase 2: Reproduce and minimise

Run the loop and watch it go red. Confirm:

- [ ] It produces the failure the **user** described, not a different one nearby. Wrong bug, wrong fix.
- [ ] It reproduces across runs (or, for non-deterministic bugs, at a rate high enough to debug against).
- [ ] You captured the exact symptom (error message, wrong output, slow timing) so later phases can verify the fix addresses it.

Then shrink the repro to the **smallest scenario that still goes red**: cut inputs, callers, config, data and steps one at a time, rerun after each cut, and keep only what's load-bearing. A minimal repro shrinks the hypothesis space in Phase 3 and becomes the clean regression test in Phase 5. Done when removing any remaining element makes the loop go green. Don't proceed until you have reproduced **and** minimised.

## Phase 3: Hypothesise

Write **3–5 ranked, falsifiable hypotheses** before testing any: single-hypothesis generation anchors on the first plausible idea. Each states its prediction: "If <X> is the cause, then <changing Y> makes the bug disappear / <changing Z> makes it worse." No prediction means a vibe: sharpen or discard it.

**Show the ranked list to the user before testing.** They often know something that re-ranks it ("we just deployed a change to #3") or have ruled one out. Don't block on it; proceed with your ranking if they're away.

## Phase 4: Instrument

Each probe maps to a specific Phase 3 prediction. **Change one variable at a time.**

1. A debugger or REPL if the environment supports it: one breakpoint beats ten logs.
2. Targeted logs at the boundaries that distinguish hypotheses. Never "log everything and grep".

**Tag every debug log** with a unique prefix such as `[DEBUG-a4f2]`, so cleanup is one grep.

**Performance regressions:** logs are usually wrong. Establish a baseline (timing harness, `performance.now()`, profiler, query plan), then bisect. Measure first, fix second.

## Phase 5: Fix and regression test

Write the regression test **before the fix**, but only if there is a **correct seam** for it: one where the test exercises the real bug pattern as it occurs at the call site. A seam that's too shallow (a single-caller test when the bug needs several callers, a unit test that can't replicate the triggering chain) gives false confidence. **If no correct seam exists, that is itself the finding**: note that the architecture is preventing the bug from being locked down, and flag it for the next phase.

Apply the `tdd` skill's rules on what counts as a practical test; when it says a test is impractical, record the closest executable check instead and say why.

If a correct seam exists:

1. Turn the minimised repro into a failing test at that seam.
2. Watch it fail. If you forced the red by mutating code or a fixture, `diff` against a pristine copy to prove the mutation landed.
3. Apply the fix.
4. Watch it pass.
5. Rerun the Phase 1 loop against the original, un-minimised scenario.

## Phase 6: Cleanup

Required before declaring done:

- [ ] The original repro no longer reproduces (rerun the Phase 1 loop)
- [ ] The regression test passes, or the absence of a seam is documented
- [ ] All `[DEBUG-...]` instrumentation is removed (`grep` the prefix)
- [ ] Throwaway prototypes are deleted, or moved to a clearly marked debug location
- [ ] The hypothesis that turned out correct is stated in the commit or PR message, so the next debugger learns

## Hand off

If the fix touches shared code (a library, API contract, schema, config, or anything with callers outside the diff), run `blast-radius` on it. Then end with one line offering `open-pr`; don't start it unasked. If the work will continue in another session, offer `handoff`.
