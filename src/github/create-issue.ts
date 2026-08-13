import type { Octokit } from "@octokit/rest";
import { GitHubAPIError, NetworkError } from "../errors/index.js";
import type { CreateIssueInput } from "../schemas/index.js";
import { withRetry } from "../utils/retry.js";

export type IssueSummary = {
  number: number;
  title: string;
  url: string;
  state: string;
};

export async function createIssue(
  client: Octokit,
  input: CreateIssueInput,
): Promise<IssueSummary> {
  try {
    return await withRetry(async () => {
      const response = await client.rest.issues.create({
        owner: input.owner,
        repo: input.repository,
        title: input.title,
        body: input.body,
      });

      return {
        number: response.data.number,
        title: response.data.title,
        url: response.data.html_url,
        state: response.data.state,
      };
    });
  } catch (error: unknown) {
    if (error instanceof GitHubAPIError || error instanceof NetworkError) {
      throw error;
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
    ) {
      throw new GitHubAPIError(
        "GitHub API request failed.",
        error.status,
        `repositorio ${input.owner}/${input.repository}`,
      );
    }

    throw new NetworkError("No se pudo conectar con la API de GitHub.");
  }
}
