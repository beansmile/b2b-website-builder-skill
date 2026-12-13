#!/usr/bin/env bash
# Full P5 verification: Playwright checks → Lighthouse → merged report. Exit 1 if blockers.
# Usage: run_verification.sh --url http://localhost:4321 [--project .] [--facts path] [--out path]
#                            [--pages /,/about] [--start "npm run preview"] [--limit N]
#                            [--no-lighthouse] [--no-aesthetics] [--no-variation] [--skip-external] [--max-pages N]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

PROJECT="."; URL=""; FACTS=""; OUT=""; PAGES=""; START_CMD=""; DIRECTION=""; LH=1; AESTH=1; VARIATION=1; LH_ARGS=(); EXTRA=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --project) PROJECT="$2"; shift 2;;
    --url) URL="$2"; shift 2;;
    --facts) FACTS="$2"; shift 2;;
    --out) OUT="$2"; shift 2;;
    --pages) PAGES="$2"; shift 2;;
    --direction) DIRECTION="$2"; shift 2;;
    --start) START_CMD="$2"; shift 2;;
    --limit) LH_ARGS+=(--limit "$2"); shift 2;;
    --max-pages) EXTRA+=(--max-pages "$2"); shift 2;;
    --no-lighthouse) LH=0; shift;;
    --no-aesthetics) AESTH=0; shift;;
    --no-variation) VARIATION=0; shift;;
    --skip-external) EXTRA+=(--skip-external); shift;;
    *) echo "Unknown arg: $1" >&2; exit 2;;
  esac
done
[[ -z "$URL" ]] && { echo "--url is required" >&2; exit 2; }

SERVER_PID=""
cleanup() {
  if [[ -n "$SERVER_PID" ]]; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT

if [[ -n "$START_CMD" ]]; then
  echo "Starting preview server: $START_CMD"
  (cd "$PROJECT" && eval "$START_CMD") >/dev/null 2>&1 &
  SERVER_PID=$!
  for _ in $(seq 1 50); do
    if curl -kfsS -o /dev/null --max-time 2 "$URL" 2>/dev/null; then break; fi
    sleep 0.5
  done
fi

# Locate .site-brief: in the project or its parent (legacy site/ subfolder layout).
BRIEF=""
for d in "$PROJECT/.site-brief" "$PROJECT/../.site-brief"; do [[ -d "$d" ]] && { BRIEF="$(cd "$d" && pwd)"; break; }; done
[[ -z "$FACTS" && -n "$BRIEF" && -f "$BRIEF/facts.json" ]] && FACTS="$BRIEF/facts.json"
ASSETS=""
[[ -n "$BRIEF" && -f "$BRIEF/assets.json" ]] && ASSETS="$BRIEF/assets.json"
PUBLIC_DIR=""
[[ -d "$PROJECT/public" ]] && PUBLIC_DIR="$PROJECT/public"
[[ -z "$OUT" ]] && OUT="${BRIEF:-$PROJECT/.site-brief}/verification"

if [[ ! -d "$HERE/node_modules/playwright" ]]; then
  echo "Installing verification dependencies…"
  (cd "$HERE" && npm install --silent)
fi
# Playwright upgrades need matching browser builds.
if ! (cd "$HERE" && node -e "import('playwright').then(p=>process.exit(require('fs').existsSync(p.chromium.executablePath())?0:1))"); then
  echo "Installing Playwright Chromium…"
  (cd "$HERE" && npx playwright install chromium)
fi

if ! curl -kfsS -o /dev/null --max-time 5 "$URL"; then
  echo "Site not reachable at $URL — start it first (npm run build && npm run preview) or pass --start." >&2
  exit 2
fi

rm -rf "$OUT/screenshots" "$OUT/lighthouse" "$OUT/lighthouse.json"
ARGS=(--url "$URL" --out "$OUT")
[[ -n "$FACTS" ]] && ARGS+=(--facts "$FACTS")
[[ -n "$ASSETS" ]] && ARGS+=(--assets "$ASSETS")
[[ -n "$PUBLIC_DIR" ]] && ARGS+=(--public "$PUBLIC_DIR")
[[ -n "$PAGES" ]] && ARGS+=(--pages "$PAGES")
VERIFY_STATUS=0
node "$HERE/verify_site.mjs" "${ARGS[@]}" ${EXTRA[@]+"${EXTRA[@]}"} || VERIFY_STATUS=$?

if [[ $AESTH -eq 1 ]]; then
  AESTH_ARGS=(--url "$URL" --out "$OUT/design-review")
  [[ -n "$PAGES" ]] && AESTH_ARGS+=(--pages "$PAGES")
  AESTH_STATUS=0
  node "$HERE/check_aesthetics.mjs" "${AESTH_ARGS[@]}" || AESTH_STATUS=$?
  [[ $AESTH_STATUS -gt 1 ]] && echo "Aesthetic review could not run (exit $AESTH_STATUS); the report will note it as skipped." >&2
fi

if [[ $VARIATION -eq 1 ]]; then
  VAR_ARGS=(--url "$URL" --out "$OUT/design-review" --stage site)
  [[ -n "$PAGES" ]] && VAR_ARGS+=(--pages "$PAGES")
  if [[ -z "$DIRECTION" && -n "$BRIEF" ]]; then
    DIRECTION=$(grep -hioE 'direction[[:space:]]+\*{0,2}[A-F]\b' "$BRIEF/DESIGN.md" "$BRIEF/decisions.md" 2>/dev/null | grep -oE '[A-F]$' | head -1)
  fi
  if [[ -n "$BRIEF" && -f "$BRIEF/design-genome.json" && -n "$DIRECTION" ]]; then
    VAR_ARGS+=(--genome "$BRIEF/design-genome.json" --direction "$DIRECTION")
  elif [[ -n "$BRIEF" && -f "$BRIEF/design-genome.json" ]]; then
    echo "No active A/B/C direction found in DESIGN.md; skipping genome G1 (set --direction)." >&2
  fi
  [[ -n "$BRIEF" && -d "$BRIEF/../design-history" ]] && VAR_ARGS+=(--history "$BRIEF/../design-history")
  VAR_STATUS=0
  node "$HERE/check_design_variation.mjs" "${VAR_ARGS[@]}" || VAR_STATUS=$?
  [[ $VAR_STATUS -eq 1 ]] && echo "Design variation gate found clone blockers; fix them before delivery." >&2
  [[ $VAR_STATUS -gt 1 ]] && echo "Design variation review could not run (exit $VAR_STATUS); skipped." >&2
fi

if [[ -n "$BRIEF" && -d "$BRIEF/ui-architecture" ]]; then
  ARCH_ARGS=(--brief "$BRIEF" --url "$URL" --out "$OUT")
  [[ -n "$PAGES" ]] && ARCH_ARGS+=(--pages "$PAGES")
  ARCH_STATUS=0
  node "$HERE/check_page_architecture.mjs" "${ARCH_ARGS[@]}" || ARCH_STATUS=$?
  [[ $ARCH_STATUS -gt 1 ]] && echo "Page architecture check could not run (exit $ARCH_STATUS); skipped." >&2
fi

if [[ $LH -eq 1 ]]; then
  LH_STATUS=0
  node "$HERE/run_lighthouse.mjs" --out "$OUT" ${LH_ARGS[@]+"${LH_ARGS[@]}"} || LH_STATUS=$?
  [[ $LH_STATUS -ne 0 ]] && echo "Lighthouse could not run (exit $LH_STATUS); the report will note it as skipped." >&2
fi
REPORT_STATUS=0
node "$HERE/make_report.mjs" --out "$OUT" || REPORT_STATUS=$?

# verify_site exits 1 when it found blockers; make_report is the final authority because it
# also merges Lighthouse. Only surface verify's status when it failed to produce a report.
if [[ $REPORT_STATUS -ne 0 ]]; then exit $REPORT_STATUS; fi
if [[ $VERIFY_STATUS -gt 1 ]]; then exit $VERIFY_STATUS; fi
exit 0
