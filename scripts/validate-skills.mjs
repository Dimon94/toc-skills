import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const expectedSkills = [
  "toc-assumption",
  "toc-case-state",
  "toc-cloud",
  "toc-constraint",
  "toc-crt",
  "toc-diagram",
  "toc-ece",
  "toc-grill",
  "toc-injection",
  "toc-intake",
  "toc-map",
  "toc-reservation",
  "toc-theory",
  "toc-thinking",
];
const humanEntrySkills = new Set(["toc-thinking", "toc-map"]);
const requiredDocs = [
  "docs/research-toc-thinking-processes.md",
  "docs/research-toc-diagram-readiness-gates.md",
  "docs/toc-skill-suite-design.md",
  "docs/toc-suite/LOGIC_CHECKS.md",
  "docs/toc-suite/ROADMAP.md",
  "docs/toc-suite/TEST_SCENARIOS.md",
  "docs/adr/0001-current-state-map-and-html-views.md",
  "docs/adr/0002-thinking-aid-diagrams-and-immediate-case-truth.md",
  "docs/adr/0003-context-and-adr-shaped-case-truth.md",
  "docs/adr/0004-ece-ladder-and-dialogue-first-grilling.md",
  "docs/adr/0005-context-discipline-for-the-skill-mesh.md",
];
const requiredSkillPhrases = {
  "toc-diagram": [
    "evidence facts",
    "key assumptions",
    "open reservations",
    "Why this is not final",
    "views/current-state.html",
    "$TMPDIR/d-toc-kit/<case-id>/thinking-aids/",
  ],
  "toc-map": ["views/current-state.html", "$TMPDIR/d-toc-kit/<case-id>/thinking-aids/", "readiness status"],
  "toc-case-state": ["CASE.md", "DECISIONS/", "views/current-state.html", "chat record"],
  "toc-thinking": ["plain-language current read", "answer_needed", "Current", "Hypothesis board", "Routing Table"],
  "toc-theory": ["Human Display Rules", "the current point most limiting progress", "current-state map"],
  "toc-reservation": ["Layer 1", "Layer 2", "Layer 3"],
  "toc-ece": ["falsification", "co-effect", "removal test", "U-quadrant", "confirmation bias"],
  "toc-grill": ["evidence-first", "recommended", "consequence", "one question"],
};
const localUserPath = ["/Users", "dimon"].join("/");
const sourceProjectPath = [["003", "AI"].join(""), ["ai", "learn"].join("-")].join("/");
const oldRepoName = ["constraint", "clarity"].join("-");
const oldDisplayName = ["Constraint", "Clarity"].join(" ");
const forbiddenPatterns = [
  new RegExp(localUserPath),
  new RegExp(sourceProjectPath),
  new RegExp(oldRepoName, "i"),
  new RegExp(oldDisplayName),
];
const contractFiles = [
  "README.md",
  "README.zh-CN.md",
  "CONTEXT.md",
  "docs/toc-skill-suite-design.md",
  "docs/research-toc-diagram-readiness-gates.md",
  "docs/toc-suite/ROADMAP.md",
  ...expectedSkills.map((skill) => `skills/${skill}/SKILL.md`),
];
const forbiddenOldCaseContract = [
  "case atlas",
  "Case Atlas",
  "INDEX.md",
  "QUOTES.md",
  "FACTS.md",
  "EFFECTS.md",
  "ASSUMPTIONS.md",
  "LOGIC.md",
  "DIAGRAMS.md",
  "QUESTIONS.md",
  "NOTES.md",
  "views/current.html",
  "Current Focus",
  "persistent HTML views",
];

const errors = [];

function readText(file) {
  return fs.readFileSync(file, "utf8");
}

function parseFrontmatter(text, file) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) {
    errors.push(`${file}: missing YAML frontmatter`);
    return {};
  }

  const result = {};
  for (const line of match[1].split("\n")) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if (value === "true") value = true;
    if (value === "false") value = false;
    result[key] = value;
  }
  return result;
}

function assertEqualArray(actual, expected, label) {
  const actualText = actual.join("\n");
  const expectedText = expected.join("\n");
  if (actualText !== expectedText) {
    errors.push(`${label} mismatch\nexpected:\n${expectedText}\nactual:\n${actualText}`);
  }
}

const skillsDir = path.join(root, "skills");
const actualSkills = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

assertEqualArray(actualSkills, expectedSkills, "skills directory");

for (const skill of expectedSkills) {
  const file = path.join(skillsDir, skill, "SKILL.md");
  if (!fs.existsSync(file)) {
    errors.push(`${file}: missing SKILL.md`);
    continue;
  }

  const text = readText(file);
  const frontmatter = parseFrontmatter(text, file);

  if (frontmatter.name !== skill) {
    errors.push(`${file}: frontmatter name must be ${skill}`);
  }
  const hasDescription = typeof frontmatter.description === "string" && frontmatter.description.length > 0;
  if (!hasDescription) {
    errors.push(`${file}: description is missing`);
  }
  if (humanEntrySkills.has(skill)) {
    if (frontmatter["disable-model-invocation"] !== true) {
      errors.push(`${file}: human entry skills must set disable-model-invocation: true`);
    }
  } else {
    if (hasDescription && frontmatter.description.length < 40) {
      errors.push(`${file}: model-invoked description must include trigger context`);
    }
    if (frontmatter["disable-model-invocation"] === true) {
      errors.push(`${file}: model-invoked skill should not disable model invocation`);
    }
  }
  if (!text.includes(`# ${skill.split("-").map((part) => part.toUpperCase() === "TOC" ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)).join(" ")}`) && !text.includes("# TOC ")) {
    errors.push(`${file}: expected a TOC heading`);
  }
  const skillDir = path.join(skillsDir, skill);
  const skillText = fs
    .readdirSync(skillDir)
    .filter((entry) => entry.endsWith(".md"))
    .map((entry) => readText(path.join(skillDir, entry)))
    .join("\n");
  for (const phrase of requiredSkillPhrases[skill] ?? []) {
    if (!skillText.includes(phrase)) {
      errors.push(`${file}: missing required phrase ${phrase}`);
    }
  }
}

for (const doc of requiredDocs) {
  if (!fs.existsSync(path.join(root, doc))) {
    errors.push(`${doc}: missing required document`);
  }
}

for (const relativePath of contractFiles) {
  const fullPath = path.join(root, relativePath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`${relativePath}: missing contract file`);
    continue;
  }
  const text = readText(fullPath);
  for (const phrase of forbiddenOldCaseContract) {
    if (text.includes(phrase)) {
      errors.push(`${relativePath}: contains old case-truth contract phrase ${phrase}`);
    }
  }
}

for (const relativeFile of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!relativeFile.isFile()) continue;
  const fullPath = path.join(relativeFile.parentPath ?? relativeFile.path, relativeFile.name);
  if (fullPath.includes(`${path.sep}.git${path.sep}`) || fullPath.includes(`${path.sep}node_modules${path.sep}`)) {
    continue;
  }
  if (fullPath.includes(`${path.sep}docs${path.sep}toc-cases${path.sep}`)) {
    continue;
  }
  if (path.relative(root, fullPath) === "scripts/validate-skills.mjs") {
    continue;
  }
  const text = readText(fullPath);
  for (const pattern of forbiddenPatterns) {
    if (pattern.test(text)) {
      errors.push(`${path.relative(root, fullPath)}: contains forbidden local/project reference ${pattern}`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Validated ${expectedSkills.length} TOC skills and ${requiredDocs.length} docs.`);
