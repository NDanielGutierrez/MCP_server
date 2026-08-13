import type { Octokit } from "@octokit/rest";
import { GitHubAPIError, NetworkError } from "../errors/index.js";
import type { RepositorySummary } from "../types.js";
import { withRetry } from "../utils/retry.js";

export async function listRepositories(
  client: Octokit,
): Promise<RepositorySummary[]> {
  try {
    return await withRetry(async () => {
      const response = await client.rest.repos.listForAuthenticatedUser({
        affiliation: "owner",
        per_page: 100,
        sort: "updated",
      });

      return response.data.map((repository) => ({
        name: repository.name,
        fullName: repository.full_name,
        description: repository.description,
        isPrivate: repository.private,
        url: repository.html_url,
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
        "lista de repositorios",
      );
    }

    throw new NetworkError("No se pudo conectar con la API de GitHub.");
  }
}
