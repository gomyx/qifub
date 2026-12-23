# qifub

Small TypeScript command for tag scan across version strings, written so the output can be committed and diffed.

qifub - tag scan for version strings, in TypeScript

## More docs

- [Usage](./USAGE.md)
- [Design](./DESIGN.md)
- [Releases](https://github.com/gomyx/qifub/releases)
- [Wiki](https://github.com/gomyx/qifub/wiki)

## Motivation

It is easy to assume this is solved. It is not: leading zeros in numeric fields are invalid, while build metadata after + is ignored for precedence.

## Running it

```sh
npx qifub sample.semver
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--write", "sample.semver"]);
```

Exit codes: 0 clean, 1 findings, 2 unreadable input.

## What it catches

- Numeric pre-release identifiers compare numerically, others lexically.
- Caret ranges treat 0.x versions differently from 1.x and above.
- Pre-release versions sort before the release with the same core version.

## Getting it

```sh
npm install github:gomyx/qifub
```

Single file, standard library only. Works on Node 20 or newer.

## Flags

| Option | Effect |
|---|---|
| `--write` | save a repaired copy as <input>.fixed |
| `--format ndjson` | one JSON object per finding |
| `--limit N` | inspect at most N versions |
| `--fail-fast` | stop at the first finding |
| `--silent` | suppress output; rely on the exit code |

## Known gaps

Speed is secondary to correct, repeatable results.

## Helping out

Bug reports with a tiny reproducing version get fixed first.

## Notes on version strings

Leading zeros in numeric fields are invalid. Build metadata after + is ignored for precedence. Numeric pre-release identifiers compare numerically, others lexically. Caret ranges treat 0.x versions differently from 1.x and above. Pre-release versions sort before the release with the same core version. A leading v is common in tags but not part of the semver grammar.

## Sample output

```
qifub [repair] version #1: leading zeros in numeric fields are invalid
qifub [note] version #2: build metadata after + is ignored for precedence
qifub [note] version #3: numeric pre-release identifiers compare numerically, others 
qifub [repair] version #4: caret ranges treat 0.x versions differently from 1.x and abo
qifub [repair] version #5: pre-release versions sort before the release with the same c
qifub [repair] version #6: a leading v is common in tags but not part of the semver gra
qifub [pass] version #7: leading zeros in numeric fields are invalid
```

## Tests

Each rule has a fixture under tests/ and an expected report; the runner diffs them exactly. A fixed bug gets a new fixture.

## Choices made

Strict by default, with flags to loosen. Flags only, no config file. Ambiguity is reported, never guessed.

## History

- v0.1.0: initial tagged release.

## Docs files

- https://raw.githubusercontent.com/gomyx/qifub/main/docs/zifef.md
- https://raw.githubusercontent.com/gomyx/qifub/main/docs/vibip.md
- https://raw.githubusercontent.com/fehoz/ceqap/main/docs/diget.md
- https://raw.githubusercontent.com/fehoz/pahow/main/docs/remok.md
- https://raw.githubusercontent.com/fehoz/vajaw/main/docs/bafug.md
