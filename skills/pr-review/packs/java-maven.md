# Java / Maven pack

Load this when the diff touches `*.java` or `pom.xml`.

## Language
- `Optional` is for return values only: not fields, not parameters. Don't call `.get()` without a check.
- Resources (`Connection`, `Statement`, `ResultSet`, streams, `WebDriver` sessions) use try-with-resources.
- `equals` and `hashCode` are overridden together. Mutable fields don't take part in either for objects kept in hash collections.
- No catching `Exception` or `Throwable` just to log and continue. No `e.printStackTrace()`. Wrapped exceptions keep the cause.
- Checked exceptions aren't turned into a bare `RuntimeException` without context.
- `static` mutable state is thread-safe or absent. `SimpleDateFormat` and similar classes are not shared across threads.
- Prefer `java.time` over `Date`/`Calendar`. Timezone handling is explicit.
- String building in loops uses `StringBuilder`. No `+` concatenation inside SQL, even for "constants".
- Streams: no side effects in `map`/`filter`. `collect(toMap)` handles duplicate keys.
- Logging: parameterised SLF4J (`log.info("x={}", x)`), not concatenation. No sensitive values.

## Persistence
- JDBC and JPA queries bind parameters. No values interpolated into JPQL or SQL.
- Transaction boundaries are at the service layer. No commits inside loops unless batching is intended.
- Lazy-loading access outside a session or transaction. N+1 queries through entity navigation.
- Schema changes ship with their migration and the matching entity or mapping update.

## Maven
- New dependencies: check whether an existing one already covers the need. Versions are managed in the parent or BOM, not hard-coded in a child module.
- The dependency `scope` is correct (`test` for test-only libraries, `provided` where the container supplies it).
- No new SNAPSHOT dependencies on release branches.
- Module boundaries are respected: no new dependency that inverts the module graph or reaches into another module's internals.
- Plugin changes (surefire, failsafe, docker, and similar) don't slow down or break the default build for other modules.

## Tests (JUnit 5)
- `@Test` names describe the behaviour. `@DisplayName` or a naming convention follows the module's pattern.
- Assertions carry messages when a failure would be ambiguous. `assertThrows` checks the type and the message where it matters.
- Shared fixtures don't leak state between tests. `@BeforeEach`/`@AfterEach` clean up DB rows and files they create.
- Existing test helpers and base classes are reused. A duplicate helper is a finding.

## Selenium / UI test automation
- No `Thread.sleep`. Use explicit waits on a condition (visible, clickable, text present), with the project's wait helper where one exists.
- Locators come from the page-object layer, not inline XPath in tests. No brittle absolute XPaths or index-based locators.
- Test data (screen names, IDs, table and column names) matches what actually exists in the target schema and screen. Wrong table or column references are `blocking`.
- Each step asserts its outcome, including notifications, validation messages, and saved values after a reload. A check that can never fail (for example a column-existence check on a fixed layout) is a finding.
- No hard-coded environment data (URLs, users, passwords). Use the framework's config or role mechanism.
- Driver and session cleanup happen on failure too.
