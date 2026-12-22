const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const cwd = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "hex-notes-"));
function generate(subjects) {
  fs.writeFileSync(path.join(cwd, "commits.txt"), subjects.map(s => "a".repeat(40) + " " + s).join("\r\n"));
  execFileSync(process.execPath, [path.join(__dirname, "changelog.cjs"), "old", "new", "6"], {cwd});
  return JSON.parse(fs.readFileSync(path.join(cwd, "notes.json"), "utf8"));
}
try {
  const feature = "feat(android): add Indonesia (Indonesian) dictation (#4309)";
  assert.deepEqual(generate([feature, feature, "build(android): update Gradle"]), ["You can now dictate in Indonesian."]);
  const release = fs.readFileSync(path.join(cwd, "release.md"), "utf8");
  assert.ok(release.indexOf("<details>") > 0 && release.indexOf("update Gradle") > release.indexOf("<details>"));
  assert.equal(generate(Array.from({length: 12}, (_, i) => "android: Labs \u203a Keyboard \u203a Option " + i)).length, 8);
  assert.match(generate(["refactor(android): move classes"])[0], /technical details/);
} finally {
  fs.rmSync(cwd, {recursive: true});
}
