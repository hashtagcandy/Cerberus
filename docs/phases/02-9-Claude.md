# 02.9 Claude Code integration

[All guides](README.md)

## Try it

```bash
node cerberus.mts check
node cerberus.mts help
```

## How it works

Read CLAUDE.md for the model-assisted workflow. The optional examples/settings.wsl.json contains two native command hooks for WSL. In a trusted, client-approved project, merge the hooks into .claude/settings.local.json without replacing existing settings. Launch Claude from this folder. SessionStart supplies non-stale checkpoint data and active preferences. UserPromptSubmit searches the prompt without saving it. Remove these two entries to disable. No external plugin or API key is needed. Hooks pass context to the configured Claude session. Hook execution and storage are subject to client controls.

## Check your understanding

Check /hooks and /memory in a fresh session. Approve a harmless synthetic preference, restart, then ask about it. The local suite tests JSON input and output only. WSL and live Claude remain unverified. See https://code.claude.com/docs/en/hooks for the native event format.
