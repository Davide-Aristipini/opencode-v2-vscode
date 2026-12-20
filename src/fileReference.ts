import type { Assistant } from "./assistants"

export interface SelectionLines {
  start: number
  end: number
  endCharacter?: number
}

export function createFileReference(relativePath: string, selection?: SelectionLines, id: Assistant = "opencode"): string | undefined {
  // Even with sendText(..., false), embedded control characters could submit a prompt.
  if (!relativePath || /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(relativePath)) return
  const name = relativePath.replaceAll("\\", "/")
  if (name.startsWith("/") || /^[a-z]:\//i.test(name) || name.split("/").includes("..")) return
  const reference = `@${/[\s"]/.test(name) ? JSON.stringify(name) : name}`
  if (!selection) return reference
  const start = selection.start + 1
  // A VS Code selection ending at column zero excludes that last line.
  const end = Math.max(start, selection.end + (selection.endCharacter === 0 ? 0 : 1))
  if (id !== "opencode") {
    return start === end ? `${reference} (line ${start})` : `${reference} (lines ${start}-${end})`
  }
  return start === end ? `${reference}#L${start}` : `${reference}#L${start}-L${end}`
}
