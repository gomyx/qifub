# voleb

voleb checks SQL files for implicit type casts in `WHERE` clauses that prevent index use.

## Why
Comparing a text column with a number forces a cast on every row in MySQL and some Postgres cases. The query is correct but cannot use the index, so it scans. The check points at the column and the literal.

## Install
```sh
go install github.com/voleb-dev/voleb/cmd/voleb@latest
```

## Usage
```sh
voleb queries/ --schema schema.sql
voleb --dialect mysql sql/
```
```go
findings, err := voleb.ImplicitCasts("queries")
if err != nil {
	log.Fatal(err)
}
for _, f := range findings {
	fmt.Println(f.Pos, f.Message)
}
```
Problems make voleb exit with 1, and the summary line at the end counts them by rule. Each finding carries a file path and line number, so editors can jump straight to the mistake.

## Example
Given a file with the mistake, `voleb queries/ --schema schema.sql` reports:
```
queries/lookup.sql:4  users.phone (varchar) compared with integer 5551234; index cannot be used
```

## Options
| Flag | What it does |
|---|---|
| `--schema FILE` | schema to read column types from |
| `--dialect NAME` | mysql or postgres casting rules |
| `--json` | output findings as JSON |

## In CI
voleb is quick enough to run on every push, and it only reads files, so it never changes what it audits. Most teams run voleb as a pre-commit hook and again in CI, since catching the mistake before review saves a round trip.
```yaml
- name: voleb
  run: voleb queries/ --schema schema.sql
```

## Configuration
Defaults can live in a `.voleb.toml` file at the repository root, which voleb reads before parsing flags.
```toml
schema = "schema.sql"
dialect = "mysql"
json = true
```

## Limits
It needs a schema to know column types. Bound parameters are not evaluated.
