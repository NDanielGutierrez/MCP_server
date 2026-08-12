import { Octokit } from "@octokit/rest";
import { AuthenticationError } from "../errors/index.js";

export function createGitHubClient(
  token: string | undefined = process.env.GITHUB_TOKEN,
): Octokit {
  if (!token?.trim()) {
    throw new AuthenticationError(
      "GITHUB_TOKEN no está configurado.",
    );
  }

  return new Octokit({
    auth: token.trim(),
    userAgent: "github-automation-mcp/1.0.0",
  });
}