#!/usr/bin/env node
// Switch WearGuard Desk & SpareHub Catalog partner origins between local loopback
// (http://localhost:8080 + http://127.0.0.1:8081) and production HTTPS domains, then
// rebuild published Open Agentic Web bundles using the official build_network.mjs.
//
// Usage:
//   node scripts/set-origins.mjs --wearguard https://wearguard-desk.pages.dev --sparehub https://sparehub-catalog.pages.dev [--builder /path/to/build_network.mjs]
//   node scripts/set-origins.mjs --local [--builder /path/to/build_network.mjs]
//   node scripts/set-origins.mjs --wearguard <origin> --sparehub <origin> --no-build

import { execFileSync } from "node:child_process";
import { access, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const DEFAULT_LOCAL_WEARGUARD = "http://localhost:8080";
const DEFAULT_LOCAL_SPAREHUB = "http://127.0.0.1:8081";

const USAGE = [
  "Usage:",
  "  node scripts/set-origins.mjs --wearguard <origin> --sparehub <origin> [--builder <path>] [--no-build]",
  "  node scripts/set-origins.mjs --local [--builder <path>] [--no-build]",
  "",
  "Options:",
  "  --wearguard <origin>  Public or local origin of WearGuard Desk (e.g. https://wearguard-desk.pages.dev)",
  "  --sparehub <origin>   Public or local origin of SpareHub Catalog (e.g. https://sparehub-catalog.pages.dev)",
  "  --local               Reset to local dual-hostname origins (http://localhost:8080 and http://127.0.0.1:8081)",
  "  --builder <path>      Path to official cognizant-ai-labs/agentic-web build_network.mjs",
  "  --no-build            Update source files only without running build_network.mjs",
].join("\n");

function parseOrigin(raw, flagName) {
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`${flagName} must be a valid URL origin, got "${raw}".`);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`${flagName} must use http: or https:, got "${raw}".`);
  }
  if (parsed.protocol === "http:" && !LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error(`${flagName} must use https: for non-loopback host "${parsed.hostname}".`);
  }
  return parsed.origin;
}

function parseArgs(argv) {
  const opts = {
    wearguard: null,
    sparehub: null,
    local: false,
    builder: null,
    noBuild: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--local") {
      opts.local = true;
    } else if (arg === "--no-build") {
      opts.noBuild = true;
    } else if (arg === "--wearguard" || arg === "--sparehub" || arg === "--builder") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error(`${arg} requires a value.`);
      }
      opts[arg.slice(2)] = value;
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (opts.help) {
    return opts;
  }
  if (opts.local) {
    opts.wearguard = DEFAULT_LOCAL_WEARGUARD;
    opts.sparehub = DEFAULT_LOCAL_SPAREHUB;
  } else {
    if (!opts.wearguard || !opts.sparehub) {
      throw new Error("Provide both --wearguard and --sparehub, or pass --local.");
    }
    opts.wearguard = parseOrigin(opts.wearguard, "--wearguard");
    opts.sparehub = parseOrigin(opts.sparehub, "--sparehub");
  }
  if (opts.wearguard === opts.sparehub) {
    throw new Error("WearGuard Desk and SpareHub Catalog must use distinct origins so cross-origin consent applies.");
  }
  return opts;
}

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function resolveBuilder(explicitPath) {
  const candidates = [];
  if (explicitPath) {
    candidates.push(path.resolve(explicitPath));
  }
  if (process.env.AGENTIC_WEB_SKILL_DIR) {
    candidates.push(path.resolve(process.env.AGENTIC_WEB_SKILL_DIR, "scripts/build_network.mjs"));
  }
  if (process.env.AGENTIC_WEB_REPO) {
    candidates.push(path.resolve(process.env.AGENTIC_WEB_REPO, "skills/agentify-website/scripts/build_network.mjs"));
  }
  candidates.push(path.resolve(ROOT, "../agentic-web/skills/agentify-website/scripts/build_network.mjs"));

  for (const candidate of candidates) {
    if (await exists(candidate)) {
      return candidate;
    }
  }
  return null;
}

async function updateWearGuardFiles(sparehubOrigin) {
  const partnerNetworkUrl = `${sparehubOrigin}/sparehub_catalog`;

  // 1. Update wearguard_desk.hocon (link_labels key + partner URL in tools list)
  const hoconPath = path.join(ROOT, "sites/wearguard-desk/wearguard_desk.hocon");
  let hocon = (await readFile(hoconPath, "utf8")).replace(/\r\n/g, "\n");
  const partnerPattern = /https?:\/\/[^"\s]+\/sparehub_catalog/g;
  const matches = hocon.match(partnerPattern);
  if (!matches || matches.length < 2) {
    throw new Error("Could not locate both link_labels and tools partner references in wearguard_desk.hocon.");
  }
  hocon = hocon.replace(partnerPattern, partnerNetworkUrl);
  await writeFile(hoconPath, hocon, "utf8");

  // 2. Update wearguard-desk/agent-manifest.json (allowed_peers)
  const manifestPath = path.join(ROOT, "sites/wearguard-desk/agent-manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  manifest.allowed_peers = [sparehubOrigin];
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  // 3. Update visible partner link in wearguard-desk/index.html (#sparehub-link)
  const htmlPath = path.join(ROOT, "sites/wearguard-desk/index.html");
  let html = (await readFile(htmlPath, "utf8")).replace(/\r\n/g, "\n");
  const linkPattern = /(<a\s+id="sparehub-link"\s+href=")[^"]+(")/;
  if (!linkPattern.test(html)) {
    throw new Error("Could not locate #sparehub-link in sites/wearguard-desk/index.html.");
  }
  html = html.replace(linkPattern, `$1${sparehubOrigin}/$2`);
  await writeFile(htmlPath, html, "utf8");

  return { hoconPath, manifestPath, htmlPath, partnerNetworkUrl };
}

function runBuilder(builderPath) {
  const jobs = [
    {
      hocon: path.join(ROOT, "sites/sparehub-catalog/sparehub_catalog.hocon"),
      manifest: path.join(ROOT, "sites/sparehub-catalog/agent-manifest.json"),
    },
    {
      hocon: path.join(ROOT, "sites/wearguard-desk/wearguard_desk.hocon"),
      manifest: path.join(ROOT, "sites/wearguard-desk/agent-manifest.json"),
    },
  ];
  for (const job of jobs) {
    execFileSync(process.execPath, [builderPath, job.hocon, "--manifest", job.manifest], {
      stdio: "inherit",
    });
  }
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }
  if (opts.help) {
    console.log(USAGE);
    return;
  }

  const updated = await updateWearGuardFiles(opts.sparehub);
  console.log(`Updated WearGuard Desk partner configuration:`);
  console.log(`  - WearGuard Desk origin:   ${opts.wearguard}`);
  console.log(`  - SpareHub Catalog origin: ${opts.sparehub}`);
  console.log(`  - Partner network URL:     ${updated.partnerNetworkUrl}`);

  if (opts.noBuild) {
    console.log("Skipped network build (--no-build). Run official build_network.mjs before deploying.");
    return;
  }

  const builderPath = await resolveBuilder(opts.builder);
  if (!builderPath) {
    console.error(
      "Could not find official build_network.mjs. Pass --builder <path> or set AGENTIC_WEB_REPO=/path/to/agentic-web, then re-run to regenerate .network.json and discovery files.",
    );
    process.exitCode = 1;
    return;
  }

  console.log(`Rebuilding published bundles with ${builderPath}...`);
  runBuilder(builderPath);
  console.log("Done. Both sites are synchronized and rebuilt.");
}

await main();
