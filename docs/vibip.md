# vibip

vibip audits Python projects for `requests` calls made without a `timeout` argument.

## Why
Without a timeout, a stuck server can hang a worker forever. Thread pools then fill up and the whole service stops. Adding a timeout to every call is the fix.

## Install
```sh
python -m pip install --user vibip
```

## Usage
```sh
vibip src/
vibip --libs requests,httpx .
```
```python
from vibip import missing_timeouts

for f in missing_timeouts("src"):
    print(f"{f.path}:{f.line} {f.message}")
```
Exit status 1 signals problems and 2 signals unreadable input, which keeps vibip easy to wire into scripts. Reports can also be emitted as JSON for dashboards or pull request comments.

## Example
Given a file with the mistake, `vibip src/` reports:
```
src/clients/geo.py:33  requests.get(url) has no timeout; it may block forever
```

## Options
| Flag | What it does |
|---|---|
| `--libs LIST` | HTTP libraries to check |
| `--session-ok` | accept calls on sessions with a default timeout adapter |
| `--json` | output findings as JSON |

## In CI
Most teams run vibip as a pre-commit hook and again in CI, since catching the mistake before review saves a round trip. vibip works well as one step among other linters, because it checks a single thing and says exactly where.
```yaml
- name: vibip
  run: vibip src/
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.vibip]`, so local runs and CI use the same settings.
```toml
[tool.vibip]
libs = "requests,httpx"
session_ok = true
json = true
```

## Limits
Timeouts set through wrappers are not seen. Use --session-ok for adapter-based setups.
