import { readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"

const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"))
const id = `${manifest.publisher}.${manifest.name}`
const response = await fetch("https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery", {
  method: "POST",
  headers: { "content-type": "application/json", accept: "application/json;api-version=7.2-preview.1" },
  body: JSON.stringify({
    filters: [{ criteria: [{ filterType: 7, value: id }] }],
    flags: 256, // IncludeStatistics
  }),
  signal: AbortSignal.timeout(30_000),
})
if (!response.ok) throw new Error(`Marketplace returned ${response.status}`)
const extension = (await response.json()).results[0]?.extensions[0]
const count = extension?.statistics?.find((stat) => stat.statisticName === "install")?.value
if (`${extension?.publisher?.publisherName}.${extension?.extensionName}`.toLowerCase() !== id.toLowerCase()
  || !Number.isSafeInteger(count) || count < 0) {
  throw new Error(`No valid install count for ${id}`)
}
const badge = { schemaVersion: 1, label: "Marketplace installs", message: count.toLocaleString("en-US"), color: "1476b8" }
await writeFile(join(process.argv[2], "installs.json"), JSON.stringify(badge) + "\n")
console.log(`${id}: ${count} installs`)
