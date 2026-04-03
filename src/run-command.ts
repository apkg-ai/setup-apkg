import * as core from "@actions/core";
import * as exec from "@actions/exec";

export async function runApkgCommand(
  command: string,
  flagsInput: string
): Promise<void> {
  const args: string[] = [command];

  if (flagsInput !== "true") {
    args.push(...flagsInput.split(/\s+/).filter(Boolean));
  }

  core.info(`Running: apkg ${args.join(" ")}`);
  await exec.exec("apkg", args);
}
