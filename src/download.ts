import * as core from "@actions/core";
import * as tc from "@actions/tool-cache";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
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

  await verifyChecksum(url, downloadPath, auth);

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

async function verifyChecksum(
  assetUrl: string,
  filePath: string,
  auth: string | undefined
): Promise<void> {
  const checksumUrl = `${assetUrl}.sha256`;
  core.info(`Verifying checksum from ${checksumUrl}`);

  const checksumPath = await tc.downloadTool(checksumUrl, undefined, auth, {
    accept: "text/plain",
  });
  const checksumContent = fs.readFileSync(checksumPath, "utf8").trim();
  const expected = checksumContent.split(/\s+/)[0]?.toLowerCase();
  if (!expected || !/^[0-9a-f]{64}$/.test(expected)) {
    throw new Error(
      `Invalid checksum file format at ${checksumUrl}: "${checksumContent}"`
    );
  }

  const actual = await sha256File(filePath);
  if (actual !== expected) {
    throw new Error(
      `Checksum mismatch for ${assetUrl}: expected ${expected}, got ${actual}`
    );
  }
  core.info(`Checksum verified: ${expected}`);
}

function sha256File(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);
    stream.on("error", reject);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
  });
}
