const fs = require("node:fs")
const path = require("node:path")

// This process owns a real terminal. It records only the test input and never contacts a provider.
const [id, ...args] = process.argv.slice(2)
if (args.includes("--version")) {
  console.log(`${id} v2.4.0`)
  process.exit(0)
}
const log = (event) => fs.appendFileSync(process.env.ASSISTANT_TEST_EVENTS,
  JSON.stringify({ id, pid: process.pid, ...event }) + "\n")
process.stdin.setRawMode(true)
process.stdin.setEncoding("utf8")
process.stdin.on("data", (data) => log({ data }))
log({ args, cwd: path.basename(process.cwd()), caller: process.env.OPENCODE_CALLER })
