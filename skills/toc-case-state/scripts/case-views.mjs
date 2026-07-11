import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const CURRENT_LINK = "../../viewer/index.html";
const SOLUTION_LINK = "../../../viewer/index.html";
const ARCHIVE_CURRENT_LINK = "../../../../viewer/index.html";
const ARCHIVE_SOLUTION_LINK = "../../../../../viewer/index.html";

function readData(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeData(filePath, data) {
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(temporaryPath, `${JSON.stringify(data, null, 2)}\n`);
    fs.renameSync(temporaryPath, filePath);
  } finally {
    fs.rmSync(temporaryPath, { force: true });
  }
}

async function loadValidator(libraryRoot) {
  const validatorPath = path.join(
    path.dirname(libraryRoot),
    "viewer/data-validator.mjs",
  );
  return import(pathToFileURL(validatorPath).href);
}

function requireFamily(validator, data, family, filePath) {
  const result = validator.validateData(data);
  if (!result.ok || result.family !== family) {
    throw new Error(`${filePath} is not a valid ${family} projection: ${JSON.stringify(result)}`);
  }
}

function ensureSymlink(linkPath, target) {
  fs.mkdirSync(path.dirname(linkPath), { recursive: true });
  fs.rmSync(linkPath, { force: true });
  fs.symlinkSync(target, linkPath);
}

export async function pairActiveViews(libraryRoot) {
  const validator = await loadValidator(libraryRoot);
  const viewsRoot = path.join(libraryRoot, "views");
  const currentPath = path.join(viewsRoot, "data.json");
  const solutionRoot = path.join(viewsRoot, "solution");
  const solutionPath = path.join(solutionRoot, "data.json");
  const paired = fs.existsSync(solutionPath);
  const current = readData(currentPath);

  if (paired) {
    current.navigation = { solution: "./solution/index.html" };
  } else {
    delete current.navigation;
  }
  requireFamily(
    validator,
    current,
    validator.DATA_FAMILIES.CURRENT_STATE,
    currentPath,
  );

  let solution;
  if (paired) {
    solution = readData(solutionPath);
    solution.navigation = { currentState: "../index.html" };
    requireFamily(
      validator,
      solution,
      validator.DATA_FAMILIES.SOLUTION_TRAIL,
      solutionPath,
    );
  }

  writeData(currentPath, current);
  ensureSymlink(path.join(viewsRoot, "index.html"), CURRENT_LINK);
  if (paired) {
    writeData(solutionPath, solution);
    ensureSymlink(path.join(solutionRoot, "index.html"), SOLUTION_LINK);
  } else if (fs.existsSync(solutionRoot)) {
    fs.rmSync(path.join(solutionRoot, "index.html"), { force: true });
    if (fs.readdirSync(solutionRoot).length === 0) {
      fs.rmdirSync(solutionRoot);
    }
  }

  return { paired };
}

export async function archiveCaseViews(libraryRoot, caseId) {
  if (typeof caseId !== "string" || !/^[A-Za-z0-9._-]+$/.test(caseId)) {
    throw new Error("caseId must be a non-empty path-safe stable ID");
  }

  const { paired } = await pairActiveViews(libraryRoot);
  const viewsRoot = path.join(libraryRoot, "views");
  const archiveRoot = path.join(viewsRoot, "archive", caseId);
  fs.mkdirSync(path.dirname(archiveRoot), { recursive: true });
  fs.mkdirSync(archiveRoot);
  fs.copyFileSync(path.join(viewsRoot, "data.json"), path.join(archiveRoot, "data.json"));
  ensureSymlink(path.join(archiveRoot, "index.html"), ARCHIVE_CURRENT_LINK);

  if (paired) {
    const archiveSolutionRoot = path.join(archiveRoot, "solution");
    fs.mkdirSync(archiveSolutionRoot);
    fs.copyFileSync(
      path.join(viewsRoot, "solution/data.json"),
      path.join(archiveSolutionRoot, "data.json"),
    );
    ensureSymlink(path.join(archiveSolutionRoot, "index.html"), ARCHIVE_SOLUTION_LINK);
  }

  return { paired };
}

async function runCli(args) {
  const [command, libraryRoot, caseId] = args;
  if (command === "pair" && libraryRoot && !caseId) {
    return pairActiveViews(path.resolve(libraryRoot));
  }
  if (command === "archive" && libraryRoot && caseId) {
    return archiveCaseViews(path.resolve(libraryRoot), caseId);
  }
  throw new Error(
    "Usage: node case-views.mjs pair <library-root> | archive <library-root> <case-id>",
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.stdout.write(`${JSON.stringify(await runCli(process.argv.slice(2)))}\n`);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
