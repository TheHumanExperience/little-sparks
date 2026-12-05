// PostToolUse (Edit|Write): run the fast verify check(s) that cover the edited file, so a break
// shows up right after the edit. Only checks under ~4 s are mapped; verify-sparks, verify-aha,
// verify-code, verify-lanterns, verify-beds and verify-rewards stay in `npm run verify` and CI.
// A failure exits 2, which hands the check's output back to Claude.
const { spawnSync } = require("child_process"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..");
const MAP = {
  "dist/feed.js": ["verify-feed"],
  "dist/leaderboard.js": ["verify-leaderboard"],
  "dist/leaderboard-config.js": ["verify-leaderboard"],
  "supabase/schema.sql": ["verify-leaderboard"],
  "dist/index.html": ["verify-assets"],
  "dist/style.css": ["verify-assets"],
  "dist/petal.js": ["verify-petal"],
  "dist/globe.js": ["verify-places"],
  "dist/app.js": ["verify-levels", "verify-words", "verify"],
  "dist/valid-words.js": ["verify-words"],
  "dist/daily-content.js": ["verify-window"],
  "dist/photos.js": ["verify-window"],
  "dist/extras.js": ["verify-extras"],
  "tests/load-app.cjs": ["verify-feed", "verify-levels"],
};
const FAST = new Set(Object.values(MAP).flat());
let raw = "";
process.stdin.on("data", (c) => (raw += c)).on("end", () => {
  const p = JSON.parse(raw || "{}"), abs = String(p.tool_input?.file_path || p.tool_response?.filePath || "");
  const rel = path.relative(ROOT, abs).replace(/\\/g, "/");
  const own = /^(verify[\w-]*)\.cjs$/.exec(rel)?.[1];
  const checks = MAP[rel] || (own && FAST.has(own) ? [own] : []);
  for (const c of checks) {
    const r = spawnSync(process.execPath, [`${c}.cjs`], { cwd: ROOT, encoding: "utf8", timeout: 25000 });
    if (r.status !== 0) {
      process.stderr.write(`${c}.cjs failed after editing ${rel}:\n${(r.stderr || r.stdout || String(r.error || "")).slice(-2000)}`);
      process.exit(2);
    }
  }
  process.exit(0);
});
