import { describe, expect, it, vi } from "vitest";
import { GitHubAPIError } from "../src/errors/index.js";
import { listRepositories } from "../src/github/list-repositories.js";

describe("listRepositories", () => {
  it("devuelve repositorios resumidos", async () => {
    const client = {
      rest: {
        repos: {
          listForAuthenticatedUser: vi.fn().mockResolvedValue({
            data: [
              {
                name: "mi-proyecto",
                full_name: "usuario/mi-proyecto",
                description: "Proyecto de prueba",
                private: false,
                html_url: "https://github.com/usuario/mi-proyecto",
              },
            ],
          }),
        },
      },
    };

    const result = await listRepositories(client as never);

    expect(result).toEqual([
      {
        name: "mi-proyecto",
        fullName: "usuario/mi-proyecto",
        description: "Proyecto de prueba",
        isPrivate: false,
        url: "https://github.com/usuario/mi-proyecto",
      },
    ]);

    expect(client.rest.repos.listForAuthenticatedUser).toHaveBeenCalledWith({
      affiliation: "owner",
      per_page: 100,
      sort: "updated",
    });
  });

  it("convierte un 404 de Octokit en GitHubAPIError", async () => {
    const client = {
      rest: {
        repos: {
          listForAuthenticatedUser: vi.fn().mockRejectedValue({
            status: 404,
          }),
        },
      },
    };

    await expect(listRepositories(client as never)).rejects.toEqual(
      new GitHubAPIError(
        "GitHub API request failed.",
        404,
        "lista de repositorios",
      ),
    );
  });
});
