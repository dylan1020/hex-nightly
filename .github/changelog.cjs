const fs = require("node:fs");
const [previous, current, code] = process.argv.slice(2);
const repo = "https://github.com/anomalyco/hex";
const changes = fs.readFileSync("commits.txt", "utf8").trim().split("\n").filter(Boolean).map(line => {
  const sha = line.slice(0, 40);
  const title = line.slice(41)
    .replace(/^(?:(?:feat|fix|chore|refactor|perf|build)\(android\)|android):\s*/i, "")
    .replace(/\s*\(#\d+\)$/, "").trim() || sha.slice(0, 8);
  return { sha, title };
});
const bullets = changes.map(({sha, title}) => {
  const escaped = title.replace(/[\\`*_{}[\]()<>#~|]/g, "\\$&").replaceAll("@", "@\u200b");
  return "- " + escaped + " ([" + sha.slice(0, 8) + "](" + repo + "/commit/" + sha + "))";
});
const notes = changes.slice(0, changes.length > 8 ? 7 : 8).map(({title}) =>
  title.length <= 190 ? title : title.slice(0, 189).trimEnd() + "…");
if (changes.length > 8) notes.push("See GitHub for " + (changes.length - 7) + " more changes.");
if (!changes.length) notes.push("Android build inputs changed. See the GitHub comparison.");
fs.writeFileSync("notes.json", JSON.stringify(notes));
fs.writeFileSync("release.md", [
  "Built from " + repo + "/commit/" + current, "",
  "## Android changes since Nightly " + code, "",
  ...bullets, "", "[Full upstream comparison](" + repo + "/compare/" + previous + "..." + current + ")", ""
].join("\n"));
