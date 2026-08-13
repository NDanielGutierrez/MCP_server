import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthenticationError, GitHubAPIError } from "../src/errors/index.js";

const { createGitHubClientMock, createRepositoryMock } = vi.hoisted(() => ({
  createGitHubClientMock: vi.fn(),
  createRepositoryMock: vi.fn(),
}));

vi.mock("../src/github/client.js", () => ({
  createGitHubClient: createGitHubClientMock,
}));

vi.mock("../src/github/create-repository.js", () => ({
  createRepository: createRepositoryMock,
}));

import { handleCreateRepository } from "../src/tools/create-repository.js";

describe("handleCreateRepository", () => {
  const input = {
    name: "mi-proyecto",
    description: "Proyecto de prueba",
  };

  beforeEach(() => {
    vi.resetAllMocks();
    createGitHubClientMock.mockReturnValue({});
  });

  it("devuelve el nombre y la URL del repositorio creado", async () => {
    createRepositoryMock.mockResolvedValue({
      name: "mi-proyecto",
      fullName: "usuario/mi-proyecto",
      description: "Proyecto de prueba",
      isPrivate: false,
      url: "https://github.com/usuario/mi-proyecto",
    });

    const result = await handleCreateRepository(input);

    expect(result).toEqual({
      content: [
        {
          type: "text",
          text: "Repositorio creado correctamente: usuario/mi-proyecto\nhttps://github.com/usuario/mi-proyecto",
        },
      ],
    });

    expect(createRepositoryMock).toHaveBeenCalledWith({}, input);
  });

  it("devuelve un error MCP cuando la autenticación falla", async () => {
    createGitHubClientMock.mockImplementation(() => {
      throw new AuthenticationError("Bad credentials");
    });

    const result = await handleCreateRepository(input);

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

  it("traduce un error de GitHub a un mensaje útil", async () => {
    createRepositoryMock.mockRejectedValue(
      new GitHubAPIError("Validation Failed", 422, "repositorio mi-proyecto"),
    );

    const result = await handleCreateRepository(input);

    expect(result).toEqual({
      content: [
        {
          type: "text",
          text: "GitHub no pudo completar la operación sobre el repositorio mi-proyecto. Intenta de nuevo más tarde.",
        },
      ],
      isError: true,
    });
  });
});
