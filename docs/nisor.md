# nisor

nisor is a linter that detects Kubernetes NetworkPolicies whose pod selector matches nothing.

## Why
A NetworkPolicy that selects no pods does nothing, but it looks like protection in review. Teams believe a database is isolated when it is open. The check matches every policy against workload labels.

## Install
```sh
cargo install nisor
```

## Usage
```sh
nisor k8s/
nisor --namespace payments rendered/
```
```rust
let findings = nisor::empty_policies("k8s")?;
for f in &findings {
    eprintln!("{}:{} {}", f.path, f.line, f.message);
}
```
When nisor detects nothing it prints nothing and exits 0; syntax errors in the input exit with 2. Reports can also be emitted as JSON for dashboards or pull request comments.

## Example
A run of `nisor k8s/` that catches the mistake shows:
```
netpol/db.yaml:6  NetworkPolicy "db-ingress" selects role=database; no pod has that label
```

## Options
| Flag | What it does |
|---|---|
| `--namespace NS` | only check this namespace |
| `--peers` | also check from/to selectors |
| `--json` | output findings as JSON |

## In CI
Most teams run nisor as a pre-commit hook and again in CI, since catching the mistake before review saves a round trip. Point nisor at a single file while editing, or at the repository root in CI to audit everything at once.
```yaml
- name: nisor
  run: nisor k8s/
```

## Configuration
Defaults can live in a `.nisor.toml` file at the repository root, which nisor reads before parsing flags.
```toml
namespace = "payments"
peers = true
json = true
```

## Limits
Labels added by mutating webhooks are unknown. Pods outside the given files are invisible.
