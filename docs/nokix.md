# nokix

nokix checks CSS for text colour and background pairs with contrast below WCAG thresholds.

## Why
Low contrast makes text hard to read for many people, not just those with low vision. Design tokens drift over time and pairs that once passed stop passing. The check computes the ratio for each rule that sets both colours.

## Install
```sh
pip install nokix
```

## Usage
```sh
nokix styles/
nokix --level AAA dist/app.css
```
```python
from nokix import low_contrast

for f in low_contrast("styles"):
    print(f"{f.path}:{f.line} {f.message}")
```
nokix exits with 0 on a clean run, 1 when it detects problems and 2 when a file cannot be parsed. A SARIF writer is built in, so code scanning views can show the problems inline.

## Example
A run of `nokix styles/` that catches the mistake shows:
```
styles/buttons.css:44  .btn-ghost color #8a8a8a on #ffffff has contrast 3.4:1; AA needs 4.5:1
```

## Options
| Flag | What it does |
|---|---|
| `--level LEVEL` | AA or AAA |
| `--large` | apply large text thresholds where font-size allows |
| `--json` | output findings as JSON |

## In CI
nokix is quick enough to run on every push, and it only reads files, so it never changes what it audits. Most teams run nokix as a pre-commit hook and again in CI, since catching the mistake before review saves a round trip.
```yaml
- repo: local
  hooks:
    - id: nokix
      name: nokix
      entry: nokix styles/
      language: system
      pass_filenames: false
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.nokix]`, so local runs and CI use the same settings.
```toml
[tool.nokix]
level = "AAA"
large = true
json = true
```

## Limits
It only knows pairs set in the same rule or through custom properties it can resolve.
