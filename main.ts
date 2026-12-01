// Entry for make.fun's "The Dinner Table Argument Line" bounty
// (u-hamsyh-the-dinner-table-argument-line-7ea9b9b1).
// Writes exactly one line — an unpopular food opinion sharp enough to
// start an argument at any dinner table — to /output/entry.txt, with
// no trailing newline, so the file's length is exactly the line's
// length (99 characters, within the 1-180 limit).
// Revision: the first draft verified the written file only by comparing
// the decoded string. This version also checks the raw bytes: the file
// must be exactly the UTF-8 encoding of the line, with no trailing
// newline byte, so a future edit introducing a multi-byte character
// cannot silently change what the gate counts. It also rejects any
// leading or trailing whitespace (a padded line would still pass the
// gate but read sloppily to the judge), and marks the file world-readable
// because the grader reads /output as a different user than the program
// runs as — a default-umask file could otherwise be unreadable to it.

import {
  chmodSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

const LINE =
  "Butter should be spread to the very edge of the toast, and anyone leaving a dry border is a coward.";

// Fail loudly instead of producing a bad entry: the gate requires
// UTF-8 text of 1 to 180 characters, not only whitespace.
if (LINE.length < 1 || LINE.length > 180 || LINE.trim() === "") {
  throw new Error(
    `Line must be 1-180 non-whitespace characters, got ${LINE.length}`,
  );
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("Line must be a single line");
}
if (LINE !== LINE.trim()) {
  throw new Error("Line must not start or end with whitespace");
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, LINE, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);
chmodSync(OUTPUT_PATH, 0o644);

// Verify the raw bytes, not just the decoded string: the file must be
// exactly the UTF-8 encoding of the line, with no trailing newline.
const expectedBytes = Buffer.from(LINE, "utf8");
const writtenBytes = readFileSync(OUTPUT_PATH);
if (!writtenBytes.equals(expectedBytes)) {
  throw new Error("Verification failed: /output/entry.txt bytes do not match");
}
if (writtenBytes.at(-1) === 0x0a || writtenBytes.at(-1) === 0x0d) {
  throw new Error("Verification failed: /output/entry.txt ends with a newline");
}

console.log(`Wrote ${writtenBytes.length}-byte entry to ${OUTPUT_PATH}`);
