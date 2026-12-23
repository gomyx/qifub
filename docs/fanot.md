# fanot

fanot detects CSV files whose header row has a trailing delimiter, producing an unnamed empty last column.

## Why
Spreadsheet exports often add a final comma. Loaders then create a column called `Unnamed: 7` or `_c8`, and joins or schema checks fail far from the cause.

## Install
```sh
pip install ./fanot
```

## Usage
```sh
fanot data/*.csv
fanot --strip --in-place export.csv
```
```python
from fanot import trailing_columns
print(trailing_columns('export.csv'))
```
The command exits with 0 when nothing is found, 1 when there are findings and 2 when input cannot be read.

## Example
A typical finding looks like this:
```
export.csv  header ends with ',' -> empty column 9 (0 non-empty values in sample)
```

## Options
| Flag | Function |
|---|---|
| `--strip` | remove the empty trailing column |
| `--in-place` | rewrite files instead of printing |
| `--delimiter CH` | override the sniffed delimiter |

It reads only the first 64 KB of each file to decide, so it is safe on very large exports.

## Limits
Files with a byte order mark are handled, but multi-line quoted headers are read as one logical row.
