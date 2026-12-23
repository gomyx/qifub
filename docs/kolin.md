# kolin

kolin is a linter that detects N+1 query patterns in Rails views and serializers.

## Why
Calling an association inside a loop without `includes` runs one query per row. A page with 100 orders makes 101 queries. The check finds loops over collections that touch unloaded associations.

## Install
```sh
bundle add kolin --group development
```

## Usage
```sh
kolin app/views
kolin app/serializers
```
```ruby
require "kolin"

Kolin.n_plus_one("app/views").each do |f|
  puts "#{f.path}:#{f.line} #{f.message}"
end
```
When kolin detects nothing it prints nothing and exits 0; syntax errors in the input exit with 2. Paths in the report are relative to the working directory, which keeps CI logs short.

## Example
Here is one finding from `kolin app/views` on a project that has the mistake:
```
app/views/orders/index.html.erb:12  order.customer.name inside @orders.each; add includes(:customer)
```

## Options
| Flag | What it does |
|---|---|
| `--json` | output findings as JSON |
| `--controllers` | trace where the collection was loaded |
| `--quiet` | only counts |

## In CI
Because it only parses the files, kolin gives the same answer on a laptop and on a build server. A first run of kolin on an old repository can be noisy, so start with the report only and fail builds once the backlog is clear.
```yaml
- repo: local
  hooks:
    - id: kolin
      name: kolin
      entry: kolin app/views
      language: system
      pass_filenames: false
```

## Configuration
Defaults can live in a `.kolin.toml` file at the repository root, which kolin reads before parsing flags.
```toml
json = true
controllers = true
quiet = true
```

## Limits
Static analysis cannot be sure an association is not loaded. Use it with a runtime tool for confirmation.
