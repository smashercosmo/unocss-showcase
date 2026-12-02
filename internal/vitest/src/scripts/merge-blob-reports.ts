import child_process from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const workspaceRoot = path.dirname(
  child_process
    .execFileSync("pnpm", ["root", "-w"], { encoding: "utf8" })
    .trim(),
);
const destinationDir = path.join(process.cwd(), "coverage/merged-blob");
const workspaceDirs = ["apps", "packages"];

function mergeBlobReports() {
  fs.rmSync(destinationDir, { recursive: true, force: true });
  fs.mkdirSync(destinationDir, { recursive: true });

  const copiedReports: string[] = [];

  for (const workspaceDir of workspaceDirs) {
    const workspacePath = path.join(workspaceRoot, workspaceDir);
    const packageNames = fs.readdirSync(workspacePath);

    for (const packageName of packageNames) {
      const blobDir = path.join(workspacePath, packageName, "coverage/blob");

      let blobFiles: string[];

      try {
        blobFiles = fs.readdirSync(blobDir);
      } catch (error) {
        if (
          error instanceof Error &&
          "code" in error &&
          error.code === "ENOENT"
        ) {
          continue;
        }

        throw error;
      }

      for (const blobFile of blobFiles) {
        if (!blobFile.endsWith(".json")) {
          continue;
        }

        const source = path.join(blobDir, blobFile);
        const destination = path.join(
          destinationDir,
          `${workspaceDir}-${packageName}-${blobFile}`,
        );

        fs.copyFileSync(source, destination);
        copiedReports.push(path.relative(workspaceRoot, source));
      }
    }
  }

  if (copiedReports.length === 0) {
    throw new Error("No Vitest blob reports found. Run `pnpm test` first.");
  }

  console.log(`Collected ${copiedReports.length} Vitest blob report(s).`);
}

try {
  mergeBlobReports();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
