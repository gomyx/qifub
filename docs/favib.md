# favib

favib is a validator that detects Open Graph and Twitter card tags missing or pointing at broken images.

## Why
Links shared in chat apps show a blank card when `og:image` is missing or 404s. Relative image URLs fail too. The check validates each tag and fetches the image.

## Install
```sh
pnpm add -D favib
```

## Usage
```sh
favib dist/
favib --base https://example.test --fetch dist/
```
```typescript
import { socialTags } from "favib";

for (const f of await socialTags("dist")) {
  console.warn(f.rule, f.location, f.message);
}
```
favib returns 1 whenever it detects problems, so shell pipelines can stop on its findings. Paths in the report are relative to the working directory, which keeps CI logs short.

## Example
Running `favib dist/` on a tree with this mistake prints a line like:
```
dist/blog/launch.html  og:image "/img/cover.png" is relative; must be an absolute URL
```

## Options
| Flag | What it does |
|---|---|
| `--base URL` | origin for checking paths |
| `--fetch` | request each image and check the status |
| `--json` | output findings as JSON |

## In CI
favib is quick enough to run on every push, and it only reads files, so it never changes what it audits. Most teams run favib as a pre-commit hook and again in CI, since catching the mistake before review saves a round trip.
```yaml
favib:
  stage: test
  script:
    - favib dist/
```

## Configuration
Defaults can live in a `.favibrc.json` file at the project root, so local runs and CI use the same settings.
```json
{
  "base": "https://example.test",
  "fetch": true,
  "json": true
}
```

## Limits
Image size rules differ per platform; it uses common minimums.
