async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const raw = await readStdin();
let input = {};
try {
  input = raw.trim() ? JSON.parse(raw) : {};
} catch {
  input = {};
}

const normalized = JSON.stringify(input).replaceAll("\\\\", "/").toLowerCase();
const toolName = String(input.tool_name ?? input.toolName ?? "").toLowerCase();
const targetsCourseGuide = normalized.includes("course/") || normalized.includes("completed-work/");
const directWriteTool = ["apply_patch", "edit", "write"].includes(toolName);
const shellMutation = /\b(set-content|add-content|out-file|remove-item|move-item|copy-item|rm|mv|cp|sed\s+-i)\b/.test(normalized);

if (targetsCourseGuide && (directWriteTool || shellMutation)) {
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "Generated course guides and completed solutions are read-only learner material. Edit learner evidence or application files instead."
    }
  }));
}
