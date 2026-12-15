# Generic checklist

This applies to every diff, in any language. Repo rules override it. Skip anything tooling already enforces.

## Correctness
- Null, empty, zero, negative, max-size, and unicode inputs on every new path.
- Off-by-one errors in loops, ranges, pagination, and date or time boundaries (timezone, DST, end-of-month).
- Every error path is handled or deliberately propagated. No swallowed exceptions, no empty `catch`, no ignored return codes.
- State changes are complete on every branch. Early returns don't skip cleanup, rollback, or an audit write.
- Equality and ordering: identity vs value comparison, float equality, sort stability, locale-dependent comparison.
- Behaviour on retry or re-run: idempotent where it should be, and no duplicated side effects.

## Design
- The change sits in the layer that owns the behaviour. No logic leaking into callers, UI, or tests.
- New contracts between components are explicit (types, documented semantics), not side channels such as globals, private flags, or magic strings.
- The code matches the existing pattern in the same file or module. A second way to do the same thing is a finding.
- No speculative generality: parameters, hooks, or abstractions the spec doesn't need.

## Security
- Untrusted input is validated at the trust boundary.
- Queries are parameterised. No string-built SQL, shell commands, paths, or HTML.
- No secrets, tokens, or credentials in code, config, logs, or test fixtures.
- Authorisation is checked on the server for every new endpoint or action, not just hidden in the UI.
- Deserialisation, file upload, redirects, and path handling are safe (no traversal, no open redirect).
- Sensitive data isn't logged or returned in errors.

## Tests
- New behaviour has tests. A bug fix has a regression test that fails without the fix. Missing either one is `blocking`.
- Tests assert the behaviour, not the implementation. A test that can't fail is a finding.
- Edge cases from the Correctness list are covered where they're reachable.
- No sleeps or timing-dependent assertions; use explicit waits or polling. No order dependence between tests.
- Test data is created and cleaned up by the test, not assumed to already be in a shared environment.

## Compatibility
- Changes to public APIs, persisted formats, DB schemas, config keys, CLI flags, events, or message payloads are backward compatible, or flagged with a migration.
- Migrations are ordered, re-runnable or guarded, and reversible where the project expects that.
- Removed or renamed things: search every caller, including other modules, scripts, and config.

## Concurrency
- Shared mutable state is guarded or confined. Check-then-act sequences are atomic.
- Locks are acquired in a consistent order and released on every path.
- Async work is awaited or deliberately detached with error handling. Nothing is fire-and-forget without a reason.

## Performance
- No N+1 queries or calls in loops. No unbounded result sets. Large collections are paginated or streamed.
- No accidental quadratic work on inputs that can grow.
- Resources (connections, files, streams, cursors, threads) are closed on every path.
- Hot paths avoid needless allocation, logging, or reflection.

## Operability
- Errors carry enough context to diagnose them (IDs, inputs, not just "failed").
- Logging uses the right level. No debug noise at info, and no per-row logging in loops.
- Feature flags, config defaults, and timeouts are sensible for production.

## Code smells (judgement calls)

These are always labelled "possible <smell>", never hard violations. A repo rule that endorses the pattern suppresses them.

- **Mysterious name.** The name doesn't say what the thing does or holds. Rename it; if no honest name fits, the design is unclear.
- **Duplicated code.** The same logic appears in more than one hunk or file. Extract it and call it from both.
- **Feature envy.** A method uses another object's data more than its own. Move it onto that data.
- **Data clumps.** The same few fields or parameters always travel together. Bundle them into one type.
- **Primitive obsession.** A string or number stands in for a domain concept. Give it its own small type.
- **Repeated switches.** The same `switch` or `if`-cascade on the same value recurs. Use polymorphism, or one shared map.
- **Shotgun surgery.** One logical change forces edits scattered across many files. Gather what changes together.
- **Divergent change.** One file is edited for several unrelated reasons. Split it.
- **Speculative generality.** Abstractions, parameters, or hooks for needs the spec doesn't have. Delete and inline.
- **Message chains.** Long `a.b().c().d()` navigation. Hide the walk behind one method.
- **Middle man.** A class or function that only delegates. Call the real target directly.
- **Refused bequest.** A subclass ignores most of what it inherits. Use composition.
