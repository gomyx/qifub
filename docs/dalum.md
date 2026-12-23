# dalum

dalum is a linter that detects systemd units with `After=` dependencies but no `Wants=` or `Requires=`.

## Why
`After=postgresql.service` orders start-up only if Postgres is also being started. Without Wants, the app may start alone and fail. The check flags ordering without a pull-in.

## Install
```sh
go install codeberg.org/dalum/dalum@latest
```

## Usage
```sh
dalum /etc/systemd/system
dalum units/
```
```go
findings, err := dalum.OrderingOnly("/etc/systemd/system")
if err != nil {
	log.Fatal(err)
}
for _, f := range findings {
	fmt.Println(f.Pos, f.Message)
}
```
Exit status 1 signals problems and 2 signals unreadable input, which keeps dalum easy to wire into scripts. Every rule has a short ID, so a single check can be silenced without turning the whole tool off.

## Example
Here is one finding from `dalum /etc/systemd/system` on a project that has the mistake:
```
api.service: After=redis.service without Wants= or Requires=; redis may not start
```

## Options
| Flag | What it does |
|---|---|
| `--json` | output findings as JSON |
| `--targets-ok` | skip targets like network-online.target |
| `--user` | check user units |

## In CI
dalum needs no network access and no running services, which makes it safe for locked-down build agents. Most teams run dalum as a pre-commit hook and again in CI, since catching the mistake before review saves a round trip.
```yaml
dalum:
  stage: test
  script:
    - dalum /etc/systemd/system
```

## Configuration
Defaults can live in a `.dalum.toml` file at the repository root, which dalum reads before parsing flags.
```toml
json = true
targets_ok = true
user = true
```

## Limits
Dependencies added by drop-ins are merged before the check.
