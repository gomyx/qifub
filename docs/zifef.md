# zifef

zifef detects `package.json` `files` lists that leave the built output out of the published tarball.

## Why
A `files` entry of `src` when the build goes to `dist` publishes a package with no code. The release looks fine until someone installs it. Packing in dry-run mode and comparing with `main` and `exports` finds the gap.

## Install
```sh
npm install -g zifef
```

## Usage
```sh
zifef .
zifef --pack packages/*
```
```javascript
import { missingFromTarball } from "zifef";

const report = await missingFromTarball(".");
process.exitCode = report.findings.length ? 1 : 0;
```
Problems make zifef exit with 1, and the summary line at the end counts them by rule. Each finding carries a file path and line number, so editors can jump straight to the mistake.

## Example
When `zifef .` meets this mistake, the report reads:
```
package.json: main "dist/index.js" is not included by files ["src", "README.md"]
```

## Options
| Flag | What it does |
|---|---|
| `--pack` | run npm pack --dry-run for the file list |
| `--json` | output findings as JSON |
| `--types` | also check the types field |

## In CI
A first run of zifef on an old repository can be noisy, so start with the report only and fail builds once the backlog is clear. zifef works well as one step among other linters, because it checks a single thing and says exactly where.
```yaml
- name: zifef
  run: zifef .
```

## Configuration
Defaults can live in a `.zifefrc.json` file at the project root, so local runs and CI use the same settings.
```json
{
  "pack": true,
  "json": true,
  "types": true
}
```

## Limits
Without --pack it uses npm's ignore rules as documented, which can lag behind new npm versions.
