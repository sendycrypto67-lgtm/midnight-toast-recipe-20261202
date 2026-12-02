// Gate checks for the midnight toast entry (run from the repo root):
//   node test/verify.mjs
// Runs main.ts into a temp output dir and checks the result against the
// bounty gate: UTF-8 text of 1 to 600 characters, not only white space,
// plus the brief's own rules: one slice of bread, at most four ingredients.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const NODE = process.env.MAKEFUN_NODE ?? "node";
const outDir = mkdtempSync(join(tmpdir(), "toast-verify-"));
try {
  execFileSync(NODE, ["main.ts"], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    stdio: "pipe",
  });
  const buf = readFileSync(join(outDir, "entry.txt"));
  const text = buf.toString("utf8");
  // Round-trip check: the bytes must be valid UTF-8 (no replacement chars
  // introduced by decoding).
  if (Buffer.from(text, "utf8").equals(buf) === false) {
    throw new Error("entry.txt is not valid UTF-8");
  }
  const checks = [
    ["length 1-600 chars", text.length >= 1 && text.length <= 600, `${text.length} chars, ${buf.length} bytes (bytes break ties)`],
    ["not only whitespace", text.trim().length > 0, ""],
    ["names one slice of bread", /one thick slice/i.test(text), ""],
    ["at most four ingredients listed", (() => {
      const m = text.match(/One thick slice of sourdough, (.+?)\./s);
      if (!m) return false;
      const items = m[1].split(/,| and /).map((s) => s.trim()).filter(Boolean);
      return items.length <= 4;
    })(), ""],
    ["mentions quantities", /1 tbsp/.test(text), ""],
    ["mentions time to make", /Three minutes/.test(text), ""],
  ];
  let failed = 0;
  for (const [name, ok, detail] of checks) {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` (${detail})` : ""}`);
    if (!ok) failed++;
  }
  // Determinism: a second run must write byte-identical output.
  const outDir2 = mkdtempSync(join(tmpdir(), "toast-verify-"));
  execFileSync(NODE, ["main.ts"], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir2 },
    stdio: "pipe",
  });
  const same = readFileSync(join(outDir, "entry.txt")).equals(
    readFileSync(join(outDir2, "entry.txt")),
  );
  console.log(`${same ? "PASS" : "FAIL"}  deterministic (byte-identical rerun)`);
  if (!same) failed++;
  rmSync(outDir2, { recursive: true, force: true });
  if (failed > 0) {
    console.error(`${failed} check(s) failed`);
    process.exit(1);
  }
  console.log("all checks passed");
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
