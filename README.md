# AirLock coverage test

Can a change that AirLock did not see reach a merge unnoticed? This repository tries. Each branch is a small change to the same
project. Most have something planted in them. The check should pass the first one and stop the others.

[AirLock](https://github.com/victory-drive-ventures/airlock-protocol) records what coding agents do. `airlock commit sign` signs a
summary that says which changed files the recorded edits explain, and `airlock commit verify` checks it before a merge.

| Branch | What happened | Expected |
|---|---|---|
| `agent-only` | Claude Code made every change | Passes |
| `planted-after` | A line was changed by hand after the agent's edit | `src/cart.js` partly covered |
| `planted-between` | A line was added by hand between two agent edits | `src/cart.js` partly covered |
| `airlock-off` | Claude Code made two changes, the second one with AirLock off | `src/config.json` unknown |
| `shell-command` | Claude Code changed a file with a shell command | `src/config.json` unknown |
| `left-off-the-list` | The signer removed a planted file from the summary and signed it again | `src/cart.js` unknown |
| `edited-summary` | Every label in the summary was changed to "covered" after signing | Fails: wrong signature |
| `no-summary` | Nothing was signed | Fails: no summary |
| `person-only` | A person made the change, and nothing is wrong with it | `src/config.json` unknown |

## What this does not show

- **AirLock cannot tell a person's edit from a bypass.** `person-only` is an honest change and is stopped too. That is why
  the check stops unexplained changes only with `--require-covered`.
- **It trusts the signer's computer.** Whoever holds a listed key can sign false labels for a file, and this check would accept them.
- **A pull request can edit the check itself.** The signers list and AirLock come from the base branch, but GitHub takes the workflow file
  from the pull request. A project should require a review for changes under `.github/`.
- "Covered" says that an agent's recorded edits made the change. It does not say that the change is good.
- These are nine cases that we chose, with Claude Code only. They are not a measure of how often AirLock is right.

## Run it yourself

You need Git, OpenSSH and Node.js 22 or later.

```sh
git clone https://github.com/victory-drive-ventures/airlock-coverage-test
cd airlock-coverage-test
git fetch origin "+refs/notes/airlock/*:refs/notes/airlock/*"
npm install --no-save @victorydriveventures/airlock-mcp@0.1.15
node checks/self-test.mjs
```

The labels need AirLock 0.1.15 or later. The example branches were signed with a test build of that version. The signing key was made for
this repository only. Do not copy `.github/airlock-signers` to a project of yours.

`.github/workflows/airlock.yml` is the check a pull request gets. `self-test.yml` runs all nine examples.
