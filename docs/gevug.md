# gevug

gevug checks Kubernetes CronJobs for `concurrencyPolicy` unset on jobs that should not overlap.

## Why
The default allows a new run to start while the old one is still going. Backup and billing jobs then run twice over the same data. Setting `Forbid` or `Replace` makes the intent explicit.

## Install
```sh
npm install --save-dev gevug
```

## Usage
```sh
gevug k8s/cronjobs/
gevug --require-explicit k8s/
```
```javascript
const { overlappingCronJobs } = require("gevug");

const findings = await overlappingCronJobs("k8s");
findings.forEach(f => console.log(`${f.file}:${f.line} ${f.message}`));
```
gevug returns 1 whenever it detects problems, so shell pipelines can stop on its findings. Output uses the familiar path:line format that most editors and CI annotators understand.

## Example
Running `gevug k8s/cronjobs/` on a tree with this mistake prints a line like:
```
cron/backup.yaml:8  CronJob "nightly-backup" has no concurrencyPolicy; runs may overlap
```

## Options
| Flag | What it does |
|---|---|
| `--require-explicit` | flag any CronJob without the field |
| `--deadline` | also require startingDeadlineSeconds |
| `--json` | output findings as JSON |

## In CI
A first run of gevug on an old repository can be noisy, so start with the report only and fail builds once the backlog is clear. Because it only parses the files, gevug gives the same answer on a laptop and on a build server.
```yaml
- name: gevug
  run: gevug k8s/cronjobs/
```

## Configuration
Defaults can live in a `.gevugrc.json` file at the project root, so local runs and CI use the same settings.
```json
{
  "require_explicit": true,
  "deadline": true,
  "json": true
}
```

## Limits
It does not estimate how long a job runs. Jobs created from operators are not seen.
