# gigup

gigup checks Dockerfiles for `EXPOSE` ports that the container's start command never listens on.

## Why
EXPOSE is documentation, but tools and orchestrators read it to set up health checks and routing. A stale EXPOSE 3000 after moving to 8080 sends traffic to a closed port. Comparing it with the start command catches the mismatch.

## Install
```sh
pip install gigup
```

## Usage
```sh
gigup Dockerfile
gigup --port-env PORT Dockerfile
```
```python
from gigup import stale_expose

for f in stale_expose("Dockerfile"):
    print(f"{f.path}:{f.line} {f.message}")
```
When gigup detects nothing it prints nothing and exits 0; syntax errors in the input exit with 2. Paths in the report are relative to the working directory, which keeps CI logs short.

## Example
A run of `gigup Dockerfile` that catches the mistake shows:
```
Dockerfile:28  EXPOSE 3000, but CMD starts uvicorn with --port 8080
```

## Options
| Flag | What it does |
|---|---|
| `--port-env NAME` | treat this env variable as the listening port |
| `--json` | output findings as JSON |
| `--strict` | require an EXPOSE for every detected listening port |

## In CI
Because it only parses the files, gigup gives the same answer on a laptop and on a build server. Running gigup in a pull request job keeps these problems out of the main branch without anyone having to remember the rule.
```yaml
gigup:
  stage: test
  script:
    - gigup Dockerfile
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.gigup]`, so local runs and CI use the same settings.
```toml
[tool.gigup]
port_env = "PORT"
json = true
strict = true
```

## Limits
Ports set inside config files are not read. Detection covers common servers like uvicorn, gunicorn and node.
