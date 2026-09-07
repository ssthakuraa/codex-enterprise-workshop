import assert from "node:assert/strict";
import { resolve } from "node:path";
import { after, before, describe, it } from "node:test";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { initFixture } from "../src/server.mjs";

process.env.SQLITE_INSPECTOR_DB = resolve("build", "mcp-transport.db");

describe("SQLite inspector MCP transport", () => {
  let client;
  let transport;

  before(async () => {
    initFixture();
    client = new Client({ name: "workshop-contract-test", version: "1.0.0" });
    transport = new StdioClientTransport({
      command: process.execPath,
      args: [resolve("src/mcp-server.mjs")],
      cwd: resolve("."),
      env: { ...process.env }
    });
    await client.connect(transport);
  });

  after(async () => {
    await client.close();
  });

  it("negotiates MCP and exposes only the approved operations", async () => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), [
      "find_customer_by_email",
      "get_order_by_number",
      "count_records"
    ]);
    assert.ok(tools.every((tool) => tool.annotations?.readOnlyHint));
    assert.ok(!tools.some((tool) => tool.name === "query_readonly"));
  });

  it("calls a named operation through the MCP protocol", async () => {
    const result = await client.callTool({
      name: "find_customer_by_email",
      arguments: { email: "buyer@northstar.example" }
    });
    assert.equal(result.isError, undefined);
    assert.equal(result.structuredContent.rowCount, 1);
    assert.equal(result.structuredContent.rows[0][1], "CUST-00001");
  });

  it("rejects tools and arguments outside the contract", async () => {
    await assert.rejects(
      () => client.callTool({ name: "query_readonly", arguments: { sql: "select * from customers" } }),
      /not found|unknown/i
    );
    const invalidArguments = await client.callTool({
      name: "find_customer_by_email",
      arguments: { email: "buyer@northstar.example", path: "../other.db" }
    });
    assert.equal(invalidArguments.isError, true);
    assert.match(invalidArguments.content[0].text, /invalid|unexpected|unrecognized/i);
  });
});
