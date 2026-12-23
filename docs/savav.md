# savav

savav audits GitHub Actions workflows for `concurrency` groups missing on deploy jobs.

## Why
Two merges close together can start two deployments that race each other. The older commit sometimes wins and overwrites the newer release. A concurrency group with a fixed name stops that.

## Install
```sh
pip install savav
```

## Usage
```sh
savav .github/workflows
savav --jobs deploy,release .github/workflows/
```
```python
from savav import missing_concurrency

for f in missing_concurrency(".github/workflows"):
    print(f"{f.path}:{f.line} {f.message}")
```
Problems make savav exit with 1, and the summary line at the end counts them by rule. Reports can also be emitted as JSON for dashboards or pull request comments.

## Example
Running `savav .github/workflows` on a tree with this mistake prints a line like:
```
deploy.yml:9  job "deploy-prod" uses environment production but has no concurrency group
```

## Options
| Flag | What it does |
|---|---|
| `--jobs NAMES` | job names or environments that need a group |
| `--cancel` | require cancel-in-progress settings to be explicit |
| `--json` | output findings as JSON |

## In CI
Running savav in a pull request job keeps these problems out of the main branch without anyone having to remember the rule. Most teams run savav as a pre-commit hook and again in CI, since catching the mistake before review saves a round trip.
```yaml
savav:
  stage: test
  script:
    - savav .github/workflows
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.savav]`, so local runs and CI use the same settings.
```toml
[tool.savav]
jobs = "deploy,release"
cancel = true
json = true
```

## Limits
It identifies deploy jobs by name and environment only. External locking in the deploy script is invisible.
