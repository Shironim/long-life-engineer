#!/usr/bin/env bash
set -euo pipefail

# Local / PR diff-level anti-bypass and gate-review guard.
# Copy to <repo>/scripts/check-diff-guard.sh and run:
#   bash scripts/check-diff-guard.sh [base-ref]
# Defaults to origin/main when available, otherwise HEAD~1.

if [ $# -ge 1 ]; then
  BASE_REF="$1"
elif git rev-parse --verify --quiet origin/main >/dev/null; then
  BASE_REF="origin/main"
else
  BASE_REF="HEAD~1"
fi

# 1. Fail on newly added blind suppressions or unsafe type escapes in any non-doc source file.
ADDED_ALL="$(git diff -U0 "${BASE_REF}...HEAD" -- ':!*.md' ':!scripts/check-diff-guard.sh' ':!scripts/check-observability.mjs' | grep -E '^\+[^+]' || true)"
GLOBAL_BYPASS_PATTERN='(@ts-ignore|@ts-nocheck|\bas[[:space:]]+any\b|eslint-disable([^a-z-]|$)|//nolint|# *noqa\b|# *type: *ignore\b|# *pyright: *ignore\b|@phpstan-ignore|@SuppressWarnings)'
if printf '%s\n' "$ADDED_ALL" | grep -qE "$GLOBAL_BYPASS_PATTERN"; then
  echo "BLOCKED: Added unsafe cast or blind suppression in diff vs ${BASE_REF}"
  printf '%s\n' "$ADDED_ALL" | grep -nE "$GLOBAL_BYPASS_PATTERN" | head -n 20
  exit 1
fi

# 2. Fail on newly added test skip/focus helpers ONLY inside test files
#    (avoids false positives on $request->only(...) and ->skip(10) in app code).
TEST_PATHSPECS=(
  ':(glob)**/*.test.*'
  ':(glob)**/*.spec.*'
  ':(glob)**/*_test.go'
  ':(glob)**/*Test.php'
  ':(glob)**/test_*.py'
  ':(glob)**/test/**'
  ':(glob)**/tests/**'
  ':(glob)**/__tests__/**'
)
ADDED_TESTS="$(git diff -U0 "${BASE_REF}...HEAD" -- "${TEST_PATHSPECS[@]}" ':!*.md' | grep -E '^\+[^+]' || true)"
TEST_BYPASS_PATTERN='(\.skip\(|\.only\(|\.fixme\(|\.todo\(|\bxit\(|\bxdescribe\(|\bt\.Skip\(|@pytest\.mark\.(skip|xfail)|markTest(Skipped|Incomplete)\(|->(skip|only)\()'
if printf '%s\n' "$ADDED_TESTS" | grep -qE "$TEST_BYPASS_PATTERN"; then
  echo "BLOCKED: Added test skip/focus call in test files vs ${BASE_REF}"
  printf '%s\n' "$ADDED_TESTS" | grep -nE "$TEST_BYPASS_PATTERN" | head -n 20
  exit 1
fi

# 3. Flag (do not blindly block) modified, deleted, or renamed test/snapshot files for explicit human review.
TEST_FILES="$(git diff -M --name-status --diff-filter=MDR "${BASE_REF}...HEAD" | grep -E '(\.(test|spec)\.|_test\.go$|Test\.php$|(^|[[:space:]/])test_[^/]+\.py$|(^|[[:space:]/])tests?/|\.snap$)' || true)"
if [ -n "$TEST_FILES" ]; then
  echo "REVIEW REQUIRED: Existing test/snapshot files changed (confirm app bug vs intentional business-rule change):"
  printf '%s\n' "$TEST_FILES"
fi

# 4. Flag changes to hooks, linter/analyser configs, baselines, CI workflows, CODEOWNERS, and local gate scripts.
GATE_CONFIG_FILES="$(git diff -M --name-status "${BASE_REF}...HEAD" | grep -E '(^|[[:space:]/])(lefthook\.yml|\.golangci\.ya?ml|eslint\.config\.[^[:space:]]+|\.eslintrc[^[:space:]]*|tsconfig[^[:space:]]*\.json|phpstan\.neon[^[:space:]]*|[^[:space:]]*baseline[^[:space:]]*|\.observability-baseline\.json|pyproject\.toml|\.?ruff\.toml|CODEOWNERS|scripts/check-diff-guard\.sh|scripts/check-observability\.mjs)$|\.github/(workflows/|CODEOWNERS)' || true)"
if [ -n "$GATE_CONFIG_FILES" ]; then
  echo "REVIEW REQUIRED: Quality-gate, hook, baseline, workflow, or CODEOWNERS files changed:"
  printf '%s\n' "$GATE_CONFIG_FILES"
fi
