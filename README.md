# OpenCode V2 Community Terminal

[![Marketplace installs](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FDavide-Aristipini%2Fopencode-v2-vscode%2Fmarketplace-stats%2Finstalls.json)](https://marketplace.visualstudio.com/items?itemName=OpenCodeV2Community.opencode-v2-community-terminal)
[![Build and integration tests](https://img.shields.io/github/actions/workflow/status/Davide-Aristipini/opencode-v2-vscode/ci.yml?branch=main&label=tests)](https://github.com/Davide-Aristipini/opencode-v2-vscode/actions/workflows/ci.yml)
[![GitHub release](https://img.shields.io/github/v/release/Davide-Aristipini/opencode-v2-vscode?color=238663)](https://github.com/Davide-Aristipini/opencode-v2-vscode/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-666666)](LICENSE)

Run **OpenCode V2**, **Codex CLI** and **Claude Code** in VS Code. Select a function, insert its file and line numbers into the terminal, then finish the question yourself. Switch assistants without closing the previous session.

[Install from Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=OpenCodeV2Community.opencode-v2-community-terminal) · [Download VSIX](https://github.com/Davide-Aristipini/opencode-v2-vscode/releases/latest) · [What's new](CHANGELOG.md) · [Roadmap](ROADMAP.md)

![A TypeScript function selected in VS Code beside an OpenCode terminal with the matching line reference and an editable question](docs/media/editor.png)

## Get started

1. Install the extension in **VS Code 1.94 or later** and open a trusted project folder.
2. Install at least one of the CLIs below. Run it once in a terminal to complete its own setup and sign-in.
3. Click the assistant name in the status bar or run **OpenCode V2: Choose Assistant and Open** from the Command Palette. Your choice is saved for this workspace.

| Assistant | Installation | Launch | Resume Last Session |
| --- | --- | --- | --- |
| OpenCode V2 (initial choice) | [OpenCode setup](https://opencode.ai/v2/docs/) | `opencode` | `opencode --continue` |
| Codex CLI | [OpenAI setup](https://developers.openai.com/codex/cli/) | `codex` | `codex resume --last` |
| Claude Code | [Anthropic setup](https://code.claude.com/docs/en/setup) | `claude` | `claude --continue` |

![The VS Code status bar opens a picker for the three installed assistants. Selecting OpenCode opens a terminal beside the file.](docs/media/launch.gif)

If you prefer the command line, install the extension with:

```sh
code --install-extension OpenCodeV2Community.opencode-v2-community-terminal
```

## Work with a selection

Select lines in the editor and press **Ctrl+Alt+K** (**Cmd+Option+K** on macOS). For a whole file, right-click it in Explorer and choose **OpenCode V2: Add File or Selection**.

![Selecting lines 11–18, pressing Ctrl+Alt+K and typing a request for tests after the inserted file reference](docs/media/selection.gif)

For the function above, OpenCode gets `@src/duration.ts#L11-L18`. Codex and Claude get `@src/duration.ts (lines 11-18)`. These are text hints; each CLI decides how to read the file. Save edits first if you want the CLI to see them on disk.

**You control submission.** In an open terminal the shortcut inserts text directly. When a new terminal is needed, wait for the CLI prompt and click **Insert Reference**. Review the prompt and press Enter yourself. This also applies to the startup context option when upgrading from 0.1.x.

## Manage sessions

**Choose Assistant and Open** finds a terminal for the current project folder and assistant. Use **Launch OpenCode V2**, **Launch Codex CLI** or **Launch Claude Code** for direct access. The picker shows which executables VS Code can find.

![Assistant picker showing OpenCode V2, Codex CLI and Claude Code](docs/media/assistants.png)

**Switch Terminal Session** lists terminals created by this extension in the current window. **Resume Last Session** opens a new terminal and asks the selected CLI to find its latest conversation. Each CLI manages its own history, sign-in and permissions.

![Switch Terminal Session showing three running assistants in the timebox workspace](docs/media/sessions.png)

In a multi-root workspace the active file determines the folder. If no folder can be inferred, VS Code asks you to choose one. Closing a terminal ends that process. Use **Resume Last Session** to return to a saved conversation after a reload.

### Keyboard shortcuts

| OpenCode V2 command | Windows / Linux | macOS |
| --- | --- | --- |
| Open or Focus Assistant | `Ctrl+Esc` | `Cmd+Esc` |
| Open New Session | `Ctrl+Shift+Esc` | `Cmd+Shift+Esc` |
| Add File or Selection | `Ctrl+Alt+K` | `Cmd+Option+K` |

Some operating systems reserve the Escape shortcuts. Use the **V2** button in the editor or terminal toolbar, or rebind the commands in **Preferences: Open Keyboard Shortcuts**. Hold **Alt** (**Option** on macOS) while clicking V2 to choose an assistant.

## Settings

Search for `@ext:OpenCodeV2Community.opencode-v2-community-terminal` in Settings.

| Setting | Default | Purpose |
| --- | --- | --- |
| `opencodeV2.executablePath` | `opencode` | OpenCode V2 executable |
| `opencodeV2.codexPath` | `codex` | Codex CLI executable |
| `opencodeV2.claudePath` | `claude` | Claude Code executable |
| `opencodeV2.terminalLocation` | `beside` | Choose `panel` to open new sessions in the terminal panel |
| `opencodeV2.includeContextOnOpen` | `true` | Offer to insert the active reference when opening a session |
| `opencodeV2.showStatusBar` | `true` | Show the assistant picker in the status bar |

Executable settings accept a command name or an absolute path without flags. Set them in **User** or **Remote** settings on the machine running the extension. With SSH, WSL or a dev container, install the CLI on that host.

### Trouble starting a CLI?

Run **OpenCode V2: Check Installation** to check the selected executable. If the running OpenCode service and CLI have different versions, the extension blocks a new launch to protect active sessions. [Find the matching executable on Windows, macOS or Linux](SUPPORT.md#find-the-right-opencode-executable) or see [other troubleshooting steps](SUPPORT.md).

## Privacy and development

The extension inserts relative paths and line hints. It collects no telemetry, stores no provider credentials and sends no model requests. The CLI you start can access project files and its own network services according to its configuration. [Security policy](SECURITY.md)

To build locally, use Node.js 22.14+ and run `npm ci`, `npm test` and `npm run test:integration`. See [Contributing](CONTRIBUTING.md) for VS Code debugging, Linux display setup and packaging.

[Report an issue](https://github.com/Davide-Aristipini/opencode-v2-vscode/issues/new/choose) · [Roadmap](ROADMAP.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [MIT license](LICENSE)

This is an independent community project. OpenCode, OpenAI and Anthropic do not maintain or endorse this extension. Product names and logos belong to their respective owners.
