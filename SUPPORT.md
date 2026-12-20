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

## Find the right OpenCode executable

If **Check Installation** reports different CLI and service versions, keep the desktop session open. A second installation earlier on `PATH` can explain why a terminal finds an older CLI. Check on the machine that runs the extension (inside WSL, SSH or the container for remote projects).

**Windows · PowerShell**

```powershell
Get-Command opencode -All | Select-Object Name, Source
```

PowerShell can list several launchers for one npm installation. The extension supports `.exe`, `.com`, `.cmd` and `.bat` on Windows. To check a candidate with spaces in its path, use the call operator, for example `& 'C:\Tools\OpenCode\opencode.exe' --version`.

**macOS or Linux · Bash / Zsh**

```sh
type -a opencode
```

Check each candidate using its full path, for example `"/opt/homebrew/bin/opencode" --version`. Skip aliases and shell functions.

1. Compare the output with the **running service** version in the extension's warning. `--version` checks a binary without opening an interactive session.
2. In **User** or **Remote** settings, search for `opencodeV2.executablePath` and enter the matching absolute path. Omit quotes and flags.
3. Run **OpenCode V2: Check Installation** again and verify the path and version before starting a new session. If none match, finish active work before updating either installation.

You can reset the setting to `opencode` once `PATH` resolves to the intended installation. Never post the contents of `service.json` in an issue.

[Report an extension issue](https://github.com/Davide-Aristipini/opencode-v2-vscode/issues/new/choose) with a minimal sample and redacted diagnostics. [Report vulnerabilities privately](SECURITY.md).

For CLI setup or provider-specific questions, see [OpenCode](https://opencode.ai/v2/docs/troubleshooting), [Codex](https://developers.openai.com/codex/cli/) or [Claude Code](https://code.claude.com/docs/en/setup).
