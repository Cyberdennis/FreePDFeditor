import { mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const root = process.cwd();
const dist = join(root, "dist");
const zipPath = join(dist, "freepdfeditor-wordpress-plugin.zip");

mkdirSync(dist, { recursive: true });
rmSync(zipPath, { force: true });

execFileSync("zip", ["-r", zipPath, "freepdfeditor"], {
  cwd: join(root, "plugin"),
  stdio: "inherit"
});

console.log(zipPath);
