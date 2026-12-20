// Reindeer Napping — wordless picture entry.
// The artwork is pre-rendered as entry.png beside this file.
// This program only copies those exact bytes to the output
// location. It does no rendering, uses no fonts, makes no
// network requests, and never writes into the repository.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Directory containing this main.ts file, wherever it lives.
const here = dirname(fileURLToPath(import.meta.url));

// Candidate locations for the bundled artwork, in order:
// beside main.ts first, then the current working directory,
// then a couple of common nested layouts just in case.
const candidates = [
  join(here, "entry.png"),
  resolve(process.cwd(), "entry.png"),
  join(here, "assets", "entry.png"),
  resolve(process.cwd(), "assets", "entry.png"),
];

// Pick the first candidate that actually exists on disk.
const source = candidates.find((candidate) => existsSync(candidate));
if (!source) {
  console.error("entry.png not found in any known location");
  process.exit(1);
}

// Output directory: the grader-provided env var when set,
// otherwise the conventional /output fallback directory.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });

// Copy byte-for-byte so every run is fully deterministic,
// then verify the copied size matches the source exactly.
const destination = join(outputDir, "entry.png");
copyFileSync(source, destination);
const sourceBytes = statSync(source).size;
const outputBytes = statSync(destination).size;
if (outputBytes !== sourceBytes) {
  console.error(
    "copy size mismatch: source " + sourceBytes +
    " bytes, output " + outputBytes + " bytes"
  );
  process.exit(1);
}
console.log("wrote " + destination + " (" + outputBytes + " bytes, verified)");
