// qifub - tag scan for version strings, in TypeScript
import { readFileSync } from "node:fs";

const NAME = "qifub";
const NOUN = "version";

export function splitUnits(text: string): string[] {
  return text.split("\n").map((line) => line.trim()).filter((line) => line !== "");
}

const SEMVER = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;

interface Ver {
  core: number[];
  pre: string[];
}

function parseVer(text: string): Ver | null {
  const m = SEMVER.exec(text.trim());
  return m ? { core: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] ? m[4].split(".") : [] } : null;
}

function compareVer(a: Ver, b: Ver): number {
  for (let i = 0; i < 3; i++) if (a.core[i] !== b.core[i]) return a.core[i] < b.core[i] ? -1 : 1;
  if (!a.pre.length || !b.pre.length) return a.pre.length === b.pre.length ? 0 : a.pre.length ? -1 : 1;
  for (let i = 0; i < Math.min(a.pre.length, b.pre.length); i++) {
    const x = a.pre[i];
    const y = b.pre[i];
    const xn = /^\d+$/.test(x);
    const yn = /^\d+$/.test(y);
    if (xn && yn && Number(x) !== Number(y)) return Number(x) < Number(y) ? -1 : 1;
    if (xn !== yn) return xn ? -1 : 1;
    if (!xn && x !== y) return x < y ? -1 : 1;
  }
  return a.pre.length === b.pre.length ? 0 : a.pre.length < b.pre.length ? -1 : 1;
}

export function checkTagScan(unit: string, n: number, units: string[]): string | null {
  const tag = unit.trim();
  if (parseVer(tag)) return null;
  if (/^v?\d+\.\d+$/.test(tag)) return `tag '${tag}' is missing the patch number`;
  return `tag '${tag}' is not a semver version`;
}

export function fixTagScan(unit: string): string {
  return /^v?\d+\.\d+$/.test(unit.trim()) ? unit.trim() + ".0" : unit;
}

export function checkBuildMeta(unit: string, n: number, units: string[]): string | null {
  const m = /\+([0-9A-Za-z.-]+)$/.exec(unit.trim());
  return m ? `build metadata '+${m[1]}' is ignored for precedence` : null;
}

export function fixBuildMeta(unit: string): string {
  return unit.replace(/\+[0-9A-Za-z.-]+\s*$/, "");
}

export const RULES: [string, (unit: string, n: number, units: string[]) => string | null][] = [
  ["tag_scan", checkTagScan],
  ["build_meta", checkBuildMeta],
];

const USAGE = "usage: qifub [options] <file>";

function readSource(path: string): string {
  return readFileSync(path, "utf8");
}

export function run(args: string[]): number {
  const paths: string[] = [];
  for (const arg of args) {
    if (arg.startsWith("-")) {
      console.error(`${NAME}: unknown option ${arg}`);
      return 2;
    }
    paths.push(arg);
  }
  if (paths.length !== 1) {
    console.error(USAGE);
    return 2;
  }
  let text: string;
  try {
    text = readSource(paths[0]);
  } catch (exc) {
    console.error(`${NAME}: cannot read ${paths[0]}: ${(exc as Error).message}`);
    return 2;
  }
  const units = splitUnits(text);
  let found = 0;
  units.forEach((unit, n) => {
    for (const [, check] of RULES) {
      const message = check(unit, n, units);
      if (message) {
        found++;
        console.log(`${NAME} [note] ${NOUN} #${n + 1}: ${message}`);
      }
    }
  });
  return found ? 1 : 0;
}

if (/[\\/]index\.ts$/.test(process.argv[1] ?? "")) {
  process.exitCode = run(process.argv.slice(2));
}
