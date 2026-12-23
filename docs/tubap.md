# tubap

tubap checks Grafana dashboard JSON files for panels whose datasource UID does not exist.

## Why
Dashboards copied between instances keep the old datasource UID. Panels then show "datasource not found" until someone fixes each one by hand. The check lists every broken reference.

## Install
```sh
python -m pip install --user tubap
```

## Usage
```sh
tubap dashboards/ --datasources ds.json
tubap --url http://localhost:3000 dashboards/
```
```python
from tubap import missing_datasources

for f in missing_datasources("dashboards"):
    print(f"{f.path}:{f.line} {f.message}")
```
tubap returns 1 whenever it detects problems, so shell pipelines can stop on its findings. Every rule has a short ID, so a single check can be silenced without turning the whole tool off.

## Example
Here is one finding from `tubap dashboards/ --datasources ds.json` on a project that has the mistake:
```
dashboards/api.json: panel "Latency p99" uses datasource uid "P8E80F9AEF21F6940", not found
```

## Options
| Flag | What it does |
|---|---|
| `--datasources FILE` | exported datasource list |
| `--url URL` | read datasources from Grafana |
| `--json` | output findings as JSON |

## In CI
Running tubap in a pull request job keeps these problems out of the main branch without anyone having to remember the rule. tubap is quick enough to run on every push, and it only reads files, so it never changes what it audits.
```yaml
- repo: local
  hooks:
    - id: tubap
      name: tubap
      entry: tubap dashboards/ --datasources ds.json
      language: system
      pass_filenames: false
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.tubap]`, so local runs and CI use the same settings.
```toml
[tool.tubap]
datasources = "ds.json"
url = "http://localhost:3000"
json = true
```

## Limits
Template variables used as datasources are resolved with their defaults.
