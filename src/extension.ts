import * as vscode from "vscode"
import {
  activeServiceVersion, assistantIds, assistants, type Assistant,
  invocation, readVersion, resolveExecutable, versionConflict,
} from "./assistants"
import { createFileReference } from "./fileReference"

const { window, workspace, commands } = vscode
const config = () => workspace.getConfiguration("opencodeV2")
const stateKey = "opencodeV2.assistant"

interface Session {
  id: Assistant
  folder: vscode.WorkspaceFolder
  terminal: vscode.Terminal
}

function executable(id: Assistant) {
  const value = config().get<string>(assistants[id].setting)
  return resolveExecutable(value?.trim() || id)
}

async function installationError(id: Assistant, reason: string) {
  const setting = `opencodeV2.${assistants[id].setting}`
  const action = await window.showErrorMessage(`${assistants[id].label}: ${reason} Check ${setting}.`, "Open Settings")
  if (action) await commands.executeCommand("workbench.action.openSettings", setting)
}

async function verifiedVersion(id: Assistant, file: string) {
  try {
    const version = await readVersion(id, file)
    if (id === "opencode") {
      const conflict = versionConflict(version, await activeServiceVersion())
      if (conflict) {
        void installationError(id, conflict)
        return
      }
    }
    return version
  } catch {
    void installationError(id, "Could not verify the installed version or running service.")
  }
}

async function checkInstallation(id: Assistant) {
  const file = await executable(id)
  if (!file) {
    void installationError(id, "Executable not found.")
    return
  }
  const version = await verifiedVersion(id, file)
  if (version) void window.showInformationMessage(`${assistants[id].label} ${version} · ${file}`)
  return version
}

function editorContext(id: Assistant, resource?: vscode.Uri) {
  const editor = window.activeTextEditor
  const uri = resource ?? editor?.document.uri
  if (!uri || !["file", "vscode-remote"].includes(uri.scheme)) return
  const folder = workspace.getWorkspaceFolder(uri)
  if (!folder) return
  const selection = resource || !editor || editor.selection.isEmpty ? undefined : {
    start: editor.selection.start.line,
    end: editor.selection.end.line,
    endCharacter: editor.selection.end.character,
  }
  const reference = createFileReference(workspace.asRelativePath(uri, false), selection, id)
  if (reference) return { folder, reference }
}

export function activate(context: vscode.ExtensionContext): void {
  const sessions: Session[] = []
  const stored = context.workspaceState.get<Assistant>(stateKey)
  let selected: Assistant = stored && assistantIds.includes(stored) ? stored : "opencode"
  const status = window.createStatusBarItem("opencodeV2.assistant", vscode.StatusBarAlignment.Right, 100)
  status.name = "OpenCode V2: Choose Assistant"
  status.command = "opencodeV2.selectAssistant"

  function refresh() {
    status.text = `$(terminal) ${assistants[selected].label} $(chevron-down)`
    status.tooltip = "Choose an assistant and open its terminal in this workspace"
    if (config().get("showStatusBar", true)) status.show()
    else status.hide()
  }

  async function remember(id: Assistant) {
    if (selected === id) return
    selected = id
    refresh()
    await context.workspaceState.update(stateKey, id)
  }

  function recent(folder: vscode.WorkspaceFolder, id: Assistant) {
    return sessions.find((session) => session.id === id &&
      session.folder.uri.toString() === folder.uri.toString() && !session.terminal.exitStatus)
  }

  function insert(session: Session, reference: string) {
    if (!sessions.includes(session) || session.terminal.exitStatus) {
      void window.showWarningMessage("This assistant session has closed. Open a new session to add the reference.")
      return
    }
    session.terminal.show(false)
    session.terminal.sendText(`${reference} `, false)
  }

  async function offerReference(session: Session, reference: string) {
    // The PTY may already exist while the CLI is still showing login or trust prompts.
    const action = await window.showInformationMessage(
      `When ${assistants[session.id].label} is ready, insert ${reference} into the prompt.`,
      "Insert Reference",
    )
    if (action) insert(session, reference)
  }

  async function open(id: Assistant, mode: "focus" | "new" | "resume" | "add", resource?: vscode.Uri) {
    if (!workspace.isTrusted) return
    const file = editorContext(id, resource)
    if (mode === "add" && !file) {
      void window.showWarningMessage("Choose a file inside the workspace with a single-line path.")
      return
    }
    const folders = workspace.workspaceFolders
    if (!folders?.length) {
      void window.showWarningMessage("Open a folder before starting an assistant.")
      return
    }
    const folder = file?.folder ?? (folders.length === 1 ? folders[0] :
      await window.showWorkspaceFolderPick({ placeHolder: `Open ${assistants[id].label} in…` }))
    if (!folder) return

    await remember(id)
    const reuse = mode === "focus" || mode === "add"
    const existing = reuse && recent(folder, id)
    if (existing) {
      if (mode === "add" && file) insert(existing, file.reference)
      else existing.terminal.show(false)
      return
    }

    const binary = await executable(id)
    if (!binary) {
      void installationError(id, "Executable not found.")
      return
    }
    if (id === "opencode" && !await verifiedVersion(id, binary)) return
    // A concurrent Open may have finished resolving the executable first.
    const opened = reuse && recent(folder, id)
    if (opened) {
      opened.terminal.show(false)
      if (mode === "add" && file) void offerReference(opened, file.reference)
      return
    }
    const label = assistants[id].label + (folders.length > 1 ? ` · ${folder.name}` : "")
    let name = label
    for (let n = 2; window.terminals.some((term) => term.name === name); n++) name = `${label} ${n}`

    try {
      const terminal = window.createTerminal({
        ...invocation(id, binary, mode === "resume" ? "resume" : "start"),
        name,
        cwd: folder.uri,
        location: config().get<string>("terminalLocation") === "panel"
          ? vscode.TerminalLocation.Panel
          : { viewColumn: vscode.ViewColumn.Beside, preserveFocus: false },
        iconPath: new vscode.ThemeIcon("terminal"),
        env: id === "opencode" ? { OPENCODE_CALLER: "vscode" } : undefined,
        isTransient: true,
      })
      const session = { id, folder, terminal }
      sessions.unshift(session)
      terminal.show(false)
      if (file && (mode === "add" || (mode !== "resume" && config().get("includeContextOnOpen", true)))) {
        void offerReference(session, file.reference)
      }
    } catch {
      void installationError(id, "Unable to start a terminal.")
    }
  }

  async function choose() {
    const entries = await Promise.all(assistantIds.map(async (id) => ({
      id,
      label: assistants[id].label,
      description: id === selected ? "Current assistant" : undefined,
      detail: await executable(id) ? `${id}  ·  Installed` : `Set opencodeV2.${assistants[id].setting} or install ${id}`,
    })))
    const choice = await window.showQuickPick(entries, {
      title: "OpenCode V2 · Choose assistant",
      placeHolder: "Open or focus a terminal and remember this choice for the workspace",
    })
    if (choice) await open(choice.id, "focus")
  }

  async function switchSession() {
    if (!sessions.length) {
      void window.showInformationMessage("No open assistant terminals in this window.")
      return
    }
    const choice = await window.showQuickPick(sessions.map((session) => ({
      label: session.terminal.name,
      description: session.folder.name,
      session,
    })), { title: "OpenCode V2 · Switch terminal session" })
    if (choice && sessions.includes(choice.session)) {
      await remember(choice.session.id)
      choice.session.terminal.show(false)
    }
  }

  refresh()
  context.subscriptions.push(
    status,
    workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("opencodeV2.showStatusBar")) refresh()
    }),
    window.onDidChangeActiveTerminal((terminal) => {
      const index = sessions.findIndex((entry) => entry.terminal === terminal)
      if (index > 0) sessions.unshift(...sessions.splice(index, 1))
    }),
    window.onDidCloseTerminal((terminal) => {
      const index = sessions.findIndex((entry) => entry.terminal === terminal)
      if (index >= 0) sessions.splice(index, 1)
    }),
    commands.registerCommand("opencodeV2.open", () => open(selected, "focus")),
    commands.registerCommand("opencodeV2.openNew", () => open(selected, "new")),
    commands.registerCommand("opencodeV2.resume", () => open(selected, "resume")),
    commands.registerCommand("opencodeV2.openOpenCode", () => open("opencode", "focus")),
    commands.registerCommand("opencodeV2.openCodex", () => open("codex", "focus")),
    commands.registerCommand("opencodeV2.openClaude", () => open("claude", "focus")),
    commands.registerCommand("opencodeV2.addContext", (uri?: vscode.Uri) => open(selected, "add", uri)),
    commands.registerCommand("opencodeV2.selectAssistant", choose),
    commands.registerCommand("opencodeV2.switchSession", switchSession),
    commands.registerCommand("opencodeV2.checkInstallation", () => checkInstallation(selected)),
  )
}
