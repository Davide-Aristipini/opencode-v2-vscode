import assert from "node:assert/strict"
import test from "node:test"
import { createFileReference } from "../src/fileReference"

test("creates a normalized file reference", () => {
  assert.equal(createFileReference("src\\extension.ts"), "@src/extension.ts")
})

test("adds one-based selection lines", () => {
  assert.equal(createFileReference("src/app.ts", { start: 4, end: 4 }), "@src/app.ts#L5")
  assert.equal(createFileReference("src/app.ts", { start: 4, end: 8 }), "@src/app.ts#L5-L9")
})

test("excludes the final line when selection ends at its first column", () => {
  assert.equal(createFileReference("task.ts", { start: 0, end: 1, endCharacter: 0 }), "@task.ts#L1")
  assert.equal(createFileReference("task.ts", { start: 0, end: 2, endCharacter: 0 }), "@task.ts#L1-L2")
})

test("uses plain line hints for Codex CLI and Claude Code", () => {
  for (const id of ["codex", "claude"] as const) {
    assert.equal(createFileReference("src/app.ts", { start: 2, end: 2 }, id), "@src/app.ts (line 3)")
    assert.equal(createFileReference("two words.txt", { start: 1, end: 5 }, id), '@"two words.txt" (lines 2-6)')
  }
})

test("quotes spaces and rejects absolute, escaping and control-character paths", () => {
  assert.equal(createFileReference("lib/è già.ts"), '@"lib/è già.ts"')
  for (const name of ["", "../secrets", "/tmp/file", "D:\\file", "a\nb", "a\rb", "a\u001bb", "a\u009bb", "a\u2028b"]) {
    assert.equal(createFileReference(name), undefined, name)
  }
})
