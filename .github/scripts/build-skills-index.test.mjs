// Run with: node --test .github/scripts/build-skills-index.test.mjs
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { buildIndex, parseFrontMatter } from "./build-skills-index.mjs";

function dir(files) {
  const d = mkdtempSync(join(tmpdir(), "skills-"));
  for (const [name, content] of Object.entries(files)) {
    if (content === null) mkdirSync(join(d, name));
    else writeFileSync(join(d, name), content);
  }
  return d;
}

const ok = (name, desc = "Does a thing") => `---\nname: ${name}\ndescription: ${desc}\n---\n\nBody`;

test("builds a version 1 index sorted by name", () => {
  const idx = buildIndex(dir({ "b-skill.md": ok("b-skill"), "a-skill.md": ok("a-skill", '"Quoted: yes"') }), { now: new Date("2026-12-06T00:00:00Z") });
  assert.deepEqual(idx, {
    version: 1,
    generated_at: "2026-12-06T00:00:00.000Z",
    skills: [
      { name: "a-skill", description: "Quoted: yes", path: "skills/a-skill.md" },
      { name: "b-skill", description: "Does a thing", path: "skills/b-skill.md" },
    ],
  });
});

test("keeps generated_at when nothing changed", () => {
  const d = dir({ "a.md": ok("a") });
  const first = buildIndex(d, { now: new Date("2026-01-01T00:00:00Z") });
  const second = buildIndex(d, { now: new Date("2026-02-01T00:00:00Z"), previous: first });
  assert.equal(second.generated_at, first.generated_at);
});

test("fails and names the file for each broken rule", () => {
  const cases = {
    "missing front matter": [{ "x.md": "# no front matter" }, "skills/x.md: missing front matter"],
    "name mismatch": [{ "x.md": ok("y") }, 'does not match the file name "x"'],
    "bad characters": [{ "Bad_Name.md": ok("Bad_Name") }, "may only use"],
    "no description": [{ "x.md": "---\nname: x\n---\n" }, "has no description"],
    "multi-line": [{ "x.md": "---\nname: x\ndescription: |\n  two\n  lines\n---\n" }, "one line"],
    subfolder: [{ sub: null }, "subfolders are not supported"],
  };
  for (const [label, [files, expected]] of Object.entries(cases)) {
    assert.throws(() => buildIndex(dir(files), { warn() {} }), (e) => e.message.includes(expected), label);
  }
});

test("detects duplicate names", () => {
  // Same name cannot come from two different file names without a mismatch,
  // so duplicates surface as a mismatch on the second file.
  assert.throws(() => buildIndex(dir({ "a.md": ok("a"), "b.md": ok("a") })), /does not match|duplicate/);
});

test("parses front matter conservatively", () => {
  assert.equal(parseFrontMatter("no"), null);
  assert.deepEqual(parseFrontMatter("---\nname: a\n# comment\ndescription: d\n---\n"), { name: "a", description: "d" });
  assert.equal(parseFrontMatter("---\nname: a\n---trailing"), null);
});

test("an empty or missing skills folder gives an empty index", () => {
  assert.deepEqual(buildIndex(join(tmpdir(), "does-not-exist-" + Date.now())).skills, []);
});
