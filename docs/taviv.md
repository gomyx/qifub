# taviv

taviv checks YAML files for strings that look like octal numbers, such as `0755` or `010`, that parsers read differently.

## Why
YAML 1.1 reads `0755` as the integer 493, while YAML 1.2 reads it as 755 or a string depending on the library. File modes and zip codes get mangled this way without any error. The tool points at each value so you can quote it.

## Install
```sh
go install codeberg.org/taviv/taviv@latest
```

## Usage
```sh
taviv manifests/
taviv --spec 1.1 ansible/
```
```go
findings, err := taviv.OctalLike("manifests")
if err != nil {
	log.Fatal(err)
}
for _, f := range findings {
	fmt.Println(f.Pos, f.Message)
}
```
taviv returns 1 whenever it detects problems, so shell pipelines can stop on its findings. Each finding carries a file path and line number, so editors can jump straight to the mistake.

## Example
Running `taviv manifests/` on a tree with this mistake prints a line like:
```
roles/web/tasks/main.yml:22:13  value 0644 is read as 420 under YAML 1.1; quote it as "0644"
```

## Options
| Flag | What it does |
|---|---|
| `--spec VERSION` | assume YAML 1.1 or 1.2 rules |
| `--keys PATTERN` | only check keys matching a glob, such as `*mode*` |
| `--fix` | wrap flagged values in double quotes |

## In CI
Running taviv in a pull request job keeps these problems out of the main branch without anyone having to remember the rule. taviv is quick enough to run on every push, and it only reads files, so it never changes what it audits.
```yaml
- name: taviv
  run: taviv manifests/
```

## Configuration
Defaults can live in a `.taviv.toml` file at the repository root, which taviv reads before parsing flags.
```toml
spec = "1.1"
fix = true
```

## Limits
Values produced by Jinja or Helm templating are invisible until rendered. Hex and binary forms are out of scope.
