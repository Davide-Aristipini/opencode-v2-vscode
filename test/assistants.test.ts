import assert from "node:assert/strict"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import * as path from "node:path"
import test from "node:test"
import { activeServiceVersion, assistantIds, invocation, readVersion, resolveExecutable, versionConflict } from "../src/assistants"

test("launches each executable directly with no prompt, including paths with spaces", () => {
  for (const id of assistantIds) {
    const file = `/opt/local tools/${id}`
    assert.deepEqual(invocation(id, file, "start", "linux"), { shellPath: file, shellArgs: [] })
    assert.deepEqual(invocation(id, file, "version", "darwin").shellArgs, ["--version"])
  }
})

test("uses the CLI's own continuation command", () => {
  assert.deepEqual(invocation("opencode", "opencode", "resume").shellArgs, ["--continue"])
  assert.deepEqual(invocation("codex", "codex", "resume").shellArgs, ["resume", "--last"])
  assert.deepEqual(invocation("claude", "claude", "resume").shellArgs, ["--continue"])
})

test("wraps only Windows batch launchers and rejects dynamic path expansions", () => {
  const command = invocation("codex", "C:\\A & B\\codex.cmd", "resume", "win32")
  assert.match(command.shellPath, /\\System32\\cmd.exe$/i)
  assert.equal(command.shellArgs, '/d /v:off /s /c ""C:\\A & B\\codex.cmd" resume --last"')
  assert.deepEqual(invocation("claude", "C:\\tools\\claude.exe", "start", "win32").shellArgs, [])
  for (const file of ['C:\\a"b.cmd', "C:\\%PATH%.cmd", "C:\\bad\n.cmd"]) {
    assert.throws(() => invocation("opencode", file, "start", "win32"))
  }
})

test("resolves executables only from explicit paths and absolute PATH entries", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "assistant tools "))
  t.after(() => rm(root, { force: true, recursive: true }))
  const file = path.join(root, process.platform === "win32" ? "tool.cmd" : "tool")
  await writeFile(file, "", { mode: 0o755 })
  assert.equal(await resolveExecutable("tool", root, root), file)
  assert.equal(await resolveExecutable(file, "", root), file)
  for (const name of ["tool", "tool --flag", "./tool", "a\nb", "..", "node_modules/cli"]) {
    assert.equal(await resolveExecutable(name, `.${path.delimiter}`, root), undefined)
  }
})

test("reads a real process version without a shell", async () => {
  assert.equal(await readVersion("codex", process.execPath), process.versions.node)
})

test("refuses incompatible OpenCode CLI versions before starting the shared service", () => {
  assert.match(versionConflict("1.2.3")!, /Install OpenCode 2/)
  assert.match(versionConflict("2.1.2", "2.6.6")!, /2\.1\.2.*2\.6\.6/)
  assert.match(versionConflict("2.6.6", "2.6.6-beta")!, /differs/)
  assert.equal(versionConflict("2.6.6", "2.6.6"), undefined)
  assert.equal(versionConflict("2.6.6"), undefined)
})

test("checks live service metadata and fails closed on unreadable registrations", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "service-test-"))
  t.after(() => rm(root, { force: true, recursive: true }))
  assert.equal(await activeServiceVersion(root), undefined)
  await mkdir(path.join(root, "opencode"))
  const file = path.join(root, "opencode/service.json")
  await writeFile(file, JSON.stringify({ version: "2.6.6", pid: process.pid }))
  assert.equal(await activeServiceVersion(root), "2.6.6")
  await writeFile(file, "{")
  await assert.rejects(activeServiceVersion(root), /Cannot verify/)
  await writeFile(file, '{"pid":-1}')
  await assert.rejects(activeServiceVersion(root), /Invalid/)
})
