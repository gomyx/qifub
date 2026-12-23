# zutun

zutun audits CI workflow files for secrets echoed to the log through `set -x`, `echo` or `env` dumps.

## Why
Masking in CI logs only hides exact matches, so encoded or partial values leak. A debugging `env` or `set -x` left in a deploy script prints every variable. The check flags these lines in jobs that receive secrets.

## Install
```sh
pipx install zutun
```

## Usage
```sh
zutun .github/workflows/
zutun --scripts ci/ .gitlab-ci.yml
```
```python
from zutun import log_leaks

for f in log_leaks(".github/workflows"):
    print(f"{f.path}:{f.line} {f.message}")
```
Exit status 1 signals problems and 2 signals unreadable input, which keeps zutun easy to wire into scripts. A SARIF writer is built in, so code scanning views can show the problems inline.

## Example
A run of `zutun .github/workflows/` that catches the mistake shows:
```
deploy.yml:52  "set -x" in a step that receives secrets.DEPLOY_KEY; commands will be printed with values
```

## Options
| Flag | What it does |
|---|---|
| `--scripts DIR` | also scan shell scripts called from CI |
| `--secret-pattern RE` | treat matching variable names as secrets |
| `--json` | output findings as JSON |

## In CI
Most teams run zutun as a pre-commit hook and again in CI, since catching the mistake before review saves a round trip. zutun works well as one step among other linters, because it checks a single thing and says exactly where.
```yaml
- repo: local
  hooks:
    - id: zutun
      name: zutun
      entry: zutun .github/workflows/
      language: system
      pass_filenames: false
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.zutun]`, so local runs and CI use the same settings.
```toml
[tool.zutun]
scripts = "ci/"
json = true
```

## Limits
It does not inspect what a called program prints. Secrets passed only through files are not tracked.
