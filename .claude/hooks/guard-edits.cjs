// PreToolUse (Edit|Write): enforce two AGENTS.md rules that nothing else checks.
// 1. dist/ladders.js and dist/places.js are generated; rebuild them with their tools/ scripts.
// 2. dist/leaderboard-config.js may hold only the public publishable/anon key, never a secret one.
// Edits made by a Bash command (such as the build scripts) are not seen here, on purpose.
let raw = "";
process.stdin.on("data", (c) => (raw += c)).on("end", () => {
  const input = JSON.parse(raw || "{}").tool_input || {};
  const file = String(input.file_path || "").replace(/\\/g, "/");
  const deny = (reason) => {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } }));
    process.exit(0);
  };
  if (file.endsWith("/dist/ladders.js")) deny("dist/ladders.js is generated: edit the word list in tools/build-ladders.cjs and run `node tools/build-ladders.cjs`.");
  if (file.endsWith("/dist/places.js")) deny("dist/places.js is generated: edit tools/places-*.json or tools/places-list.tsv and run `python3 tools/build-places.py`.");
  if (file.endsWith("/dist/leaderboard-config.js")) {
    const text = [input.content, input.new_string, ...(input.edits || []).map((e) => e.new_string)].filter(Boolean).join("\n");
    if (/service_role|sb_secret_/i.test(text)) deny("dist/leaderboard-config.js must hold only the public sb_publishable_ key, never a service_role or sb_secret_ key.");
  }
  process.exit(0);
});
