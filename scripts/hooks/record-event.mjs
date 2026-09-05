import { mkdir, appendFile } from "node:fs/promises";
import path from "node:path";

const args = new Set(process.argv.slice(2));
const mode = args.has("--mode") ? process.argv[process.argv.indexOf("--mode") + 1] : "quiet";
const includeContext = args.has("--context");

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function sanitize(input) {
  return {
    recordedAt: new Date().toISOString(),
    mode,
    hookEventName: input.hook_event_name ?? input.hookEventName ?? null,
    toolName: input.tool_name ?? input.toolName ?? null,
    cwd: input.cwd ?? null,
    permissionMode: input.permission_mode ?? input.permissionMode ?? null,
    model: input.model ?? null
  };
}

const raw = await readStdin();
let parsed = {};
try {
  parsed = raw.trim() ? JSON.parse(raw) : {};
} catch {
  parsed = { parseError: "Hook input was not valid JSON" };
}

const event = mode === "noisy"
  ? { recordedAt: new Date().toISOString(), mode, input: parsed }
  : sanitize(parsed);

const outputDir = path.resolve(".training", "hook-events");
await mkdir(outputDir, { recursive: true });
await appendFile(path.join(outputDir, "events.jsonl"), `${JSON.stringify(event)}\n`, "utf8");

if (includeContext) {
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext: "Workshop guardrail: treat generated course guides as read-only. Use repo-owned scripts for tests, setup, smoke checks, and recovery."
    }
  }));
}
