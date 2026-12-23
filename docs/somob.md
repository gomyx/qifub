# somob

somob checks INI and `.cfg` files for values that carry inline comments some parsers keep as part of the value.

## Why
`timeout = 30 ; seconds` is read as `30` by one parser and `30 ; seconds` by another. Python's configparser keeps the comment unless inline prefixes are enabled. The result is a type error far away from the file that caused it.

## Install
```sh
python -m pip install --user somob
```

## Usage
```sh
somob setup.cfg
somob --dialect configparser app.ini
```
```python
import somob

report = somob.inline_comment_values("app.ini")
if report.findings:
    raise SystemExit(report.summary())
```
somob returns 1 whenever it detects problems, so shell pipelines can stop on its findings. Each finding carries a file path and line number, so editors can jump straight to the mistake.

## Example
Given a file with the mistake, `somob setup.cfg` reports:
```
app.ini:18  value of "timeout" ends with "; seconds"; configparser keeps it in the value
```

## Options
| Flag | What it does |
|---|---|
| `--dialect NAME` | choose which parser's rules to apply |
| `--prefixes CHARS` | comment prefixes to look for (default "#;") |
| `--fix` | move the comment to its own line above the key |

## In CI
somob is quick enough to run on every push, and it only reads files, so it never changes what it audits. somob needs no network access and no running services, which makes it safe for locked-down build agents.
```yaml
- repo: local
  hooks:
    - id: somob
      name: somob
      entry: somob setup.cfg
      language: system
      pass_filenames: false
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.somob]`, so local runs and CI use the same settings.
```toml
[tool.somob]
dialect = "configparser"
fix = true
```

## Limits
Quoted values are left alone. It does not know which program reads the file, so pick the dialect yourself.
