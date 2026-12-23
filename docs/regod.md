# regod

regod detects SQL files where `NOT IN` is used with a subquery that can return NULL.

## Why
`x NOT IN (SELECT y ...)` returns no rows at all when any y is NULL. The query looks correct and silently returns nothing. Rewriting it with NOT EXISTS avoids the trap.

## Install
```sh
pip install regod
```

## Usage
```sh
regod queries/
regod --schema schema.sql reports/
```
```python
from pathlib import Path
from regod import not_in_nulls

problems = list(not_in_nulls(Path("queries")))
print(len(problems), "problems")
```
Exit status 1 signals problems and 2 signals unreadable input, which keeps regod easy to wire into scripts. Each finding carries a file path and line number, so editors can jump straight to the mistake.

## Example
A run of `regod queries/` that catches the mistake shows:
```
reports/churn.sql:18  NOT IN subquery selects nullable column cancellations.user_id
```

## Options
| Flag | What it does |
|---|---|
| `--schema FILE` | read nullability from a schema file |
| `--all` | flag every NOT IN subquery even without a schema |
| `--json` | output findings as JSON |

## In CI
regod works well as one step among other linters, because it checks a single thing and says exactly where. regod is quick enough to run on every push, and it only reads files, so it never changes what it audits.
```yaml
regod:
  stage: test
  script:
    - regod queries/
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.regod]`, so local runs and CI use the same settings.
```toml
[tool.regod]
schema = "schema.sql"
all = true
json = true
```

## Limits
Without a schema it cannot know which columns allow NULL. Literal lists are not flagged.
