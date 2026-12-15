# TypeScript / JavaScript pack

Load this when the diff touches `*.ts`, `*.tsx`, `*.js`, `*.jsx`, `*.mjs`, or `package.json`.

## Types
- No `any`, `as` casts, or `!` non-null assertions used to silence the compiler. Narrow the type instead.
- Public function signatures and exported types are explicit. `unknown` at trust boundaries, then validate.
- Discriminated unions are handled exhaustively (a `never` check in the default branch).

## Async
- Every promise is awaited, returned, or deliberately detached with `.catch`. No floating promises.
- No `await` inside loops where the calls are independent. Use `Promise.all` with a concurrency limit for large sets.
- Timeouts and cancellation (`AbortController`) for network calls. Errors keep their cause (`new Error(msg, { cause })`).

## Security
- No `innerHTML`, `dangerouslySetInnerHTML`, `eval`, or `new Function` with untrusted data.
- Inputs from requests, env vars, and files are validated before use (schema or explicit checks).
- Secrets aren't bundled into client code or logged.

## Correctness
- `==` vs `===`. Truthiness checks that wrongly reject `0` or `""`.
- Mutating shared objects or arrays that callers still hold. Missing copies for state updates.
- Date and time zones: `new Date(string)` parsing, and local vs UTC.
- Module format is consistent (ESM vs CJS). Import paths resolve under the project's config.

## Dependencies
- A new dependency is justified: the standard library or an existing dependency can't do it in a few lines.
- The lockfile is updated with `package.json`. No unpinned git or URL dependencies.
- `dependencies` vs `devDependencies` is correct.

## Frontend (when present)
- Effects have correct dependency arrays and clean up subscriptions and timers.
- Keys are stable (not the array index for reorderable lists).
- Accessibility: labelled controls, keyboard reachable, visible focus.

## Tests
- Tests cover the new branch or behaviour and fail without the change.
- No real network or timers in unit tests unless they're mocked. No snapshot tests standing in for behaviour checks.
