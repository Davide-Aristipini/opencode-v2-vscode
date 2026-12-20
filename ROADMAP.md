# Roadmap

This roadmap is open for feedback. The next milestones describe priorities and acceptance criteria; dates depend on testing and contributor availability.

## Shipped in 0.2.0

- [x] OpenCode V2, Codex CLI and Claude Code with a workspace-specific picker.
- [x] Terminal switching, conversation resume and separate sessions per workspace folder.
- [x] Explicit file references, selection ranges and a guard against replacing a running OpenCode service.
- [x] Windows, Linux and macOS Extension Host tests, public build artifacts and a live Marketplace install badge.

[Release notes](CHANGELOG.md) · [CI results](https://github.com/Davide-Aristipini/opencode-v2-vscode/actions/workflows/ci.yml)

## Next: 0.2.x — compatibility

- [ ] Exercise SSH, WSL and dev container setups. Document where each CLI is resolved and verify that references stay relative to the remote folder.
- [ ] Test non-US keyboard layouts and collect shortcut conflicts. Provide an accessible keyboard-only path for every picker action.
- [ ] Expand coverage for Unicode file names, Windows launchers and the minimum VS Code version on additional operating systems.

## Planned: 0.3 — working with larger projects

- [ ] Add multiple Explorer selections with a preview before insertion. Keep references grouped by workspace folder.
- [ ] Let users name and filter live sessions when several terminals use the same assistant.
- [ ] Localize commands and notifications, starting with Italian and English.

## How to influence priorities

[Open a feature request](https://github.com/Davide-Aristipini/opencode-v2-vscode/issues/new?template=feature_request.md) with a concrete workflow, the CLI and the operating system. For implementation work, see [Contributing](CONTRIBUTING.md). Changes to this list belong in the same pull request as the feature or decision.
