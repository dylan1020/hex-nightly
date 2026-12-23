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
  const notes = generate([
    "android: Labs › Keyboard › Silent keys mutes the key click (off) (#4357) (#4358)",
    "android: Labs › Keyboard › Clipboard keys puts Copy, Paste and Clipboard beside the Hex key (#4353) (#4354)",
    "android keyboard: regenerate emoji suggestions so sob gives 😭, add smirk/smirking → 😏 (#4382) (#4383)"
  ]);
  assert.equal(notes.length, 3);
  assert.match(notes[0], /mute key clicks/);
  assert.match(notes[1], /Copy, Paste and Clipboard next to the Hex key/);
  assert.match(notes[2], /sob.*😭.*smirking.*😏/);
  assert.deepEqual(generate(["android: Labs › Keyboard › Mystery adds A, B and C"]), ["Updated keyboard settings in Labs."]);
  const feature = "feat(android): add Indonesia (Indonesian) dictation (#4309)";
  assert.deepEqual(generate([feature, feature, "build(android): update Gradle"]), ["You can now dictate in Indonesian."]);
  const release = fs.readFileSync(path.join(cwd, "release.md"), "utf8");
  assert.ok(release.indexOf("<details>") > 0 && release.indexOf("update Gradle") > release.indexOf("<details>"));
  assert.equal(generate(Array.from({length: 12}, (_, i) => "android: Labs \u203a Keyboard \u203a Shortcuts lets you pick option " + i)).length, 8);
  assert.match(generate(["refactor(android): move classes"])[0], /technical details/);
} finally {
  fs.rmSync(cwd, {recursive: true});
}
