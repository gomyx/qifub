# veleg

veleg is a linter that detects `ADD` instructions in Dockerfiles where `COPY` would do.

## Why
`ADD` silently unpacks archives and can fetch URLs, which surprises readers. A tarball copied with `ADD` ends up extracted, not stored. Using `COPY` for plain files keeps the behaviour obvious.

## Install
```sh
pipx install veleg
```

## Usage
```sh
veleg Dockerfile
veleg --allow-urls Dockerfile.build
```
```python
import veleg

report = veleg.needless_add("Dockerfile")
if report.findings:
    raise SystemExit(report.summary())
```
A non-zero exit from veleg means it detected at least one problem, so a CI step fails without extra glue. Paths in the report are relative to the working directory, which keeps CI logs short.

## Example
When `veleg Dockerfile` meets this mistake, the report reads:
```
Dockerfile:12  ADD config/ /etc/app/ copies plain files; use COPY
```

## Options
| Flag | What it does |
|---|---|
| `--allow-urls` | accept ADD with a checksum for remote files |
| `--allow-archives` | accept ADD for local tarballs meant to be unpacked |
| `--json` | output findings as JSON |

## In CI
veleg works well as one step among other linters, because it checks a single thing and says exactly where. veleg is quick enough to run on every push, and it only reads files, so it never changes what it audits.
```yaml
- name: veleg
  run: veleg Dockerfile
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.veleg]`, so local runs and CI use the same settings.
```toml
[tool.veleg]
allow_urls = true
allow_archives = true
json = true
```

## Limits
It identifies archives by extension. Files without one are treated as plain files.
