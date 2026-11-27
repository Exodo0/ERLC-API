import { execFile } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const exec = promisify(execFile);
const repository = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

/** Install the actual publishable artifact, without running lifecycle scripts or accessing ER:LC. */
export async function installPackage(root) {
  await mkdir(root, { recursive: true });
  const env = { ...process.env, npm_config_cache: join(root, ".npm-cache") };
  const { stdout } = await exec(
    "npm",
    ["pack", "--ignore-scripts", "--json", "--pack-destination", root],
    { cwd: repository, env },
  );
  const [{ filename }] = JSON.parse(stdout);
  await exec(
    "npm",
    [
      "install",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      "--package-lock=false",
      join(root, filename),
    ],
    { cwd: root, env },
  );
}
