import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const mlRoot = path.resolve(currentDir, "../../../learning-models");
const predictScript = path.join(mlRoot, "inference", "predict.py");

const pythonExecutable = process.env.PYTHON_BIN || process.env.PYTHON || (process.platform === "win32" ? "py" : "python3");
const pythonArgsPrefix = process.env.PYTHON_BIN || process.env.PYTHON ? [] : (process.platform === "win32" ? ["-3"] : []);

export const predictWithMlService = ({ rawBehavior = {}, quizScore = 0 }) =>
  new Promise((resolve, reject) => {
    const child = spawn(pythonExecutable, [...pythonArgsPrefix, predictScript], {
      cwd: mlRoot,
      env: process.env,
      windowsHide: true
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => reject(error));

    child.on("close", (code) => {
      if (code !== 0) {
        return reject(new Error(stderr || `ML service exited with code ${code}`));
      }
      try {
        resolve(JSON.parse(stdout.trim()));
      } catch (error) {
        reject(new Error(`Failed to parse ML service output: ${error.message}\n${stdout}\n${stderr}`));
      }
    });

    child.stdin.write(JSON.stringify({ raw_behavior: rawBehavior, quiz_score: quizScore }));
    child.stdin.end();
  });