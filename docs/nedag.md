# nedag

nedag checks `.ssh/config` files for settings that weaken security, such as `StrictHostKeyChecking no`.

## Why
Turning off host key checking accepts any server, including a man in the middle. It is often added to make CI scripts quiet. The check lists weak settings per host block.

## Install
```sh
go install github.com/nedag-dev/nedag/cmd/nedag@latest
```

## Usage
```sh
nedag ~/.ssh/config
nedag --system /etc/ssh/ssh_config
```
```go
findings, err := nedag.WeakSshConfig("~/.ssh/config")
if err != nil {
	log.Fatal(err)
}
for _, f := range findings {
	fmt.Println(f.Pos, f.Message)
}
```
A non-zero exit from nedag means it detected at least one problem, so a CI step fails without extra glue. Reports can also be emitted as JSON for dashboards or pull request comments.

## Example
Given a file with the mistake, `nedag ~/.ssh/config` reports:
```
config:12  Host * sets StrictHostKeyChecking no
```

## Options
| Flag | What it does |
|---|---|
| `--system` | also read the system config |
| `--json` | output findings as JSON |
| `--forward` | flag ForwardAgent yes on wildcard hosts |

## In CI
Point nedag at a single file while editing, or at the repository root in CI to audit everything at once. Running nedag in a pull request job keeps these problems out of the main branch without anyone having to remember the rule.
```yaml
nedag:
  stage: test
  script:
    - nedag ~/.ssh/config
```

## Configuration
Defaults can live in a `.nedag.toml` file at the repository root, which nedag reads before parsing flags.
```toml
system = true
json = true
forward = true
```

## Limits
Include directives are followed. Match blocks are evaluated simply.
