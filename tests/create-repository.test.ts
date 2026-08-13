import { describe, expect, it, vi } from "vitest";
import { GitHubAPIError } from "../src/errors/index.js";
import { createRepository } from "../src/github/create-repository.js";

describe("createRepository", () => {
  it("crea un repositorio público y devuelve un resumen", async () => {
    const client = {
      rest: {
        repos: {
          createForAuthenticatedUser: vi.fn().mockResolvedValue({
            data: {
              name: "mi-proyecto",
              full_name: "usuario/mi-proyecto",
              description: "Proyecto de prueba",
              private: false,
              html_url: "https://github.com/usuario/mi-proyecto",
            },
          }),
        },
      },
    };

    const result = await createRepository(client as never, {
      name: "mi-proyecto",
      description: "Proyecto de prueba",
    });

    expect(result).toEqual({
      name: "mi-proyecto",
      fullName: "usuario/mi-proyecto",
      description: "Proyecto de prueba",
      isPrivate: false,
      url: "https://github.com/usuario/mi-proyecto",
    });

    expect(client.rest.repos.createForAuthenticatedUser).toHaveBeenCalledWith({
      name: "mi-proyecto",
      description: "Proyecto de prueba",
      private: false,
    });
  });

  it("convierte un conflicto de GitHub en GitHubAPIError", async () => {
    const client = {
      rest: {
        repos: {
          createForAuthenticatedUser: vi.fn().mockRejectedValue({
            status: 422,
          }),
        },
      },
    };

    await expect(
      createRepository(client as never, {
        name: "mi-proyecto",
        description: "Proyecto de prueba",
      }),
    ).rejects.toEqual(
      new GitHubAPIError(
        "GitHub API request failed.",
        422,
        "repositorio mi-proyecto",
      ),
    );
  });
});
