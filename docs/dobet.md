# dobet

dobet is a validator that detects reStructuredText files with directives or roles that Sphinx does not know.

## Why
A misspelled directive like `.. note::` written as `.. notes::` renders as a comment or raises a warning buried in build output. The content then silently disappears. The check lists each unknown name.

## Install
```sh
pip install dobet
```

## Usage
```sh
dobet docs/
dobet --extensions sphinx.ext.autodoc,sphinx_design docs/source
```
```python
from pathlib import Path
from dobet import unknown_directives

problems = list(unknown_directives(Path("docs")))
print(len(problems), "problems")
```
Exit status 1 signals problems and 2 signals unreadable input, which keeps dobet easy to wire into scripts. Reports can also be emitted as JSON for dashboards or pull request comments.

## Example
Running `dobet docs/` on a tree with this mistake prints a line like:
```
docs/source/install.rst:22  unknown directive "codeblock" (did you mean code-block?)
```

## Options
| Flag | What it does |
|---|---|
| `--extensions LIST` | Sphinx extensions to load directive names from |
| `--json` | output findings as JSON |
| `--conf FILE` | read extensions from conf.py |

## In CI
dobet works well as one step among other linters, because it checks a single thing and says exactly where. Because it only parses the files, dobet gives the same answer on a laptop and on a build server.
```yaml
- name: dobet
  run: dobet docs/
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.dobet]`, so local runs and CI use the same settings.
```toml
[tool.dobet]
extensions = "sphinx.ext.autodoc,sphinx_design"
json = true
```

## Limits
Directives defined in local extensions are only known if listed.
