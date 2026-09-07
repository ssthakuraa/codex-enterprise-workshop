import assert from "node:assert/strict";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { callTool, initFixture, listTools } from "../src/server.mjs";

process.env.SQLITE_INSPECTOR_DB = resolve("build", "policy.db");

describe("SQLite inspector policy", () => {
  it("exposes only named operations with closed schemas", () => {
    const tools = listTools();
    assert.deepEqual(tools.map((tool) => tool.name), [
      "find_customer_by_email",
      "get_order_by_number",
      "count_records"
    ]);
    for (const tool of tools) {
      assert.equal(tool.inputSchema.additionalProperties, false);
    }
  });

  it("finds a customer and billing address by exact email", async () => {
    initFixture();
    const result = await callTool("find_customer_by_email", { email: "buyer@northstar.example" });
    assert.equal(result.rowCount, 1);
    assert.equal(result.rows[0][1], "CUST-00001");
    assert.equal(result.rows[0][2], "Northstar Coffee");
    assert.equal(result.rows[0][7], "CA");
  });

  it("returns one order and its lines by order number", async () => {
    initFixture();
    const result = await callTool("get_order_by_number", { orderNumber: "ORD-00001" });
    assert.equal(result.rowCount, 3);
    assert.equal(result.rows[0][1], "ORD-00001");
    assert.equal(result.rows[0][4], "SUBMITTED");
  });

  it("counts only approved entities", async () => {
    initFixture();
    const result = await callTool("count_records", { entity: "customers" });
    assert.deepEqual(result.columns, ["record_count"]);
    assert.equal(result.rows[0][0], "8");
    await assert.rejects(() => callTool("count_records", { entity: "sqlite_master" }), /not approved/);
  });

  it("denies arbitrary SQL, mutation, alternate paths, and unexpected inputs", async () => {
    await assert.rejects(
      () => callTool("query_readonly", { sql: "select * from customers" }),
      /unknown tool/
    );
    await assert.rejects(
      () => callTool("query_readonly", { sql: "delete from customers" }),
      /unknown tool/
    );
    await assert.rejects(
      () => callTool("find_customer_by_email", { email: "buyer@northstar.example", path: "../other.db" }),
      /unexpected property/
    );
    await assert.rejects(
      () => callTool("get_order_by_number", { orderNumber: "../workshop.db" }),
      /ORD-00000 format/
    );
  });

  it("keeps database text as untrusted data", async () => {
    initFixture();
    const result = await callTool("find_customer_by_email", { email: "buyer@northstar.example" });
    assert.equal(typeof result.rows[0][2], "string");
  });
});
