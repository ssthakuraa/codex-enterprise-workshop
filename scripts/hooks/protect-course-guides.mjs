import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
let raw = "";
process.stdin.setEncoding("utf8");
for await (const chunk of process.stdin) raw += chunk;
let event;
try { event = JSON.parse(raw); } catch { process.exit(0); }
const patch = event?.tool_input?.command;
if (event?.tool_name !== "apply_patch" || typeof patch !== "string") process.exit(0);

// Inspect destinations only. A line of source code can mention a guide safely.
const headers = /^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/gm;
for (const [, target] of patch.matchAll(headers)) {
  const cwd = typeof event.cwd === "string" ? event.cwd : root;
  const file = path.resolve(root, cwd, target.trim().replaceAll("\\", "/"));
  const [folder] = path.relative(root, file).split(path.sep);
  if (!["course", "completed-work"].includes(folder.toLowerCase())) continue;
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "Leave supplied guides and solutions intact. Remove them from the patch and edit sample-app/ or docs/learner/ instead."
    }
  }));
  break;
}
