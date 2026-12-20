import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { runTests } from "@vscode/test-electron"

// Keep both the VS Code profile and the fake CLIs outside the user's workspace.
const dir = await mkdtemp(join(tmpdir(), "opencode vscode "))
const profile = join(dir, "profile")
const root = resolve(import.meta.dirname, "../..")
const windows = process.platform === "win32"
const settings = {
  "opencodeV2.includeContextOnOpen": false,
  "opencodeV2.terminalLocation": "panel",
  "terminal.integrated.shellIntegration.enabled": false,
  "terminal.integrated.enablePersistentSessions": false,
  "security.workspace.trust.enabled": false,
  "telemetry.telemetryLevel": "off",
  "workbench.startupEditor": "none",
  "chat.disableAIFeatures": true,
}

try {
  const folders = ["web", "api"].map((name) => ({ path: join(dir, name) }))
  for (const folder of folders) {
    await mkdir(folder.path)
    await writeFile(join(folder.path, "sample.txt"), "first\nsecond\nthird\n")
  }
  for (const [id, setting] of [["opencode", "executablePath"], ["codex", "codexPath"], ["claude", "claudePath"]]) {
    const stub = join(dir, id + (windows ? ".cmd" : ""))
    const script = join(import.meta.dirname, "fixture.cjs")
    const launcher = windows
      ? `@echo off\r\n"${process.execPath}" "${script}" ${id} %*\r\n`
      : `#!/bin/sh\nexec "${process.execPath}" "${script}" ${id} "$@"\n`
    await writeFile(stub, launcher, { mode: 0o755 })
    settings[`opencodeV2.${setting}`] = stub
  }
  await mkdir(join(profile, "User"), { recursive: true })
  await writeFile(join(profile, "User/settings.json"), JSON.stringify(settings))
  const project = join(dir, "sample.code-workspace")
  await writeFile(project, JSON.stringify({ folders }))
  const logfile = join(dir, "events.jsonl")
  await writeFile(logfile, "")
  const state = join(dir, "state")
  await mkdir(join(state, "opencode"), { recursive: true })
  await runTests({
    version: process.env.VSCODE_VERSION || "stable",
    vscodeExecutablePath: process.env.VSCODE_EXECUTABLE_PATH,
    extensionDevelopmentPath: root,
    extensionTestsPath: join(import.meta.dirname, "suite.cjs"),
    extensionTestsEnv: { ASSISTANT_TEST_EVENTS: logfile, XDG_STATE_HOME: state, OPENCODE_CALLER: undefined },
    launchArgs: [project, `--user-data-dir=${profile}`, `--extensions-dir=${join(dir, "extensions")}`,
      "--disable-extensions", "--disable-gpu", "--disable-telemetry", "--disable-updates"],
  })
} finally {
  await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
