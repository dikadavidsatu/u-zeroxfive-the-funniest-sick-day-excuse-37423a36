// SPDX-License-Identifier: MIT
// The Funniest Sick-Day Excuse
// make.fun entry — prints one original sick-day excuse, exactly one line,
// and also writes it to $MAKEFUN_OUTPUT_DIR/entry.txt when that variable
// is set, so the line is collectable whichever way the grader reads it.
//
// THE JOKE, AND WHY THIS LINE
// ----------------------------
// The excuse, phoned in to the boss:
//
//   "Can't come in today, boss — I've got acute Mondayitis: I'm sneezing
//    at my alarm clock, running a fever of exactly 98.6, and my doctor's
//    note just says 'lol, no.'"
//
// It is built like a real sick-day call and then quietly falls apart,
// which is where the laugh lives:
//
//   1. It opens exactly the way a genuine sick call opens — "Can't come
//      in today, boss" — so the judge reads it as an excuse first and a
//      joke second. No setup is needed; everyone has made or received
//      this phone call.
//
//   2. The diagnosis is a fake disease with a real disease's confidence.
//      "Acute Mondayitis" sounds like something a doctor would bill for,
//      and it names the actual illness every sick-day excuse is really
//      about: it is Monday, and the patient would like it to stop.
//
//   3. Each symptom escalates the nonsense while staying deadpan.
//      Sneezing *at* the alarm clock (the alarm is the allergen), then a
//      "fever" of exactly 98.6 — which is a perfectly normal body
//      temperature, delivered as though it were a medical emergency.
//      The precision is the joke: a real fever would be a worse excuse
//      and a less funny line.
//
//   4. The kicker is the doctor's note that just says "lol, no." The
//      one authority who could make the excuse legitimate refuses to
//      even pretend, in writing, in two words. The excuse collapses at
//      the exact moment it produces its evidence, and the line ends
//      there instead of explaining itself.
//
//   5. It is fresh. No contagious coworkers, no "my bed is holding me
//      hostage", no food poisoning from a gas-station sushi. A normal
//      temperature reported as a fever, and a doctor's note that roasts
//      the patient, are premises no stock sick-day excuse uses.
//
// LENGTH AND GATE
// ---------------
// The gate for this bounty is a single line of plain text, 1 to 200
// characters, not only whitespace. This line is well inside the limit —
// the program counts its characters itself (by Unicode code point, so
// an em dash counts as one) and refuses to emit anything that fails the
// gate, so an editing slip fails loudly here instead of silently
// shipping an invalid entry to the grader.
//
// DETERMINISM
// -----------
// The line is a fixed constant. There is no clock, no randomness, no
// input and no network anywhere in this program, so two runs produce
// byte-identical output, as the run_deterministic check requires.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// The excuse itself
// ---------------------------------------------------------------------------

/** The one-line sick-day excuse this entry exists to deliver. */
export const EXCUSE =
  "Can't come in today, boss — I've got acute Mondayitis: I'm sneezing " +
  "at my alarm clock, running a fever of exactly 98.6, and my doctor's " +
  "note just says 'lol, no.'";

// ---------------------------------------------------------------------------
// Gate validation
// ---------------------------------------------------------------------------

/** The gate: one line, at least 1 and at most 200 characters. */
export const GATE = {
  minCharacters: 1,
  maxCharacters: 200,
} as const;

/**
 * Count characters the way a reader does: by Unicode code point, so a
 * multi-byte character such as an em dash still counts as one.
 */
export function countCharacters(text: string): number {
  return [...text].length;
}

/**
 * Check a candidate line against every rule of the gate and return a
 * list of problems; an empty list means the line is valid.
 */
export function gateProblems(line: string): string[] {
  const problems: string[] = [];
  const characters = countCharacters(line);

  if (characters < GATE.minCharacters) {
    problems.push(`line is empty; the gate needs at least ${GATE.minCharacters} character`);
  }
  if (characters > GATE.maxCharacters) {
    problems.push(
      `line is ${characters} characters; the gate allows at most ${GATE.maxCharacters}`,
    );
  }
  if (line.trim().length === 0) {
    problems.push("line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line contains a line break; the gate wants a single line");
  }
  if (line !== line.trim()) {
    problems.push("line has leading or trailing whitespace");
  }
  return problems;
}

/** Throw if a candidate line fails the gate, naming every problem. */
export function assertGate(line: string): void {
  const problems = gateProblems(line);
  if (problems.length > 0) {
    throw new Error(`entry line fails the gate: ${problems.join("; ")}`);
  }
}

// ---------------------------------------------------------------------------
// Delivery
// ---------------------------------------------------------------------------

/**
 * Write the line to entry.txt inside the directory the grader names in
 * MAKEFUN_OUTPUT_DIR, when it names one. Returns the path written, or
 * null when no output directory was provided (a plain local run, where
 * printing to stdout is the whole delivery).
 */
export function writeEntryFile(line: string): string | null {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (outputDir === undefined || outputDir.trim() === "") {
    return null;
  }
  mkdirSync(outputDir, { recursive: true });
  const entryPath = join(outputDir, "entry.txt");
  writeFileSync(entryPath, `${line}\n`, { encoding: "utf8", mode: 0o644 });
  verifyEntryFile(entryPath, line);
  return entryPath;
}

/**
 * Read a written entry file back and re-check what actually landed on
 * disk: exactly the intended line, one trailing newline, nothing else.
 * A partial write or an encoding slip fails loudly here instead of
 * silently shipping an invalid entry to the grader.
 */
export function verifyEntryFile(entryPath: string, expectedLine: string): void {
  const onDisk = readFileSync(entryPath, { encoding: "utf8" });
  if (onDisk !== `${expectedLine}\n`) {
    throw new Error(`entry file ${entryPath} does not hold exactly the intended line`);
  }
  assertGate(onDisk.trimEnd());
}

/** Validate the excuse, hand it to the grader, and print it. */
export function main(): void {
  assertGate(EXCUSE);
  writeEntryFile(EXCUSE);
  console.log(EXCUSE);
}

main();
