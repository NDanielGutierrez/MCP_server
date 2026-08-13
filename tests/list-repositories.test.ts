import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthenticationError } from "../src/errors/index.js";

const { createGitHubClientMock, listRepositoriesMock } = vi.hoisted(() => ({
  createGitHubClientMock: vi.fn(),
  listRepositoriesMock: vi.fn(),
}));
vi.mock("../src/github/client.js", () => ({
  createGitHubClient: createGitHubClientMock,
}));
vi.mock("../src/github/list-repositories.js", () => ({
  listRepositories: listRepositoriesMock,
}));

import { handleListRepositories } from "../src/tools/list-repositories.js";

describe("handleListRepositories", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    createGitHubClientMock.mockReturnValue({});
  });

  it("devuelve repositorios como JSON legible", async () => {
    listRepositoriesMock.mockResolvedValue([
      {
        name: "mi-proyecto",
        fullName: "usuario/mi-proyecto",
        description: "Proyecto de prueba",
        isPrivate: false,
        url: "https://github.com/usuario/mi-proyecto",
      },
    ]);

    const result = await handleListRepositories();

    expect(result).toEqual({
      content: [
        {
          type: "text",
          text: JSON.stringify(
            [
              {
                name: "mi-proyecto",
                fullName: "usuario/mi-proyecto",
                description: "Proyecto de prueba",
                isPrivate: false,
                url: "https://github.com/usuario/mi-proyecto",
              },
            ],
            null,
            2,
          ),
        },
      ],
    });
  });

  it("informa cuando la cuenta no tiene repositorios", async () => {
    listRepositoriesMock.mockResolvedValue([]);

    const result = await handleListRepositories();

    expect(result).toEqual({
      content: [
        {
          type: "text",
          text: "No se encontraron repositorios propios en la cuenta autenticada.",
        },
      ],
    });
  });

  it("devuelve un error MCP con un mensaje seguro", async () => {
    createGitHubClientMock.mockImplementation(() => {
      throw new AuthenticationError("Bad credentials");
    });

    const result = await handleListRepositories();

    expect(result).toEqual({
      content: [
        {
          type: "text",
          text: "No fue posible autenticarte con GitHub. Verifica que GITHUB_TOKEN esté configurado y sea válido.",
        },
      ],
      isError: true,
    });
  });
});
