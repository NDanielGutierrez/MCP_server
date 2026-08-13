import type { Octokit } from "@octokit/rest";
import { GitHubAPIError, NetworkError } from "../errors/index.js";
import type { ListIssuesInput } from "../schemas/index.js";
import { withRetry } from "../utils/retry.js";

export type IssueSummary = {
  number: number;
  title: string;
  url: string;
  state: string;
};

export async function listIssues(
  client: Octokit,
  input: ListIssuesInput,
): Promise<IssueSummary[]> {
  try {
    return await withRetry(async () => {
      const response = await client.rest.issues.listForRepo({
        owner: input.owner,
        repo: input.repository,
        state: "open",
        per_page: input.limit,
      });

      return response.data
        .filter((issue) => !("pull_request" in issue))
        .map((issue) => ({
          number: issue.number,
          title: issue.title,
          url: issue.html_url,
          state: issue.state,
        }));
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
