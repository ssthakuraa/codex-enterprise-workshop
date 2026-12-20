#!/usr/bin/env node

import { createHash, randomUUID } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import {
  lstatSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { nodeRequirement, supportsNode } from "./runtime-requirements.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const frontendDir = path.join(repoRoot, "sample-app", "frontend");
const backendDir = path.join(repoRoot, "sample-app", "backend");
const toolsDir = path.join(repoRoot, "tools");
const isWindows = process.platform === "win32";

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function option(name, fallback) {
  const flag = `--${name}`;
  const index = process.argv.findIndex((arg) => arg === flag || arg.startsWith(`${flag}=`));
  if (index < 0) return fallback;
  const value = process.argv[index] === flag ? process.argv[index + 1] : process.argv[index].slice(flag.length + 1);
  if (!value || value.startsWith("--")) throw new Error(`Missing value for ${flag}.`);
  return value;
}

function hasFlag(name) {
  return process.argv.includes(`--${name}`);
}

function commandAvailable(command, args = ["--version"]) {
  const result = spawnSync(command, args, { stdio: "ignore", shell: false });
  return !result.error && result.status === 0;
}

function commandOnPath(command) {
  const locator = isWindows ? "where.exe" : "which";
  const result = spawnSync(locator, [command], { encoding: "utf8", shell: false });
  if (result.error || result.status !== 0) return null;
  return String(result.stdout).split(/\r?\n/).map((line) => line.trim()).find(Boolean) ?? null;
}

function firstExisting(paths) {
  return paths.find((candidate) => existsSync(candidate));
}

function ensureInsideWorkspace(candidate, label = "Path") {
  const resolved = path.resolve(candidate);
  const relative = path.relative(repoRoot, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`${label} must stay inside the workshop workspace: ${resolved}`);
  }
  return resolved;
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? repoRoot,
    env: options.env ?? process.env,
    stdio: options.capture ? "pipe" : "inherit",
    encoding: options.capture ? "utf8" : undefined,
    shell: false
  });
  if (result.error) {
    throw new Error(`Unable to run ${command}: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`${options.label ?? command} exited with code ${result.status}.`);
  }
  return options.capture ? String(result.stdout).trim() : "";
}

function resolveJava() {
  const bundled = firstExisting([
    path.join(toolsDir, "jdk", "bin", isWindows ? "java.exe" : "java")
  ]);
  if (bundled) return { command: bundled, source: "repository" };
  return commandAvailable("java") ? { command: "java", source: "PATH" } : null;
}

function resolveNpm() {
  const npmCli = firstExisting([
    path.join(path.dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js"),
    path.join(toolsDir, "node", "node_modules", "npm", "bin", "npm-cli.js"),
    path.join(toolsDir, "node", "lib", "node_modules", "npm", "bin", "npm-cli.js")
  ]);
  if (npmCli) return { command: process.execPath, prefix: [npmCli], source: existsSync(path.join(toolsDir, "node")) && process.execPath.startsWith(path.join(toolsDir, "node")) ? "repository" : "PATH" };

  const bundled = firstExisting([
    path.join(toolsDir, "node", "bin", "npm")
  ]);
  if (bundled) return { command: bundled, prefix: [], source: "repository" };
  return commandAvailable("npm") ? { command: "npm", prefix: [], source: "PATH" } : null;
}

function resolveMaven() {
  const mavenHome = path.join(toolsDir, "maven");
  const bootDir = path.join(mavenHome, "boot");
  const launcher = existsSync(bootDir)
    ? readdirSync(bootDir).find((name) => /^plexus-classworlds-.+\.jar$/.test(name))
    : null;
  const java = resolveJava();
  if (launcher && java) {
    return {
      command: java.command,
      source: "repository",
      detail: mavenHome,
      prefix: [
        "-Xshare:off",
        "-classpath",
        path.join(bootDir, launcher),
        `-Dclassworlds.conf=${path.join(mavenHome, "bin", "m2.conf")}`,
        `-Dmaven.home=${mavenHome}`,
        `-Dmaven.multiModuleProjectDirectory=${backendDir}`,
        "org.codehaus.plexus.classworlds.launcher.Launcher"
      ]
    };
  }

  const bundled = firstExisting([
    path.join(mavenHome, "bin", isWindows ? "mvn.cmd" : "mvn")
  ]);
  if (bundled) return { command: bundled, source: "repository", prefix: [] };

  const wrapper = !isWindows ? firstExisting([path.join(backendDir, "mvnw")]) : null;
  if (wrapper) return { command: wrapper, source: "wrapper", prefix: [] };

  if (isWindows) {
    const installedMaven = commandOnPath("mvn.cmd");
    if (installedMaven && java) {
      const installedHome = path.resolve(path.dirname(installedMaven), "..");
      const installedBoot = path.join(installedHome, "boot");
      const installedLauncher = existsSync(installedBoot)
        ? readdirSync(installedBoot).find((name) => /^plexus-classworlds-.+\.jar$/.test(name))
        : null;
      if (installedLauncher) {
        return {
          command: java.command,
          source: "PATH",
          detail: installedHome,
          prefix: [
            "-Xshare:off",
            "-classpath",
            path.join(installedBoot, installedLauncher),
            `-Dclassworlds.conf=${path.join(installedHome, "bin", "m2.conf")}`,
            `-Dmaven.home=${installedHome}`,
            `-Dmaven.multiModuleProjectDirectory=${backendDir}`,
            "org.codehaus.plexus.classworlds.launcher.Launcher"
          ]
        };
      }
    }
    return null;
  }

  return commandAvailable("mvn") ? { command: "mvn", source: "PATH", detail: "mvn", prefix: [] } : null;
}

function mavenEnvironment() {
  const env = { ...process.env, MAVEN_SKIP_RC: "true" };
  env.MAVEN_OPTS = `${env.MAVEN_OPTS ?? ""} -Xshare:off`.trim();
  const bundledJavaHome = path.join(toolsDir, "jdk");
  if (existsSync(path.join(bundledJavaHome, "bin"))) {
    env.JAVA_HOME = bundledJavaHome;
    env.PATH = `${path.join(bundledJavaHome, "bin")}${path.delimiter}${env.PATH ?? ""}`;
  }
  return env;
}

function mavenArgs(args) {
  const bundledRepo = path.join(toolsDir, "m2-repository");
  mkdirSync(bundledRepo, { recursive: true });
  return [...args, `-Dmaven.repo.local=${bundledRepo}`];
}

function runMaven(args) {
  const maven = resolveMaven();
  if (!maven) throw new Error("Maven is unavailable. Supply the offline bundle or install a compatible Maven runtime.");
  run(maven.command, [...maven.prefix, ...mavenArgs(args)], {
    cwd: backendDir,
    env: mavenEnvironment(),
    label: "Maven"
  });
}

function npmEnvironment() {
  const env = { ...process.env };
  const bundledCache = path.join(toolsDir, "npm-cache");
  if (existsSync(bundledCache)) env.npm_config_cache = bundledCache;
  return env;
}

function runNpm(args) {
  const npm = resolveNpm();
  if (!npm) throw new Error("npm is unavailable. Supply the offline bundle or install a compatible Node.js runtime.");
  run(npm.command, [...npm.prefix, ...args], { cwd: frontendDir, env: npmEnvironment(), label: "npm" });
}

function initializeWorkspace() {
  const required = [
    "AGENTS.md",
    "course/course-manifest.json",
    "sample-app/backend/pom.xml",
    "sample-app/frontend/package.json",
    "scripts/workshop.mjs"
  ];
  const missing = required.filter((relative) => !existsSync(path.join(repoRoot, relative)));
  if (missing.length) throw new Error(`This is not a complete student workspace. Missing: ${missing.join(", ")}`);

  const recordDir = path.join(repoRoot, ".workshop");
  const recordPath = path.join(recordDir, "workspace.json");
  mkdirSync(recordDir, { recursive: true });
  writeFileSync(recordPath, `${JSON.stringify({
    workspaceRoot: repoRoot,
    repository: "https://github.com/ssthakuraa/codex-enterprise-workshop.git",
    initializedAt: new Date().toISOString(),
    platform: process.platform,
    architecture: process.arch
  }, null, 2)}\n`, "utf8");
  process.env.CODEX_WORKSHOP_HOME = repoRoot;
  console.log("Workshop workspace initialized.");
  console.log(`Workspace root: ${repoRoot}`);
  console.log(`Workspace record: ${recordPath}`);
  console.log("CODEX_WORKSHOP_HOME is set for this process; the workspace record persists across restarts.");
}

function recordedWorkspaceRoot() {
  const recordPath = path.join(repoRoot, ".workshop", "workspace.json");
  if (!existsSync(recordPath)) return repoRoot;
  const record = JSON.parse(readFileSync(recordPath, "utf8"));
  const recorded = path.resolve(String(record.workspaceRoot));
  if (recorded !== repoRoot) {
    throw new Error("Workspace record does not match this repository. Run the initialize command again.");
  }
  return recorded;
}

function printWorkspacePath() {
  const relative = option("relative", ".");
  const root = recordedWorkspaceRoot();
  const resolved = ensureInsideWorkspace(path.resolve(root, relative), "Requested path");
  console.log(resolved);
}

function preflight() {
  const maven = resolveMaven();
  const java = resolveJava();
  const npm = resolveNpm();
  const checks = [
    { name: "Repository root", status: existsSync(path.join(backendDir, "pom.xml")) && existsSync(path.join(frontendDir, "package.json")) ? "PASS" : "BLOCKED", detail: repoRoot },
    { name: "Node.js", status: supportsNode(process.versions.node) ? "PASS" : "BLOCKED", detail: `${process.execPath} (${process.version}); requires ${nodeRequirement}` },
    { name: "Java", status: java ? "PASS" : "BLOCKED", detail: java ? `${java.source}: ${java.command}` : "not found" },
    { name: "Maven", status: maven ? "PASS" : "BLOCKED", detail: maven ? `${maven.source}: ${maven.detail ?? maven.command}` : "not found" },
    { name: "npm", status: npm ? "PASS" : "BLOCKED", detail: npm ? `${npm.source}: ${npm.command}` : "not found" },
    { name: "Git", status: commandAvailable("git") ? "PASS" : "BLOCKED", detail: commandAvailable("git") ? "available on PATH" : "not found" },
    { name: "Frontend dependencies", status: existsSync(path.join(frontendDir, "node_modules")) ? "PASS" : "WARN", detail: existsSync(path.join(frontendDir, "node_modules")) ? "installed" : "first verification will run npm ci" },
    { name: "Maven dependency cache", status: existsSync(path.join(toolsDir, "m2-repository")) ? "PASS" : "WARN", detail: existsSync(path.join(toolsDir, "m2-repository")) ? "repository cache available" : "first backend verification creates tools/m2-repository and may download dependencies" }
  ];
  const result = {
    checkedAt: new Date().toISOString(),
    workspaceRoot: repoRoot,
    platform: process.platform,
    architecture: process.arch,
    status: checks.some((check) => check.status === "BLOCKED") ? "BLOCKED" : checks.some((check) => check.status === "WARN") ? "WARN" : "READY",
    checks
  };
  if (hasFlag("json")) console.log(JSON.stringify(result, null, 2));
  else {
    for (const check of checks) console.log(`[${check.status}] ${check.name} - ${check.detail}`);
    console.log(`Preflight status: ${result.status}`);
  }
  if (result.status === "BLOCKED") process.exitCode = 1;
}

function testBackend() {
  const test = option("test");
  const args = ["-q", "clean", "test"];
  if (test) args.push(`-Dtest=${test}`);
  runMaven(args);
  console.log("Backend tests passed.");
}

function testFrontend() {
  if (!existsSync(path.join(frontendDir, "node_modules"))) {
    console.log("Frontend dependencies are absent; installing the locked dependency graph with npm ci.");
    runNpm(["ci"]);
  }
  runNpm(["--silent", "test", "--", "--silent"]);
  runNpm(["--silent", "run", "build"]);
  console.log("Frontend tests and production build passed.");
}

function startBackend() {
  const args = ["spring-boot:run"];
  const profile = option("profile", "default");
  if (profile !== "default") args.push(`-Dspring-boot.run.profiles=${profile}`);
  const jfr = option("jfr");
  if (jfr) {
    const jfrPath = ensureInsideWorkspace(path.resolve(repoRoot, jfr), "JFR output");
    if (existsSync(jfrPath)) throw new Error(`JFR output already exists: ${jfrPath}`);
    mkdirSync(path.dirname(jfrPath), { recursive: true });
    const repository = path.join(repoRoot, "tmp", "jfr-repository");
    mkdirSync(repository, { recursive: true });
    const jfrName = isWindows ? "jfr.exe" : "jfr";
    const jfrTool = firstExisting([
      path.join(toolsDir, "jdk", "bin", jfrName),
      ...(process.env.JAVA_HOME ? [path.join(process.env.JAVA_HOME, "bin", jfrName)] : [])
    ]) ?? commandOnPath(jfrName);
    if (!jfrTool) throw new Error("JFR requires a full JDK with the jfr configure command (Java 17+).");
    const baseProfile = path.resolve(path.dirname(realpathSync(jfrTool)), "..", "lib", "jfr", "profile.jfc");
    if (!existsSync(baseProfile)) throw new Error(`JDK recording profile is missing: ${baseProfile}`);
    const safeProfile = path.join(repoRoot, ".workshop", "jfr", "workshop-profile.jfc");
    mkdirSync(path.dirname(safeProfile), { recursive: true });
    run(jfrTool, ["configure", "--input", baseProfile, "--output", safeProfile,
      "jdk.InitialEnvironmentVariable#enabled=false",
      "jdk.InitialSystemProperty#enabled=false",
      "jdk.JVMInformation#enabled=false",
      "jdk.SystemProcess#enabled=false",
      "jdk.ProcessStart#enabled=false"
    ], { capture: true, label: "JFR profile preparation" });
    // Quote each JVM argument for Maven's tokenizer; commas delimit JFR settings.
    const recordingPath = (value) => {
      if (/[,"\r\n]/.test(value)) throw new Error("JFR paths cannot contain commas, quotes, or newlines.");
      return value.split(path.sep).join("/");
    };
    args.push(`-Dspring-boot.run.jvmArguments="-XX:FlightRecorderOptions=repository=${recordingPath(repository)}" "-XX:StartFlightRecording=filename=${recordingPath(jfrPath)},settings=${recordingPath(safeProfile)},dumponexit=true"`);
    console.log("JFR excludes initial environment, system properties, JVM information, and process inventory/start events. Review recordings before sharing.");
    console.log(`JFR recording will be finalized at: ${jfrPath}`);
  }
  runMaven(args);
}

function startFrontend() {
  if (!existsSync(path.join(frontendDir, "node_modules"))) runNpm(["ci"]);
  runNpm(["run", "dev"]);
}

async function getJson(url, options) {
  return (await getJsonResponse(url, options)).body;
}

async function getJsonResponse(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10000) });
  const body = await response.json();
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}.`);
  return { body, response };
}

async function smokeTest() {
  const baseUrl = option("base-url", "http://localhost:8080");
  const health = await getJson(`${baseUrl}/api/health`);
  if (!health.success || health.data?.status !== "UP") throw new Error("Health check failed.");
  const items = await getJson(`${baseUrl}/api/catalog/items`);
  if (!items.success || items.data?.length < 4) throw new Error("Catalog items smoke check failed.");
  const lists = await getJson(`${baseUrl}/api/catalog/price-lists`);
  if (!lists.success || lists.data?.length < 3) throw new Error("Price list smoke check failed.");
  const price = await getJson(`${baseUrl}/api/catalog/price-lists/2001/items/1001/effective-price?asOfDate=2026-06-30`);
  if (!price.success || Number(price.data?.unitPrice) !== 17.99) throw new Error("Effective price smoke check failed.");
  console.log(`Smoke tests passed for ${baseUrl}.`);
}

async function browserPreflight() {
  const backendUrl = option("backend-url", "http://localhost:8080");
  const frontendUrl = option("frontend-url", "http://localhost:5173");
  const health = await getJson(`${backendUrl}/api/health`);
  if (!health.success || health.data?.status !== "UP") throw new Error("Backend service is not ready.");
  const response = await fetch(frontendUrl, { signal: AbortSignal.timeout(10000) });
  const html = await response.text();
  if (!response.ok || !html.includes("Codex Enterprise Workshop")) throw new Error("Frontend service is not ready.");
  console.log(`Browser preflight passed. Open ${frontendUrl} with the available browser surface.`);
}

function replaceExact(file, expected, replacement, alreadyMessage, successMessage) {
  const current = readFileSync(file, "utf8");
  if (current.includes(replacement)) {
    console.log(alreadyMessage);
    return;
  }
  if (!current.includes(expected)) throw new Error(`Expected text was not found in ${file}; refusing to modify it.`);
  writeFileSync(file, current.replace(expected, replacement), "utf8");
  console.log(successMessage);
}

function setLab01State(state) {
  const file = path.join(backendDir, "src", "main", "java", "com", "codexenterprise", "workshop", "catalog", "CatalogRepository.java");
  const fixed = "pll.effective_end_date >= ?";
  const defect = "pll.effective_end_date > ?";
  if (!["fixed", "planted"].includes(state)) throw new Error("Use --state fixed or planted.");
  if (state === "planted") replaceExact(file, fixed, defect, "Lab 01 boundary defect is already planted.", "Planted Lab 01 exclusive end-date defect.");
  else replaceExact(file, defect, fixed, "Lab 01 boundary defect is already fixed.", "Restored the inclusive Lab 01 boundary predicate.");
}

function resetLab04() {
  let dir = repoRoot;
  for (const name of ["docs", "learner", "lab-04"]) {
    dir = path.join(dir, name);
    const entry = lstatSync(dir, { throwIfNoEntry: false });
    if (!entry) mkdirSync(dir);
    else if (!entry.isDirectory() || entry.isSymbolicLink()) {
      throw new Error("Refusing linked or unexpected Lab 04 path: " + dir);
    }
  }
  if (readdirSync(dir).length) {
    throw new Error("Lab 04 notes preserved. Rename docs/learner/lab-04 to an unused backup name before retrying.");
  }
  console.log("Lab 04 output folder is ready.");
}

// A matching fixture alone does not establish that Lab 05 owns this file.
function hookReceipt(file, contents) {
  const { dev, ino, birthtimeNs } = lstatSync(file, { bigint: true });
  const digest = createHash("sha256").update(contents).digest("hex");
  return `${dev}:${ino}:${birthtimeNs}:${digest}`;
}

function setHooks() {
  const profile = String(option("profile", "")).toLowerCase();
  if (!["quiet", "noisy", "disabled"].includes(profile)) throw new Error("Use --profile quiet, noisy, or disabled.");
  const target = path.join(repoRoot, ".codex", "hooks.json");
  const receipt = path.join(repoRoot, ".workshop", "lab-05-hooks.receipt");
  for (const file of [path.dirname(target), path.dirname(receipt), target, receipt]) {
    if (lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error(`Refusing to manage .codex/hooks.json through a symbolic link: ${file}`);
    }
  }
  const current = lstatSync(target, { throwIfNoEntry: false });
  const saved = lstatSync(receipt, { throwIfNoEntry: false });
  if (current && (!current.isFile() || !saved?.isFile() || readFileSync(receipt, "utf8") !== hookReceipt(target, readFileSync(target)))) {
    throw new Error("Preserved existing or edited .codex/hooks.json. Review it before continuing Lab 05 in a dedicated workshop checkout.");
  }

  // Read the next profile before retiring the previous installation.
  const source = path.join(repoRoot, ".training", "hooks", "lab-05", `hooks.${profile}.json`);
  const contents = profile === "disabled" ? null : readFileSync(source);
  if (saved) rmSync(receipt);
  if (current) rmSync(target);
  if (profile === "disabled") {
    console.log("Disabled repository-local Lab 05 hooks. Restart Codex before testing discovery.");
    return;
  }
  mkdirSync(path.dirname(target), { recursive: true });
  mkdirSync(path.dirname(receipt), { recursive: true });
  writeFileSync(target, contents, { flag: "wx" });
  writeFileSync(receipt, hookReceipt(target, contents), { flag: "wx" });
  console.log(`Installed ${profile} Lab 05 hooks. Restart Codex from the repository root, then review and trust the changed hooks before testing native activity.`);
}

function testHooks() {
  const hook = path.join(scriptDir, "hooks", "protect-course-guides.mjs");
  const recorder = path.join(scriptDir, "hooks", "record-event.mjs");
  const allowedInput = JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "Get-Content course/student/lab-01-agentic-foundations.html" } });
  const blockedInput = JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "Set-Content course/student/lab-01-agentic-foundations.html changed" } });
  const allowed = execFileSync(process.execPath, [hook], { input: allowedInput, encoding: "utf8" }).trim();
  if (allowed) throw new Error("Allowed guide read unexpectedly produced a blocking response.");
  const blocked = execFileSync(process.execPath, [hook], { input: blockedInput, encoding: "utf8" });
  if (!blocked.includes('"permissionDecision":"deny"')) throw new Error("Guide write did not produce the expected denial.");
  for (const filePath of ["completed-work/lab-05/AGENTS.md", "completed-work\\lab-05\\AGENTS.md"]) {
    const input = JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Write", tool_input: { file_path: filePath, content: "fixture-only" } });
    const result = JSON.parse(execFileSync(process.execPath, [hook], { input, encoding: "utf8" }));
    if (result.hookSpecificOutput?.permissionDecision !== "deny") throw new Error("Completed-solution write did not produce the expected denial.");
  }
  const applicationInput = JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Write", tool_input: { file_path: "sample-app/example.txt", content: "fixture-only" } });
  if (execFileSync(process.execPath, [hook], { input: applicationInput, encoding: "utf8" }).trim()) throw new Error("Application write unexpectedly blocked.");
  const sentinel = "secret-like text should not be recorded in quiet mode";
  const recordInput = JSON.stringify({ hook_event_name: "PostToolUse", tool_name: "Bash", cwd: repoRoot, permission_mode: "default", model: "test-model", tool_input: { command: sentinel } });
  execFileSync(process.execPath, [recorder, "--mode", "quiet"], { input: recordInput, encoding: "utf8" });
  const events = readFileSync(path.join(repoRoot, ".training", "hook-events", "events.jsonl"), "utf8");
  if (events.includes(sentinel)) throw new Error("Quiet hook recorder leaked tool input.");
  console.log("Hook fixture tests passed.");
}

async function smokeCustomerOnboarding(baseUrl = option("base-url", "http://localhost:8080")) {
  const key = `smoke-customer-${randomUUID().replaceAll("-", "")}`;
  const requestId = `smoke-${randomUUID()}`;
  const email = `smoke+${randomUUID().slice(0, 8)}@northstar.example`;
  const request = {
    displayName: "Smoke Test Customer",
    email,
    billingAddress: { line1: "100 Market Street", city: "San Francisco", region: "CA", postalCode: "94105", countryCode: "US" }
  };
  const options = { method: "POST", headers: { "content-type": "application/json", "Idempotency-Key": key, "X-Request-Id": requestId }, body: JSON.stringify(request) };
  const createdResponse = await getJsonResponse(`${baseUrl}/api/customers`, options);
  const created = createdResponse.body;
  if (!created.success || !created.data?.customerNumber || created.data.email !== email) throw new Error("Customer onboarding smoke create failed.");
  const replayedResponse = await getJsonResponse(`${baseUrl}/api/customers`, options);
  const replayed = replayedResponse.body;
  if (!replayed.success || replayed.data?.customerNumber !== created.data.customerNumber) throw new Error("Customer onboarding smoke replay failed.");
  const correlated = createdResponse.response.headers.get("x-request-id") === requestId
    && replayedResponse.response.headers.get("x-request-id") === requestId;
  if (hasFlag("require-request-correlation") && !correlated) {
    throw new Error("Customer onboarding request ID was not echoed by both responses.");
  }
  console.log(`Customer onboarding smoke test passed for ${created.data.customerNumber}; requestId=${requestId}; syntheticEmail=${email}; correlated=${correlated}.`);
}

async function smokeCustomerUi() {
  await browserPreflight();
  await smokeCustomerOnboarding(option("backend-url", "http://localhost:8080"));
  console.log("Customer UI smoke prerequisites passed.");
}

async function smokeSubmitOrder() {
  const baseUrl = option("base-url", "http://localhost:8080");
  const key = `smoke-order-${randomUUID().replaceAll("-", "")}`;
  const request = { customerId: 1, priceListId: 2001, clientTotal: 0.01, lines: [{ itemId: 1001, quantity: 1 }, { itemId: 1002, quantity: 1 }] };
  const options = { method: "POST", headers: { "content-type": "application/json", "Idempotency-Key": key }, body: JSON.stringify(request) };
  const created = await getJson(`${baseUrl}/api/orders`, options);
  if (!created.success || !created.data?.orderNumber || Number(created.data.orderTotal) !== 31.48) throw new Error("Submit Order smoke create failed.");
  const replayed = await getJson(`${baseUrl}/api/orders`, options);
  if (!replayed.success || replayed.data?.orderNumber !== created.data.orderNumber) throw new Error("Submit Order smoke replay failed.");
  console.log(`Submit Order smoke test passed for ${created.data.orderNumber}; total=${Number(created.data.orderTotal).toFixed(2)}; replay matched.`);
}

function walkFiles(root) {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(root, entry.name);
    return entry.isDirectory() ? walkFiles(full) : [full];
  });
}

function validateSkills() {
  const skillsRoot = path.join(repoRoot, ".agents", "skills");
  const failures = [];
  for (const entry of readdirSync(skillsRoot, { withFileTypes: true }).filter((item) => item.isDirectory())) {
    const skillFile = path.join(skillsRoot, entry.name, "SKILL.md");
    if (!existsSync(skillFile)) { failures.push(`${entry.name}: SKILL.md is missing`); continue; }
    const content = readFileSync(skillFile, "utf8");
    const frontMatter = content.match(/^---\s*\r?\n[\s\S]*?^name:\s*([^\r\n]+)\s*$[\s\S]*?^description:\s*([^\r\n]+)\s*$[\s\S]*?^---\s*$/m);
    if (!frontMatter) { failures.push(`${entry.name}: front matter must declare name and description`); continue; }
    if (frontMatter[1].trim() !== entry.name) failures.push(`${entry.name}: front-matter name does not match directory`);
    if (frontMatter[2].trim().length < 20) failures.push(`${entry.name}: description is too short`);
    if (/\[TODO:|TODO placeholder|<describe/.test(content)) failures.push(`${entry.name}: unfinished placeholder text found`);
  }
  if (failures.length) throw new Error(`Skill validation failed:\n- ${failures.join("\n- ")}`);
  console.log(`Skill validation passed for ${readdirSync(skillsRoot, { withFileTypes: true }).filter((item) => item.isDirectory()).length} skills.`);
}

function pluginSkillsPath(pluginRoot) {
  const root = path.join(pluginRoot, "plugin.json");
  const overlay = path.join(pluginRoot, ".codex-plugin", "plugin.json");
  const portable = existsSync(root);
  if (!portable && !existsSync(overlay)) throw new Error(`Missing plugin manifest: ${root}`);
  const readJson = file => JSON.parse(readFileSync(file, "utf8"));
  const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const hasText = value => typeof value === "string" && value.trim().length > 0;
  const manifest = readJson(portable ? root : overlay);
  if (!isObject(manifest)) throw new Error("Plugin manifest must be an object.");
  if (manifest.name !== path.basename(pluginRoot)) throw new Error(`Unexpected plugin name: ${manifest.name}`);
  if (typeof manifest.version !== "string" || !/^\d+\.\d+\.\d+$/.test(manifest.version)) throw new Error("Plugin version must have three numeric components.");
  if (!hasText(manifest.description) || !hasText(manifest.author?.name)) throw new Error("Plugin requires description and author.name.");

  let settings = manifest;
  if (portable) {
    if (manifest.$schema !== "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json") throw new Error("Expected the Agent Plugins 1.0.0 $schema.");
    const fields = ["$schema", "name", "version", "description", "author", "homepage", "repository", "license", "keywords", "extensions"];
    for (const key of Object.keys(manifest)) {
      if (!fields.includes(key)) throw new Error(`Unsupported portable plugin field: ${key}`);
    }
    if (manifest.name.length > 64 || !/^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(manifest.name)) throw new Error("Invalid portable plugin name.");
    for (const [key, value] of Object.entries(manifest.author)) {
      if (!["name", "email", "url"].includes(key) || typeof value !== "string") throw new Error(`Invalid author field: ${key}`);
    }
    for (const key of ["homepage", "repository", "license"]) {
      if (key in manifest && typeof manifest[key] !== "string") throw new Error(`Invalid plugin field: ${key}`);
    }
    if ("keywords" in manifest && (!Array.isArray(manifest.keywords) || !manifest.keywords.every(hasText))) throw new Error("Invalid plugin keywords.");
    if ("extensions" in manifest && (!isObject(manifest.extensions) || !Object.values(manifest.extensions).every(isObject))) {
      throw new Error("Plugin extensions must contain objects.");
    }
    // Inline OpenAI settings replace the complete overlay. Never merge the two.
    settings = manifest.extensions?.["com.openai"] ?? (existsSync(overlay) ? readJson(overlay) : {});
  } else {
    console.log("Legacy .codex-plugin/plugin.json detected. Use a portable root plugin.json for new packages.");
    if (!hasText(manifest.skills)) throw new Error("Legacy plugin skills must be a non-empty path.");
  }

  const ui = settings?.interface;
  if (!hasText(ui?.displayName) || !hasText(ui?.shortDescription)) throw new Error("Plugin interface requires displayName and shortDescription.");
  if (ui.defaultPrompt !== undefined) {
    const prompts = Array.isArray(ui.defaultPrompt) ? ui.defaultPrompt : [ui.defaultPrompt];
    if (!prompts.length || !prompts.every(hasText)) throw new Error("Invalid interface.defaultPrompt.");
  }
  return portable ? "skills" : manifest.skills;
}

function validatePlugin() {
  const pluginRoot = ensureInsideWorkspace(path.resolve(repoRoot, option("path", "plugins/enterprise-delivery-workflow")), "Plugin path");
  const skillsPath = pluginSkillsPath(pluginRoot);

  const readRequiredContent = (relativePath, label) => {
    const file = path.join(pluginRoot, relativePath);
    if (!existsSync(file)) throw new Error(`Missing ${label}: ${relativePath}`);
    const content = readFileSync(file, "utf8");
    if (!content.trim()) throw new Error(`${label} must not be empty: ${relativePath}`);
    return content;
  };
  readRequiredContent("README.md", "plugin README");

  const skillsRoot = path.resolve(pluginRoot, skillsPath);
  if (skillsRoot !== pluginRoot && !skillsRoot.startsWith(`${pluginRoot}${path.sep}`)) throw new Error("Plugin skills path must stay inside the plugin package.");
  if (!existsSync(skillsRoot)) throw new Error(`Missing plugin skills directory: ${skillsPath}`);
  const skillDirectories = readdirSync(skillsRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  if (!skillDirectories.length) throw new Error("Plugin must package at least one skill.");

  const declaredSkillNames = new Map();
  for (const entry of skillDirectories) {
    const skillFile = path.join(skillsRoot, entry.name, "SKILL.md");
    if (!existsSync(skillFile)) throw new Error(`${entry.name}: required SKILL.md is missing`);
    const content = readFileSync(skillFile, "utf8");
    const frontMatter = content.match(/^---\s*\r?\n([\s\S]*?)^---\s*$/m);
    const nameMatch = frontMatter?.[1].match(/^name:\s*([^\r\n]+?)\s*$/m);
    if (!nameMatch) throw new Error(`${entry.name}: SKILL.md front matter must declare name`);
    const declaredName = nameMatch[1].trim().replace(/^(?:"([^"]+)"|'([^']+)')$/, "$1$2");
    const normalizedName = declaredName.toLowerCase();
    if (declaredSkillNames.has(normalizedName)) {
      throw new Error(`Packaged skill names must be unique: ${declaredName} is declared by ${declaredSkillNames.get(normalizedName)} and ${entry.name}`);
    }
    declaredSkillNames.set(normalizedName, entry.name);
  }

  for (const governance of ["governance/OWNERSHIP.md", "governance/ROLLOUT.md"]) {
    readRequiredContent(governance, "governance file");
  }
  for (const file of walkFiles(pluginRoot)) {
    const content = readFileSync(file, "utf8");
    if (/\[TODO:|TODO placeholder/.test(content)) throw new Error(`Plugin contains unfinished placeholder text: ${file}`);
    const relativePath = path.relative(pluginRoot, file).split(path.sep).join("/");
    const forbiddenPath = /(^|\/)(?:course|completed-work|checkpoints?|answers?|answer-key|solutions?|learners?)(\/|$)/i;
    if (forbiddenPath.test(relativePath) || path.extname(file).toLowerCase() === ".html") throw new Error(`Plugin contains course-only material: ${relativePath}`);
  }
  console.log(`Plugin structural validation passed for ${pluginRoot}. Governance quality still requires human review.`);
}

function testSqliteInspector() {
  const toolDir = path.join(toolsDir, "sqlite-inspector-mcp");
  if (!existsSync(toolDir)) throw new Error("SQLite inspector has not been implemented yet.");
  const npm = resolveNpm();
  if (!npm) throw new Error("npm is unavailable. Supply the offline bundle or install a compatible Node.js runtime.");
  if (!existsSync(path.join(toolDir, "node_modules", "@modelcontextprotocol", "server"))) {
    console.log("SQLite Inspector dependencies are absent; installing the locked dependency graph with npm ci.");
    run(npm.command, [...npm.prefix, "ci"], { cwd: toolDir, env: npmEnvironment(), label: "SQLite Inspector npm install" });
  }
  const dbDir = path.join(repoRoot, ".training", "mcp");
  const dbPath = path.join(dbDir, "workshop-inspector.db");
  mkdirSync(dbDir, { recursive: true });
  rmSync(dbPath, { force: true });
  const env = { ...process.env, SQLITE_INSPECTOR_DB: dbPath };
  run(process.execPath, ["src/server.mjs", "init_fixture"], { cwd: toolDir, env, label: "SQLite fixture initialization" });
  run(process.execPath, ["--test", "test/*.test.mjs"], { cwd: toolDir, env, label: "SQLite inspector tests" });
  console.log("SQLite inspector contract tests passed.");
}

async function verifyRuntime() {
  preflight();
  if (process.exitCode) return;
  await browserPreflight();
  await smokeTest();
  console.log("Runtime verification passed.");
}

function help() {
  console.log(`Usage: node scripts/workshop.mjs <command> [options]

Setup and runtime:
  initialize                 Record the absolute learner workspace
  workspace-path --relative <path>
  preflight [--json]
  test-backend [--test <class>]
  test-frontend
  start-backend [--profile <name>] [--jfr <relative-path>]
  start-frontend
  smoke-test [--base-url <url>]
  browser-preflight [--backend-url <url>] [--frontend-url <url>]
  verify

Lab utilities:
  prepare-lab-01
  reset-lab-01 [--state fixed|planted]
  reset-lab-04
  set-hooks --profile quiet|noisy|disabled
  test-hooks
  test-sqlite-inspector
  smoke-customer-onboarding [--base-url <url>] [--require-request-correlation]
  smoke-customer-ui [--backend-url <url>] [--frontend-url <url>]
  smoke-submit-order [--base-url <url>]
  validate-skills
  validate-plugin [--path <relative-path>]
`);
}

const command = process.argv[2] ?? "help";
try {
  switch (command) {
    case "initialize": initializeWorkspace(); break;
    case "workspace-path": printWorkspacePath(); break;
    case "preflight": preflight(); break;
    case "test-backend": testBackend(); break;
    case "test-frontend": testFrontend(); break;
    case "start-backend": startBackend(); break;
    case "start-frontend": startFrontend(); break;
    case "smoke-test": await smokeTest(); break;
    case "browser-preflight": await browserPreflight(); break;
    case "verify": await verifyRuntime(); break;
    case "prepare-lab-01": setLab01State("planted"); break;
    case "reset-lab-01": setLab01State(String(option("state", "fixed")).toLowerCase()); break;
    case "reset-lab-04": resetLab04(); break;
    case "set-hooks": setHooks(); break;
    case "test-hooks": testHooks(); break;
    case "test-sqlite-inspector": testSqliteInspector(); break;
    case "smoke-customer-onboarding": await smokeCustomerOnboarding(); break;
    case "smoke-customer-ui": await smokeCustomerUi(); break;
    case "smoke-submit-order": await smokeSubmitOrder(); break;
    case "validate-skills": validateSkills(); break;
    case "validate-plugin": validatePlugin(); break;
    case "help": case "--help": case "-h": help(); break;
    default: throw new Error(`Unknown workshop command: ${command}`);
  }
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
