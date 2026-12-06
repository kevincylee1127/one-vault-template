#!/usr/bin/env node
// Builds skills/_index.json (schema version 1) from skills/*.md front matter.
// No dependencies: runs on the Node.js preinstalled on GitHub's ubuntu runners.
//
// Rules (design §13):
//   - one skill per file: skills/<name>.md, no subfolders
//   - front matter must have `name` ([a-z0-9-], at most 64) equal to the file name,
//     and a one-line `description` (recommended at most 200 characters)
//   - names must be unique
// Fails with a message naming the file when a rule is broken.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const NAME_RE = /^[a-z0-9-]{1,64}$/;
const MAX_DESCRIPTION = 1000; // hard limit; over 200 is only a warning

export function parseFrontMatter(text) {
  const normalized = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return null;
  const end = normalized.indexOf("\n---", 4);
  if (end === -1) return null;
  const after = normalized.slice(end + 4, end + 5);
  if (after !== "" && after !== "\n") return null;
  const fields = {};
  for (const line of normalized.slice(4, end).split("\n")) {
    if (line.trim() === "" || line.trimStart().startsWith("#")) continue;
    const m = /^([A-Za-z_][A-Za-z0-9_-]*):(.*)$/.exec(line);
    if (!m) {
      if (/^\s/.test(line)) throw new Error("multi-line values are not supported; keep name and description on one line");
      throw new Error(`cannot read front matter line: ${JSON.stringify(line.slice(0, 40))}`);
    }
    let value = m[2].trim();
    if (value === "|" || value === ">" || value === "|-" || value === ">-") {
      throw new Error(`${m[1]} must be on one line (block scalars are not supported)`);
    }
    if ((value.startsWith('"') && value.endsWith('"') && value.length >= 2) || (value.startsWith("'") && value.endsWith("'") && value.length >= 2)) {
      value = value.slice(1, -1);
    }
    fields[m[1]] = value;
  }
  return fields;
}

export function buildIndex(skillsDir, { now = new Date(), previous = null, warn = console.warn } = {}) {
  const errors = [];
  const skills = [];
  const seen = new Map();
  const entries = existsSync(skillsDir) ? readdirSync(skillsDir).sort() : [];
  for (const entry of entries) {
    const full = join(skillsDir, entry);
    const rel = `skills/${entry}`;
    if (entry === "_index.json") continue;
    if (statSync(full).isDirectory()) {
      errors.push(`${rel}: subfolders are not supported in skills/`);
      continue;
    }
    if (!entry.endsWith(".md")) continue;
    const fileName = entry.slice(0, -3);
    let fm;
    try {
      fm = parseFrontMatter(readFileSync(full, "utf8"));
    } catch (e) {
      errors.push(`${rel}: ${e.message}`);
      continue;
    }
    if (!fm) {
      errors.push(`${rel}: missing front matter (the file must start with ---, name:, description:, ---)`);
      continue;
    }
    const { name, description } = fm;
    if (!name) errors.push(`${rel}: front matter has no name`);
    else if (!NAME_RE.test(name)) errors.push(`${rel}: name "${name}" may only use a-z, 0-9 and -, at most 64 characters`);
    else if (name !== fileName) errors.push(`${rel}: name "${name}" does not match the file name "${fileName}"`);
    if (!description) errors.push(`${rel}: front matter has no description`);
    else if (description.length > MAX_DESCRIPTION) errors.push(`${rel}: description is longer than ${MAX_DESCRIPTION} characters`);
    else if (description.length > 200) warn(`${rel}: description is longer than the recommended 200 characters`);
    if (name && seen.has(name)) errors.push(`${rel}: duplicate name "${name}" (also in ${seen.get(name)})`);
    if (name) seen.set(name, rel);
    if (name && description && NAME_RE.test(name) && name === fileName) {
      skills.push({ name, description, path: `skills/${name}.md` });
    }
  }
  if (errors.length) {
    const err = new Error(errors.join("\n"));
    err.errors = errors;
    throw err;
  }
  skills.sort((a, b) => a.name.localeCompare(b.name));
  // Keep generated_at when nothing changed, so an unchanged run makes no commit.
  const same = previous && previous.version === 1 && JSON.stringify(previous.skills) === JSON.stringify(skills);
  return { version: 1, generated_at: same ? previous.generated_at : now.toISOString(), skills };
}

function main() {
  const root = process.cwd();
  const skillsDir = join(root, "skills");
  const out = join(skillsDir, "_index.json");
  let previous = null;
  try {
    previous = JSON.parse(readFileSync(out, "utf8"));
  } catch {
    previous = null;
  }
  let index;
  try {
    index = buildIndex(skillsDir, { previous });
  } catch (e) {
    console.error("skills-index: fix these problems:\n" + e.message);
    process.exit(1);
  }
  writeFileSync(out, JSON.stringify(index, null, 2) + "\n");
  console.log(`skills-index: ${index.skills.length} skill(s) written to skills/_index.json`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
