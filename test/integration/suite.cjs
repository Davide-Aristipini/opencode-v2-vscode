const assert = require("node:assert/strict")
const { readFile, writeFile, rm } = require("node:fs/promises")
const path = require("node:path")
const { setTimeout: delay } = require("node:timers/promises")
const { commands, extensions, Uri, window, workspace, Selection, ViewColumn, TerminalLocation } = require("vscode")

const command = (name, ...args) => commands.executeCommand(`opencodeV2.${name}`, ...args)

async function events() {
  const text = await readFile(process.env.ASSISTANT_TEST_EVENTS, "utf8")
  return text.split("\n").filter(Boolean).map((line) => JSON.parse(line))
}

async function until(description, check) {
  const deadline = Date.now() + 15_000
  while (Date.now() < deadline) {
    const result = await check()
    if (result) return result
    await delay(50)
  }
  assert.fail(`Timed out: ${description}. CLI events: ${JSON.stringify(await events())}`)
}

async function edit(root = 0) {
  const uri = Uri.joinPath(workspace.workspaceFolders[root].uri, "sample.txt")
  const editor = await window.showTextDocument(uri, ViewColumn.One)
  editor.selection = new Selection(0, 0, 2, 0)
  return editor
}

async function launch(action, id, args = [], root = 0) {
  await edit(root)
  const before = window.terminals.slice()
  const count = (await events()).filter((e) => e.args).length
  await command(action)
  const terminal = await until(`${action} creates a terminal`, () => window.terminals.find((t) => !before.includes(t)))
  const start = await until(`${id} receives a TTY`, async () => (await events()).filter((e) => e.args)[count])
  assert.equal(start.id, id)
  assert.deepEqual(start.args, args)
  assert.equal(start.cwd, root ? "api" : "web")
  assert.equal(start.caller, id === "opencode" ? "vscode" : undefined)
  assert.equal(terminal.creationOptions.location, TerminalLocation.Panel)
  console.log(`PASS ${action}: ${id} ${args.join(" ")} (${start.cwd})`)
  return { terminal, pid: start.pid }
}

async function checkReference(target, reference, uri) {
  await edit()
  await command("addContext", uri)
  // A marker lets us check for a stray Enter without timing assumptions.
  target.terminal.sendText("|", false)
  const data = await until(`insert ${reference}`, async () => {
    const text = (await events()).filter((event) => event.pid === target.pid).map((event) => event.data).join("")
    return text.endsWith("|") && text
  })
  assert.equal(data, `${reference} |`)
  console.log(`PASS input: ${reference}, no Enter`)
}

exports.run = async () => {
  const extension = extensions.getExtension("OpenCodeV2Community.opencode-v2-community-terminal")
  assert.ok(extension)
  await extension.activate()
  const registered = await commands.getCommands()
  for (const entry of extension.packageJSON.contributes.commands) assert.ok(registered.includes(entry.command))
  assert.equal(await command("checkInstallation"), "2.4.0")
  console.log("PASS activation, command registrations and --version")
  try {
    // Refuse to touch the developer's real registration, even if VS Code stripped the test env.
    const state = path.join(path.dirname(process.env.ASSISTANT_TEST_EVENTS), "state")
    assert.equal(process.env.XDG_STATE_HOME, state)
    const registration = path.join(state, "opencode/service.json")
    await writeFile(registration, JSON.stringify({ version: "2.6.6", pid: process.pid }), { flag: "wx" })
    await edit()
    await command("open")
    assert.equal(window.terminals.length, 0)
    assert.deepEqual(await events(), [])
    await rm(registration)
    console.log("PASS version mismatch prevents launch")
    const first = await launch("open", "opencode")
    assert.equal(first.terminal.creationOptions.isTransient, true)
    await checkReference(first, "@sample.txt#L1-L2")
    const codex = await launch("openCodex", "codex")
    await checkReference(codex, "@sample.txt (lines 1-2)")
    await launch("resume", "codex", ["resume", "--last"])
    const claude = await launch("openClaude", "claude")
    await checkReference(claude, "@sample.txt", Uri.joinPath(workspace.workspaceFolders[0].uri, "sample.txt"))
    await launch("resume", "claude", ["--continue"])
    const before = window.terminals.length
    await edit()
    await command("openOpenCode")
    await until("focus existing session", () => window.activeTerminal === first.terminal)
    assert.equal(window.terminals.length, before)
    console.log("PASS focus existing provider without a duplicate")
    const other = await launch("open", "opencode", [], 1)
    other.terminal.dispose()
    await until("dispose terminal", () => !window.terminals.includes(other.terminal))
    await launch("open", "opencode", [], 1)
    await launch("openNew", "opencode")
    await launch("resume", "opencode", ["--continue"])
    console.log("PASS session isolation, closure, new and resume")
  } finally {
    for (const terminal of window.terminals) terminal.dispose()
  }
}
