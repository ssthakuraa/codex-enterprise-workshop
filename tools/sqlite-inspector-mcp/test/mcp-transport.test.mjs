import assert from "node:assert/strict";
import { resolve } from "node:path";
import { after, before, describe, it } from "node:test";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { initFixture } from "../src/server.mjs";

process.env.SQLITE_INSPECTOR_DB = resolve("build", "mcp-transport.db");

describe("broad SQLite inspector MCP transport", () => {
  let client;

  before(async () => {
    initFixture();
    client = new Client({ name: "workshop-starter-test", version: "1.0.0" });
    await client.connect(new StdioClientTransport({
      command: process.execPath,
      args: [resolve("src/mcp-server.mjs")],
      cwd: resolve("."),
      env: { ...process.env }
    }));
  });

  after(async () => client.close());

  it("negotiates MCP and exposes the intentionally broad baseline", async () => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), ["list_tables", "describe_table", "query_readonly"]);
    assert.ok(tools.every((tool) => tool.annotations?.readOnlyHint));
  });

  it("calls the broad query tool through MCP", async () => {
    const result = await client.callTool({
      name: "query_readonly",
      arguments: { sql: "select count(*) as total_customers from customers", maxRows: 1 }
    });
    assert.equal(result.structuredContent.columns[0], "total_customers");
  });
});
