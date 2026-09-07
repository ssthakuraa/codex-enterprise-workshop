const DENY_PATTERNS = [
  { pattern: /\b(insert|update|delete|merge|replace)\b/i, reason: "write statements are not allowed" },
  { pattern: /\b(create|alter|drop|truncate|vacuum|reindex)\b/i, reason: "schema and maintenance statements are not allowed" },
  { pattern: /\b(attach|detach)\b/i, reason: "database attachment is not allowed" },
  { pattern: /\bload_extension\b/i, reason: "extension loading is not allowed" },
  { pattern: /\bpragma\b/i, reason: "pragma statements are not exposed through this tool" },
  { pattern: /--|\/\*|\*\//, reason: "comments are not accepted in tool SQL" }
];

export const DEFAULT_MAX_ROWS = 25;
export const HARD_MAX_ROWS = 100;
export const MAX_SQL_LENGTH = 2000;
export const MAX_OUTPUT_BYTES = 64000;
export const TABLE_NAME_PATTERN = /^[a-z][a-z0-9_]{0,63}$/;

export function assertValidTableName(table) {
  if (typeof table !== "string" || !TABLE_NAME_PATTERN.test(table)) {
    throw policyError("table name must be a simple repository-owned identifier");
  }
}

export function normalizeMaxRows(maxRows) {
  if (maxRows === undefined || maxRows === null) {
    return DEFAULT_MAX_ROWS;
  }

  if (!Number.isInteger(maxRows) || maxRows < 1) {
    throw policyError("maxRows must be a positive integer");
  }

  return Math.min(maxRows, HARD_MAX_ROWS);
}

export function classifyReadonlySql(sql) {
  if (typeof sql !== "string" || sql.trim().length === 0) {
    throw policyError("sql must be a non-empty string");
  }

  if (sql.length > MAX_SQL_LENGTH) {
    throw policyError("sql exceeds the maximum accepted length");
  }

  const trimmed = sql.trim();
  const withoutOneTrailingSemicolon = trimmed.endsWith(";") ? trimmed.slice(0, -1).trim() : trimmed;
  if (withoutOneTrailingSemicolon.includes(";")) {
    throw policyError("exactly one SQL statement is allowed");
  }

  for (const deny of DENY_PATTERNS) {
    if (deny.pattern.test(withoutOneTrailingSemicolon)) {
      throw policyError(deny.reason);
    }
  }

  if (!/^(select\b|with\b[\s\S]+\bselect\b)/i.test(withoutOneTrailingSemicolon)) {
    throw policyError("only SELECT or read-only WITH ... SELECT statements are allowed");
  }

  return withoutOneTrailingSemicolon;
}

export function assertNoUnexpectedProperties(input, allowed) {
  for (const key of Object.keys(input ?? {})) {
    if (!allowed.includes(key)) {
      throw policyError(`unexpected property '${key}'`);
    }
  }
}

export function redactError(error) {
  const message = error?.policy === true ? error.message : "tool execution failed";
  return { error: { code: "SQLITE_INSPECTOR_DENIED", message } };
}

export function enforceOutputLimit(value) {
  const text = JSON.stringify(value);
  if (Buffer.byteLength(text, "utf8") > MAX_OUTPUT_BYTES) {
    throw policyError("result exceeds output-size limit");
  }
  return value;
}

function policyError(message) {
  const error = new Error(message);
  error.policy = true;
  return error;
}
