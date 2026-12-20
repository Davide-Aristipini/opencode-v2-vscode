import { execFile } from "node:child_process"
import { constants } from "node:fs"
import { access, readFile, stat } from "node:fs/promises"
import { homedir } from "node:os"
import * as path from "node:path"
import { promisify } from "node:util"

export const assistants = {
  opencode: { label: "OpenCode V2", setting: "executablePath", resume: ["--continue"] },
  codex: { label: "Codex CLI", setting: "codexPath", resume: ["resume", "--last"] },
  claude: { label: "Claude Code", setting: "claudePath", resume: ["--continue"] },
} as const

export type Assistant = keyof typeof assistants
export const assistantIds = Object.keys(assistants) as Assistant[]
type Mode = "start" | "resume" | "version"
const exec = promisify(execFile)

/** Search absolute PATH entries only. Never implicitly run a file from the workspace. */
export async function resolveExecutable(
  name: string,
  searchPath = process.env.PATH ?? "",
  home = homedir(),
): Promise<string | undefined> {
  if (!name || /[\u0000-\u001f\u007f]/.test(name)) return
  const windows = process.platform === "win32"
  const absolute = path.isAbsolute(name)
  if (!absolute && !/^[a-zA-Z0-9_][a-zA-Z0-9._+-]*$/.test(name)) return
  if (windows && absolute && !/^[a-zA-Z]:[\\/]/.test(name)) return

  const directories = absolute ? [""] : [
    ...searchPath.split(path.delimiter).map((part) => part.replace(/^"(.*)"$/, "$1")),
    path.join(home, ".local", "bin"),
    path.join(home, ".opencode", "bin"),
  ].filter((dir) => path.isAbsolute(dir))
  const suffixes = windows && !/\.(exe|com|bat|cmd)$/i.test(name)
    ? [".exe", ".com", ".cmd", ".bat"] : [""]

  for (const dir of new Set(directories)) {
    for (const suffix of suffixes) {
      const file = path.join(dir, name + suffix)
      try {
        await access(file, constants.X_OK)
        if ((await stat(file)).isFile()) return file
      } catch {
        // Continue through PATH when a candidate is missing or inaccessible.
      }
    }
  }
}

/** Only fixed CLI flags cross the process boundary. File references go to the running TUI. */
export function invocation(id: Assistant, file: string, mode: Mode, platform = process.platform) {
  const args = mode === "version" ? ["--version"] : mode === "resume" ? [...assistants[id].resume] : []
  if (platform === "win32" && /\.(cmd|bat)$/i.test(file)) {
    // npm shims require cmd.exe. Disable AutoRun and delayed expansion, and never
    // interpolate a percent expansion or a closing quote into its command line.
    if (/["%\u0000-\u001f]/.test(file)) throw new Error("Unsupported Windows shim path")
    const command = [`"${file}"`, ...args].join(" ")
    return {
      shellPath: path.win32.join(process.env.SystemRoot || "C:\\Windows", "System32", "cmd.exe"),
      shellArgs: `/d /v:off /s /c "${command}"`,
    }
  }
  return { shellPath: file, shellArgs: args }
}

export async function readVersion(id: Assistant, file: string): Promise<string> {
  const { shellPath, shellArgs } = invocation(id, file, "version")
  const shim = typeof shellArgs === "string"
  const { stdout, stderr } = await exec(shellPath, shim ? [shellArgs] : shellArgs, {
    timeout: 10_000,
    maxBuffer: 64 * 1024,
    windowsHide: true,
    windowsVerbatimArguments: shim,
    encoding: "utf8",
  })
  const version = `${stdout}\n${stderr}`.match(/\b[vV]?(\d+\.\d+\.\d+(?:-[\w.-]+)?)\b/)?.[1]
  if (!version) throw new Error("Missing version number")
  return version
}

// Starting a second OpenCode version can replace the desktop's shared service.
// Check the local registration without calling any API that could start a server.
export async function activeServiceVersion(
  stateDir = process.env.XDG_STATE_HOME || path.join(homedir(), ".local", "state"),
): Promise<string | undefined> {
  let registration
  try {
    registration = JSON.parse(await readFile(path.join(stateDir, "opencode", "service.json"), "utf8"))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return
    throw new Error("Cannot verify OpenCode service")
  }
  const { pid, version } = registration
  if (!Number.isSafeInteger(pid) || pid <= 0 || typeof version !== "string" || !version) {
    throw new Error("Invalid OpenCode service registration")
  }
  try {
    process.kill(pid, 0) // Existence check only, no signal sent.
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ESRCH") return
    if ((error as NodeJS.ErrnoException).code !== "EPERM") throw error
  }
  return version
}

export function versionConflict(version: string, service?: string) {
  if (!version.startsWith("2.")) return `Found ${version}. Install OpenCode 2.x.`
  if (service && service !== version) {
    return `CLI ${version} differs from running service ${service}. Choose a matching CLI to keep active sessions running.`
  }
}
