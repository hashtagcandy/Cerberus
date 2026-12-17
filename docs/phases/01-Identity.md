# Phase 1 - Identity

**Built locally. Claude Code loading in WSL remains unverified.**

## Purpose

Give a new session a consistent starting point. CLAUDE.md imports three files from .cerberus. SOUL.md describes Cerberus, USER.md records confirmed preferences, and MEMORY.md holds short approved project notes.

## How it works

Run `node cerberus.mts init` then `node cerberus.mts check` from the project root. Existing files survive initialization. Review any missing import lines before merging them into an existing CLAUDE.md.

## How to verify

Start Claude in the same folder. Inspect `/memory` and ask which dependencies are permitted. Expect handwritten TypeScript and Node built-ins. The local check alone cannot prove Claude loaded them.

[Back to guide](README.md)
