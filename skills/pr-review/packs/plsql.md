# Oracle SQL / PL/SQL pack

Load this when the diff touches `*.sql`, `*.pks`, `*.pkb`, `*.pls`, or `*.plsql`.

## Correctness
- `SELECT INTO` handles `NO_DATA_FOUND` and `TOO_MANY_ROWS` deliberately, or the query guarantees exactly one row.
- `WHEN OTHERS` re-raises or logs with `DBMS_UTILITY.FORMAT_ERROR_BACKTRACE`. `WHEN OTHERS THEN NULL` is `blocking`.
- `NULL` semantics: `= NULL`, `NOT IN` with nullable subqueries, and `NVL` hiding real missing data.
- Date handling: no implicit `TO_DATE`/`TO_CHAR` without a format mask. Watch time-of-day truncation in range comparisons.
- Numeric precision and rounding match the domain (volumes, rates, currency).

## Transactions
- No `COMMIT` or `ROLLBACK` inside reusable procedures unless the module's convention says so. The caller owns the transaction.
- Autonomous transactions only for logging or auditing, with a comment saying why.
- DDL inside PL/SQL (implicit commit) is flagged.

## Security
- Dynamic SQL uses bind variables (`EXECUTE IMMEDIATE ... USING`). Identifiers are checked with `DBMS_ASSERT`.
- `AUTHID` (definer vs invoker rights) is intentional for new packages.
- Grants are minimal and match the existing grant scripts.

## Performance
- No row-by-row loops where one set-based statement works. Use `BULK COLLECT` with a `LIMIT` and `FORALL` for large volumes.
- Predicates don't wrap indexed columns in functions unless a function-based index exists.
- Explicit cursors are closed on every path, including exceptions.

## Migrations and scripts
- Scripts are re-runnable or guarded (check existence before `CREATE`/`ALTER`/`INSERT` of seed data).
- New columns: nullability, defaults, and backfill for existing rows. Big-table `ALTER`s are flagged for lock time.
- Changed package specs: every dependent object and caller is updated, including Java callers and views.
- Object names, tablespaces, and schema prefixes follow the repo's conventions.

## utPLSQL tests
- Every public procedure or function in the change has a test. A bug fix has a failing-first test.
- Annotations (`--%suite`, `--%test`, `--%beforeeach`, `--%rollback(auto)`) match the project's pattern.
- Tests set up their own data and don't depend on existing rows in a shared schema.
- Use `ut.expect(...).to_equal(...)` on concrete values, not just `to_be_not_null` where a value is known.
- Exception tests use `--%throws(...)` with the specific error code.
