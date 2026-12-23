# lacog

lacog checks a Rust workspace for crates that enable a dependency feature another crate disables.

## Why
Cargo unifies features across the workspace, so one crate's feature turns on code paths in a shared dependency for every other crate, which surprises whoever disabled it.

## Install
```sh
pip install ./lacog
```

## Usage
```sh
lacog
lacog --manifest-path Cargo.toml --json
```
```python
from lacog import feature_conflicts
print(feature_conflicts('Cargo.toml'))
```
The command exits with 0 when nothing is found, 1 when there are findings and 2 when input cannot be read.

## Example
A typical finding looks like this:
```
serde feature 'rc' enabled by crate cli, disabled (default-features=false) by crate core
```

## Options
| Flag | Function |
|---|---|
| `--manifest-path PATH` | workspace manifest to read |
| `--resolver N` | resolver version to assume |
| `--json` | report as JSON |

With resolver 2 the report separates build-dependency and normal-dependency features, as Cargo does.

## Limits
Optional dependencies enabled only through dep: syntax are included in the comparison.
