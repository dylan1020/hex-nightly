const fs = require("node:fs");
const [previous, current, code] = process.argv.slice(2);
const repo = "https://github.com/anomalyco/hex";
const changes = fs.readFileSync("commits.txt", "utf8").trim().split("\n").filter(Boolean).map(line => {
  const sha = line.slice(0, 40);
  const title = line.slice(41).trim();
  return { sha, title };
});
const bullets = changes.map(({sha, title}) => {
  const escaped = title.replace(/[\\`*_{}[\]()<>#~|]/g, "\\$&").replaceAll("@", "@\u200b");
  return "- " + escaped + " ([" + sha.slice(0, 8) + "](" + repo + "/commit/" + sha + "))";
});
function describe(subject) {
  const title = subject.replace(/^(?:\w+\([^)]+\)|android(?: keyboard)?|feat|fix|perf):\s*/i, "")
    .replace(/(?:\s*\(#\d+\))+$/, "").trim();
  const lab = title.match(/^Labs\s*›\s*(Keyboard\s*›\s*)?(.+)$/i);
  const language = title.match(/^add (.{1,36}?) (?:as an interface language|dictation|layout)(?: and the | and |$)/i);
  if (/^(?:chore|build|ci|refactor|test|docs)(?:\(|:)|^bump |^revert |^merge /i.test(subject)) return;
  if (language) {
    const name = ({ "中文": "Chinese", "Türkçe": "Turkish", "Svenska": "Swedish", "Magyar": "Hungarian" })[language[1]] || language[1].replace(/^.*\(([^)]+)\)$/, "$1");
    if (/interface language/i.test(title)) return "You can now use Hex in " + name + ".";
    if (/dictation/i.test(title)) return "You can now dictate in " + name +
      (/keyboard/i.test(title) ? " and use the " + title.replace(/^.*? and (the )?/i, "") : "") + ".";
    return "You can now type with the " + name + " layout.";
  }
  if (/pick the hardware keyboard.s dictation shortcut/i.test(title))
    return "In Labs › Keyboard, choose a physical keyboard shortcut for dictation and turn on hold-to-talk if you prefer.";
  if (/hold space picks/i.test(title))
    return "Choose what holding the space bar does in Labs › Keyboard. You can switch languages, move the cursor or dictate.";
  if (/custom height sets/i.test(title)) return "Adjust your keyboard height in 1% steps in Labs › Keyboard.";
  if (/emoji favourites, a pinned row/i.test(title)) return "Pin your favorite emoji above the picker in Labs › Keyboard.";
  if (/keyboard selection races.*dictation crashes/i.test(title)) return "Fixed keyboard selection and gesture problems. Dictation is less likely to crash.";
  if (/^fix .*crash|^prevent .*crash/i.test(title)) return "Fixed " + title.replace(/^(fix|prevent) /i, "") + ".";
  if (/Hold delay gets a Custom/i.test(title)) return "Set how long a press takes to register in Labs › Hold delay, from 100 to 700 ms.";
  if (/emoji suggestions.*sob gives 😭.*smirk\/smirking → 😏/i.test(title))
    return 'Type "sob" to see 😭 in suggestions, or "smirk" or "smirking" to see 😏.';
  if (lab) {
    const location = lab[1] ? "Labs › Keyboard" : "Labs";
    const setting = lab[2].replace(/\s*\((?:off|on)\)$/i, "");
    if (/^Silent keys mutes the key click$/i.test(setting))
      return "Turn on Silent keys in Labs › Keyboard to mute key clicks.";
    if (/^Clipboard keys puts Copy, Paste and Clipboard beside the Hex key$/i.test(setting))
      return "Turn on Clipboard keys in Labs › Keyboard to put Copy, Paste and Clipboard next to the Hex key.";
    const action = setting.match(/^(.{1,42}?) lets (?:you|users) (.{1,95})$/i);
    if (action) return "Use " + action[1] + " in " + location + " to " + action[2].replace(/\.$/, "") + ".";
    // An unfamiliar sentence may contain a list or a description, not a setting name.
    return lab[1] ? "Updated keyboard settings in Labs." : "Updated experimental settings in Labs.";
  }
  if (/^(?:allow|let) (?:users|you) (?:to )?/i.test(title))
    return "You can now " + title.replace(/^(?:allow|let) (?:users|you) (?:to )?/i, "").replace(/\.$/, "") + ".";
  const area = [
    [/clipboard/i, "clipboard history"], [/dictat|speech|microphone|voice/i, "dictation"],
    [/autocorrect|suggestion|completion/i, "typing suggestions"], [/keyboard|keypress|space bar|typing/i, "the keyboard"],
    [/language|translation|locale/i, "language support"], [/download/i, "downloads"],
    [/settings/i, "settings"], [/theme|icon|dark mode/i, "appearance"]
  ].find(([pattern]) => pattern.test(title));
  if (area) return (/^fix(?:\(|:| )/i.test(subject) || /^fix /i.test(title) ? "Fixed a problem with " : "Updated ") + area[1] + ".";
}

const highlights = [...new Set(changes.map(({title}) => describe(title)).filter(Boolean))]
  .map(text => text.length > 180 ? text.slice(0, 178).trimEnd() + "…" : text)
  .sort((a,b) => Number(a.startsWith("Updated ")) - Number(b.startsWith("Updated ")));
if (!highlights.length) highlights.push("This build includes Android changes. See the technical details on GitHub.");
const notes = highlights.length > 8 ? [...highlights.slice(0, 7), "See GitHub for more changes."] : highlights;
fs.writeFileSync("notes.json", JSON.stringify(notes));
fs.writeFileSync("release.md", [
  "Built from " + repo + "/commit/" + current, "",
  "## Android changes since Nightly " + code, "",
  ...highlights.map(title => "- " + title.replace(/[\\`*_{}[\]()<>#~|]/g, "\\$&").replaceAll("@", "@\u200b")), "",
  "<details><summary>Technical details and commits</summary>", "", ...bullets, "", "</details>", "", "[Full upstream comparison](" + repo + "/compare/" + previous + "..." + current + ")", ""
].join("\n"));
