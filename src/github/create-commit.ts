import type { Octokit } from "@octokit/rest";
import { GitHubAPIError, NetworkError } from "../errors/index.js";
import type { CreateCommitInput } from "../schemas/index.js";
import { withRetry } from "../utils/retry.js";

export type CommitSummary = {
  sha: string;
  message: string;
  url: string;
  path: string;
  branch: string;
};

export async function createCommit(
  client: Octokit,
  input: CreateCommitInput,
): Promise<CommitSummary> {
  try {
    return await withRetry(async () => {
      const repository = await client.rest.repos.get({
        owner: input.owner,
        repo: input.repository,
      });

      const branch = input.branch ?? repository.data.default_branch;

      let currentFileSha: string | undefined;

      try {
        const currentFile = await client.rest.repos.getContent({
          owner: input.owner,
          repo: input.repository,
          path: input.path,
          ref: branch,
        });

        if (
          !Array.isArray(currentFile.data) &&
          currentFile.data.type === "file"
        ) {
          currentFileSha = currentFile.data.sha;
        }
      } catch (error: unknown) {
        if (
          typeof error === "object" &&
          error !== null &&
          "status" in error &&
          error.status === 404
        ) {
          currentFileSha = undefined;
        } else {
          throw error;
        }
      }

      const response = await client.rest.repos.createOrUpdateFileContents({
        owner: input.owner,
        repo: input.repository,
        path: input.path,
        message: input.message,
        content: Buffer.from(input.content, "utf8").toString("base64"),
        branch,
        ...(currentFileSha ? { sha: currentFileSha } : {}),
      });

      const { commit } = response.data;

      if (!commit.sha || !commit.message || !commit.html_url) {
        throw new GitHubAPIError(
          "GitHub devolvió una respuesta incompleta al crear el commit.",
          500,
          `repositorio ${input.owner}/${input.repository}`,
        );
      }
      return {
        sha: commit.sha,
        message: commit.message,
        url: commit.html_url,
        path: input.path,
        branch,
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
