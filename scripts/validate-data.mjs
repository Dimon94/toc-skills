#!/usr/bin/env node

import fs from "node:fs";

import { ERROR_CODES, validateData } from "../viewer/data-validator.mjs";

function fail(code, path, message) {
  process.stderr.write(`${JSON.stringify({ ok: false, errors: [{ code, path, message }] })}\n`);
  process.exitCode = 1;
}

const [filePath, ...extra] = process.argv.slice(2);

if (!filePath || extra.length > 0) {
  fail(ERROR_CODES.USAGE, "$", "Usage: node scripts/validate-data.mjs <data.json>");
} else {
  let source;
  try {
    source = fs.readFileSync(filePath, "utf8");
  } catch (readError) {
    fail(ERROR_CODES.IO, "$", readError.message);
  }

  if (source !== undefined) {
    let data;
    try {
      data = JSON.parse(source);
    } catch (parseError) {
      fail(ERROR_CODES.INVALID_JSON, "$", parseError.message);
    }

    if (data !== undefined) {
      const result = validateData(data);
      const target = result.ok ? process.stdout : process.stderr;
      target.write(`${JSON.stringify(result)}\n`);
      if (!result.ok) process.exitCode = 1;
    }
  }
}
