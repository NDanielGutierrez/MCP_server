import type { Octokit } from "@octokit/rest";
import { GitHubAPIError, NetworkError } from "../errors/index.js";
import type { CreateRepositoryInput } from "../schemas/index.js";
import type { RepositorySummary } from "../types.js";
import { withRetry } from "../utils/retry.js";

export async function createRepository(
  client: Octokit,
  input: CreateRepositoryInput,
): Promise<RepositorySummary> {
  try {
    return await withRetry(async () => {
      const response = await client.rest.repos.createForAuthenticatedUser({
        name: input.name,
        description: input.description,
        private: false,
      });

      return {
        name: response.data.name,
        fullName: response.data.full_name,
        description: response.data.description,
        isPrivate: response.data.private,
        url: response.data.html_url,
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
        `repositorio ${input.name}`,
      );
    }

    throw new NetworkError("No se pudo conectar con la API de GitHub.");
  }
}
