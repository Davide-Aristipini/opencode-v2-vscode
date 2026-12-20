# Changelog

## 0.2.0 — 2026-12-20

### Added

- Choose **OpenCode V2**, **Codex CLI** or **Claude Code** from the status bar or Command Palette. VS Code remembers the choice per workspace.
- Switch between open terminals, start a separate session, or resume the latest conversation using the selected CLI's own history.
- Set a different executable for each assistant and choose between an editor split and the terminal panel.
- Add references from Explorer and the editor. Codex and Claude receive a readable line hint alongside the path.
- Run unit and Extension Host tests on Linux, macOS and Windows. Release downloads include a VSIX and its SHA-256 checksum.

### Changed

- Launch the CLI as the terminal process. Windows npm launchers run through a dedicated `cmd.exe` process. Shell integration and startup timers are no longer required.
- **Upgrade note:** `includeContextOnOpen` now offers **Insert Reference** when a new session opens. Click it after the CLI finishes signing in. The extension leaves the prompt editable and never presses Enter.
- The status bar opens the assistant picker. Existing keyboard shortcuts and `opencodeV2.*` command IDs still work. Configure executable paths in User or Remote settings.

### Fixed

- Block OpenCode startup when its version differs from the active shared service, to avoid interrupting other clients.
- Keep terminals separate by assistant and workspace folder. Ignore unrelated terminals with matching names.
- Exclude the last line of a selection ending at column zero, reject control characters in references and require Workspace Trust.

## 0.1.3

- Fixed terminal launch when VS Code has no explicit default Windows terminal profile.

## 0.1.2

- Fixed OpenCode sometimes not starting when its button created a new terminal.
- Wait for VS Code shell integration before executing the OpenCode command.

## 0.1.1

- Added a recognizable OpenCode V2 button to editor title bars.
- Added the OpenCode V2 button to the integrated terminal title bar.

## 0.1.0

- Initial OpenCode V2 terminal integration.
- Workspace-aware launch and multiple sessions.
- Active file and selection references.
- Configurable executable and status bar launcher.
