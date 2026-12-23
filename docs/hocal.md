# hocal

hocal checks systemd unit files for Restart=always without a StartLimitIntervalSec setting.

## Why
A crashing service under Restart=always with default limits can hit the start rate limit and then stay down silently; explicit limits make the behaviour intended rather than accidental.

## Install
```sh
pip install ./hocal
```

## Usage
```sh
hocal /etc/systemd/system
hocal --user ~/.config/systemd/user
```
```python
from hocal import scan_units
for u in scan_units('/etc/systemd/system'):
    print(u.name, u.issue)
```
The command exits with 0 when nothing is found, 1 when there are findings and 2 when input cannot be read.

## Example
A typical finding looks like this:
```
worker.service  Restart=always without StartLimitIntervalSec
```

## Options
| Flag | Function |
|---|---|
| `--user` | scan user units |
| `--require-burst` | also require StartLimitBurst |
| `--json` | machine-readable output |

Drop-in directories are merged before checking, matching what systemd itself loads.

## Limits
Template units such as name@.service are checked once, not per instance.
