import * as os from "os";
import { OWNER, REPO } from "./constants.js";

interface PlatformInfo {
  os: string;
  arch: string;
  ext: string;
}

function getPlatformInfo(): PlatformInfo {
  const platform = os.platform();
  const arch = os.arch();

  let osName: string;
  switch (platform) {
    case "linux":
      osName = "linux";
      break;
    case "darwin":
      osName = "darwin";
      break;
    case "win32":
      osName = "windows";
      break;
    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }

  let archName: string;
  switch (arch) {
    case "x64":
      archName = "amd64";
      break;
    case "arm64":
      archName = "arm64";
      break;
    default:
      throw new Error(`Unsupported architecture: ${arch}`);
  }

  const ext = platform === "win32" ? "zip" : "tar.gz";

  return { os: osName, arch: archName, ext };
}

export function getAssetName(): string {
  const info = getPlatformInfo();
  return `apkg-${info.os}-${info.arch}.${info.ext}`;
}

export function getDownloadUrl(version: string): string {
  const asset = getAssetName();
  return `https://github.com/${OWNER}/${REPO}/releases/download/v${version}/${asset}`;
}

export function isWindows(): boolean {
  return os.platform() === "win32";
}
