# raziv

raziv audits Go modules for `replace` directives pointing at local paths left in committed `go.mod` files.

## Why
`replace example.com/lib => ../lib` works on the author's machine and breaks every other build. It often slips in after local debugging. The check fails the build if such a directive is committed.

## Install
```sh
go install github.com/raziv-dev/raziv/cmd/raziv@latest
```

## Usage
```sh
raziv go.mod
raziv --allow ./internal/tools ./...
```
```go
findings, err := raziv.LocalReplaces("go.mod")
if err != nil {
	log.Fatal(err)
}
for _, f := range findings {
	fmt.Println(f.Pos, f.Message)
}
```
Problems make raziv exit with 1, and the summary line at the end counts them by rule. Output uses the familiar path:line format that most editors and CI annotators understand.

## Example
A run of `raziv go.mod` that catches the mistake shows:
```
go.mod:14  replace github.com/acme/auth => ../auth points at a local path
```

## Options
| Flag | What it does |
|---|---|
| `--allow PATH` | accept a local path inside the repository |
| `--json` | output findings as JSON |
| `--workspace` | also check go.work files |

## In CI
raziv works well as one step among other linters, because it checks a single thing and says exactly where. Because it only parses the files, raziv gives the same answer on a laptop and on a build server.
```yaml
raziv:
  stage: test
  script:
    - raziv go.mod
```

## Configuration
Defaults can live in a `.raziv.toml` file at the repository root, which raziv reads before parsing flags.
```toml
allow = "./internal/tools"
json = true
workspace = true
```

## Limits
Replacements to other module versions are not flagged.
