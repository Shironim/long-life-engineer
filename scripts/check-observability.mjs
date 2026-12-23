#!/usr/bin/env node
/**
 * Standalone executable static observability hygiene scanner.
 * Detects raw stdout/console/debug logging, competing logger instantiations (SSOT drift),
 * and potential unredacted secret/PII logging patterns.
 *
 * Strict mode is enabled by default (raw logging and fragmented loggers fail).
 * Use --baseline / --write-baseline to quarantine legacy debt without weakening new code.
 *
 * Usage:
 *   node check-observability.mjs --root /path/to/repo [--json] [--strict] [--baseline path] [--write-baseline path]
 */

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const getFlag = (k, d) => {
  const i = args.indexOf(k);
  return i !== -1 && args[i + 1] ? args[i + 1] : d;
};
const rootArg = getFlag("--root", ".");
const rootDir = path.resolve(rootArg);
const jsonOut = args.includes("--json");
const baselineArg = getFlag("--baseline", null);
const writeBaselineArg = getFlag("--write-baseline", null);

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
  ".next",
  ".nuxt",
  "target",
  "vendor",
  ".venv",
  "__pycache__",
  "coverage",
  ".turbo",
  ".cache",
  "mutants",
]);
const EXTS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".vue",
  ".go",
  ".py",
  ".php",
]);

// Raw stdout/console/debug output (Go includes fmt.Fprintf to os.Stdout/os.Stderr; PHP includes dd/dump/ray/var_dump/print_r).
const RAW_LOG_RE =
  /\b(?:console\.(?:log|debug|info|warn|error)|fmt\.Print(?:ln|f)?|fmt\.Fprint(?:ln|f)?\s*\(\s*os\.(?:Stdout|Stderr)\b|print\s*\(|(?:dd|dump|ray|var_dump|print_r)\s*\()/;
// Avoid matching method calls like $obj->dump() or Class::dump() for PHP debug helpers.
const PHP_DEBUG_METHOD_RE = /(?:->|\?->|::|\bfunction\s+)\s*(?:dd|dump|ray|var_dump|print_r)\s*\(/;
const PHP_DEBUG_CALL_RE = /\b(?:dd|dump|ray|var_dump|print_r)\s*\(/;
const NON_PHP_DEBUG_RAW_RE =
  /\b(?:console\.(?:log|debug|info|warn|error)|fmt\.Print(?:ln|f)?|fmt\.Fprint(?:ln|f)?\s*\(\s*os\.(?:Stdout|Stderr)\b|print\s*\()/;

// Competing logger instantiations across JS/TS, Go, Python, and PHP.
const LOGGER_INIT_RE =
  /\b(?:pino\s*\(|winston\.createLogger\s*\(|createLogger\s*\(|slog\.New\s*\(|zap\.New(?:Production|Development)\s*\(|logging\.getLogger\s*\(|new\s+(?:\\?Monolog\\)?Logger\s*\()/;

// Logging call detection across JS/TS, Go, Python (incl. logging.*), and PHP (Log::, logger()).
const LOG_CALL_RE =
  /(?:\b(?:log|logger|logging|console|slog|zap|pino)\s*(?:\.[a-zA-Z_]\w*|::[a-zA-Z_]\w*)\s*\(|\blogger\s*\(\s*\)\s*->\s*[a-zA-Z_]\w*\s*\(|\b(?:dd|dump|ray|var_dump|print_r)\s*\()/i;
const DEBUG_DUMP_CALL_RE = /\b(?:dd|dump|ray|var_dump|print_r)\s*\(/i;

const SECRET_TERM =
  "(?:passw(?:or)?d|passwd|secret|token|access[_-]?token|refresh[_-]?token|api[_-]?key|apikey|authorization|bearer|cookie|set-cookie|credit[_-]?card|card[_-]?number|pan|cvv|cvc|ssn|nik)";
// Key-value pair in object/dict/PHP array/keyword arg/slog key-value: e.g. `{ token: session.token }`, `["password" => $pw]`, `password=pw`.
const SECRET_KV_RE = new RegExp(
  `(?:["']?${SECRET_TERM}["']?\\s*(?::|=>|=)(?!=))`,
  "i",
);
// Identifier/variable/property containing a secret term (outside plain string literals): e.g. `password`, `$password`, `session.token`.
const SECRET_IDENT_RE = new RegExp(
  `(?:\\$|\\b)[a-zA-Z_]*${SECRET_TERM}[a-zA-Z0-9_]*\\b`,
  "i",
);
const REDACT_CONFIG_RE =
  /\b(?:redact|redactPaths|redactKeys|sensitiveKeys|maskFields|censor)\b/i;
// Remove plain static string literals so messages like `"password reset requested"` do not trigger false positives.
// Preserve template/interpolated strings (`...${...}`, Python f"...", PHP "...$var").
function stripPlainStringLiterals(line) {
  let out = "";
  let i = 0;
  while (i < line.length) {
    const ch = line[i];
    // Python f-string: keep inner expressions.
    if ((ch === "f" || ch === "F") && (line[i + 1] === '"' || line[i + 1] === "'")) {
      const q = line[i + 1];
      let j = i + 2;
      let buf = "";
      while (j < line.length && line[j] !== q) {
        if (line[j] === "\\") {
          buf += line.slice(j, j + 2);
          j += 2;
          continue;
        }
        buf += line[j];
        j += 1;
      }
      // Keep only {...} expressions inside f-string.
      const exprs = buf.match(/\{[^}]+\}/g);
      if (exprs) out += ` ${exprs.join(" ")} `;
      i = j + 1;
      continue;
    }
    if (ch === "`") {
      let j = i + 1;
      let buf = "";
      while (j < line.length && line[j] !== "`") {
        if (line[j] === "\\") {
          buf += line.slice(j, j + 2);
          j += 2;
          continue;
        }
        buf += line[j];
        j += 1;
      }
      const exprs = buf.match(/\$\{[^}]+\}/g);
      if (exprs) out += ` ${exprs.join(" ")} `;
      i = j + 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      let buf = "";
      while (j < line.length && line[j] !== ch) {
        if (line[j] === "\\") {
          buf += line.slice(j, j + 2);
          j += 2;
          continue;
        }
        buf += line[j];
        j += 1;
      }
      // Keep PHP double-quoted variable interpolations (e.g. "pw=$password").
      if (ch === '"') {
        const phpVars = buf.match(/\$[a-zA-Z_][a-zA-Z0-9_>]*/g);
        if (phpVars) out += ` ${phpVars.join(" ")} `;
      }
      // Preserve literal string keys used immediately before ":" or "=>" (e.g. {"password" => $pw}, {"token": t}).
      const rest = line.slice(j + 1);
      if (/^\s*(?::|=>)/.test(rest)) {
        out += `${ch}${buf}${ch}`;
      } else {
        out += '""';
      }
      i = j + 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

// Compute net parenthesis depth outside plain string literals (supports JS/TS, Go, Python, PHP).
function parenDelta(text) {
  let depth = 0;
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      i += 1;
      while (i < text.length && text[i] !== q) {
        if (text[i] === "\\") {
          i += 2;
          continue;
        }
        i += 1;
      }
      i += 1;
      continue;
    }
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    i += 1;
  }
  return depth;
}

// Collect full call text when a log call spans multiple lines (up to 25 lines).
function collectCallText(lines, startIdx, isPhp) {
  let combined = lines[startIdx];
  const strippedStart = stripPlainStringLiterals(lines[startIdx]);
  const match = LOG_CALL_RE.exec(strippedStart);
  if (!match) return { text: combined, endIdx: startIdx };
  let depth = parenDelta(lines[startIdx].slice(match.index));
  let endIdx = startIdx;
  const maxEnd = Math.min(lines.length - 1, startIdx + 25);
  while (depth > 0 && endIdx < maxEnd) {
    endIdx += 1;
    const nextTrimmed = lines[endIdx].trim();
    if (!nextTrimmed || isCommentLine(nextTrimmed, isPhp)) continue;
    combined += ` ${nextTrimmed}`;
    depth += parenDelta(lines[endIdx]);
  }
  return { text: combined, endIdx };
}

function hasSecretLogRisk(line, isPhp) {
  if (REDACT_CONFIG_RE.test(line)) return false;
  if (!LOG_CALL_RE.test(line)) return false;
  if (isPhp && DEBUG_DUMP_CALL_RE.test(line) && PHP_DEBUG_METHOD_RE.test(line)) {
    return false;
  }
  const stripped = stripPlainStringLiterals(line);
  // Extract argument slice starting at the matched log call (not an earlier `if (...)` condition).
  const match = LOG_CALL_RE.exec(stripped);
  const argPart = match ? stripped.slice(match.index + match[0].length) : stripped;
  return SECRET_KV_RE.test(argPart) || SECRET_IDENT_RE.test(argPart);
}

function hasRawLogging(line, isPhp) {
  if (!RAW_LOG_RE.test(line)) return false;
  if (NON_PHP_DEBUG_RAW_RE.test(line)) return true;
  if (isPhp && PHP_DEBUG_CALL_RE.test(line) && !PHP_DEBUG_METHOD_RE.test(line)) {
    return true;
  }
  return false;
}

function isCommentLine(trimmed, isPhp) {
  if (trimmed.startsWith("//") || trimmed.startsWith("#") || trimmed.startsWith("*")) {
    return true;
  }
  if (isPhp && (trimmed.startsWith("/*") || trimmed.startsWith("<?php"))) {
    return true;
  }
  return false;
}

function failInput(message) {
  if (jsonOut) {
    console.log(JSON.stringify({ status: "ERROR", error: message, root: rootDir }, null, 2));
  } else {
    console.error(`[check-observability] ERROR | ${message}`);
  }
  process.exit(1);
}

if (!fs.existsSync(rootDir)) {
  failInput(`root directory does not exist: ${rootDir}`);
}
let rootStat;
try {
  rootStat = fs.statSync(rootDir);
} catch (err) {
  failInput(`cannot stat root directory ${rootDir}: ${err.message}`);
}
if (!rootStat.isDirectory()) {
  failInput(`root path is not a directory: ${rootDir}`);
}

const findings = {
  rawLogging: [],
  loggerInits: [],
  secretLogRisks: [],
};
let scannedFiles = 0;

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      walk(full);
    } else if (e.isFile() && EXTS.has(path.extname(e.name))) {
      scannedFiles += 1;
      const ext = path.extname(e.name);
      const isPhp = ext === ".php";
      const rel = path.relative(rootDir, full).replaceAll(path.sep, "/");
      // Skip test/script files for raw logging and secret fixture noise.
      const isTest =
        /(?:^|\/)(?:test|tests|__tests__|spec|scripts)\//i.test(rel) ||
        /\.(?:test|spec)\.[^.]+$/i.test(rel) ||
        /Test\.php$/.test(rel) ||
        /(?:^|\/)test_[^/]+\.py$/.test(rel) ||
        /_test\.go$/.test(rel);
      const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
      let nextSecretScanIdx = 0;
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed || isCommentLine(trimmed, isPhp)) return;
        const loc = `${rel}:${idx + 1}`;
        const snippet = trimmed.slice(0, 140);
        if (!isTest && hasRawLogging(line, isPhp)) {
          findings.rawLogging.push({ loc, file: rel, snippet });
        }
        if (LOGGER_INIT_RE.test(line)) {
          findings.loggerInits.push({ loc, file: rel, snippet });
        }
        if (!isTest && idx >= nextSecretScanIdx && LOG_CALL_RE.test(line)) {
          const { text, endIdx } = collectCallText(lines, idx, isPhp);
          if (hasSecretLogRisk(text, isPhp)) {
            findings.secretLogRisks.push({
              loc,
              file: rel,
              snippet: text.trim().replace(/\s+/g, " ").slice(0, 140),
            });
          }
          if (endIdx > idx) nextSecretScanIdx = endIdx + 1;
        }
      });
    }
  }
}

try {
  walk(rootDir);
} catch (err) {
  failInput(`failed scanning ${rootDir}: ${err.message}`);
}

if (scannedFiles === 0) {
  failInput(`0 source files scanned under ${rootDir}`);
}

const fingerprint = (category, item) => `${category}::${item.file}::${item.snippet}`;

function buildBaselineData() {
  const counts = {};
  for (const [category, items] of Object.entries(findings)) {
    for (const item of items) {
      const key = fingerprint(category, item);
      counts[key] = (counts[key] || 0) + 1;
    }
  }
  return { version: 1, counts };
}

if (writeBaselineArg) {
  const baselinePath = path.resolve(writeBaselineArg);
  fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
  fs.writeFileSync(baselinePath, `${JSON.stringify(buildBaselineData(), null, 2)}\n`, "utf8");
}

let baselineCounts = null;
if (baselineArg) {
  const baselinePath = path.resolve(baselineArg);
  if (!fs.existsSync(baselinePath)) {
    failInput(`baseline file does not exist: ${baselinePath}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
  } catch (err) {
    failInput(`invalid baseline JSON ${baselinePath}: ${err.message}`);
  }
  if (!parsed || typeof parsed.counts !== "object" || parsed.counts === null || Array.isArray(parsed.counts)) {
    failInput(`invalid baseline schema in ${baselinePath}: expected { version: 1, counts: {} }`);
  }
  baselineCounts = { ...parsed.counts };
}

let baselineSuppressedCount = 0;
function filterWithBaseline(category, items) {
  if (!baselineCounts) return items;
  const remaining = [];
  for (const item of items) {
    const key = fingerprint(category, item);
    if ((baselineCounts[key] || 0) > 0) {
      baselineCounts[key] -= 1;
      baselineSuppressedCount += 1;
    } else {
      remaining.push(item);
    }
  }
  return remaining;
}

const activeFindings = {
  secretLogRisks: filterWithBaseline("secretLogRisks", findings.secretLogRisks),
  loggerInits: filterWithBaseline("loggerInits", findings.loggerInits),
  rawLogging: filterWithBaseline("rawLogging", findings.rawLogging),
};

const allLoggerFiles = [...new Set(findings.loggerInits.map((x) => x.file))];
const activeLoggerFiles = [...new Set(activeFindings.loggerInits.map((x) => x.file))];
// Fragmentation fails if more than 1 logger init file exists AND at least one is not baselined.
const fragmented = allLoggerFiles.length > 1 && activeLoggerFiles.length > 0;
const hasFailures =
  activeFindings.secretLogRisks.length > 0 ||
  activeFindings.rawLogging.length > 0 ||
  fragmented;

const summary = {
  status: hasFailures ? "FAIL" : "PASS",
  root: rootDir,
  scannedFiles,
  baselineSuppressedCount,
  rawLoggingCount: activeFindings.rawLogging.length,
  loggerInitFiles: allLoggerFiles,
  newLoggerInitFiles: activeLoggerFiles,
  fragmentedLoggers: fragmented,
  secretLogRiskCount: activeFindings.secretLogRisks.length,
  samples: {
    secretLogRisks: activeFindings.secretLogRisks.slice(0, 20),
    loggerInits: activeFindings.loggerInits.slice(0, 20),
    rawLogging: activeFindings.rawLogging.slice(0, 20),
  },
};

if (jsonOut) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  const baselineSuffix = baselineArg ? ` baseline_suppressed=${baselineSuppressedCount}` : "";
  console.log(
    `[check-observability] ${summary.status} | scanned=${scannedFiles} raw_logs=${summary.rawLoggingCount} logger_init_files=${allLoggerFiles.length} secret_risks=${summary.secretLogRiskCount}${baselineSuffix}`,
  );
  if (activeFindings.secretLogRisks.length) {
    console.log("\n[CRITICAL] Potential secret/PII logging:");
    for (const f of activeFindings.secretLogRisks.slice(0, 15)) {
      console.log(`  - ${f.loc}: ${f.snippet}`);
    }
  }
  if (fragmented) {
    console.log(
      `\n[HIGH] Fragmented logger initialization across ${allLoggerFiles.length} files (SSOT violation):`,
    );
    for (const f of activeLoggerFiles.slice(0, 15)) console.log(`  - ${f}`);
  }
  if (activeFindings.rawLogging.length) {
    console.log(
      `\n[MEDIUM] Raw console/stdout/debug logging (${activeFindings.rawLogging.length} occurrences, showing up to 10):`,
    );
    for (const f of activeFindings.rawLogging.slice(0, 10)) {
      console.log(`  - ${f.loc}: ${f.snippet}`);
    }
  }
}

process.exit(hasFailures ? 1 : 0);
