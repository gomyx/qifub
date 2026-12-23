# sevan

sevan detects environment variables read by code but missing from .env.example.

## Why
New settings get added to code and to someone's local .env, but not to the example file, so the next person to set up the project hits a crash at startup.

## Install
```sh
pip install ./sevan
```

## Usage
```sh
sevan src/ .env.example
sevan --lang py,js src/
```
```python
from sevan import missing_vars
print(missing_vars('src/', '.env.example'))
```
The command exits with 0 when nothing is found, 1 when there are findings and 2 when input cannot be read.

## Example
A typical finding looks like this:
```
src/mail.py:22  SMTP_RELAY_HOST read but missing from .env.example
```

## Options
| Flag | Function |
|---|---|
| `--lang LIST` | languages to scan for env reads |
| `--ignore NAMES` | variables that need no example |
| `--write` | append missing names to the example file |

Detection covers os.environ, os.getenv, process.env and import.meta.env reads with literal names.

## Limits
Names built at runtime, such as prefix plus variable, cannot be resolved and are listed as dynamic reads.
