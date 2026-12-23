# gomat

gomat measures how far each git branch has drifted from the default branch, in commits and in changed lines.

## Why
Long-lived branches are cheaper to merge early. A single number per branch makes it easy to spot the ones that will become painful.

## Install
```sh
pip install ./gomat
```

## Usage
```sh
gomat
gomat --remote origin --min-commits 50
```
```python
from gomat import drift
for b in drift('.'):
    print(b.name, b.behind, b.lines)
```
The command exits with 0 when nothing is found, 1 when there are findings and 2 when input cannot be read.

## Example
A typical finding looks like this:
```
feature/billing  behind 214 commits, 9,812 changed lines since merge-base 3f2c1a7
```

## Options
| Flag | Function |
|---|---|
| `--remote NAME` | compare remote branches instead of local ones |
| `--min-commits N` | only list branches at least N commits behind |
| `--since DATE` | ignore branches without commits after DATE |

It uses `git merge-base` per branch, so it works on shallow clones only if the base commit is present.
