#!/usr/bin/env node
// Convenience wrapper for running official cognizant-ai-labs/agentic-web scripts
// (build_network.mjs and serve_site.mjs) from package.json scripts.
import { execFileSync, spawn } from "node:child_process";
import { access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function findSkillDir() {
  const candidates = [
    process.env.AGENTIC_WEB_SKILL_DIR,
    process.env.AGENTIC_WEB_REPO && path.join(process.env.AGENTIC_WEB_REPO, "skills/agentify-website"),
    path.resolve(ROOT, "../agentic-web/skills/agentify-website"),
  ].filter(Boolean);
  for (const dir of candidates) {
    if (await exists(path.join(dir, "scripts/build_network.mjs"))) {
      return dir;
    }
  }
  throw new Error(
    "Set AGENTIC_WEB_REPO=/path/to/agentic-web (or AGENTIC_WEB_SKILL_DIR) to run official build_network.mjs / serve_site.mjs.",
  );
}

const mode = process.argv[2];
if (!["build", "check", "serve"].includes(mode)) {
  console.error("Usage: node scripts/run-official-tool.mjs <build|check|serve>");
  process.exit(2);
}

const skillDir = await findSkillDir();

if (mode === "build" || mode === "check") {
  const builder = path.join(skillDir, "scripts/build_network.mjs");
  const flag = mode === "check" ? ["--check"] : [];
  execFileSync(process.execPath, [
    builder,
    path.join(ROOT, "sites/sparehub-catalog/sparehub_catalog.hocon"),
    "--manifest",
    path.join(ROOT, "sites/sparehub-catalog/agent-manifest.json"),
    ...flag,
  ], { stdio: "inherit" });
  execFileSync(process.execPath, [
    builder,
    path.join(ROOT, "sites/wearguard-desk/wearguard_desk.hocon"),
    "--manifest",
    path.join(ROOT, "sites/wearguard-desk/agent-manifest.json"),
    ...flag,
  ], { stdio: "inherit" });
} else if (mode === "serve") {
  const server = path.join(skillDir, "scripts/serve_site.mjs");
  const p1 = spawn(process.execPath, [
    server,
    path.join(ROOT, "sites/wearguard-desk"),
    "--port",
    "8080",
    "--open-as",
    "localhost",
  ], { stdio: "inherit" });
  const p2 = spawn(process.execPath, [
    server,
    path.join(ROOT, "sites/sparehub-catalog"),
    "--port",
    "8081",
    "--open-as",
    "127.0.0.1",
  ], { stdio: "inherit" });
  const stop = () => {
    p1.kill();
    p2.kill();
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}
