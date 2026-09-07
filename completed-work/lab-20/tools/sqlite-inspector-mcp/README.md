# SQLite Inspector MCP

This course tool demonstrates a narrow, read-only contract for inspecting the workshop SQLite database.

It exposes only three callable operations:

- `find_customer_by_email`
- `get_order_by_number`
- `count_records`

The database path is fixed at launch with `SQLITE_INSPECTOR_DB`. Callers cannot supply a path or SQL. Each operation uses a fixed, parameterized query; SQLite is opened in read-only mode, output is bounded, errors are redacted, and returned row text is treated as untrusted data.

This is a training fixture, not a production authorization system. A production deployment still needs identity, authorization, audit retention, data classification, and operational ownership.

## Local Validation

From the repository root:

```powershell
.\scripts\test-sqlite-inspector.ps1
```

The script creates a disposable fixture database under `.training/mcp/`, compiles the small Java JDBC bridge, and runs positive and hostile contract tests. The bridge uses the repository JDK and Maven cache when present, then falls back to `JAVA_HOME`, the system path, and the user's Maven cache. Set `SQLITE_JDBC_JAR` only when the driver is stored elsewhere.
