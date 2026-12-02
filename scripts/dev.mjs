import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { delimiter, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const backend = join(root, "backend");
const frontend = join(root, "frontend");
const localPython = process.platform === "win32"
  ? join(backend, ".venv", "Scripts", "python.exe")
  : join(backend, ".venv", "bin", "python");
const python = existsSync(localPython) ? localPython : (process.env.PYTHON ?? "python");
const pythonPath = [
  backend,
  process.env.PYTHONPATH,
].filter(Boolean).join(delimiter);
const sharedEnv = { ...process.env };

const services = [
  {
    name: "API",
    command: python,
    args: ["-m", "uvicorn", "app.main:app", "--reload", "--host", "127.0.0.1", "--port", "8000"],
    cwd: backend,
    env: { ...sharedEnv, PYTHONPATH: pythonPath },
  },
  {
    name: "Web",
    command: process.platform === "win32" ? (process.env.ComSpec ?? "cmd.exe") : "npm",
    args: process.platform === "win32" ? ["/d", "/s", "/c", "npm.cmd run dev"] : ["run", "dev"],
    cwd: frontend,
    env: { ...sharedEnv, NEXT_PUBLIC_API_URL: "http://localhost:8000" },
  },
];

let stopping = false;
const children = [];

function stopAll(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (!child.killed && child.pid) {
      if (process.platform === "win32") {
        spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore" });
      } else {
        child.kill("SIGTERM");
      }
    }
  }
  setTimeout(() => process.exit(exitCode), 700);
}

for (const service of services) {
  const child = spawn(service.command, service.args, {
    cwd: service.cwd,
    env: service.env,
    stdio: "inherit",
    windowsHide: true,
  });
  children.push(child);
  child.on("error", (error) => {
    console.error(`[${service.name}] Could not start: ${error.message}`);
    stopAll(1);
  });
  child.on("exit", (code) => {
    if (!stopping) {
      console.log(`[${service.name}] exited (${code ?? "signal"}); stopping the other service.`);
      stopAll(code ?? 1);
    }
  });
}

console.log("VeriNas is starting: web http://localhost:3000 · API http://localhost:8000");
console.log("Press Ctrl+C to stop both services.");
process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));

