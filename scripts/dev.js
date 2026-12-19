const { spawn } = require("node:child_process");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const pythonCommand = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
const tasks = [
  { name: "Cognisphere UI", command: npmCommand, args: ["run", "dev", "--", "--host", "0.0.0.0"], cwd: "apps/cognisphere-client/client" },
  { name: "Cognisphere API", command: npmCommand, args: ["run", "dev"], cwd: "services/cognisphere-api" },
  { name: "Cognisphere ML", command: pythonCommand, args: ["app.py"], cwd: "services/cognisphere-ml", env: { PORT: "8001" } }
];
const children = [];
let stopping = false;
function stopAll() {
  if (stopping) return;
  stopping = true;
  for (const child of children) if (!child.killed) child.kill();
}
process.on("SIGINT", stopAll);
process.on("SIGTERM", stopAll);
process.on("exit", stopAll);
for (const task of tasks) {
  const child = spawn(task.command, task.args, {
    cwd: path.join(root, task.cwd),
    env: { ...process.env, ...(task.env || {}) },
    stdio: ["inherit", "pipe", "pipe"],
    shell: process.platform === "win32"
  });
  children.push(child);
  child.stdout.on("data", data => process.stdout.write(`[${task.name}] ${data}`));
  child.stderr.on("data", data => process.stderr.write(`[${task.name}] ${data}`));
  child.on("error", error => process.stderr.write(`[${task.name}] ${error.message}\n`));
  child.on("exit", code => {
    if (!stopping && code && code !== 0) {
      process.stderr.write(`[${task.name}] exited with code ${code}\n`);
      stopAll();
    }
  });
}
