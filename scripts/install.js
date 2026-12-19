const { spawnSync } = require("node:child_process");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const folders = [
  "apps/cognisphere-client/client",
  "services/cognisphere-api",
  "services/learning-core"
];
for (const folder of folders) {
  console.log(`\nInstalling dependencies: ${folder}`);
  const result = spawnSync(npm, ["install"], { cwd: path.join(root, folder), stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) process.exit(result.status || 1);
}
