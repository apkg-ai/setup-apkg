import * as core from "@actions/core";
import * as tc from "@actions/tool-cache";
import { TOOL_NAME } from "./constants.js";
import { getDownloadUrl, isWindows } from "./platform.js";

interface DownloadResult {
  dir: string;
  cacheHit: boolean;
}

export async function downloadApkg(
  version: string,
  token: string
): Promise<DownloadResult> {
  const cached = tc.find(TOOL_NAME, version);
  if (cached) {
    core.info(`Found apkg ${version} in tool cache`);
    return { dir: cached, cacheHit: true };
  }

  const url = getDownloadUrl(version);
  core.info(`Downloading apkg ${version} from ${url}`);

  const auth = token ? `token ${token}` : undefined;
  const downloadPath = await tc.downloadTool(url, undefined, auth, {
    accept: "application/octet-stream",
  });

  let extractedPath: string;
  if (isWindows()) {
    extractedPath = await tc.extractZip(downloadPath);
  } else {
    extractedPath = await tc.extractTar(downloadPath);
  }

  const cachedDir = await tc.cacheDir(extractedPath, TOOL_NAME, version);
  core.info(`Cached apkg ${version} to ${cachedDir}`);

  return { dir: cachedDir, cacheHit: false };
}
