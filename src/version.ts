import * as core from "@actions/core";
import * as httpm from "@actions/http-client";
import { OWNER, REPO } from "./constants.js";

interface GitHubRelease {
  tag_name: string;
}

export async function resolveVersion(
  version: string,
  token: string
): Promise<string> {
  if (version !== "latest") {
    return version.startsWith("v") ? version.substring(1) : version;
  }

  core.info("Resolving latest apkg version...");

  const client = new httpm.HttpClient("setup-apkg", [], {
    headers: token ? { Authorization: `token ${token}` } : {},
  });

  const url = `https://api.github.com/repos/${OWNER}/${REPO}/releases/latest`;
  const response = await client.getJson<GitHubRelease>(url);

  if (response.statusCode !== 200 || !response.result) {
    throw new Error(
      `Failed to resolve latest version (HTTP ${response.statusCode}). ` +
        `Ensure ${OWNER}/${REPO} has at least one published release.`
    );
  }

  const tag = response.result.tag_name;
  const resolved = tag.startsWith("v") ? tag.substring(1) : tag;
  core.info(`Resolved latest version: ${resolved}`);
  return resolved;
}
