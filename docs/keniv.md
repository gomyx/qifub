# keniv

keniv is a validator that detects TypeScript `tsconfig.json` files with `paths` aliases that the bundler or runtime does not know.

## Why
TypeScript resolves `@app/*` through `paths`, but Node and many bundlers ignore it. The code type-checks and then fails at run time with module not found. The check compares aliases with bundler config.

## Install
```sh
npm install -g keniv
```

## Usage
```sh
keniv tsconfig.json
keniv --bundler vite tsconfig.build.json
```
```javascript
import { unmappedAliases } from "keniv";

const report = await unmappedAliases("tsconfig.json");
process.exitCode = report.findings.length ? 1 : 0;
```
Problems make keniv exit with 1, and the summary line at the end counts them by rule. Reports can also be emitted as JSON for dashboards or pull request comments.

## Example
Given a file with the mistake, `keniv tsconfig.json` reports:
```
tsconfig.json:12  alias "@shared/*" has no match in vite.config.ts resolve.alias
```

## Options
| Flag | What it does |
|---|---|
| `--bundler NAME` | vite, webpack, jest or node |
| `--json` | output findings as JSON |
| `--extends` | follow extends chains |

## In CI
Most teams run keniv as a pre-commit hook and again in CI, since catching the mistake before review saves a round trip. keniv is quick enough to run on every push, and it only reads files, so it never changes what it audits.
```yaml
- name: keniv
  run: keniv tsconfig.json
```

## Configuration
Defaults can live in a `.kenivrc.json` file at the project root, so local runs and CI use the same settings.
```json
{
  "bundler": "vite",
  "json": true,
  "extends": true
}
```

## Limits
Bundler configs are read statically, so computed aliases are missed.
