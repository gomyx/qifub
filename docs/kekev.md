# kekev

kekev checks RPM spec files for `%files` sections that list paths the `%install` step never creates.

## Why
A missing file in `%files` stops the build at the end, after a long compile. Renamed binaries and moved config files cause most of these errors. Reading both sections up front catches the mismatch.

## Install
```sh
python -m pip install --user kekev
```

## Usage
```sh
kekev package.spec
kekev --buildroot /tmp/br package.spec
```
```python
from kekev import missing_files

for f in missing_files("package.spec"):
    print(f"{f.path}:{f.line} {f.message}")
```
A non-zero exit from kekev means it detected at least one problem, so a CI step fails without extra glue. Output uses the familiar path:line format that most editors and CI annotators understand.

## Example
A run of `kekev package.spec` that catches the mistake shows:
```
package.spec:88  %files lists %{_bindir}/mytool-ctl; %install creates mytool_ctl
```

## Options
| Flag | What it does |
|---|---|
| `--buildroot DIR` | compare with a real build root |
| `--json` | output findings as JSON |
| `--macros FILE` | extra macro definitions |

## In CI
Because it only parses the files, kekev gives the same answer on a laptop and on a build server. Running kekev in a pull request job keeps these problems out of the main branch without anyone having to remember the rule.
```yaml
kekev:
  stage: test
  script:
    - kekev package.spec
```

## Configuration
Defaults can live in `pyproject.toml` under `[tool.kekev]`, so local runs and CI use the same settings.
```toml
[tool.kekev]
buildroot = "/tmp/br"
json = true
```

## Limits
Without a build root it can only follow simple install commands.
