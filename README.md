# Cerberus

A project-local memory CLI for Claude Code. Written in TypeScript with Node built-ins. Tested on Windows with Node 22.21.0. Run from the extracted root. No npm install, plugin or separate model API key is required.

## First run

Use a fresh folder for the demo. When upgrading, preserve your existing .cerberus folder and merge CLAUDE.md instead of replacing personal notes. The CLI uses the current folder as its project root.

```bash
node cerberus.mts init
node cerberus.mts check
node cerberus.mts help
node cerberus.mts remember "Use explicit waits on the login screen" corrective selenium,login
node cerberus.mts list
```

Copy the returned mem- ID into the next command in place of ID. Check the text before approval.

```bash
node cerberus.mts approve ID
node cerberus.mts recall "Selenium timeout"
node cerberus.mts evaluate
node --test test.mts tests/*.mts
```

For a separate demo that writes only to a temporary project, run node examples/store.mts.

## What happens automatically

The CLI validates records, protects cooperating writes with locks, ranks matches, limits context and archives older approved preferences with the same topic. Background runs one batch of queued audit or statistics tasks and exits. Claude can draft learning proposals using CLAUDE.md. The CLI does not monitor conversations, call an external AI, train a model or approve proposals on its own.

Optional WSL hooks can load preferences, fresh checkpoints and matching notes. They are disabled by default. See [Claude setup](docs/phases/02-9-Claude.md). Live WSL and Claude behavior has not been verified here.

## Data and recovery

The three Markdown files are static startup context. Dynamic records, job state and checkpoints are plaintext under .cerberus/memory. The supplied .gitignore excludes that directory. Review static notes before sharing. Prompts passed to the optional hook are searched in memory. Retrieved text enters the configured Claude session. Use only approved data and a trusted checkout. Never enter secrets or raw client conversations. Shell history and backups may retain forgotten text.

See [all guides](docs/phases/README.md) and [restore instructions](docs/phases/02-3-MemoryStore.md). The example settings require a WSL shell. No live settings are changed by extracting this project.
