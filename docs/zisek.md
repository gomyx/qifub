# zisek

zisek is a validator that detects GraphQL schemas where list fields have no pagination arguments.

## Why
A field like `orders: [Order!]!` returns everything. As data grows, one query loads millions of rows. The check flags list fields without first, limit or connection types.

## Install
```sh
go install github.com/zisek-dev/zisek/cmd/zisek@latest
```

## Usage
```sh
zisek schema.graphql
zisek --max-ok 3 schema/
```
```go
findings, err := zisek.UnpaginatedLists("schema.graphql")
if err != nil {
	log.Fatal(err)
}
for _, f := range findings {
	fmt.Println(f.Pos, f.Message)
}
```
Exit status 1 signals problems and 2 signals unreadable input, which keeps zisek easy to wire into scripts. Output uses the familiar path:line format that most editors and CI annotators understand.

## Example
Here is one finding from `zisek schema.graphql` on a project that has the mistake:
```
schema.graphql:41  Customer.orders returns a list with no pagination arguments
```

## Options
| Flag | What it does |
|---|---|
| `--json` | output findings as JSON |
| `--allow FIELD` | skip a small, fixed list |
| `--args LIST` | argument names that count as pagination |

## In CI
Point zisek at a single file while editing, or at the repository root in CI to audit everything at once. zisek works well as one step among other linters, because it checks a single thing and says exactly where.
```yaml
zisek:
  stage: test
  script:
    - zisek schema.graphql
```

## Configuration
Defaults can live in a `.zisek.toml` file at the repository root, which zisek reads before parsing flags.
```toml
json = true
```

## Limits
It cannot know how large a list will get.
