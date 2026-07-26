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
  "docs/data-json-schema.md",
  "docs/adr/0001-current-state-map-and-html-views.md",
  "docs/adr/0002-thinking-aid-diagrams-and-immediate-case-truth.md",
  "docs/adr/0003-context-and-adr-shaped-case-truth.md",
  "docs/adr/0004-ece-ladder-and-dialogue-first-grilling.md",
  "docs/adr/0005-context-discipline-for-the-skill-mesh.md",
];
const requiredDocPhrases = {
  "docs/toc-suite/LOGIC_CHECKS.md": [
    "Problem Definition Gate",
    "Cloud Validation",
    "D -> D' -> B/C -> A",
    "B -> D -> D'/C -> A",
    "cross-pressure",
  ],
  "docs/toc-suite/TEST_SCENARIOS.md": [
    "Problem Story Without a Defined Conflict",
    "Validated Win-Win Conflict",
    "Single Candidate with Independent Coverage",
    "Flat Composition and Isolated Alternatives",
    "Paired Active and Archive Audit",
    "Decision-ready Stops at Human Commitment",
  ],
  "docs/data-json-schema.md": [
    "Single Candidate with Independent B/C Coverage",
    "E_CANDIDATE_COMPOSITION",
    "E_ALTERNATIVE_ISOLATION",
    "Paired Active and Archive Views",
    "E_VIEW_NAVIGATION",
    "Decision-ready HITL Boundary",
  ],
};

// Global case library anchors (per #16 + #10 Resolution)
const globalCaseLibAnchors = [
  "~/.d-toc/<slug>-<hash8>/",
  "PROJECT.md",
  "ACTIVE_CASE",
  "views/data.json",
  "schemaVersion",
];

// Required phrases per skill, aligned with JSON output architecture (post-pivot)
const requiredSkillPhrases = {
  "toc-diagram": [
    "data.json",
    "views/data.json",
    "schemaVersion",
    "~/.d-toc/",
    "collect",
    "check-table",
    "classification-board",
    "crt-graph",
    "ece-branch",
    "pipeline",
    "relative coordinates",
  ],
  "toc-map": [
    "data.json",
    "views/data.json",
    "~/.d-toc/",
    "views/index.html",
    "ACTIVE_CASE",
    "schemaVersion",
  ],
  "toc-case-state": [
    "CASE.md",
    "DECISIONS/",
    "PROJECT.md",
    "ACTIVE_CASE",
    "views/data.json",
    "Project status",
    "Project stage",
    "~/.d-toc/",
    "scan",
  ],
  "toc-thinking": [
    "plain-language current read",
    "answer_needed",
    "Current",
    "Hypothesis board",
    "Route plan",
    "Project status",
    "Project stage",
    "Project Entry Protocol",
    "First-use route",
    "Resume route",
    "A/B/C/D",
    "Routing Table",
    "evidence-first",
    "option-backed",
    "problem-definition gate",
  ],
  "toc-grill": [
    "A/B/C/D",
    "evidence-first",
    "recommended",
    "consequence",
    "one question",
    "answer_needed",
    "recommended",
  ],
  "toc-theory": [
    "Human Display Rules",
    "the current point most limiting progress",
    "current-state map",
    "Problem Definition",
    "gap",
    "needs",
    "conflicting actions",
  ],
  "toc-reservation": ["Layer 1", "Layer 2", "Layer 3"],
  "toc-ece": [
    "falsification",
    "co-effect",
    "removal test",
    "U-quadrant",
    "confirmation bias",
  ],
  "toc-intake": [
    "Project Snapshot",
    "Personal goal",
    "Project goal",
    "Main bad results",
    "Flow boundary",
    "UDE",
    "fact",
    "assumption",
  ],
  "toc-crt": ["Current Reality Tree", "UDE"],
  "toc-cloud": [
    "cloud",
    "assumption",
    "Problem Definition Gate",
    "inner",
    "daily external",
    "firefighting",
    "mutual-exclusion",
    "cross-pressure",
  ],
  "toc-injection": [
    "injection",
    "assumption",
    "single candidate",
    "CND",
    "COV",
    "candidate win-win gate",
    "not_completed",
    "AND",
    "OR",
    "ALT",
    "removal check",
    "evidence-isolated",
  ],
  "toc-constraint": ["constraint", "system goal"],
  "toc-assumption": ["assumption", "edge", "D-D'", "mutual-exclusion"],
};
requiredSkillPhrases["toc-assumption"].push(
  "FOUR_ROUTES.md",
  "CLD",
  "BRN",
  "CHL",
  "one main move",
);
requiredSkillPhrases["toc-cloud"].push("CLD", "view pointer", "defined");
requiredSkillPhrases["toc-case-state"].push(
  "CLD",
  "BRN",
  "CHL",
  "CND",
  "COV",
  "ALT",
  "branch evidence",
);
requiredSkillPhrases["toc-diagram"].push(
  "solution-trail",
  "projection",
  "route winner",
  "candidate package",
  "B/C coverage",
  "AND",
  "OR",
  "alternatives",
);
requiredSkillPhrases["toc-thinking"].push(
  "CLD",
  "route/challenge",
  "authorized break",
);
requiredSkillPhrases["toc-map"].push(
  "views/solution/data.json",
  "never create an empty solution view",
  "preserve trail.status exactly",
  "case-views.mjs",
);
requiredSkillPhrases["toc-case-state"].push(
  "views/solution/data.json",
  "never create an empty solution view",
  "preserve trail.status exactly",
  "case-views.mjs",
  "HITL commitment: required",
);
requiredSkillPhrases["toc-diagram"].push(
  "navigation.solution",
  "navigation.currentState",
  "views/solution/data.json",
  "decision_ready",
);
requiredSkillPhrases["toc-thinking"].push("explicit HITL commitment");
requiredSkillPhrases["toc-injection"].push("separate explicit human commitment");

const fourRouteReference = "skills/toc-assumption/FOUR_ROUTES.md";
const caseViewsScript = "skills/toc-case-state/scripts/case-views.mjs";
const fourRouteReferencePhrases = [
  "Change++",
  "cross_pressure:D->C",
  "No Change++",
  "cross_pressure:D_prime->B",
  "When+When Not",
  "mutual_exclusion:condition",
  "Another Change",
  "joint_needs:no_action_exists",
  "Find",
  "Read-back",
  "Excluded Evidence",
  "bounded parallel",
];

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

// Old case-truth contract phrases that must not appear in any contract file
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

// Files subject to the old-case-contract scan
const contractFiles = [
  "README.md",
  "README.zh-CN.md",
  "CONTEXT.md",
  "docs/toc-skill-suite-design.md",
  "docs/research-toc-diagram-readiness-gates.md",
  "docs/toc-suite/ROADMAP.md",
  ...expectedSkills.map((skill) => `skills/${skill}/SKILL.md`),
];

// Old path anchors that must not appear in any contract file
const forbiddenOldPaths = [
  "docs/toc-cases/",
  "$TMPDIR/d-toc-kit/",
  "d-toc-kit/<case-id>/thinking-aids/",
  "views/current-state.html",
];

const errors = [];

if (!fs.existsSync(path.join(root, caseViewsScript))) {
  errors.push(`${caseViewsScript}: missing paired-view file-operation owner`);
}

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

// Build artifacts and lockfiles are generated, not authored: scanning them for
// authored-content anchors yields only noise. Studio sources under apps/ and
// packages/ stay in the scan on purpose - a local absolute path must not leak
// into committed app code either.
const generatedDirs = new Set(["dist", "build", "coverage", ".vite", ".turbo"]);

function isSkippablePath(fullPath) {
  const rel = path.relative(root, fullPath);
  if (rel.startsWith(`docs${path.sep}adr${path.sep}`)) return true;
  if (rel.startsWith(`docs${path.sep}toc-cases${path.sep}`)) return true;
  const segments = rel.split(path.sep);
  if (segments.some((segment) => generatedDirs.has(segment))) return true;
  if (segments.at(-1) === "package-lock.json") return true;
  return false;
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

if (!fs.existsSync(path.join(root, fourRouteReference))) {
  errors.push(`${fourRouteReference}: missing single four-route runtime reference`);
} else {
  const referenceText = readText(path.join(root, fourRouteReference));
  for (const phrase of fourRouteReferencePhrases) {
    if (!referenceText.includes(phrase)) {
      errors.push(`${fourRouteReference}: missing required phrase ${phrase}`);
    }
  }

  for (const skill of expectedSkills) {
    const skillDir = path.join(skillsDir, skill);
    for (const entry of fs.readdirSync(skillDir)) {
      if (!entry.endsWith(".md")) continue;
      const relativePath = `skills/${skill}/${entry}`;
      if (relativePath === fourRouteReference) continue;
      const text = readText(path.join(skillDir, entry));
      for (const target of Object.values({
        change: "cross_pressure:D->C",
        noChange: "cross_pressure:D_prime->B",
        when: "mutual_exclusion:condition",
        another: "joint_needs:no_action_exists",
      })) {
        if (text.includes(target)) {
          errors.push(`${relativePath}: duplicates four-route runtime target ${target}`);
        }
      }
    }
  }
}

for (const doc of requiredDocs) {
  if (!fs.existsSync(path.join(root, doc))) {
    errors.push(`${doc}: missing required document`);
    continue;
  }
  const text = readText(path.join(root, doc));
  for (const phrase of requiredDocPhrases[doc] ?? []) {
    if (!text.includes(phrase)) {
      errors.push(`${doc}: missing required phrase ${phrase}`);
    }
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
  for (const oldPath of forbiddenOldPaths) {
    if (text.includes(oldPath)) {
      errors.push(`${relativePath}: contains old path anchor ${oldPath}`);
    }
  }
}

for (const relativeFile of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!relativeFile.isFile()) continue;
  const fullPath = path.join(relativeFile.parentPath ?? relativeFile.path, relativeFile.name);
  // Skip .git file at root and .git/ directory contents (worktree hygiene)
  if (fullPath.endsWith(`${path.sep}.git`) || fullPath.includes(`${path.sep}.git${path.sep}`)) {
    continue;
  }
  if (fullPath.includes(`${path.sep}node_modules${path.sep}`)) {
    continue;
  }
  if (isSkippablePath(fullPath)) {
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
