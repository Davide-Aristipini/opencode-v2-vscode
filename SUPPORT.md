# Support

Start with **OpenCode V2: Check Installation** in the Command Palette. It checks the selected assistant on the machine hosting the extension.

| Symptom | What to check |
| --- | --- |
| CLI missing | Run `opencode --version`, `codex --version` or `claude --version` on that host. In User or Remote settings, set the corresponding executable to an absolute path without arguments. Shell aliases and interactive startup scripts are unavailable during direct launch. |
| OpenCode version mismatch | Compare `opencode --version` with your desktop version. Select the matching V2 CLI under `opencodeV2.executablePath`. Finish active sessions before changing shared service versions. |
| No launcher | Open a trusted folder in desktop VS Code, check `opencodeV2.showStatusBar`, then use **OpenCode V2: Choose Assistant and Open**. |
| Shortcut intercepted | In **Preferences: Open Keyboard Shortcuts**, search for `opencodeV2` and assign an unused binding. Check for the older `sst-dev.opencode` extension and OS shortcuts. |
| Reference missing | Save the file inside the workspace. On first launch finish sign-in and click **Insert Reference**. In an open session, focus the editor and use **Add File or Selection**. |
| Session missing | **Switch Terminal Session** lists live terminals created in this window. Run **Resume Last Session** for history stored by the selected CLI. |

[Report an extension issue](https://github.com/Davide-Aristipini/opencode-v2-vscode/issues/new/choose) with a minimal sample and redacted diagnostics. [Report vulnerabilities privately](SECURITY.md).

For CLI setup or provider-specific questions, see [OpenCode](https://opencode.ai/v2/docs/troubleshooting), [Codex](https://developers.openai.com/codex/cli/) or [Claude Code](https://code.claude.com/docs/en/setup).
