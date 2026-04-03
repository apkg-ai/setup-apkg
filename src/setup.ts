import * as core from "@actions/core";
import * as exec from "@actions/exec";
import * as path from "path";
import { resolveVersion } from "./version.js";
import { downloadApkg } from "./download.js";
import { runApkgCommand } from "./run-command.js";
import { isWindows } from "./platform.js";

async function run(): Promise<void> {
  try {
    const versionInput = core.getInput("version");
    const token = core.getInput("token");
    const apkgToken = core.getInput("apkg-token");
    const registry = core.getInput("registry");
    const runInstall = core.getInput("run-install");
    const runPublish = core.getInput("run-publish");

    // Resolve version
    const version = await resolveVersion(versionInput, token);
    core.info(`Setting up apkg v${version}`);

    // Download or restore from cache
    const { dir, cacheHit } = await downloadApkg(version, token);

    // Add to PATH
    core.addPath(dir);

    // Set environment variables
    if (apkgToken) {
      core.exportVariable("APKG_TOKEN", apkgToken);
      core.setSecret(apkgToken);
    }
    if (registry) {
      core.exportVariable("APKG_REGISTRY", registry);
    }

    // Set outputs
    const binaryName = isWindows() ? "apkg.exe" : "apkg";
    core.setOutput("version", version);
    core.setOutput("apkg-path", path.join(dir, binaryName));
    core.setOutput("cache-hit", cacheHit.toString());

    // Verify installation
    await exec.exec("apkg", ["--version"]);

    // Run optional commands
    if (runInstall && runInstall !== "false") {
      await runApkgCommand("install", runInstall);
    }
    if (runPublish && runPublish !== "false") {
      await runApkgCommand("publish", runPublish);
    }
  } catch (error) {
    if (error instanceof Error) {
      core.setFailed(error.message);
    } else {
      core.setFailed("An unexpected error occurred");
    }
  }
}

run();
