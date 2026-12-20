# Security policy

Security fixes target the latest stable release. Upgrade before attempting to reproduce an issue. Use the [release checksums](https://github.com/Davide-Aristipini/opencode-v2-vscode/releases) to verify a manually downloaded VSIX.

## Report privately

Use [GitHub private vulnerability reporting](https://github.com/Davide-Aristipini/opencode-v2-vscode/security/advisories/new). Keep exploit details out of public issues and pull requests while a report is under review.

Please include the extension, CLI, OS and VS Code versions, the workspace type, a minimal reproduction with dummy data, the expected behavior and the impact. Remove tokens, prompts, absolute paths and personal information. Never attach credentials, service registrations, databases or an entire log archive.

Maintainers will reproduce the report in isolation, coordinate a fix and regression test, and agree on disclosure timing with the reporter. For a flaw inside a CLI, use that vendor's private security channel.

## Trust and data handling

- The extension requires a trusted, filesystem-backed workspace. CLI paths are machine settings. Only point them at executables you trust. The extension searches absolute entries on the extension host's `PATH`, plus common user install directories.
- The selected assistant ID is saved in VS Code workspace state. OpenCode launch checks run `--version` and inspect the local service registration for a live PID and version. The extension never modifies that registration or stops the service.
- References contain relative paths and optional line numbers. Control characters are rejected. Only terminals created by this extension in the current window receive input. Check that the CLI is at its normal prompt before inserting a reference.
- The extension includes no telemetry or model client. The selected CLI inherits its environment and controls authentication, file access, command execution, networking and history. Review its permissions before submitting a prompt.
